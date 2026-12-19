import {landscape} from './sky.js'
import {rig} from './models.js'
import {experiment,heightAt,g} from './physics.mjs'
import speech from './speech.json'
import fallback from './fallback.json'
import media from 'lab-music'
const $=id=>document.getElementById(id), $$=s=>[...document.querySelectorAll(s)]
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const lngParam=new URLSearchParams(location.search).get('lang')
const get=(k,def)=>{try{return JSON.parse(localStorage.getItem('tapish-lab-'+k))??def}catch{return def}}
const save=(k,v)=>{try{localStorage.setItem('tapish-lab-'+k,JSON.stringify(v))}catch{}}
let en=lngParam ? lngParam==='en' : get('en',false)
const L=(k,e)=>en?e:k
const num=(n,places=2)=>en?n.toFixed(places):n.toFixed(places).replace('.',',')
const secs=(s,places)=>num(s,places)+L(' с',' s')
const metres=h=>h+L(' м',' m')
const names=()=>[L('Жер','Earth'),L('Ай','Moon')]
const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches
const planet=i=>'<i class="planet '+(i?'m':'')+'" aria-hidden="true"></i>'
let chosen=null,stage=1,h=30,delay=1,phase='ready',trial=null,elapsed=0,origin=0
let log=get('log',[]),won=get('earned',0),warning=false,dialog='',finishVoice='',firstInteraction=true
// Recompute trusted numeric values if an older or partial browser record exists.
log=Array.isArray(log)?log.filter(r=>r&&[1,2,3].includes(r.stage)&&
  Number.isInteger(r.height)&&r.height>=5&&r.height<=60&&Number.isFinite(r.delay)&&r.delay>=0&&r.delay<=5
).slice(0,12).map(r=>experiment(r.stage,r.height,r.delay,r.guess)):[]
if(![0,1,2,3].includes(won))won=0
if(won===1)stage=2
if(won===2){stage=3;h=20}
if(won===3){won=0;save('earned',0)}
let muted=get('muted',false),talking=false,audioStarted=false
const song=new Audio(media.cosmos[0]);song.loop=true;song.volume=.14
let speaker=null
const play=a=>{try{a.play().catch(()=>{})}catch{}}
function listen(){
  if(muted||document.hidden||dialog==='season')return
  if(song.paused)play(song)
  audioStarted=true
}
function fx(key,volume=.42){
  if(muted||document.hidden)return
  let a=new Audio(media[key][0]);a.volume=volume;play(a)
}
function hush(){if(speaker)speaker.pause();speaker=null;talking=false;song.volume=.14}
function say(id){
  hush()
  if(muted||!speech[id]||document.hidden||dialog==='season')return
  listen()
  let a=speaker=new Audio(speech[id][1]);a.volume=.96
  song.volume=.048;talking=true
  a.onended=a.onerror=()=>{if(a===speaker)hush()}
  a.play().catch(a.onended)
}
function audioIcon(){
  $('mute').innerHTML=svg(muted?'off':'speaker')
  $('mute').setAttribute('aria-label',muted?L('Дыбысты қосу','Sound on'):L('Дыбысты өшіру','Sound off'))
  $('mute').title=$('mute').getAttribute('aria-label')
  $('mute').setAttribute('aria-pressed',String(!muted))
}
$('mute').onclick=()=>{muted=!muted;save('muted',muted);audioIcon()
  if(muted){hush();song.pause()}else{listen();if(phase==='ready')say(['','intro','target','sync'][stage])}}
$('tapish').onclick=()=>{if(muted){muted=false;save('muted',false);audioIcon()}
  say(phase==='done'?finishVoice:['','intro','target','sync'][stage])}
$('worlds').innerHTML=[0,1].map(i=>'<div class="world" id="w'+i+'"><canvas class="land" aria-hidden="true"></canvas><div class="heading"><div class="name">'+planet(i)+'<div><span id="name'+i+'"></span><small id="g'+i+'"></small></div></div><div class="time" id="timer'+i+'">'+svg('watch')+'<span id="t'+i+'"></span></div></div><div class="ruler"></div><div class="trace"></div><div class="flare"></div><div class="pad"></div><div class="pod"></div><div class="eta" id="eta'+i+'"></div></div>').join('')
$('options').innerHTML=[0,1,2].map(i=>'<button class="opt" id="p'+i+'">'+(i===2?'<b aria-hidden="true">=</b>':planet(i))+'<span></span></button>').join('')
const worlds=$$('.world'),pods=$$('.pod'),pads=$$('.pad'),land=$$('.land'),guides=$$('.trace')
const actors=[$('bot'),...pods,...pads], arena=$('arena'),scene=$('scene')
let R,flat=false,metrics=[],boxes=[],needMeasure=true
function useSprites(){
  if(flat)return
  flat=true;scene.hidden=true
  actors.forEach((el,i)=>{let img=new Image();img.className='fallback';img.alt='';img.src=fallback[i];el.append(img)})
}
try{R=rig(scene)}catch{useSprites()}
scene.addEventListener('webglcontextlost',useSprites)
function measure(){
  const r=arena.getBoundingClientRect()
  boxes=actors.map(el=>{let a=el.getBoundingClientRect();return {w:a.width,x:a.left-r.left+a.width/2,y:a.top-r.top+a.height/2}})
  metrics=worlds.map((el,i)=>{
    const a=el.getBoundingClientRect(),size=boxes[i+1].w
    let bottom=.86*a.height-size*.454
    const mobile=matchMedia('(max-width:600px)').matches && !matchMedia('(orientation:landscape) and (max-height:550px)').matches
    let top=(mobile?63:9)+size*.495
    if(a.width<350&&!mobile)top=26+size*.49
    return {top,bottom,y:a.top-r.top}
  })
  if(!flat)R.fit(r.width,r.height,Math.min(devicePixelRatio||1,1.85))
  needMeasure=false
}
function resize(){
  land.forEach((c,i)=>landscape(c,i))
  needMeasure=true;drawSky()
}
function drawSky(){
  let c=$('sky'),w=innerWidth,b=innerHeight,d=Math.min(1.5,devicePixelRatio||1)
  c.width=w*d;c.height=b*d
  const z=c.getContext('2d');z.scale(d,d)
  let s=26,rand=()=>((s=s*16807%2147483647)/2147483647)
  for(let i=0;i<w*b/4350;i++){
    let x=rand()*w,y=rand()*b,r=rand()*1.5+.35
    z.fillStyle='rgba(186,207,255,'+(.14+rand()*.54)+')'
    if(i%15===0){z.fillRect(x-.8,y-4,.95,8);z.fillRect(x-4,y-.8,8,.95)}
    else {z.beginPath();z.arc(x,y,r,0,7);z.fill()}
  }
  z.lineWidth=1;z.strokeStyle='#b0aaff14'
  for(let i of [0,1]){z.beginPath();z.ellipse(w/2,b*.6,w*.68+i*28,b*.34+i*20,-.38,0,7);z.stroke()}
}
function rangeUI(){
  const e=$('range'),deferred=stage===3
  e.min=deferred?0:5;e.max=deferred?5:60;e.step=deferred?.1:1;e.value=deferred?delay:h
  e.style.setProperty('--pct',((+e.value-e.min)/(e.max-e.min)*100)+'%')
  $('value').textContent=deferred?secs(delay,1):metres(h)
  e.setAttribute('aria-valuetext',$('value').textContent)
  const locked=phase!=='ready'
  e.disabled=locked
  $('minus').disabled=locked||+e.value===+e.min
  $('plus').disabled=locked||+e.value===+e.max
  $$('.ruler').forEach(el=>{
    el.innerHTML=Array.from({length:9},(_,j)=>'<i>'+(j%4===0?'<b>'+metres(num(h*(8-j)/8,j===4&&h%2?1:0))+'</b>':'')+'</i>').join('')
  })
}
function setRange(v){
  if(phase!=='ready')return
  if(stage===3)delay=+v;else h=+v
  rangeUI();needMeasure=true
}
$('range').oninput=e=>setRange(e.target.value)
$('range').onchange=()=>{listen();fx('drop',.23)}
for(let id of ['minus','plus'])$(id).onclick=()=>{
  if(phase!=='ready')return
  if(id==='minus')$('range').stepDown();else $('range').stepUp()
  setRange($('range').value);listen();fx('drop',.25)
}
function select(i){
  if(stage!==1||phase!=='ready')return
  warning=false;chosen=i;listen();fx('bling',.25);if(firstInteraction){say('intro');firstInteraction=false}
  update()
}
for(let i=0;i<3;i++){$('p'+i).onclick=()=>select(i);if(i!==2)worlds[i].onclick=()=>select(i)}
const isActive=()=>phase==='flight'||phase==='paused'
function briefing(){
  let header=L('Тапсырма','Mission')+' 0'+stage+' / 03',title,sub
  if(phase==='done'){
    header=trial.win?L('Жұлдыз алдың!','Star earned!'):L('Нәтиже','Result')
    if(stage===1){
      title=trial.win?L('Дәл таптың! Жерге бірінші қонды.','Correct! Earth was first.'):L('Жерге бірінші қонды!','Earth was first!')
      sub=L('Жердің тартылысы күштірек. Айдағы капсула '+secs(-trial.gap)+' кеш қонды.','Earth pulls harder. The Moon capsule landed '+secs(-trial.gap)+' later.')
    }else if(stage===2){
      title=trial.win?L('Дәл қондың!','Right on time!'):trial.error<0?L('Сәл ерте қонды','A little early'):L('Сәл кеш қонды','A little late')
      sub=L('Жердегі уақыт '+secs(trial.air[0])+'. ','Earth time '+secs(trial.air[0])+'. ')+(trial.win?L('Биіктеген сайын құлау уақыты ұзарады.','A higher drop takes longer.'):trial.error<0?L('Биіктікті арттыр.','Raise the capsule.'):L('Биіктікті азайт.','Lower the capsule.'))
    }else{
      title=trial.win?L('Қатар қонды! Үш жұлдыз сенікі!','In sync! Three stars are yours!'):trial.gap<0?L('Жер капсуласы ерте қонды','Earth landed first'):L('Ай капсуласы ерте қонды','The Moon landed first')
      sub=L('Уақыт айырмасы '+secs(Math.abs(trial.gap))+'. ','Landing gap '+secs(Math.abs(trial.gap))+'. ')+(trial.win?L('Енді графиктегі уақыттарды салыстыр.','Compare your flights in the chart.'):trial.gap<0?L('Жердегі кідірісті ұзарт.','Increase the Earth delay.'):L('Жердегі кідірісті қысқарт.','Reduce the Earth delay.'))
    }
  }else if(stage===1){
    title=L('Қай капсула <strong>бірінші</strong> қонады?','Which capsule lands <strong>first?</strong>')
    sub=warning?L('Алдымен Жерді, Айды немесе «Бірге» жауабын таңда.','Pick Earth, Moon or Together first.'):L('Биіктікті таңда да, болжамыңды тексер.','Choose a height and test your prediction.')
  }else if(stage===2){
    title=L('Жерге <strong>3 секундта</strong> қондыр!','Land on Earth in <strong>3 seconds!</strong>')
    sub=L('Биіктікті ретте. Қону уақыты 2,92–3,08 с аралығында болсын.','Adjust the height. Aim for 2.92–3.08 seconds.')
  }else{
    title=L('Екеуін <strong>қатар</strong> қондыр!','Make them land <strong>together!</strong>')
    sub=L('Биіктік 20 м. Жер капсуласын қанша секундқа кідіртесің?','Height is 20 m. How long should Earth wait before release?')
  }
  if(isActive()){
    header=phase==='paused'?L('Кідіріс','Paused'):L('Ұшу барысы','In flight')
    sub=stage===3?L('Сағаттар ортақ старттан қонғанға дейінгі уақытты көрсетеді.','Both clocks run from the same start until landing.'):L('Екеуі де тыныштық күйінен бір мезетте жіберілді.','Both capsules start from rest at the same instant.')
  }
  $('status').textContent=header;$('question').innerHTML=title;$('hint').textContent=sub
}
function update(){
  document.documentElement.lang=en?'en':'kk'
  $('en').classList.toggle('sel',en);$('kk').classList.toggle('sel',!en)
  $('en').setAttribute('aria-pressed',String(en));$('kk').setAttribute('aria-pressed',String(!en))
  $('labName').textContent=L('Ай зертханасы','Gravity Lab')
  $('brandName').textContent=L('ТӘПІШ','TAPISH')
  $('series').querySelector('span').textContent=L('5 серия','5 episodes')
  $('series').setAttribute('aria-label',L('Алғашқы бес серия','Original five episodes'))
  $('tapish').setAttribute('aria-label',L('Тәпішті тыңдау','Hear Tapish in Kazakh'))
  $('infoBtn').setAttribute('aria-label',L('Қалай ойнаймын?','How to play'))
  $('dismiss').setAttribute('aria-label',L('Жабу','Close'))
  $('minus').setAttribute('aria-label',L('Азайту','Decrease'))
  $('plus').setAttribute('aria-label',L('Арттыру','Increase'))
  $('retry').setAttribute('aria-label',L('Осы тапсырманы қайталау','Repeat this mission'))
  audioIcon();briefing()
  for(const id of ['series','infoBtn','tapish','mute','retry'])$(id).title=$(id).getAttribute('aria-label')
  $('missions').innerHTML=[1,2,3].map(i=>'<div class="mission '+(stage===i?'active ':'')+(i<=won?'done':'')+'">'+(i<=won?svg('stars'):i)+'</div>').join('')
  $('missions').setAttribute('aria-label',L('Жұлдыз саны ','Stars ')+won+'/3')
  const ready=phase==='ready',done=phase==='done',first=stage===1
  let labels=[...names(),L('Бірге','Together')]
  for(let i=0;i<3;i++){
    let el=$('p'+i);el.querySelector('span').textContent=labels[i];el.classList.toggle('selected',chosen===i);el.disabled=!ready
    el.setAttribute('aria-pressed',String(chosen===i))
    if(i>1)continue
    $('name'+i).textContent=labels[i];$('g'+i).textContent=num(g[i])+L(' м/с²',' m/s²')
    worlds[i].classList.toggle('avail',first&&ready)
    worlds[i].classList.toggle('picked',first&&ready&&(chosen===i||chosen===2))
  }
  $('options').setAttribute('aria-label',L('Сенің болжамың','Your prediction'))
  $('parameter').textContent=stage===3?L('Жердегі кідіріс','Earth delay'):L('Биіктік','Height')
  $('forecast').textContent=L('Сенің болжамың','Your prediction')
  $('choose').hidden=!first||done
  $('missionHint').hidden=first&&!done
  let main='',ex=''
  if(done){
    main=trial.win?(stage===3?L('Зертхана аяқталды','Lab complete'):L('Тапсырма орындалды','Mission complete')):L('Қайта байқап көр','Give it another go')
    if(first)ex=L('Сенің болжамың — ','Your pick was ')+labels[trial.guess]
    else if(stage===2)ex=L('Мақсаттан айырмасы ','Difference from target ')+secs(Math.abs(trial.error))
    else ex=L('Құлау уақыты • ','Flight times • ')+secs(trial.air[0])+' / '+secs(trial.air[1])
  }else if(stage===2){
    main=L('Мақсат • 3,00 с','Target • 3.00 s');ex=L('Жердегі сағатты бақыла.','Watch the clock on Earth.')
  }else if(stage===3){
    main=L('Алдымен Ай, содан соң Жер','Moon first, then Earth');ex=L('Айырма 0,12 секундтан аспасын.','Aim for a gap of 0.12 s or less.')
  }
  $('missionHint').innerHTML='<b>'+main+'</b>'+ex
  $('retry').hidden=ready||(done&&!trial.win)
  let [ic,txt]=ready?['down',L('Жіберу','Release')]:phase==='flight'?['pause',L('Кідірту','Pause')]:phase==='paused'?['play',L('Жалғау','Resume')]:!trial.win?['reload',L('Қайталау','Retry')]:stage===3?['stars',L('Қорытынды','Results')]:['arrow',L('Келесі','Next')]
  $('launch').innerHTML=svg(ic)+txt
  $('conditions').textContent=stage===3?L('20 м • Ауа кедергісі жоқ','20 m • No air resistance'):L('Биіктік бірдей • Ауа кедергісі жоқ','Equal height • No air resistance')
  $('logBtn').querySelector('span').textContent=L('График','Chart')
  $('logBtn').querySelector('em').textContent=log.length
  rangeUI();needMeasure=true
}
for(let id of ['kk','en'])$(id).onclick=()=>{en=id==='en';save('en',en);update()}

function fire(){
  if(stage===1&&chosen===null){
    warning=true;briefing();say('pick')
    $('options').classList.remove('warning');void $('options').offsetWidth;$('options').classList.add('warning')
    return
  }
  worlds.forEach(w=>w.querySelectorAll('.burst').forEach(el=>el.remove()))
  trial=experiment(stage,h,delay,chosen)
  phase='flight';elapsed=0;landed=[false,false]
  hush();listen();fx('woosh',.45)
  update();origin=performance.now()
}
function pause(){
  elapsed=Math.min(trial.end,Math.max(elapsed,(performance.now()-origin)/1000));phase='paused'
  hush();song.pause();update()
}
function resume(){phase='flight';origin=performance.now()-elapsed*1000;listen();update()}
function ready(n,advance=false){
  if(advance){
    chosen=null
    if(n===2)h=h>=40&&h<=50?20:h
    if(n===3){delay=1;h=20}
    if(n===1){h=30;delay=1}
  }
  stage=n
  if(stage===1)chosen=null
  phase='ready';trial=null;elapsed=0;warning=false;landed=[false,false]
  hush();listen();update()
  if(advance)say(['','intro','target','sync'][stage]);else say('drop')
}
function celebration(){
  if(quiet)return
  for(let i=0;i<(stage===3?90:32);i++){
    let a=document.createElement('i')
    a.style.cssText='left:'+Math.random()*100+'%;background:'+['#ffe962','#49fdeb','#ff92c5','#9571ff','#fda557'][i%5]+';--x:'+(Math.random()-.5)*180+'px;animation-delay:'+Math.random()*.43+'s'
    $('party').append(a);a.onanimationend=()=>a.remove()
  }
}
function finish(){
  phase='done';elapsed=trial.end;log.unshift(trial);log=log.slice(0,12);save('log',log)
  if(trial.win){won=Math.max(won,stage);save('earned',won);celebration();fx('win',.34)}
  finishVoice=stage===1?(trial.win?'first':'learn'):stage===2?(trial.win?'good':trial.error<0?'low':'high'):(trial.win?'finish':trial.gap<0?'early':'late')
  say(finishVoice);update()
}
function restart(){won=0;save('earned',won);closePop();ready(1,true)}
function action(){
  if(dialog)return
  if(phase==='ready')fire()
  else if(phase==='flight')pause()
  else if(phase==='paused')resume()
  else if(!trial.win)ready(stage)
  else if(stage===3)openPop('summary')
  else ready(stage+1,true)
}
$('launch').onclick=action
$('retry').onclick=()=>ready(stage)
function burst(i){
  landed[i]=true
  if(!muted&&!document.hidden){fx(i?'bling':'drop',.53)}
  if(quiet)return
  for(let j=0;j<15;j++){
    const a=document.createElement('span');a.className='burst'
    a.style.setProperty('--x',((j%2?1:-1)*(Math.random()*53+23))+'px')
    a.style.setProperty('--y',(-10-46*Math.random())+'px')
    worlds[i].append(a);a.onanimationend=()=>a.remove()
  }
}
let landed=[false,false],lastTime=-1,frame=0,lastTalk=-1
function position(t){
  if(needMeasure)measure()
  let talk=talking&&Math.sin(t*17)>.05
  if(flat&&talk!==lastTalk){$('bot').firstChild.src=fallback[talk?5:0];lastTalk=talk}
  for(let i=0;i<2;i++){
    const {top,bottom,y}=metrics[i],size=boxes[i+1].w
    const start=bottom-(bottom-top)*(.65+.35*h/60)
    const current=trial?heightAt(trial,i,elapsed):h
    const q=current/h,cy=bottom-q*(bottom-start)
    const waiting=trial&&stage===3&&i===0&&elapsed<trial.delay
    const onGround=trial&&elapsed>=trial.land[i]
    if(onGround&&!landed[i])burst(i)
    const pod=pods[i]
    pod.style.top=cy+'px';boxes[i+1].y=y+cy
    if(flat){pod.style.rotate=(onGround||quiet?0:(i===0?1:-1)*2*Math.sin(t*2))+'deg'}
    let guide=guides[i]
    guide.style.height=Math.max(0,bottom-cy-3)+'px'
    guide.style.opacity=onGround?'0':'1'
    worlds[i].querySelector('.ruler').style.height=(bottom-start)+'px'
    let text=secs(trial?Math.min(elapsed,trial.land[i]):0)
    if($('t'+i).textContent!==text)$('t'+i).textContent=text
    $('timer'+i).classList.toggle('finished',!!onGround)
    let et=waiting?L('Күту ','Wait ')+secs(trial.delay-elapsed,1):onGround?L('Қонды ✓','Landed ✓'):''
    if($('eta'+i).textContent!==et)$('eta'+i).textContent=et
  }
  let bob=quiet?0:Math.sin(t*2.06)*2.6
  if(flat){$('bot').style.transform='translateY('+bob+'px)'}
  else{
    boxes[0].y+=bob
    R.draw(boxes,quiet?1.5:t,talking,phase==='done'&&trial.win)
    boxes[0].y-=bob
  }
}
function tick(now){
  requestAnimationFrame(tick)
  if(dialog==='season'||document.hidden)return
  if(!needMeasure&&(now-lastTime<(phase==='flight'?12:flat?42:32)))return
  lastTime=now
  if(phase==='flight'){
    elapsed=Math.min(trial.end,Math.max(0,(now-origin)/1000))
    if(elapsed>=trial.end)finish()
  }
  position(phase==='paused'?frame:(frame=now/1000))
}
const pop=$('pop')
function closePop(){
  const prev=dialog
  dialog='';pop.classList.remove('season');$('content').replaceChildren()
  if(pop.open)pop.close()
  if(prev==='season'){needMeasure=true;if(audioStarted&&phase!=='paused')listen()}
  if(prev==='log'||prev==='summary'||prev==='help')hush()
}
function openPop(what){
  if(phase==='flight')pause()
  hush();dialog=what;pop.classList.toggle('season',what==='season')
  const p=$('content')
  if(what==='season'){
    $('popTitle').textContent=L('Тәпіш • 1–5 сериялар','Tapish • Episodes 1–5')
    song.pause()
    if(flat){
      p.innerHTML='<p>'+L('Алғашқы бес серияға WebGL 2 қажет. Оларды WebGL 2 қолдайтын браузерде аш. Ай зертханасын осы құрылғыда ойнай беруге болады.','The original episodes require WebGL 2. Gravity Lab works on this device.')+'</p><button id="backLab" class="dialogAction">'+svg('back')+L('Зертханаға оралу','Back to lab')+'</button>'
      $('backLab').onclick=closePop
    }else {
      p.innerHTML='<iframe title="Тәпіш • 1–5" src="season.html" allow="microphone \'self\'"></iframe>'
    }
  }else if(what==='help'){
    $('popTitle').textContent=L('Ай зертханасы','Gravity Lab')
    p.innerHTML='<h3>'+L('Үш тапсырма, үш жұлдыз','Three missions, three stars')+'</h3>'+
    '<p>'+L('1. Биіктікті таңда. Жерді, Айды немесе «Бірге» жауабын бас та, екі капсуланы жібер.','1. Set the height. Pick Earth, Moon or Together, then release both capsules.')+'</p>'+
    '<p>'+L('2. Биіктікті реттеп, Жердегі капсуланы шамамен 3 секундта қондыр.','2. Find the height that gives a 3-second fall on Earth.')+'</p>'+
    '<p>'+L('3. Ай мен Жердегі құлау уақыттарының айырмасын тап. Жер капсуласын сонша уақытқа кідірт.','3. Find the difference between the two fall times. Delay the Earth capsule by that amount.')+'</p>'+
    '<h3>'+L('Қалай есептеледі?','How it works')+'</h3><div class="formula">t = √(2h / g)</div><p>'+
    L('Капсулалар тыныштық күйінен түседі. Ауа кедергісі ескерілмейді. h — биіктік, g — еркін түсу үдеуі. Жерде ол 9,81 м/с², Айда 1,62 м/с². Биіктікті төрт есе арттырсаң, құлау уақыты екі есе ұзарады.','Both capsules fall from rest without air resistance. Height is h and gravity is g. Earth has 9.81 m/s² and the Moon has 1.62 m/s². Four times the height means twice the fall time.')+'</p><p>'+
    L('Әр көріністің масштабы биіктікке бейімделеді. Сағат модельдегі нақты секундтарды көрсетеді.','The view scales to fit the chosen height. Clocks show real seconds in the model.')+'</p><p>'+
    L('Болжам үшін 1, 2, 3 пернелерін, іске қосу үшін бос орын пернесін қолдан. Тәпішті түртсең, ол қазақша сөйлейді.','Use 1, 2, 3 to predict and Space to release. Tap the robot for Kazakh narration. All instructions are available in English.')+'</p>'
    if(stage>1){
      p.innerHTML+='<button id="restart" class="dialogAction">'+svg('reload')+L('Бірінші тапсырмадан бастау','Start again from mission 1')+'</button>'
    }
    p.innerHTML+='<h3>'+L('Тағы бір қызық дерек','One more discovery')+'</h3><p>'+L('Бір жерде, ауасыз кеңістікте, бірдей биіктіктен қатар жіберілген тас пен қауырсын бір мезетте қонады.','A stone and a feather released together from the same height in the same vacuum land at the same time.')+'</p><button id="hearFact" class="dialogAction">'+svg('speaker')+L('Деректі тыңдау','Hear Tapish in Kazakh')+'</button>'
    if($('restart'))$('restart').onclick=restart
    $('hearFact').onclick=()=>{muted=false;save('muted',false);audioIcon();say('fact')}
  }else{
    let final=what==='summary'
    $('popTitle').textContent=final?L('Үш жұлдыз сенікі!','Three stars earned!'):L('Құлау уақыты','Fall time')
    let head=final?'<p>'+L('Жердің тартылысы күштірек. Екі капсуланың құлау уақыты әртүрлі, бірақ кеш жіберу арқылы оларды қатар қондырдың!','Gravity is stronger on Earth. You made the capsules land together by delaying the faster one!')+'</p>':''
    let scale=Math.max(1,...log.map(l=>l.air[1]))
    head+='<div class="tab">'+names().map((n,i)=>'<span class="legend"><i></i>'+n+'</span>').join('')+'</div>'
    if(log.length===0)head+='<p>'+L('Капсулаларды жіберген соң, олардың қанша секундта құлағанын осында көресің.','Release the capsules to see their fall times here.')+'</p>'
    else head+='<p>'+L('Соңғы 12 тәжірибе. Ең жаңасы жоғарыда. Барлық жолақтың масштабы бірдей. Күту уақыты есепке кірмейді.','Up to 12 trials, newest first. All bars share one scale. Waiting time is excluded.')+'</p>'
    const entries=log.map(r=>'<div class="row"><small>'+L('Тапсырма ','Mission ')+Number(r.stage)+' &nbsp;·&nbsp; '+metres(Number(r.height))+(r.stage===3?' · '+L('Кідіріс ','Delay ')+secs(Number(r.delay),1)+' · '+L('Айырма ','Gap ')+secs(Math.abs(r.gap)):'')+'</small>'+names().map((n,i)=>'<div class="line"><span>'+n+'</span><section><i style="width:'+(100*r.air[i]/scale)+'%"></i></section><b>'+secs(Number(r.air[i]))+'</b></div>').join('')+'</div>').join('')
    p.innerHTML=head+(final?'<button class="dialogAction" id="newGame">'+svg('reload')+L('Қайта ойнау','Play again')+'</button>':'')+entries
    if(final)$('newGame').onclick=restart
    if(log.length)say(final?'finish':'log')
  }
  pop.showModal();pop.scrollTop=0
}
$('infoBtn').onclick=()=>openPop('help')
$('series').onclick=()=>openPop('season')
$('logBtn').onclick=()=>openPop('log')
$('dismiss').onclick=closePop
pop.oncancel=e=>{e.preventDefault();closePop()}
pop.onclick=e=>{if(e.target===pop&&e.clientX<pop.getBoundingClientRect().left)closePop()}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(phase==='flight')pause();hush();song.pause()}
  else if(audioStarted&&phase!=='paused')listen()
})
addEventListener('keydown',e=>{
  if(e.repeat||dialog||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.key==='Escape'&&phase==='flight'){pause();return}
  if(stage===1&&phase==='ready'&&['1','2','3'].includes(e.key)){select(Number(e.key)-1);$('launch').focus({preventScroll:true});return}
  if(e.code==='Space'&&(e.target.tagName!=='BUTTON'||e.target.classList.contains('opt'))){e.preventDefault();action()}
})
new ResizeObserver(resize).observe(arena)
window.addEventListener('resize',resize)
update();resize();position(1.65);requestAnimationFrame(tick)

