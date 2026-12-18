import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import media from './bundle.json'
import lines from './lines.json'
const $=s=>document.getElementById(s),pi=Math.PI,sin=Math.sin,cos=Math.cos,sat=(x,a=0,b=1)=>Math.min(b,Math.max(x,a)),smooth=x=>sat(x)**2*(3-2*sat(x)),mix=(a,b,t)=>a+(b-a)*t,vec=(...a)=>new T.Vector3(...a)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,4.5,-4.5,.05,160),renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',canvas:$('view')})
renderer.outputColorSpace=T.SRGBColorSpace
let W=16,H=9,mobile=false,seed=411,tm=0,mode='home',phase=0,stage=0,paused=false,record=false,elapsed=0,startT=0,stageT=0,stepT=0,speech=-1,voiceT=0,voiceEnd=0,avatar='t',sceneLab=false,help=false,token=0
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const C={ink:0x242243,night:0x172044,face:0x102341,orange:0xff7324,peach:0xff9476,red:0xff3c4e,cream:0xfff2db,ivory:0xfffbef,yellow:0xffcb24,teal:0x03cece,blue:0x4099eb,eye:0x65ffed,pink:0xff89a1,ear:0xf37288,green:0x8bd743,grass:0x6bc538,leaf:0x228764,deep:0x0f7380,brown:0x854035}
const G=(p,x=0,y=0,z=0)=>{let a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
const cache=new Map(),matcache=new Map()
function mat(k,flat=false){let id=String(k)+(flat?'f':'m');if(!matcache.has(id))matcache.set(id,flat?new T.MeshBasicMaterial({color:k}):new T.MeshPhongMaterial({color:k,shininess:34,specular:0x222322}));return matcache.get(id)}
function geometry(id,fn){if(!cache.has(id))cache.set(id,fn());return cache.get(id)}
function put(p,g,m,x,y,z){let a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);return a}
function ball(p,k,x,y,z,w,h=w,d=w,flat=false){let a=put(p,w<.18?geometry('sps',()=>new T.SphereGeometry(1,9,6)):geometry('sp',()=>new T.SphereGeometry(1,20,14)),mat(k,flat),x,y,z);a.scale.set(w,h,d);return a}
function box(p,k,x,y,z,w,h,d,rd=0,flat=false){let geo=rd?geometry('b'+[w,h,d,rd],()=>new RoundedBoxGeometry(w,h,d,rd>.27?3:1,rd)):geometry('cube',()=>new T.BoxGeometry());let a=put(p,geo,mat(k,flat),x,y,z);if(!rd)a.scale.set(w,h,d);return a}
function cyl(p,k,x,y,z,r,h,r2=r,flat=false){let g=geometry('cy'+[r,h,r2],()=>new T.CylinderGeometry(r,r2,h,24));return put(p,g,mat(k,flat),x,y,z)}
function ring(p,k,x,y,z,r,w,flat=false){return put(p,geometry('r'+[r,w],()=>new T.TorusGeometry(r,w,9,36)),mat(k,flat),x,y,z)}
function rod(p,k,from,to,r){let a=vec(...from),b=vec(...to),d=b.clone().sub(a),v=cyl(p,k,...a.lerp(b,.5).toArray(),r,d.length());v.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());return v}
function arc(p,k,pts,r){let a=new T.CatmullRomCurve3(pts.map(q=>vec(...q)));return put(p,new T.TubeGeometry(a,14,r,8,false),mat(k),0,0,0)}
function tex(w,h,fun){let el=document.createElement('canvas');el.width=w;el.height=h;fun(el.getContext('2d'),w,h);let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t}
function plane(p,map,x,y,z,w,h){let m=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});return put(p,new T.PlaneGeometry(w,h),m,x,y,z)}
const blob=tex(128,128,(c,w,h)=>{let g=c.createRadialGradient(64,64,1,64,64,63);g.addColorStop(0,'#21173999');g.addColorStop(.59,'#22153955');g.addColorStop(1,'#14092800');c.fillStyle=g;c.fillRect(0,0,w,h)})
function sh(p,x,y,z,w,h,amount=.5){let a=plane(p,blob,x,y,z,w,h);a.rotation.x=-pi/2;a.material.opacity=amount;return a}
const multi=[new T.MeshPhongMaterial({vertexColors:true,shininess:35,specular:0x191727}),new T.MeshBasicMaterial({vertexColors:true})]
function compact(p){let bins=[[],[]]
for(let a of [...p.children]){if(!a.isMesh||a.material.map||a.material.transparent||a.material.vertexColors)continue
 let geo=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone();a.updateMatrix();geo.applyMatrix4(a.matrix);let color=a.material.color,v=new Float32Array(geo.attributes.position.count*3)
 for(let i=0;i<v.length;i+=3)color.toArray(v,i)
 geo.setAttribute('color',new T.BufferAttribute(v,3));bins[a.material.isMeshBasicMaterial?1:0].push(geo);p.remove(a)}
bins.forEach((bin,i)=>{if(bin.length){put(p,mergeGeometries(bin),multi[i],0,0,0);bin.forEach(g=>g.dispose())}});return p}
const sky=tex(16,1024,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);for(let [n,k] of [[0,'#269bea'],[.37,'#71d8ff'],[.68,'#ffefb6'],[1,'#ffe0a9']])g.addColorStop(n,k);c.fillStyle=g;c.fillRect(0,0,w,h)})
const farm=G(scene),lab=G(scene),cast=G(scene),field=G(farm),props=G(lab)
const sun=new T.DirectionalLight(0xfff0ce,1.94);sun.position.set(-6,12,8);scene.add(sun)
const rim=new T.DirectionalLight(0xfff3dd,2.1);rim.position.set(4,6,-5);scene.add(rim)
const fill=new T.HemisphereLight(0xfff9fa,0xffd5e1,1.61);scene.add(fill)
const signs=[]
function mark(p,s,x,y,z,w,h,bg,fg){let a=plane(p,tex(640,144,(c,w,h)=>{c.fillStyle=bg;c.beginPath();c.roundRect(0,0,w,h,28);c.fill();c.font='bold 76px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.fillText(s,w/2,77,w-40)}),x,y,z,w,h);signs.push(a);return a}
function star(p,x,y,z,size,col=C.yellow){let shape=new T.Shape()
 for(let i=0;i<10;i++){let a=pi/2+i*pi/5,d=i%2?.48:1;shape[i?'lineTo':'moveTo'](cos(a)*d,sin(a)*d)}
 shape.closePath();let g=geometry('star',()=>new T.ExtrudeGeometry(shape,{depth:.23,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.075,bevelThickness:.06}))
 let a=put(p,g,mat(col),x,y,z);a.scale.setScalar(size);return a}
function robot(){
 let p=G(cast),body=G(p),head=G(p,0,.64,0),eyes=[],arms=[],feet=[]
 box(body,C.night,0,-.16,0,.52,.74,.56,.16)
 box(body,C.orange,0,-.59,0,1.31,1.14,.98,.37)
 box(body,C.cream,0,-.6,.43,1.04,.77,.28,.13)
 box(body,C.night,0,-.56,.586,.77,.43,.12,.06)
 for(let j=0;j<4;j++)box(body,j==3?C.yellow:C.eye,-.225+j*.15,-.56,.664,.093,.245,.02,0,true)
 box(head,C.orange,0,0,0,2.49,1.94,1.7,.57)
 box(head,C.yellow,0,.01,.215,2.39,1.82,1.53,.55)
 box(head,C.cream,0,.01,.42,2.32,1.75,1.28,.48)
 box(head,C.ink,0,.0,.675,2.17,1.58,.94,.41)
 box(head,C.face,0,0,.85,2.07,1.45,.65,.3,true)
 let spring=G(head,0,.88,0)
 cyl(spring,C.ink,0,.29,0,.041,.65);cyl(spring,C.teal,0,.09,0,.175,.2,.2)
 ball(spring,C.red,0,.68,0,.19);ball(spring,C.cream,-.06,.75,.15,.046)
 for(let d of [-1,1]){
 cyl(head,C.ink,1.22*d,0,0,.45,.23).rotation.z=pi/2
 cyl(head,C.teal,1.34*d,0,0,.37,.21).rotation.z=pi/2
 cyl(head,C.yellow,1.46*d,0,0,.21,.08).rotation.z=pi/2
 let e=G(head,d*.445,.145,1.2);ball(e,C.eye,0,0,0,.139,.254,.044,true);ball(e,0xffffff,-.027,.11,.042,.049,.07,.025,true);eyes.push(e)
 for(let j=0;j<3;j++)ball(head,0xff8580,d*(.49+.085*j),-.196,1.195,.018,.054,.018,true).rotation.z=-.35
 let arm=G(p,d*.68,-.33,0);ball(arm,C.ink,0,0,0,.225);cyl(arm,C.teal,0,-.35,0,.14,.53);for(let q=0;q<3;q++)cyl(arm,C.ink,0,-.2-.115*q,0,.15,.045)
 ball(arm,C.orange,0,-.69,0,.25,.33,.25);cyl(arm,C.yellow,0,-.75,0,.265,.14);box(arm,C.night,0,-1.02,0,.39,.39,.39,.16);ball(arm,C.night,-d*.2,-.97,.055,.11,.145,.14)
 for(let k of [-1,0,1])ball(arm,C.night,k*.12,-1.165,.062,.078,.127,.114)
 arms.push(compact(arm))
 let foot=G(p,d*.34,-1.02,0);cyl(foot,C.night,0,-.21,0,.149,.4);box(foot,C.teal,0,-.485,.08,.55,.43,.74,.19);box(foot,C.ink,0,-.625,.08,.55,.17,.76,.08);feet.push(compact(foot))
 }
 let smile=arc(head,C.eye,[[-.185,-.19,1.2],[0,-.284,1.205],[.185,-.19,1.2]],.039)
 smile.material=mat(C.eye,true);let mouth=G(head,0,-.265,1.216);ball(mouth,C.eye,0,0,0,.185,.15,.028,true);ball(mouth,0x085675,0,0,.022,.142,.106,.021,true)
 let faceSmile=G(head);faceSmile.add(smile)
 compact(head);compact(body);compact(spring)
 return {p,head,spring,eyes,arms,feet,mouth,faceSmile}
}
const bot=robot()
function cow(i){
 let milk=[0xfff8e8,0xc67941,0xfff5e6][i],spot=[0x3d3142,0x6a3726,0x9a4c29][i],snout=0xff9d9d,scarf=[0xff454c,0x00c5ae,0x9251f5][i],p=G(cast),head=G(p,-.13,.36,.59),eyes=[],ears=[],legs=[],body=G(p)
 ball(body,milk,0,0,-.22,.98,.88,1.23)
 ball(body,spot,.77,.19,-.45,.23,.52,.65);ball(body,spot,-.75,.33,-.54,.258,.45,.51);ball(body,spot,0,.72,-.62,.57,.16,.58)
 ball(body,snout,.06,-.66,-.59,.39,.26,.45)
 let tail=G(p,0,.05,-1.28);arc(tail,spot,[[0,0,0],[.77,-.08,-.4],[1.25,.37,-.29],[1.44,.32,-.18]],.054)
 ball(tail,spot,1.48,.28,-.18,.124,.216,.124).rotation.z=.7
 for(let d of [-1,1])for(let h of [-1,1]){
 let f=G(p,d*.56,-.47,h*.64-.22)
 cyl(f,milk,0,-.26,0,.226,.55,.174);ball(f,milk,0,-.49,0,.175,.166,.18)
 box(f,spot,0,-.625,.035,.4,.29,.44,.13);legs.push(compact(f))
 }
 ball(head,milk,0,.08,0,1.02,1.01,.93)
 ball(head,spot,.412,.38,.601,.47,.54,.295).rotation.z=.13
 for(let d of [-1,1]){
 let ear=G(head,d*.8,.56,0);ball(ear,spot,.355*d,0,0,.51,.246,.22);ball(ear,snout,.401*d,.006,.102,.354,.161,.14);ears.push(compact(ear))
 let horn=G(head,d*.626,.804,-.03);cyl(horn,0xffd698,0,.16,0,.072,.44,.19);ball(horn,0xffe5b2,0,.373,0,.073);horn.rotation.z=-d*.38;compact(horn)
 let eye=G(head,.413*d,.293,.794)
 ball(eye,0xfffcf3,0,0,0,.242,.299,.163)
 ball(eye,0x39253c,-.022*d,-.015,.121,.171,.224,.11)
 ball(eye,0x170f25,-.024*d,.01,.166,.131,.172,.095)
 ball(eye,0xffffff,-.068,.082,.252,.054,.063,.017,true)
 ball(eye,0xffffff,.041,-.049,.253,.022,.024,.02,true)
 eyes.push(compact(eye))
 let brow=G(head,d*.416,.677,.686);ball(brow,spot,0,0,0,.151,.046,.096).rotation.z=-.19*d
 }
 ball(head,snout,0,-.244,.804,.793,.479,.46)
 for(let d of [-1,1]){ball(head,0x9c4e57,d*.335,-.148,1.196,.084,.104,.04).rotation.z=-d*.44;ball(head,0xffc3c4,d*.56,-.281,1.12,.1,.05,.025)}
 let mouth=G(head,0,-.439,1.193);ball(mouth,0x6b243b,0,0,0,.195,.145,.044);ball(mouth,0xf85a76,0,-.06,.031,.13,.073,.02)
 let smile=G(head);arc(smile,0x863e47,[[-.18,-.42,1.211],[0,-.49,1.21],[.18,-.42,1.211]],.026)
 let tuft=G(head,0,1,.23)
 for(let m=-1;m<=1;m++){ball(tuft,i==1?spot:milk,m*.17,.042,.04,.147,.231,.256).rotation.z=-.42+m*.13}
 ring(head,scarf,0,-.739,-.04,.647,.104).rotation.x=pi/2
 cyl(head,C.yellow,0,-.949,.58,.119,.245,.209);ball(head,0xba6023,0,-1.079,.58,.064)
 if(i===2){for(let k of [-1,1])ball(head,scarf,.49+k*.16,1.055,.475,.203,.16,.129).rotation.z=k*.44;ball(head,C.peach,.49,1.044,.55,.101)}
 compact(head);compact(body);compact(tuft);compact(tail)
 return {p,head,eyes,legs,tail,ears,mouth,smile}
}
let cows=[0,1,2].map(cow)
function actBot(t,m,wave,point,shock){
 let blink=(t%3.68<.118)?.085:1
 bot.eyes.forEach((e,i)=>{e.scale.y=blink*(shock?1.19:1);e.position.x=(i-.5)*.89+.07*sin(t*1.53);e.position.y=.154+(shock?.06:0)})
 bot.spring.rotation.z=.22*sin(t*5);bot.head.rotation.z=.056*sin(t*2.5)+(shock?.16:0);bot.head.rotation.y=.1*sin(t*2.2)+point*.39;bot.head.rotation.x=.06*sin(t*4)+point*.29
 bot.arms[0].rotation.z=wave?-2.05+.21*sin(t*10):shock?-2.03:-.31+.2*sin(t*3.1)
 bot.arms[1].rotation.z=shock?2.05:.31+point*.89+.12*sin(t*3.4)
 bot.arms[1].rotation.x=point*(-.78);bot.arms[0].rotation.x=wave?-.57:-.26*Math.abs(sin(t*2))
 bot.feet.forEach((f,id)=>f.rotation.x=.16*sin(t*4+id*pi))
 bot.faceSmile.visible=!m&&!shock;bot.mouth.visible=!bot.faceSmile.visible
 bot.mouth.scale.set(shock?.79:1,m?.35+.87*Math.abs(sin(t*15)):(shock?1.49:.1),1)
}
function actCow(c,t,m,flies=1){
 c.legs.forEach((v,j)=>{v.rotation.x=flies*(.56*sin(t*4+j*1.89)+.13);v.rotation.z=flies*(j<2?-.49:.49)})
 c.eyes.forEach((v,j)=>{v.scale.y=t%4.01<.144?.06:1;c.ears[j].rotation.z=(j-.5)*(.35+.43*sin(t*3.4))})
 c.head.rotation.z=.089*sin(t*2);c.head.rotation.y=-c.p.rotation.y*.58+.05*sin(t*1.8);c.tail.rotation.y=.68*sin(4*t)
 c.mouth.visible=m;c.smile.visible=!m;c.mouth.scale.y=.41+.83*Math.abs(sin(t*11))
}
function tree(g,x,y,z,s,kind=0){
 let bark=0xa65541
 rod(g,bark,[x,y,z],[x,y+2*s,z],.17*s)
 rod(g,bark,[x,y+1*s,z],[x+.67*s,y+1.7*s,z],.097*s)
 for(let [a,b,c,q,k] of [[.66,1.94,0,.78,0x269c76],[-.61,2,.12,.76,0x35b36b],[0,2.6,0,.97,0x51bd55],[.31,2.21,.31,.63,0x62ca4e]])ball(g,kind?0x319b81:k,x+s*a,y+b*s,z+s*c,s*q,q*s*1.12,q*s)
}
function makeFarm(){
 let g=G(field)
 box(g,0x8edc55,0,-.77,18,85,1.5,84)
 for(let j=-5;j<=5;j++){
 let x=j*4.3,h=3+rand()*3.75
 cyl(g,j%3==0?0x499fbb:0x60b4c0,x,h*.5-1.2,-23,.45,h,4+rand()*2)
 cyl(g,0xe0fbff,x,h*.87-1.03,-23,.2,h*.27,1.43)
 ball(g,0x6cbf75,x,0,-16,6,2.2+rand()*1.55,5)
 ball(g,0x93d953,x-1,-.65,-11,6.3,2.02+rand()*1.1,4)
 }
 for(let j=0;j<13;j++){
 let x=(j%7-3)*6+rand(),y=(j<7?5.65:3.65)+rand()*2.9,z=-12-rand()*7
 for(let k of [-1,0,1])ball(g,k==0?0xfffbef:0xf0f8ff,x+k*1.1,y+(k==0?.28:0),z,1.32,k===0?.99:.54,.75,true)
 }
 for(let k of [-1,1]){
 tree(g,k*8.8,.05,-4,1.41)
 tree(g,k*10.8,.04,-3,.86)
 tree(g,k*6.98,.01,-8,1.04)
 tree(g,k*1.74,-.3,-10,.66,1)
 }
 for(let j=-10;j<=10;j++){
 let x=1.6*j
 box(g,0xf6d797,x,.49,-4.2,.18,1.09,.19)
 box(g,0xfff3c9,x,.98,-4.2,.21,.18,.21)
 for(let y of [.36,.76])box(g,0xf9d497,x,y,-4.28,1.65,.135,.09)
 }
 // Wooden barn, pale trim and crossed stable doors.
 let barn=G(field,-5.46,.08,-7.3);barn.rotation.y=.33
 box(barn,0xec5940,0,1.22,0,3.89,2.42,2.9)
 for(let y=0;y<12;y++)box(barn,0xe94c3a,0,2.38+.1*y,0,3.8-.289*y,.12,2.87)
 for(let i of [-1,1]){
 box(barn,0x36446a,i*1.1,2.96,0,2.74,.23,3.52).rotation.z=-i*.52
 box(barn,0xfff1bb,i*1.1,2.93,1.74,2.75,.19,.1).rotation.z=-i*.52
 box(barn,C.cream,i*1.85,1.18,1.45,.17,2.35,.14)
 box(barn,0xbc3832,.48*i,.86,1.49,.96,1.72,.115)
 box(barn,C.cream,i*.98,.87,1.54,.119,1.78,.115)
 box(barn,C.cream,0,.9,1.59,.115,2.44,.08).rotation.z=i*.84}
 box(barn,C.cream,0,1.81,1.57,2.19,.17,.16)
 box(barn,C.cream,0,2.52,1.5,.8,.75,.12);box(barn,C.night,0,2.53,1.57,.57,.54,.08)
 compact(barn)
 for(let j=0;j<106;j++){
 let x=rand()*24-12,z=rand()*10-4.2
 if(Math.abs(x)<3&&Math.abs(z)<2.3)continue
 let k=rand(),q=.075+.092*rand()
 if(k<.62){ball(g,0x54b242,x,.078,z,.073,.185,.057).rotation.z=.4;ball(g,0x5bbc49,x+.12,.088,z,.07,.15,.06).rotation.z=-.38}
 else {ball(g,k>.84?C.yellow:0xfff7ce,x,.16,z,q,q*.91,q);ball(g,k>.84?0xf36839:C.yellow,x,.16,z+q*.93,q*.55)}
 }
 let mill=G(field,5.33,0,-8.4);cyl(mill,0xffe4af,0,1.81,0,.74,3.72,1.29)
 cyl(mill,0xf34c4d,0,4.06,0,.124,1.36,1.16)
 cyl(mill,C.brown,0,3.43,0,1.1,.24);box(mill,0x89444b,0,.61,1.17,.61,1.33,.21,.08)
 let spin=G(mill,0,3.31,1.08)
 for(let i=0;i<4;i++){
 let a=G(spin);a.rotation.z=i*pi/2;box(a,0xa25939,0,1.23,0,.12,2.5,.125)
 box(a,0xfff1ce,.26,1.51,0,.54,1.9,.13,.045)
 for(let q=0;q<3;q++)box(a,0xf3794f,.27,2.25-q*.54,.085,.51,.094,.07)
 compact(a)}
 ball(spin,C.yellow,0,0,.09,.258)
 compact(mill)
 compact(g);return spin
}
const rotor=makeFarm()
const shadowCows=cows.map(()=>sh(farm,0,0,0,3.8,2.36,.48)),shadowBot=sh(farm,0,0,0,2,2,.36)
const cart=G(farm),hay=G(cart)
box(hay,0xb86537,0,.27,0,3.5,.32,2.1,.14)
box(hay,0xf9aa26,0,.55,0,3.28,.56,1.94,.22)
for(let d of [-1,1]){
 box(hay,0xbb7a29,d*1.05,.56,0,.125,.59,2.01,.05)
 cyl(hay,0x63334b,d*1.04,.28,1.09,.275,.18).rotation.x=pi/2
 cyl(hay,C.yellow,d*1.04,.28,1.21,.145,.065).rotation.x=pi/2
}
for(let j=0;j<30;j++){let x=rand()*3-1.5,z=rand()*1.61-.8;ball(hay,j%3?0xffcb36:0xffe56f,x,.77,z,.25+rand()*.23,.152+rand()*.063,.238)}
for(let j=-1;j<=1;j++){
 for(let k of [-1,1])box(hay,0x944332,j*.58+k*.104,.55,1.008,.098,.32,.048).rotation.z=-k*.83
}
compact(hay);sh(cart,0,.034,.4,5,3,.52)
const target=ring(cart,C.yellow,0,.05,.2,1.81,.06,true);target.rotation.x=pi/2
const aura=ring(farm,0xffffae,0,0,0,1.36,.055,true);aura.rotation.x=pi/2
const aim=G(farm)
for(let j=0;j<8;j++)ball(aim,0xffffff,0,j/8,0,.058,.017,.058,true)
const gifts=[0,1,2].map(()=>{let g=G(farm);star(g,0,0,0,.289);ball(g,0xffffed,-.048,.102,.065,.06,.056,.039,true);ring(g,0xfff5ad,0,0,0,.414,.016,true);return g})
function labSetup(){
 let g=G(lab)
 box(g,0x63bed0,0,1,-7,46,30,.5)
 for(let x=-14;x<=14;x+=2.55)box(g,0x3b9faf,x,0,-6.62,.047,24,.07)
 box(g,0x365383,0,-1,-6.47,40,.35,.15)
 box(g,0x34567e,0,-4,11,52,.3,53)
 for(let h of [-1,1]){
 ring(g,0x305181,h*5.28,1.08,-6.46,2.68,.24)
 ring(g,C.cream,h*5.28,1.08,-6.41,2.42,.16)
 cyl(g,0x8edffb,h*5.28,1.08,-6.43,2.38,.04,2.38,true).rotation.x=pi/2
 ball(g,0xffffff,h*5.66,1.26,-6.3,1.28,.45,.13,true);ball(g,0xffffff,h*5.62,1.61,-6.31,.69,.41,.17,true)
 for(let j=0;j<8;j++)ball(g,C.cream,h*5.28+cos(pi*j/4)*2.69,1.08+sin(pi*j/4)*2.69,-6.18,.08)
 box(g,0x23476f,h*3.53,0,-4,.29,16,.44)
 for(let q=0;q<3;q++)box(g,C.yellow,h*3.53,2.96-q*3.4,-4,.48,.33,.58)
 box(g,0x3f517b,h*5.38,-.51,-2,3.39,.32,1.31,.12)
 for(let j=0;j<4;j++){
 let k=[C.pink,C.teal,C.yellow,0xb278fd][j],x=h*(4.16+j*.76),y=.98+rand()
 cyl(g,C.cream,x,-.35+y/2,-1.99,.263,y)
 cyl(g,k,x,-.28+y*.28,-1.95,.28,y*.56)
 cyl(g,C.ink,x,-.23+y,-1.99,.302,.15)
 ball(g,k,x,.17+y,-1.99,.1)
 }
 }
 box(g,0x2c4d79,0,1.22,-5.1,5.31,3.98,.5,.22)
 box(g,0x133055,0,1.22,-4.78,4.92,3.56,.29,.14)
 for(let y=0;y<6;y++)box(g,0x265176,0,y*.59,-4.59,4.8,.028,.018)
 for(let x=0;x<9;x++)box(g,0x265176,-2.24+x*.56,1.24,-4.59,.025,3.44,.014)
 for(let j=0;j<17;j++)rod(g,C.teal,[-2.2+j*.26,1.33+.55*sin(j),-4.49],[-2.2+(j+1)*.26,1.33+.55*sin(j+1),-4.49],.052)
 for(let j=0;j<3;j++){let x=j*3-3;box(g,0x233a5a,x,5,-2,2.1,.39,1.3,.17);box(g,0xfff3af,x,4.77,-2,1.9,.13,1.18,.05,true);cyl(g,C.ink,x,6.3,-2,.05,2.65)}
 compact(g)
}
labSetup()
let buttonBox=G(lab),red=G(buttonBox),green=G(lab),ped=G(buttonBox)
box(ped,0x344261,0,-1.33,0,3.66,2.68,2.38,.26);box(ped,C.cream,0,-.22,0,3.82,.49,2.57,.2)
for(let j=0;j<5;j++)box(ped,C.teal,-1.19+j*.23,-1.61,1.198,.108,.32,.04,0,true)
cyl(ped,C.yellow,0,.08,0,1.11,.23)
cyl(ped,C.ink,0,.23,0,.92,.23)
cyl(red,0xd92046,0,.405,0,.79,.293);ball(red,0xff3244,0,.552,0,.795,.252,.795)
ball(red,0xffac89,-.34,.749,.27,.165,.022,.078)
mark(ped,'БАСПА!',0,-.865,1.202,2.61,.62,'#ffce2d','#41233e')
compact(ped);compact(red)
cyl(green,C.ink,0,0,0,.85,.25);ball(green,0x46e969,0,.235,0,.725,.315,.74)
cyl(green,0x535184,0,-1.51,0,.65,2.9);compact(green)
const debris=Array.from({length:27},(_,i)=>{let a=G(scene);let k=[0xff5d43,0x5cfad6,0xffdb35,0xac67f6,0xffeb9c][i%5]
 if(i%4)box(a,k,0,0,0,.128,.28,.07);else star(a,0,0,0,.19,k)
 a.userData={x:rand()*2-1,y:rand()};return a})
let worlds=[farm,lab]
function chooseLab(flag){sceneLab=flag;farm.visible=!flag;lab.visible=flag;scene.background=flag?new T.Color(0x26577d):sky;scene.fog=flag?null:new T.Fog(0xb0e9fd,65,92)}
function size(){
 mobile=innerWidth/innerHeight<1.12
 cam.aspect=innerWidth/innerHeight
 if(mobile){W=9.2;H=Math.max(10.1,W/cam.aspect);W=H*cam.aspect}
 else{H=Math.max(9,14.2/cam.aspect);W=H*cam.aspect}
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,1480/Math.max(innerWidth,innerHeight)));renderer.setSize(innerWidth,innerHeight,false)
}
function camera(cx=0,cy=0,zoom=1,angle=0,tilt=.14){
 let w=W*.5/zoom,h=H*.5/zoom
 Object.assign(cam,{left:-w,right:w,top:h,bottom:-h});cam.updateProjectionMatrix()
 cam.position.set(cx+59*sin(angle)*cos(tilt),cy+59*sin(tilt),59*cos(angle)*cos(tilt));cam.lookAt(cx,cy,0);cam.updateMatrixWorld()
}
addEventListener('resize',size);size()
// Soundtrack and dialogue run entirely from the embedded MP3 clips.
let ac,master,music,muted=false,track='',loop,voice,decoded={},musicId=0,fxId=0
function unlock(){
 try{
 if(!ac){
 ac=new (window.AudioContext||window.webkitAudioContext)()
 master=ac.createGain();master.connect(ac.destination);master.gain.value=muted?0:.94
 music=ac.createGain();music.connect(master);music.gain.value=.22
 Object.keys(media).forEach(n=>Object.defineProperty(decoded,n,{configurable:true,enumerable:true,get:()=>{let u=Uint8Array.from(atob(media[n][0].split(',')[1]),a=>a.charCodeAt(0)),p=ac.decodeAudioData(u.buffer).catch(()=>null);Object.defineProperty(decoded,n,{configurable:true,value:p});return p}}))
 }
 ac.resume().catch(()=>{})
 }catch(e){}
}
function source(buf,dst,v,repeat=false){
 let a=ac.createBufferSource(),g=ac.createGain();a.buffer=buf;a.loop=repeat;a.connect(g);g.gain.value=v;g.connect(dst);a.start();return a
}
function sound(id,v=.67,rate=1){
 let f=fxId
 if(decoded[id])decoded[id].then(buf=>{if(buf&&f===fxId){let s=source(buf,master,v);s.playbackRate.value=rate}})
}
function song(n){
 if(track===n)return
 track=n;let b=++musicId;loop?.stop();loop=null
 if(n&&decoded[n])decoded[n].then(buf=>{if(buf&&b===musicId)loop=source(buf,music,1,true)})
}
function volume(v){if(music)music.gain.setTargetAtTime(v,ac.currentTime,.12)}
function hush(){token++;speech=-1;voice?.stop();voice=null;volume(.34);$('speech').hidden=true}
function say(n){
 hush();let k=token;speech=n;voiceT=tm;voiceEnd=tm+media[n][1]+.19
 avatar=roles[n]
 let el=$('speech');el.hidden=false;el.className=mode==='play'||active()?'play':''
 el.innerHTML='<b style="background:'+(({c:'#ffb5b6',C:'#ffb5b6',a:'#88edcf',m:'#d9afff',r:'#ffed87',b:'#a6dbff',e:'#86e9ff'})[avatar]||'#ffab41')+'">'+who[avatar]+'</b>'+lines[n]
 volume(.135)
 if(decoded[n])decoded[n].then(buf=>{if(buf&&k===token)voice=source(buf,master,1)})
}
const icons={go:'M6 3L21 12 6 21Z',sound:'M2 9H6L12 4V20L6 15H2ZM14 8Q18 12 14 16L15.5 17.5Q21 12 15.5 6.5ZM17 5Q24 12 17 19L18.5 20.5Q27 12 18.5 3.5Z',mute:'M2 9H6L12 4V20L6 15H2ZM14 9L15.5 7.5 18.5 10.5 21.5 7.5 23 9 20 12 23 15 21.5 16.5 18.5 13.5 15.5 16.5 14 15 17 12Z',pause:'M5 4H10V20H5ZM14 4H19V20H14Z',right:'M2 10H14L9 5 12 2 22 12 12 22 9 19 14 14H2Z',left:'M22 10H10L15 5 12 2 2 12 12 22 15 19 10 14H22Z',down:'M10 2H14V14L19 9 22 12 12 22 2 12 5 9 10 14Z',star:'M12 1L15.3 8 23 9 17.45 14.45 18.8 22 12 18.4 5.2 22 6.55 14.45 1 9 8.7 8Z'}
const icon=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'
const panel=$('panel'),speechbox=$('speech'),bar=$('bar')
let keys=new Set(),held={},press=n=>keys.has(n)||Object.values(held).includes(n)
function release(){keys.clear();held={};document.querySelectorAll('.pushed').forEach(x=>x.classList.remove('pushed'))}
function buttons(){
 bar.innerHTML='<button aria-label="'+(muted?'Дыбысты қосу':'Дыбысты өшіру')+'" id="mute">'+icon(muted?'mute':'sound')+'</button>'+(mode==='home'||mode==='done'?'':'<button id="pause" aria-label="Кідірту">'+icon('pause')+'</button>')
 $('mute').onclick=()=>{unlock();muted=!muted;master&&(master.gain.value=muted?0:.94);buttons();if(!muted&&mode==='home')sound('bling')}
 if($('pause'))$('pause').onclick=()=>overlay(false)
}
function resume(){
 if(!paused)return
 $('overlay')?.remove();paused=false;bar.hidden=false;last=performance.now();speechbox.hidden=speech<0
 if(mode!=='home')unlock()
}
function overlay(info){
 if(paused)return
 paused=true;micOff();release();ac?.suspend();speechbox.hidden=true;bar.hidden=true
 let d=document.createElement('div');d.id='overlay';d.style.cssText='z-index:12;position:fixed;pointer-events:auto';d.className='middle'
 d.innerHTML='<div class=card><h2>'+(info?'Қалай ойнаймын?':'Үзіліс')+'</h2><p>'+hints[ep]+'</p><div class=row><button id=cont class=hot>'+(info?'Түсіндім':'Жалғастыру')+'</button>'+(info?'':'<button id=reset>Басты бет</button>')+'</div>'+(info?'<p class=small>OTYRAR TECH · Тәпіш · 1-маусым<br>Синтезделген қазақша дауыс<br><a target=_blank rel=noopener href="https://github.com/IS2AI/Kazakh_TTS">ISSAI KazakhTTS</a> · <a target=_blank rel=noopener href="https://huggingface.co/rhasspy/piper-voices/tree/main/kk/kk_KZ/issai/high">Piper</a> · <a target=_blank rel=noopener href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a><br>Дауыс биіктігі мен қарқыны өзгертілді.<br>Three.js · Nunito · Montserrat</p>':'')+'</div>'
 document.body.append(d);$('cont').onclick=resume
 if($('reset'))$('reset').onclick=()=>{resume();home()}
}
const names=['Ақмаңдай','Қоңыр','Алақай']
let sceneT=0,wait=0,cue=-1,flash=0,score=0,success=false
function change(m,l=false){
 if(ep!==2||m!=='mission')micOff()
 heldAt=demo=-1;callback=null;seq=[]
 $('view').style.pointerEvents=m==='mission'&&ep===5?'auto':'none'

 hush();mode=m;release();chooseLab(l);sceneT=tm;cue=-1;panel.innerHTML='';$('wash').hidden=m!=='home';$('bug').hidden=m!=='home';buttons()
}

function start(){unlock();score=0;change('intro',true);song('lab');skipButton();wait=tm+.45}
function skipButton(){
 panel.innerHTML='<button id=skip class=cross>Өткізу ›</button>'
 $('skip').onclick=()=>{flash=.35;if(['intro','button','hit','air'].includes(mode))level(0);else finish()}
}
function nextLine(id){cue=id;say(id);wait=voiceEnd+.28}
function hit(){
 if(mode!=='button')return
 change('hit',true);skipButton();wait=tm+1.24;cue=0
}
function cut(){
 let d=tm-sceneT
 if(mode==='hit'||mode==='green'){
 if(d>.45&&cue===0){sound('puff');sound('woosh',.47);flash=1;cue=1}
 }
 if(tm<wait)return
 switch(mode){
 case 'intro':
 if(cue<3)nextLine(cue+1)
 else{
 change('button',true);skipButton()
 panel.insertAdjacentHTML('beforeend','<div class=press><button class="danger" id=red>Қызыл батырманы бас</button></div>')
 $('red').onclick=hit;$('view').style.pointerEvents='auto'
 wait=tm+7
 }break
 case 'button':hit();break
 case 'hit':change('air');song('farm');sound('moo',.57);flash=.84;skipButton();wait=tm+.94;break
 case 'air':if(cue<7)nextLine(Math.max(4,cue+1));else level(0);break
 case 'thanks':if(cue<18)nextLine(Math.max(17,cue+1))
 else {change('return',true);skipButton();song('lab');flash=.65;wait=tm+.4}break
 case 'return':if(cue<21)nextLine(Math.max(19,cue+1))
 else {change('green',true);skipButton();cue=0;wait=tm+1.03}break
 case 'green':change('joke');skipButton();sound('moo',.49,1.63);flash=1;wait=tm+.64;break
 case 'joke':if(cue<23)nextLine(Math.max(22,cue+1));else finish();break
 }
}
$('view').onclick=()=>{if(!paused)hit()}

let landingVoice=0,botSide=0;let x=0,vx=0,v=0,h=5,bx=0,stay=0,started=false,stars=[],bounces=0,mis=false,landT=0,stuck=0,braking=false,advice=0,aligned=false
const span=()=>Math.min(5.7,W*.355)
function bind(id,n){
 let el=$(id);el.onpointerdown=e=>{if(paused||success)return;e.preventDefault();el.setPointerCapture(e.pointerId);held[e.pointerId]=n;el.classList.add('pushed')}
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{delete held[e.pointerId];el.classList.remove('pushed')}
}
const keymap={KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',Space:'d',ArrowDown:'d',KeyS:'d'}
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){if(paused)resume();else if(!['home','done'].includes(mode))overlay(false);return}
 if(paused)return
 if(mode==='button'&&e.code==='Space'){e.preventDefault();hit();return}
 let k=keymap[e.code];if(k&&mode==='play'){e.preventDefault();keys.add(k);$('key'+k).classList.add('pushed')}
})
addEventListener('keyup',e=>{let k=keymap[e.code];if(k){keys.delete(k);$('key'+k)?.classList.remove('pushed')}})
addEventListener('blur',release)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!['home','done'].includes(mode))overlay(false);else if(document.hidden)ac?.suspend();else if(!paused)ac?.resume()})
addEventListener('contextmenu',e=>e.preventDefault())
const stages=[[0,0,0],[-.39,.02,.51],[-.56,0,.44]],heights=[3.66,2.35,1.1]
function level(j){
 change('play');song('farm');stage=j;stageT=tm;botSide=j===1?1:-1;started=success=mis=braking=aligned=false;stay=bounces=vx=v=stuck=0;h=5
 x=[0,-.75,-.64][j];bx=[0,.56,.39][j];stars=[false,false,false];advice=0
 panel.innerHTML='<div id=hud><div><b>'+(j+1)+'/3</b>'+names[j]+'</div><div id=flowers></div></div><div class=badge>'+['Жайлап қондыр','Жел оңға соғады →','Қозғалған арбаға дәлде'][j]+'</div><div class=keys><div class=dir><button id=keyl aria-label="Солға">'+icon('left')+'</button><button id=keyr aria-label="Оңға">'+icon('right')+'</button></div><div id=meter><strong id=speed></strong><i><em id=level></em></i></div><button class=hot id=keyd>'+icon('down')+'<span id=cmd>Тарту</span></button></div>'
 oldHUD='';bind('keyl','l');bind('keyr','r');bind('keyd','d');say([8,11,13][j]);wait=voiceEnd+.38;updateHUD()
}
let oldHUD='';function updateHUD(){
 let hard=v>2.08,info=[stage,score,success,v.toFixed(1),braking,press('d'),hard].join();if(info===oldHUD)return;oldHUD=info
 $('speed').textContent=success?'Аман қонды!':(hard?'Теже!  ':'')+Math.max(0,v).toFixed(1).replace('.',',')+' м/с'
 $('level').style.width=Math.max(0,v*25)+'%';$('level').style.background=hard?'#ff6754':'#54ecc8'
 $('flowers').innerHTML=icon('star')+' '+score+'/9'
 $('cmd').textContent=success?'Аман!':(braking||hard&&press('d'))?'Жібер!':'Тарту'
}
function play(dt){
 let age=tm-stageT,dx=+press('r')-press('l'),fast=press('d')
 if(success){
 if(landingVoice>0&&tm>=landingVoice){say([10,12,16][stage]);landingVoice=0}
 if(tm-landT>2.81&&speech<0&&landingVoice===0){if(stage===2){change('thanks');skipButton();wait=tm+.35;flash=.46}
 else{flash=.42;level(stage+1)}}return
 }
 if(tm>wait&&advice===0&&stage===0){say(9);advice=1}
 if(stage===2)bx=.65*sin((age-stuck*.45)*.71+.65)
 let wind=stage===1&&started&&h>1.12?.105+.053*sin(age*2.5):0
 vx+=((dx*.78+wind)-vx)*Math.min(1,dt*10)
 x=sat(x+dt*vx,-1,1)
 let close=Math.abs(x-bx)*span()<1.16
 if(close&&!aligned&&stage>0&&age>3.9&&speech===-1&&!fast&&h>1.4){say(24);aligned=true}
 if(!fast)braking=false
 if(fast&&!braking){started=true;stay=0}
 if(started){
 // Metres below the initial height. The robot applies an upward braking force when released.
 if(v<0)v=Math.min(0,v+dt*6.8)
 else if(fast&&!braking)v=Math.min(bounces>1?1.82:4,v+dt*2.7)
 else{let glide=h<1.82?.93:.44;v=v>glide?Math.max(glide,v-8.2*dt):Math.min(glide,v+dt*1.7)}
 h-=v*dt
 if(h<.56&&!close){h=.56;v=0;stuck+=dt
 if(!mis){mis=true;if(speech===-1){say(14);advice=3}else advice=1;sound('bling',.27)}}
 if(mis&&stuck>1.25&&speech===-1&&advice!==3){say(14);advice=3}
 if(h<=0&&close){
 if(v>2.08){
 h=.023;v=-4.22;bounces++;braking=true;advice=1;sound('bounce',.73);say(15)
 }else{
 success=true;landT=tm;h=0;v=0;vx=0;release();sound('win',.49);landingVoice=Math.max(tm+.06,speech<0?tm:voiceEnd+.12)
 }
 }
 }else if(age>8.5&&speech===-1&&advice<2){say(26);advice=2}
 for(let i=0;i<3;i++){
 if(!stars[i]&&Math.abs(x-stages[stage][i])*span()<.98&&Math.abs(h-heights[i])<.54){
 stars[i]=true;score++;sound('bling',.5,1+.16*i)
 }}
 updateHUD()
}
function pose(p,x,y,z,s,ry=0,rz=0,rx=0){p.visible=true;p.position.set(x,y,z);p.rotation.set(rx,ry,rz);p.scale.setScalar(s)}
function drawBot(x,y,z,s,a,r,w=false,point=0,shock=false){
 pose(bot.p,x,y,z,s,a,r)
 actBot(tm+.31,speech>=0&&avatar==='t',w,point,shock)
 if(!sceneLab)pose(shadowBot,x,field.position.y+.058,z,s,0,0,-pi/2)
}
function drawCow(i,x,y,z,s,a,r,fly=1){
 let c=cows[i];pose(c.p,x,y,z,s,a,r);actCow(c,tm+i*1.808+.42,i===0&&speech>=0&&(avatar==='c'||avatar==='C'),fly)
 pose(shadowCows[i],x,field.position.y+.043,z,s,0,0,-pi/2)
}
function spark(cx,cy,d){
 debris.forEach((m,i)=>{
 let a=m.userData,u=(d*.55+a.y*.29)
 if(u>1.3)return
 pose(m,cx+u*a.x*6,cy+(3.6+a.y*2)*u*3.7-14*u*u,2.4+.35*sin(i),sat(1.3-u)*1.38,tm*4+i,u*12+i,u*3.8)
 })
}
function labView(d){
 let end=mode==='return'||mode==='green',pushing=mode==='hit'||mode==='green',hitTime=pushing?smooth(d/.46):0
 let p=end?cue>=21||pushing:cue>=2||mode==='button'||pushing
 let focus=p?smooth((end?d-5.8:d-4.33)/1.1):0
 if(mode==='button'||pushing)focus=1
 let side=end?-1:1,subtle=.15*sin(tm*1.6)
 let tx=side*(-2.31+focus*.77+hitTime*1.32),ty=.02+subtle+hitTime*(end?.66:-.06)
 let wob=pushing&&d>.44?.11*sin(d*52):0
 camera(-side*(1-focus)*.75+wob,.05+.18*focus,mobile?1.028:1.15+.085*focus,-side*.08+.08*focus,.16+focus*.045)
 pose(buttonBox,end?3.97:1.71,-1.13,.53,end?.83:1.06,-.11)
 red.position.y=end?-.25:-.254*smooth((d-.366)/.12)*+pushing
 green.visible=end
 if(end)pose(green,-1.82,-5.9+smooth((d-5.65)*1.34)*5.62,1.03,1.14,.2)
 if(mode==='green')green.position.y=-.28-.29*hitTime
 if(end&&d<5.65&&!pushing)green.visible=false
 let surprise=pushing&&d>.48
 drawBot(tx,ty+(surprise?.49:0),.16,1.098,side*(.2+focus*.18-hitTime*.3),side*(-.09-focus*.045-hitTime*.025),cue===0&&mode==='intro',end?0:focus,surprise)
 if(end&&focus&&!surprise){bot.arms[0].rotation.z=-1.49;bot.arms[0].rotation.x=-.53;bot.head.rotation.y=-.27;bot.head.rotation.x=.15}
 if(pushing&&!surprise&&!end){bot.arms[1].rotation.z=1.71;bot.arms[1].rotation.x=-.1}
 if(surprise)spark(side*1.64,-.34,d-.44)
}
function storyFarm(d){
 let fly=mode==='air',port=mobile,r=mode==='joke',ending=mode==='thanks'||mode==='done'
 field.position.y=port?-Math.max(H*.21,3.3):-3.49
 let enter=fly?smooth(d/1.12):1,close=(cue===5||cue===22)?smooth((tm-voiceT)*1.66):0
 if(r)close=.33+.22*sin(d)
 camera(close*(port?.08:.48),close*.3,(port?.98:1)+close*.085,.042*sin(tm*.63),.13)
 if(ending&&!port)field.position.y=-2.93;let floor=field.position.y
 if(ending){
 let sz=port?.83:1.06
 for(let i=0;i<3;i++){
 let z=i===0?.5:-.38
 drawCow(i,([0,1,-1][i])*(port?2.86:3.74),floor+1.25*sz,z,sz,i===1?-.52:.35,.015*sin(tm+i),0)
 }
 drawBot(-1.73,1+.21*sin(2.51*tm),0,.92,.27,-.09,mode==='done'||cue===18)
 if(d<2.2)spark(0,-1.44,d)
 }else{
 let height=(port?.15*H:1.85)
 if(!r)for(let j of [1,2]){
 let xx=(port?2.52:4.89)*(j===1?-1:1),yy=mix(floor+.8,height+.41*sin(2*tm+j),enter)
 drawCow(j,xx,yy,-2,port?.64:.733,j===1?.48:-.55,sin(tm*1.32+j)*.64)
 }
 let y0=mix(floor+1.53,(port?-.21:.14)+.24*sin(tm*1.85),enter)
 drawCow(0,port?1.96:2.41,y0,.62,port?1.17:1.53,-.49,.17*sin(tm*1.53),1)
 drawBot(port?-2.05:-2.33,(port?-.58:.16)+.18*cos(tm*2.62),1,port?.93:1.16,.25+.1*sin(tm),-.061, cue===7,0,cue===4||cue===23||d<.95)
 }
}
function gameView(){
 let f=-H*(mobile?.276:.311),s=mobile?.735:.832,land=f+.904+1.245*s,alt=H*(mobile?.164:.157),delta=alt-land,range=span(),cowX=x*range
 let y=land+delta*h/5+sin(tm*2.43)*.085*sat(h),fly=sat(h*1.75),d=tm-landT
 field.position.y=f;camera(0,0,1,0,.093)
 pose(cart,bx*range,f,0,1);target.material.color.setHex(Math.abs(x-bx)*range<1.16?0x6bffcb:0xffdf46)
 if(success)cowX=mix(cowX,bx*range,smooth(d*2))
 drawCow(stage,cowX,y+.025,.01,s,-.36+.23*vx,.098*fly*sin(tm*2)-vx*.25,fly)
 if(success)cows[stage].p.scale.y=s*(1-.18*sin(d*14)*Math.exp(-4*d))
 let robotX=botSide*(mobile?W*.355:Math.min(7.6,W*.416))
 if(Math.abs(robotX-cowX)<(mobile?1.77:2.04)&&Math.abs(y)<2.35){botSide*=-1;robotX=-robotX}
 drawBot(robotX,(mobile?H*.039:-.08)+.125*sin(3*tm),.24,mobile?.434:.583,robotX>0?-.42:.41,.084*sin(tm*2.62),success,0,v>2.08)
 if(!success){
 let fy=y-1.22*s
 if(h>.3){pose(aim,cowX,f+.925,.14,1);aim.scale.y=Math.max(.001,fy-f-.92)}
 if(started&&(!press('d')||braking)&&v>=0&&h>.27){pose(aura,cowX,fy+.07,0,s*(1+.052*sin(tm*9)));aura.rotation.x=pi/2}
 gifts.forEach((m,i)=>{
 if(stars[i]||h<heights[i]-.54)return
 let gy=land+delta*heights[i]/5
 pose(m,stages[stage][i]*range,gy+.063*sin(2.6*tm+i),1.48,mobile?1.04:.69,.39*sin(tm*2+i),.12*sin(tm*4+i))
 })
 }else spark(bx*range,land-.17,d)
}
import roles from './roles.json'
const who={t:'Тәпіш',a:'Атасы',c:'Ақмаңдай',C:'Ақмаңдай',k:'Марғау',r:'Әтеш',m:'Күлпек',b:'Бұлтжан',s:'Сатурн',e:'Жер',p:'Марс'}
const titles=['','Аспандағы|сиырлар','Дауыстар|ауысып кетті','Түстерді жеп|қойған құбыжық','Бұлттың іші|ауырып қалды','Ғаламшарлар|қашып кетті']
const topics=['','Тартылыс күші','Дыбыс толқындары','Бояуларды араластыру','Су айналымы','Күн жүйесі']
const tracks=['','farm','beat','paint','forest','cosmos']
const intro=[[],[],[28,29,30,31,32,33,34],[45,46,47,48,49,50],[61,62,63,64,65],[78,79,80,81,82]]
const outro=[[],[],[41,42,43],[57,58,59],[74,75,76],[89,90,91,92,93]]
const instructions=[[],[],[[35],[37],[39]],[[51],[53],[55]],[[66],[68],[70,71]],[[83],[85],[87]]]
const awards=[[],[],[36,38,40],[52,54,56],[67,69,null],[84,86,88]]
const goals=[[],[],['Марғау','Ақмаңдай','Әтеш'],['Шатырлар','Ағаштар','Көбелектер'],['Алғашқы жаңбыр','Шөлдеген ағаш','Су айналымы'],['Жер','Марс','Сатурн']]
const hints=['','Жебелермен сиырды шөпке дәлде. Сары батырманы ұстасаң, сиыр жылдамдайды. Жібергенде Тәпіш тежейді. Компьютерде жебелерді және бос орын пернесін қолдан.',
 'Толқындарды солдан оңға қарай қайтала. Қысқасына бір түрт. Ұзынына жарты секундтай басып тұр. «Тыңдау» түймесі үлгіні ойнатады. Бос орын пернесімен де ойнай аласың.</p><p>Қаласаң, микрофонды қосып, «а» деп дыбыс шығар. Ойын дыбыстың ұзақтығын осы құрылғыда өлшейді. Дауыс жазылмайды және ешқайда жіберілмейді.',
 'Керек түске қарап, екі түрлі бояуды таңда. Бояулар ортадағы ыдыста араласады. Бояуды қайта түртсең, оны алып тастайсың. Дайын болғанда «Бояу» түймесін бас.',
 'Қураған ағаштың үстінде «Жаңбыр» батырмасын ұстап тұр. Ағаш көгерген соң жебелермен келесісіне ұш. Су біткенде «Күн» батырмасын ұстап, суды буландыр. Пернетақтада жебелер мен бос орын пернесін қолдан.',
 'Ғаламшардың жолын Күннен бастап сана. Жолды түрт немесе жебелермен таңда. «Ұшыр» түймесі ғаламшарды орбитаға жібереді.</p><p>Жер үшінші, Марс одан кейін, Сатурн Юпитерден кейін жүреді. Өлшемдер мен арақашықтықтар шартты түрде көрсетілген.']
let ep=1,round=0,won=0,seq=[],callback=null,gate=0,wonAt=-10,seen={},hintAt=-10,miss=0
let mic=null,an=null,samples=null,requestId=0,micPulse=false,micLast=0,heldAt=-1,pulses=0,demo=-1,prevNote=-1,pick=[],stir=-8,cx=0,wet=0,heat=0,heating=false,pouring=false,waterAt=-12,route=1
const patterns=[[0,1],[1,0,0],[0,1,0,1]],combos=['01','12','02'],inks=['Қызыл','Сары','Көк'],results=['Қызғылт сары','Жасыл','Күлгін'],colours=['#f83751','#ffdf27','#2584ff'],mixed=['#ff8023','#47c355','#ab57ed'],routes=[3,4,6]
const active=()=>mode==='mission'||mode==='award'
try{seen=JSON.parse(localStorage.getItem('tapish-season-one')||'{}')||{}}catch{}
function home(n=ep){
 ep=n;change('home');song('');fxId++;score=0;flash=0;round=0;won=0
 let [top,bottom]=titles[ep].split('|')
 let nav=[1,2,3,4,5].map(i=>'<button class="pick '+(ep===i?'chosen':'')+'" data-n="'+i+'" aria-label="'+i+'-серия. '+titles[i].replace('|',' ')+'">'+i+(seen[i]?'<i>✓</i>':'')+'</button>').join('')
 panel.innerHTML='<div class="home album e'+ep+'"><div class=lesson>'+ep+'-СЕРИЯ &nbsp; • &nbsp; '+topics[ep]+'</div><h1>'+top+'<span>'+bottom+'</span></h1><div class=nav>'+nav+'</div><div class=row><button class=hot id=start>'+icon('go')+'Ойнау</button><button id=info>Қалай ойнаймын?</button></div></div><button class=sub id=studio>OTYRAR TECH &nbsp; · &nbsp; 1-маусым</button>'
 $('start').onclick=launch;$('info').onclick=$('studio').onclick=()=>overlay(true)
 panel.querySelectorAll('.pick').forEach(b=>b.onclick=()=>home(Number(b.dataset.n)))
 document.body.classList.toggle('night',ep===5)
}
function launch(){
 unlock();if(ep===1){start();return}
 round=0;score=0;won=0;wonAt=stir=-10;heating=pouring=false;cx=wet=heat=0
 song(tracks[ep]);part('before')
}
function queue(ids,fn=null,delay=.25){
 seq=ids.filter(i=>i!=null);callback=fn;gate=tm+delay;cue=-1
}
function part(m){
 change(m);flash=.36
 let begin=m==='before';panel.innerHTML='<button id=skip class=cross>Өткізу ›</button>'
 let next=()=>begin?mission(0):ep===5?ice():finish()
 $('skip').onclick=next;queue(begin?intro[ep]:outro[ep],next,.4)
}
function ice(){
 change('ice');panel.innerHTML='<div class=press><button class=hot id=icecream>Балмұздақ!</button></div>'
 $('icecream').onclick=()=>{change('party');sound('puff');sound('win',.32);flash=.68;queue([],finish,3.5)}
}
function finish(){
 seen[ep]=true;try{localStorage.setItem('tapish-season-one',JSON.stringify(seen))}catch{}
 change('done');song(tracks[ep]);sound('win',.55)
 let title=['','Үшеуі де аман!','Дауыстар оралды!','Қала құлпырды!','Орман оянды!','Бәрі өз орнында!'][ep]
 let fact=['','Үш сиыр шөпке қонды. Сен '+score+' жұлдыз жинадың.','Дыбыс ауада тербеліс түрінде таралады. Сен қысқа және ұзын дыбыстарды қайталадың.','Қызыл мен сарыдан қызғылт сары, көк пен сарыдан жасыл, қызыл мен көктен күлгін түс алдың.','Су буланып, жоғарыда салқындайды. Ұсақ тамшылардан бұлт түзіліп, жаңбыр жауады.','Жер, Марс пен Сатурн өз орбитасына оралды. Күннің тартылыс күші оларды орбитада ұстайды.'][ep]
 panel.innerHTML='<div class=middle><div class=card><div class=lesson>'+ep+'-СЕРИЯ &nbsp; • &nbsp; '+Object.keys(seen).length+' / 5</div><h2>'+title+'</h2><p>'+fact+'</p><b>'+(ep<5?'Келесі оқиға — '+titles[ep+1].replace('|',' '):'1-маусымның соңы')+'</b><div class=row><button class=hot id=next>'+icon('go')+(ep<5?'Келесі серия':'Сериялар')+'</button></div><div class=row><button id=again>Қайта ойнау</button><button id=back>Мәзір</button></div></div></div>'
 $('next').onclick=()=>{if(ep===5)home(1);else{ep++;launch()}}
 $('again').onclick=launch;$('back').onclick=()=>home()
}
function mission(j){
 change('mission');round=won=j;miss=0;wonAt=hintAt=-10;pick=[];heating=ep===4&&j===2;wet=heat=0;pouring=false;route=[1,7,2][j];pulses=0
 panel.innerHTML='<div id=hud><div><b>'+(j+1)+'/3</b>'+goals[ep][j]+'</div></div><div id=controls class="task t'+ep+'"></div><div id=tip aria-live=polite></div>'
 if(ep===2)beatUI()
 if(ep===3)inkUI()
 if(ep>=4)arrows()
 queue(instructions[ep][j],null,.17)
}
function successStep(){
 if(mode!=='mission')return
 mode='award';release();wonAt=tm;won=round+1;pouring=false
 if(round===2)micOff()
 $('controls').innerHTML='<div class=good>'+['','','Дауыс оралды!','Түс табылды!','Ағаш көгерді!','Орбитада!'][ep]+'</div>';hint('')
 sound('win',.46);if(ep===2)sound(['meow','moo','crow'][round],.51)
 queue([awards[ep][round]],()=>round<2?mission(round+1):part('after'),Math.max(ep===2?1.1:.42,speech>=0?voiceEnd-tm+.2:0))
}
function hint(str,id){
 if($('tip'))$('tip').textContent=str
 if(id!=null&&speech<0&&!seq.length&&tm-hintAt>3.6){say(id);hintAt=tm}
}
function seasonTick(dt){
 if(mode==='mission'&&ep===2)pulseStep()
 if(mode==='mission'&&ep===4)waterStep(dt)
 if(mode==='award'&&tm-wonAt<1.92&&!seq.length||speech>=0||tm<gate)return
 if(seq.length){
 cue=seq.shift();say(cue);gate=voiceEnd+.21
 let f=({28:'crow',30:'moo',31:'roar',57:'woosh',76:'woosh',80:'bling',93:'drop'})[cue];if(f)sound(f,.237)
 }else if(callback){let fn=callback;callback=null;fn()}
}
function hold(el,on,off){
 let id=null
 el.onpointerdown=e=>{if(id!=null||paused||mode!=='mission')return
 e.preventDefault();id=e.pointerId;el.setPointerCapture(id);el.classList.add('pushed');on()}
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{if(id===null||e.pointerId!==id)return;id=null;el.classList.remove('pushed');if(!paused&&mode==='mission')off()}
}
function beep(i,len){
 if(!ac)return
 let osc=ac.createOscillator(),g=ac.createGain(),z=ac.currentTime;osc.type='sine';osc.frequency.value=[523,659,784,988][i%4]
 g.gain.setValueAtTime(.001,z);g.gain.linearRampToValueAtTime(.127,z+.013);g.gain.setValueAtTime(.127,z+len-.035);g.gain.exponentialRampToValueAtTime(.001,z+len);osc.connect(g);g.connect(master);osc.start();osc.stop(z+len)
}
function beatUI(){
 $('controls').innerHTML='<div class=pattern id=pats></div><div class=act><button id=hear>'+icon('sound')+'Тыңдау</button><button id=beat class=hot>Дыбыс</button><button id=mic aria-label="Микрофонды қосу"><svg viewBox="0 0 24 24"><rect x="9" y="1" width="6" height="14" rx="3"/><path fill="none" stroke="currentColor" stroke-width="2.3" d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v5M8 22h8"/></svg></button></div>'
 $('hear').onclick=()=>{if(heldAt<0){demo=tm;prevNote=-1;hint('Тыңда да, ырғақты қайтала.')}}
 $('mic').onclick=micToggle;hold($('beat'),pulseOn,pulseOff);drawBeat();micIcon()
}
function drawBeat(lit=-1){
 if($('pats'))$('pats').innerHTML=patterns[round].map((v,i)=>'<div class="pulse '+(i===lit?'lit':i<pulses?'correct':i===pulses?'current':'')+'"><i>'+Array.from({length:v?11:4},(_,k)=>'<em style="height:'+(6+15*Math.abs(sin(k*1.12+.6)))+'px"></em>').join('')+'</i>'+(v?'Ұзын':'Қысқа')+'</div>').join('')
}
function pulseOn(){if(heldAt<0&&!paused&&mode==='mission'){demo=-1;heldAt=tm;hint('');drawBeat()}}
function pulseOff(){
 if(heldAt<0||mode!=='mission')return
 let l=tm-heldAt,want=patterns[round][pulses];heldAt=-1
 if(+(l>=.46)===want){
 beep(pulses,want?.54:.16);pulses++;if(pulses===patterns[round].length){successStep();return}
 hint('Дәл түсті! Келесі толқынды қайтала.')
 }else{miss++;sound('drop',.54,.73);hint(want?'Сәл ұзағырақ ұстап көр.':'Бір рет тез түрт.',miss===2?44:null)}
 drawBeat()
}
function micIcon(){if($('mic')){$('mic').classList.toggle('live',!!mic);$('mic').ariaLabel=mic?'Микрофонды өшіру':'Микрофонды қосу'}}
function micOff(){
 requestId++;if(mic)mic.getTracks().forEach(t=>t.stop());mic=an=null;micPulse=false;heldAt=-1;micIcon()
}
async function micToggle(){
 if(mic){micOff();hint('Микрофон өшті');return}
 let tag=++requestId
 try{
 if(!ac)throw Error()
 let stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false})
 if(tag!==requestId||paused||mode!=='mission'){stream.getTracks().forEach(t=>t.stop());return}
 mic=stream;an=ac.createAnalyser();an.fftSize=1024;samples=new Uint8Array(1024)
 ac.createMediaStreamSource(stream).connect(an);hint('Үлгіге сай «а» деп дыбыс шығар.');micIcon()
 }catch{if(tag===requestId){micOff();hint('Микрофон қолжетімсіз. «Дыбыс» батырмасын қолдан.')}}
}
addEventListener('pagehide',micOff)
function pulseStep(){
 if(demo>=0){
 let a=tm-demo,j=0,p=patterns[round]
 while(j<p.length&&a>(p[j]?.94:.51)){a-=p[j]?.94:.51;j++}
 if(j>=p.length){demo=-1;drawBeat();hint('Енді сенің кезегің.')}
 else if(prevNote!==j){beep(j,p[j]?.68:.17);prevNote=j;drawBeat(j)}
 }
 if(an&&speech<0&&demo<0&&tm>voiceEnd+.31){
 an.getByteTimeDomainData(samples);let amp=0;for(let a of samples)amp+=(a-128)**2
 if(Math.sqrt(amp/samples.length)>4.25){
 if(!micPulse&&heldAt<0){micPulse=true;pulseOn()}micLast=tm
 }else if(micPulse&&tm-micLast>.12){if(tm-heldAt>.15)pulseOff();else heldAt=-1;micPulse=false}
 }
 if($('beat')){$('beat').textContent=heldAt<0?'Дыбыс':tm-heldAt>=.46?'Ұзын':'Қысқа';$('beat').style.setProperty('--fill',heldAt<0?'0%':sat((tm-heldAt)/.46)*100+'%')}
}
const mixId=()=>combos.indexOf([...pick].sort().join(''))
function inkUI(){
 $('controls').innerHTML='<div class=goal id=mixGoal></div><div class="act inks">'+inks.map((n,j)=>'<button id="ink'+j+'" style="--paint:'+colours[j]+'"><i></i>'+n+'</button>').join('')+'<button id=apply class=hot>Бояу</button></div>'
 inks.forEach((n,j)=>$('ink'+j).onclick=()=>chooseInk(j))
 $('apply').onclick=applyInk;swatches()
}
function swatches(){
 let q=mixId()
 for(let j=0;j<3;j++)$('ink'+j).classList.toggle('painted',pick.includes(j))
 $('mixGoal').innerHTML='<span>Керек түс</span><i style="background:'+mixed[round]+'"></i><b>'+results[round]+'</b><span> / </span><i style="background:'+(q<0?(colours[pick[0]]||'#fff9e8'):mixed[q])+'"></i>'+(q<0?(pick.length?inks[pick[0]]:'Бос'):results[q])
 $('apply').disabled=q<0
}
function chooseInk(j){
 if(pick.includes(j))pick=pick.filter(k=>j!==k)
 else{if(pick.length>1)pick.shift();pick.push(j)}
 stir=tm;sound('drop',.62,1+.24*j);swatches();hint('')
}
function applyInk(){
 if(mixId()===round){successStep();sound('puff',.33)}
 else if(mixId()>=0){miss++;hint(miss>=2?combos[round].split('').map(j=>inks[j]).join(' + '):'Бір бояуды ауыстыр.',60);sound('bounce',.4)}
}
function arrows(){
 $('controls').innerHTML=(ep===4?'<div class=fillBox><b id=waterWord></b><em><i id=waterLevel></i></em></div>':'<div id=pathName></div>')+'<div class=act><button class=move id=left aria-label="Солға">'+icon('left')+'</button><button id=action class=hot>'+(ep===5?'Ұшыр':heating?'Күн':'Жаңбыр')+'</button><button class=move id=right aria-label="Оңға">'+icon('right')+'</button></div>'
 if(ep===5){$('left').onclick=()=>setOrbit(route-1);$('right').onclick=()=>setOrbit(route+1);$('action').onclick=sendPlanet;setOrbit(route,true);return}
 for(let id of ['left','right']){
 let el=$(id),k=id==='left'?'l':'r'
 el.disabled=round===0||heating;hold(el,()=>{held[id]=k;cx=sat(cx+(k==='r'?1:-1)*.052,-1,1)},()=>{delete held[id]})
 }
 hold($('action'),()=>{held.rain='d'},()=>delete held.rain)
}
function waterStep(dt){
 let aim=[0,-1,1][round],down=press('d')
 if(heating){
 if(down)heat+=dt*.406
 if(heat>=1){heating=false;arrows();release();queue([72,73]);sound('woosh',.48)}
 }else{
 if(round>0)cx=sat(cx+(+press('r')-press('l'))*dt*1.126,-1,1)
 let ok=Math.abs(aim-cx)<.205
 if(down&&ok){
 wet+=dt*.613
 if(wet>=1){wet=1;successStep();return}
 hint('')
 }else if(ok)hint('Жаңбырды жаудыр!')
 else hint(aim<cx?'Сол жақтағы ағашқа бар.':'Оң жақтағы ағашқа бар.',down?77:null)
 if(down&&(!pouring||tm-waterAt>1.7)){waterAt=tm;sound('rain',.48)}
 pouring=down
 }
 if($('waterWord')){$('waterWord').textContent=heating?'Булану':'Ағашқа түскен су';$('waterLevel').style.width=sat(heating?heat:wet)*100+'%'}
}
function setOrbit(n,silent=false){
 route=sat(n,1,8);$('pathName').textContent=goals[5][round]+'  ·  '+route+'-орбита'
 if(!silent){sound('drop',.41,.85+.066*route);hint('')}
}
function sendPlanet(){
 if(route===routes[round]){sound('woosh');successStep()}
 else{miss++;hint(miss>1?goals[5][round]+' — '+routes[round]+'-орбита':route<routes[round]?'Күннен алыстат.':'Күнге жақындат.',94);sound('bounce',.51);stir=tm}
}
function dims(){let sx=Math.min(W*(mobile?.108:.093),H*(mobile?.079:.084));return [sx,Math.min(H*.073,sx)]}
$('view').addEventListener('pointerdown',e=>{
 if(mode!=='mission'||ep!==5||paused)return
 let [sx,sy]=dims(),r=Math.hypot(((e.clientX/innerWidth-.5)*W)/sx,((.48-e.clientY/innerHeight)*H)/sy)
 if(r<=4.53&&r>.72)setOrbit(Math.round((r-.64)/.416))
})
addEventListener('keydown',e=>{
 if(paused||mode!=='mission')return
 let k=keymap[e.code];if(k)e.preventDefault()
 if(e.repeat)return
 if(ep===2&&k==='d')pulseOn()
 if(ep===3){if(['1','2','3'].includes(e.key))chooseInk(+e.key-1);if(k==='d')applyInk()}
 if(ep===4&&k)keys.add(k)
 if(ep===5&&k){if(k==='d')sendPlanet();else setOrbit(route+(k==='r'?1:-1))}
})
addEventListener('keyup',e=>{if(!paused&&mode==='mission'&&ep===2&&keymap[e.code]==='d')pulseOff()})

// New characters and locations
const actors=G(scene),city=G(scene),park=G(scene),cosmos=G(scene)
const headSet=[],allExtras=[]
function extra(parent=actors){const a=G(parent);allExtras.push(a);return a}
function face(p,x,y,z,s=1){
 const q=G(p,x,y,z),eyes=[],mouth=G(q,0,-.31,.09),smile=G(q)
 q.scale.setScalar(s)
 for(let d of [-1,1]){
  let e=G(q,.403*d,.075,0);eyes.push(e)
  ball(e,0xfff8e6,0,0,-.015,.221,.278,.13);ball(e,C.ink,-.019*d,-.015,.053,.164,.219,.11)
  ball(e,0xffffff,-.055,.055,.155,.055,.068,.033,true);ball(e,0xfffce4,.046,-.076,.16,.019,.02,.009,true)
  ball(q,0xff8b92,.613*d,-.17,-.053,.124,.058,.07);compact(e)
 }
 ball(mouth,0x461c43,0,0,0,.17,.124,.067);ball(mouth,0xff727c,0,-.047,.054,.113,.056,.018)
 arc(smile,0x492243,[[-.185,-.254,.095],[0,-.334,.13],[.185,-.254,.095]],.034)
 compact(q);compact(mouth)
 return (talk,off=0)=>{eyes.forEach(e=>e.scale.y=(tm+off)%3.7<.113?.06:1);mouth.visible=talk;mouth.scale.y=.4+.8*Math.abs(sin(tm*15));smile.visible=!talk}
}
function makePet(k){
 let p=extra(),body=G(p),head=G(p,0,.465,.148),arms=[],legs=[],tail=G(p,0,-.58,-.52)
 let cat=k==='k',bird=k==='r',beast=k==='m',fur=cat?0xfe8626:bird?0xfff5d9:0xad5df7,coat=cat?fur:bird?0x017a87:0x8734d3
 ball(body,coat,0,-.43,-.063,beast?1.01:.803,.86,.733)
 ball(body,beast?0xe6b0ff:0xffeab9,0,-.54,.439,.641,.657,.31)
 ball(head,fur,0,0,0,1.04,.922,.845)
 for(let d of [-1,1]){
  if(cat||beast){
   let ear=G(head,.68*d,.698,.047);ear.rotation.z=-.477*d
   cyl(ear,beast?0xffe483:fur,0,.136,0,.059,.784,beast?.307:.421)
   ball(ear,beast?C.yellow:fur,0,.52,0,.065)
   if(cat){
    cyl(ear,C.pink,0,.156,.155,.025,.472,.247)
    for(let j of [-1,1])rod(head,0x69362b,[.53*d,-.219+j*.055,.8],[1.2*d,-.223+j*.159,.796],.015)
   }else{
    cyl(ear,0xf79146,0,.239,0,.149,.11,.195)
    for(let j=0;j<3;j++)ball(head,0xb86aff,d*(.806+.086*j),.512-j*.267,-.08,.255,.407,.277).rotation.z=-d*.74
    cyl(head,C.ivory,d*.167,-.359,1.019,.071,.197,.009)
   }
   compact(ear)
  }
  let arm=G(p,(beast?.921:.664)*d,-.202,0);arms.push(arm)
  ball(arm,coat,0,-.291,0,.231,.491,.267)
  ball(arm,cat?C.cream:bird?C.teal:fur,0,-.633,0,.241,.226,.245)
  let leg=G(p,.356*d,-.864,0);legs.push(leg);cyl(leg,bird?C.yellow:coat,0,-.194,0,.107,.363)
  ball(leg,bird?0xffa818:cat?C.cream:0x7130b0,0,-.395,.167,.287,.189,.39)
  compact(leg);compact(arm)
 }
 for(let j=-1;j<=1;j++){
  if(bird){
   ball(head,C.red,.246*j,.909-.076*Math.abs(j),.03,.18,.36,.223).rotation.z=-.46*j
   ball(tail,[0x0b6980,C.teal,C.blue][j+1],.84,.474-j*.34,-.383,.289,.959,.236).rotation.z=-.88-j*.38
  }else ball(head,beast?0xd4a5ff:0xc85d28,.188*j,beast?.918:.647,beast?.083:.498,beast?.145:.064,beast?.346:.198,beast?.177:.084).rotation.z=beast?-.4:j*.28
 }
 if(cat){
  arc(tail,fur,[[0,0,0],[1.08,.08,0],[1.33,.46,0],[1.29,.86,.032]],.149)
  ball(tail,C.cream,1.29,.893,.025,.148,.213,.153)
  ball(head,0xffebc0,0,-.251,.677,.522,.42,.3)
  ball(head,0x863935,0,-.097,.989,.106,.071,.071)
 }else if(bird){ball(head,C.red,0,-.52,.69,.155,.272,.128);ball(head,C.yellow,0,-.099,.924,.273,.119,.211)}
 else ball(head,0xff7193,0,-.048,.923,.123,.103,.111)
 if(!beast){ring(body,cat?C.teal:C.red,0,-.239,.024,.697,.083).rotation.x=pi/2;ball(body,C.yellow,0,-.369,.763,.133)}
 const mouth=face(head,0,.024,.89,1.043)
 compact(head);compact(body);compact(tail)
 return (x,y,s,bop=false)=>{
  pose(p,x,y+.119*sin(tm*2.7),.42,s*(beast?1.13:1),x>0?-.243:.227,.048*sin(tm*2.4))
  mouth(speech>=0&&avatar===k,k==='k'?.39:1.08)
  head.rotation.z=.079*sin(tm*2.26);head.rotation.y=.116*sin(tm*2.66)
  arms.forEach((a,j)=>a.rotation.z=(j-.5)*(.95+.38*sin(tm*4.22+j)+(bop?2.1:0)))
  legs.forEach((v,i)=>v.rotation.x=.238*sin(tm*4+i*3))
  tail.rotation.y=.45*sin(tm*3.7)
  if(beast&&cue===57){p.rotation.z=.196*sin(tm*15);p.scale.y*=1+.131*sin(tm*12)}
 }
}
const pets={k:makePet('k'),r:makePet('r'),m:makePet('m'),c:(x,y,s)=>drawCow(0,x,y+.12*cos(tm*2.7),.34,s,-.4,.07*sin(tm*1.7),.35)}
const bars=Array.from({length:17},(_,j)=>ball(actors,j%2?0xffd31a:C.teal,0,0,0,.049,.205,.049,true))
const butterflies=[],cityGroups=[[],[],[]],bucket=extra(),liquid=cyl(bucket,0xffffff,0,.4,0,.639,.128),stick=G(bucket)
cyl(bucket,C.cream,0,-.012,0,.71,.783,.557)
ring(bucket,C.ink,0,.357,0,.689,.044).rotation.x=pi/2
box(stick,C.brown,0,.743,0,.117,1.018,.148,.039).rotation.z=-.31
liquid.material=liquid.material.clone()
function buildTown(){
 let g=G(city)
 box(g,0xb9e2d3,0,-.55,14,72,1,79)
 for(let j=-11;j<=11;j++){
  let h=2.4+rand()*3.5
  box(g,0x88a1b5,j*1.65,h/2,-13,1.555,h,2)
  for(let y=.39;y<h-.23;y+=.684)for(let d of [-1,1])box(g,0xc3e0ea,j*1.65+.344*d,y,-11.96,.341,.36,.052)
 }
 for(let j=-5;j<=5;j++){
  if(!j)continue
  let x=j*3.18,h=2.31+rand()*1.1
  box(g,0xf6ecdb,x,h/2,-5.23,2.799,h,2.16)
  for(let y=.561;y<h-.139;y+=.851)for(let k=-1;k<=1;k++)box(g,0x476683,x+k*.781,y,-4.091,.49,.524,.112)
  let a=G(city,x,h,-5.23)
  put(a,geometry('roof',()=>new T.CylinderGeometry(.04,2.24,1.227,4)),mat(0xff6d23),0,.48,0).rotation.y=pi/4
  box(a,0xff9326,0,.026,0,3.08,.148,2.846);cityGroups[0].push(compact(a))
  let b=G(city,x*.86,0,-2.112)
  tree(b,0,0,0,.738+rand()*.17);cityGroups[1].push(compact(b))
 }
 let tower=G(city,0,0,-6.347)
 cyl(tower,C.cream,0,1.8,0,.34,3.6,.653)
 for(let i=0;i<16;i++){
  let x=cos(i*pi/8),z=sin(i*pi/8)
  rod(tower,0xfff7dc,[x*.85,0,z*.85],[x*.33,2.56,z*.33],.056)
  rod(tower,0xfff7dc,[x*.33,2.56,z*.33],[x*1.04,4.56,z*1.04],.062)
 }
 for(let i=0;i<5;i++)ring(tower,0xedeff5,0,2.97+.35*i,0,.51+.131*i,.056).rotation.x=pi/2
 compact(tower)
 let orb=G(city,0,5,-6.35);ball(orb,0xffb51b,0,0,0,1);ball(orb,0xffeca5,-.392,.414,.775,.178)
 cityGroups[2].push(compact(orb));compact(g)
 cityGroups.flat().forEach(gr=>gr.children.forEach(a=>a.userData.source=a.geometry.attributes.color.array.slice()))
 for(let j=0;j<16;j++){
  let a=extra(),w=[]
  for(let d of [-1,1]){
   let wing=G(a),col=[0xff734d,C.yellow,C.blue,0xb360fd,C.teal][j%5]
   w.push(wing)
   ball(wing,col,d*.194,.106,0,.192,.236,.069);ball(wing,col,d*.157,-.106,0,.156,.142,.066)
   ball(wing,C.ivory,d*.237,.146,.061,.059);compact(wing)
  }
  ball(a,C.ink,0,0,0,.049,.193,.057);butterflies.push(()=>{let t=tm*.93+j*1.732;pose(a,sin(t*.81)*Math.min(9,W*.467),H*(.253+.175*sin(1.91*t)),-.7,.997,.173,.59*cos(t));w.forEach((q,k)=>q.rotation.y=(k-.5)*2*(.49+.86*cos(t*13)))})
 }
}
buildTown()
function reveal(n){
 cityGroups.forEach((set,j)=>set.forEach(g=>g.children.forEach(a=>{
  if(a.userData.hue===(j<n))return
  let c=a.geometry.attributes.color,s=a.userData.source
  for(let i=0;i<s.length;i+=3){let grey=(s[i]+s[i+1]+s[i+2])/3
  for(let k=0;k<3;k++)c.array[i+k]=j<n?s[i+k]:grey}
  c.needsUpdate=true;a.userData.hue=j<n
 })))
}
const cloud=G(park),sunny=G(park),pond=G(park),ground=G(park),trees=[],rain=[],mist=[]
for(let d of [-1,1]){
 ball(cloud,0xe6f6ff,d*.86,-.112,0,.69,.684,.715)
 ball(cloud,0xfaffff,d*.443,.268,0,.74,.763,.74)
}
ball(cloud,0xf8ffff,0,-.051,0,1.061,.96,.934)
const speakCloud=face(cloud,0,.031,.913,1.188)
ball(sunny,0xffdb39,0,0,0,.747)
const smileSun=face(sunny,0,.006,.71,.67)
for(let i=0;i<12;i++)ball(sunny,0xffb125,cos(i*pi/6),sin(i*pi/6),0,.19,.073,.072).rotation.z=i*pi/6
compact(sunny);compact(cloud)
box(ground,0xf1c478,0,-.54,14,72,1,79)
for(let j=-6;j<=6;j++){
 ball(ground,0x4caaa4,j*4.8,0,-14,5,3+rand()*2,3);ball(ground,0x81be68,j*4.5+1,-.4,-8,4,2.16+rand(),3)
 if(j)tree(ground,j*3.4,0,-6,.891+rand()*.2,1)
}
for(let i=0;i<60;i++)ball(ground,[0xe79656,0xe4b577,0xf5d69b][i%3],rand()*23-11,.032,rand()*4.6-2,.182,.129,.157)
compact(ground)
ball(pond,0x45cbdc,0,0,0,1.72,.104,1.295);ball(pond,0x419fdf,0,.061,0,1.614,.086,1.18)
for(let i=0;i<4;i++)ball(pond,0xb9fcff,(i%2-.5)*1.35,.139,.291*i-.39,.34,.032,.049)
compact(pond)
for(let i=0;i<3;i++){
 let root=G(park),leaves=G(root),lawn=G(root),fl=[]
 rod(root,0x9a5537,[0,0,0],[0,1.71,0],.15)
 for(let d of [-1,1]){
  rod(root,0x9a5537,[0,.83,0],[d*.52,1.39,0],.107)
  rod(root,0x9a5537,[d*.52,1.39,0],[d*.52,1.65,0],.076)
  ball(leaves,d>0?0x5fbe35:0x279b44,d*.47,1.515,0,.604,.695,.585)
  let f=G(root,.705*d,.046,.725);fl.push(f)
  rod(f,0x30845b,[0,0,0],[0,.612,0],.037)
  for(let t=0;t<6;t++)ball(f,d===1?0xff7587:0xfffaf3,.159*sin(t*pi/3),.594+.159*cos(t*pi/3),.07,.11)
  ball(f,C.yellow,0,.593,.13,.146);compact(f)
 }
 ball(leaves,0x91d139,0,2.085,-.041,.741,.81,.719)
 for(let k=0;k<6;k++)ball(leaves,k%2?0xfe624b:0xffc426,.647*sin(k*2.17),1.8+sin(k*1.29)*.468,.569,.129)
 ball(lawn,0x88d853,0,0,0,1.49,.19,1.127)
 let target=ring(root,0xffe24f,0,.091,.051,1.18,.062,true);target.rotation.x=pi/2
 compact(leaves);trees.push({root,leaves,lawn,fl,target})
}
for(let i=0;i<27;i++){
 rain.push(ball(park,0x238cff,0,0,0,.059,.156,.059,true))
 mist.push(ball(park,0xffffff,0,0,0,.1,.1,.1,true))
}
const orbit=G(cosmos),paths=[],planetList=[],planetTalk=[],satRing=extra(),orbitStars=G(cosmos)
const rad=n=>.64+.416*n
for(let i=0;i<320;i++){let s=.016+rand()**2*.039;ball(orbitStars,i%3?0xffefc9:0x99d9ff,(rand()-.5)*31,(rand()-.5)*26,-8,s,s,s,true)}
for(let i=0;i<14;i++)star(orbitStars,6.79*sin(i*7.4),4.63*cos(i*3.72),-4,.11,[0xffdd79,0x77eeff][i%2])
compact(orbitStars)
let solar=G(orbit)
ball(solar,0xffab22,0,0,0,.577);ring(solar,C.yellow,0,0,0,.635,.031,true)
for(let i=0;i<12;i++)ball(solar,C.yellow,.697*sin(i*pi/6),.697*cos(i*pi/6),0,.032,.078,.048).rotation.z=-i*pi/6
compact(solar)
for(let j=0;j<8;j++){
 let line=ring(orbit,0x898ec0,0,0,-.34,rad(j+1),.017,true)
 line.material=line.material.clone();paths.push(line)
 let p=extra(cosmos),body=G(p)
 planetList.push(p)
 ball(body,[0xb09688,0xffcc73,0x168dde,0xf25937,0xebaf86,0xf7bc5b,0x6ee4e3,0x546afe][j],0,0,0,1)
 if(j===2){
  for(let [a,b,c,u,v,t] of [[-.55,.48,.54,.401,.294,.32],[.62,-.22,.55,.316,.519,.319],[.49,.56,.469,.453,.243,.221],[-.4,-.62,.484,.263,.282,.236],[-.8,-.177,.23,.263,.405,.365],[0,.44,-.69,.62,.35,.404]])ball(body,0x50cd7d,a,b,c,u,v,t)
  ball(body,C.ivory,0,.9,0,.52,.123,.508)
 }
 if(j===3)for(let a=0;a<12;a++){
 let y=.69*sin(a*1.41),r=Math.sqrt(1-y*y);ball(body,0xc64420,r*cos(a*2.32)*.947,y,r*sin(a*2.32)*.944,.14,.118,.144)}
 if(j===4||j===5)for(let a=-2;a<=2;a++){let y=a*.32,r=Math.sqrt(1-y*y);cyl(body,j===5?(a%2?0xf19f53:0xffdc7e):(a%2?0xcf794e:0xffdfaf),0,y,0,r+.008,.102)}
 compact(body);planetTalk.push([2,3,5].includes(j)?face(p,0,.044,.966,.82):null)
}
for(let i=0;i<4;i++)ring(satRing,[0xffbd42,0xf9da8c,0xfff1c3,0xfbcd5d][i],0,0,0,1.29+i*.14,.066)
compact(satRing)
function bodyAt(j,x,y,s,talk=false){
 let p=planetList[j];pose(p,x,y,.6,s,0,.063*sin(tm*1.72+j));p.children[0].rotation.y=tm*(j===2&&mode==='before'?1.93:.24)
 if(planetTalk[j]){p.children[1].visible=s>.31;planetTalk[j](talk,.238*j)}
}
const cones=[0,1].map(i=>{let p=extra()
 cyl(p,0xe19d43,0,-.38,0,.332,1.016,.045)
 for(let j=0;j<3;j++)ring(p,0xffc960,0,-.04-j*.207,0,.297-.058*j,.037).rotation.x=pi/2
 ball(p,i?C.teal:0xff80a7,0,.215,0,.402);ball(p,i?0xffa968:C.cream,.023,.618,0,.312)
 ball(p,C.red,.004,.933,0,.124);return compact(p)})
function gradient(a,b,c){return tex(8,512,(ctx,w,h)=>{let g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(.63,b);g.addColorStop(1,c);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)})}
const dark=gradient('#101338','#26225a','#6950a0'),sunset=gradient('#799cea','#ffd5b7','#ffbf80')

function clearStage(){
 if(green.parent===scene){lab.add(green);green.visible=false}
 for(let a of [city,cosmos,park,orbit,...allExtras,...bars])a.visible=false
}
function orbitArt(){
 const [sx,sy]=dims(),cy=H*.02,activeN=routes[round]
 pose(orbit,0,cy,0,sx);orbit.scale.y=sy;solar.scale.y=sx/sy
 for(let n=1;n<=8;n++){
  paths[n-1].material.color.setHex(mode==='mission'&&n===route?0xffdc3d:mode==='award'&&n===activeN?0x4bfed3:0x8b8bc0)
  if(routes.indexOf(n)>=won)continue
  let phi=tm*.27/Math.pow(n,.82)+n*2.4
  if(mode==='award'&&n===activeN)phi=(.34+(tm-wonAt)*.41)*smooth((tm-wonAt)/.83)
  let s=[0,.095,.147,.16,.141,.257,.222,.185,.16][n]*Math.min(sx,1),x=sx*rad(n)*cos(phi),y=cy+sy*rad(n)*sin(phi)
  bodyAt(n-1,x,y,s)
  if(n===6)pose(satRing,x,y,.63,s,0,.21,1.13)
 }
 if(mode==='mission'){
 let r=rad(route),a=.24*sin(tm*.79),jump=Math.exp(-9*(tm-stir))*sin((tm-stir)*31)*.26
 bodyAt(activeN-1,sx*r*cos(a)+jump,cy+sy*r*sin(a),mobile?.462:.424)
 }
 drawBot(-W*(mobile?.338:.314),mobile?H*.183:.56,.34,mobile?.454:.67,.351,.084*sin(tm*1.8),mode==='award')
}
function stageArt(){
 let h=mode==='home',game=active(),t=tm-sceneT,m=mobile
 let y=h?(m?H*.14:.044):game?H*(m?.033:.021):m?.276:.191
 let X=h?(m?1.96:.325*W):m?2:2.481,B=h?(m?-1.965:.083*W):m?-2:-2.7
 let f=m?-Math.max(3.17,H*.18):-3.45
 let end=ep===5&&(['ice','party','done'].includes(mode)||mode==='after'&&cue>=89)
 farm.visible=ep===2||end;lab.visible=false;park.visible=ep===4;cosmos.visible=ep===5&&!end;city.visible=ep===3
 scene.background=cosmos.visible?dark:ep===3?sunset:sky
 if(cosmos.visible)scene.fog=null
 camera(0,0,h||game?1:1+.023*sin(t*.92),game||h?0:.042*sin(t*.722),cosmos.visible?0:ep===4?.144:.12)
 if(ep===2){
  field.position.y=f
  let pet=game?['k','c','r'][round]:h?'k':cue===30?'k':cue===31?'r':'c'
  let bop=game&&heldAt>=0||mode==='award'
  drawBot(B,y+.145*sin(tm*2.6),.34,(m?.94:1.103)*(game?.84:1),.312,.086*sin(tm*2.373),h||mode==='award',0,cue===31)
  pets[pet](X,y-.063+(bop?.14:0),m?1.12:game?1.127:1.395,bop)
  if(!game){
   let list=['k','c','r'].filter(v=>v!==pet)
   list.forEach((a,j)=>{
    let xx=m?(j?2.26:-1.97):(j?5.76:-5.77)
    if(h)xx=m?(j?3.33:-.384):(j?.405*W:.198*W)
    let yy=h?(m&&H>14?y-2.841:-2.181):m?y+3.45:-1.42
    if(!m||H>13||!h)pets[a](xx,yy+.135*sin(tm*3+j),m?.557:h?.592:.739,false)
   })
  }else bars.forEach((o,i)=>{let dx=(i-8)*.12,loud=heldAt>=0||demo>=0||bop
   pose(o,dx,y-.092,1.45,.042);o.scale.y=.191*(.174+(loud?2.221:1.03)*Math.abs(sin(tm*(loud?8:2)+i*.787)))*(1-.493*Math.abs(dx))})
 }
 if(ep===3){
  let revealed=game?won:mode==='before'?0:3;city.position.y=f;reveal(revealed)
  pets.m(X,y,m?.99:game?1.04:1.231,cue===57||mode==='award')
  drawBot(B,y+.16*cos(tm*2),.061,m?.931:game?.937:1.156,.3,.099*sin(tm*2),h||mode==='award',0,cue===57)
  if(game){
   pose(bucket,0,y-.876,.98,m?.815:1.021)
   liquid.material.color.set(mixId()>=0?mixed[mixId()]:(colours[pick[0]]||'#faf8ec'))
   stick.rotation.y=tm+.87*sin(tm*9)*Math.exp(-2.31*(tm-stir))
  }
  if(revealed===3&&cue!==57)butterflies.forEach(fn=>fn())
 }
 if(ep===4){
  let floor=game?(m?-H*.195:-2.707):f
  let hydrated=game?Math.min(3,round+wet):mode==='before'?0:3
  let span=Math.min(W*.314,4.81)
  ground.position.y=floor;pose(pond,0,floor+.053,1.82,m?.7:1)
  trees.forEach(({root,leaves,lawn,fl,target},i)=>{
   pose(root,[0,-1,1][i]*span,floor,i===0?-.449:0,m?.785:.948)
   let u=sat(hydrated-i)
   target.visible=mode==='mission'&&round===i&&!heating;target.scale.setScalar(1+.075*sin(tm*5))
   leaves.visible=lawn.visible=u>0;leaves.scale.setScalar(.035+.965*u);leaves.position.y=1.4*(1-u);lawn.scale.setScalar(.001+u)
   fl.forEach((v,k)=>{v.visible=u>.25;v.scale.setScalar(u*(1+.087*sin(tm*7+k)));v.rotation.z=.425*sin(5.5*tm+pi*k)})
  })
  let xx=game?cx*span:X,yy=game?(m?H*.086:1.257):y+.361
  pose(cloud,xx,yy+.108*sin(tm*2.692),.019,game?(m?.827:.915)*(1-.071*round+.094*heat):m?1.06:1.31,.084*cos(tm*2),.053*sin(tm*2.3))
  speakCloud(avatar==='b'&&speech>=0,.345);smileSun(false,.775)
  pose(sunny,game?W*(m?.339:.391):m?-2.864:-5.55,game?(m?H*.206:H*.284):m?H*.308:H*.315,-.582,game?.615+.167*heat:.84,0,.11*sin(tm*2))
  if(game)drawBot((round===1?1:-1)*W*.391,m?-.941:-.191,1,.402,.212,.106*sin(tm*2.75),mode==='award')
  else drawBot(B,y+.133*cos(tm*2.61),.024,m?.931:1.11,.24,.091*sin(tm*2.79),h||mode==='after')
  rain.forEach((o,i)=>{o.visible=game&&pouring&&mode==='mission';o.position.set(xx+.951*sin(i*19.24),mix(yy-.38,floor+.216,(tm*1.41+i*.2456)%1),.442)})
  mist.forEach((o,i)=>{let u=(tm*.61+i*.0937)%1;o.visible=game&&heating&&press('d');o.position.set(.81*sin(i*2.36+u*3),mix(floor+.287,yy-.38,u),.332);o.scale.setScalar(.05+.112*u)})
  if(cue===75||cue===76)pose(satRing,1.24*sin(tm),y+2.641,1,.847,0,.246,1.157)
 }
 if(ep===5){
  if(game)orbitArt()
  else if(end){
   field.position.y=m?-3.37:-3.22
   drawBot(m?-2.09:-2.65,.075+.131*cos(3*tm),.12,m?.924:1.118,.22,.06,mode==='party'||cue===89)
   drawCow(0,m?2.22:2.85,-.19+.091*sin(tm*2.821),.173,m?1.02:1.208,-.489,.065*cos(tm*2))
   if(mode==='ice'||mode==='after'&&cue>=92){scene.add(green);pose(green,0,-1.28,.52,.92)}
   if(mode==='party'||mode==='done'){
    for(let j=0;j<2;j++)pose(cones[j],(j?1:-1)*(m?.58:.689),-.747+(mode==='party'?smooth(t*2):1)*1.009+.13*sin(tm*4.18+j),2.23,.89,0,j?-.227:.227)
    if(mode==='party')spark(0,.19,t)
   }
  }else{
   let scale=m?.941:1.157
   let yy=y+.21*sin(tm*2)+.189
   bodyAt(5,X,yy,scale*1.271,avatar==='s'&&speech>=0)
   drawBot(B,y-.109+.169*cos(tm*2.95),.11,scale,.245,.047*sin(tm*2.83),h,0,cue===78)
   if(mode==='before')pose(satRing,B,y+1.352*scale,.46,.998*scale,0,.195,1.14)
   else pose(satRing,X,yy,.64,scale*1.271,0,.214+.073*sin(tm),1.14)
   bodyAt(2,m?-.292:h?.204*W:.473,y+(m?2.475:2.252),.631)
   bodyAt(3,m?-3.19:h?.391*W:5.248,y+(m?2.85:2.118),.458)
  }
 }
 if(mode==='award')spark(0,-.562,tm-wonAt)
 if(cue===57)spark(1.593,1.14,tm-voiceT)
}

function paint(){
 clearStage()
 rotor.rotation.z=tm*.476
 for(let p of [cart,aura,aim,shadowBot,bot.p,...shadowCows,...gifts,...debris,...cows.map(c=>c.p)])p.visible=false
 let d=tm-sceneT
 if(ep>1)stageArt()
 else if(mode==='home'){
 field.position.y=mobile?Math.min(-3,-H*.15):-3.56
 camera(0,0,1,.03*sin(tm*.38),.128)
 if(mobile){
 let yy=H*(H>13?.136:.121)
 drawBot(-1.94,yy+.184*sin(tm*2),.1,1.06,.18,.12,true)
 drawCow(0,2.06,yy+.24+.242*cos(tm*1.94),.5,1.184,-.53,-.15+.107*sin(tm*1.25))
 }else{
 drawBot(.093*W,-.07+.18*sin(tm*2),.51,1.255,.25,.096,true)
 drawCow(0,.323*W,.683+.262*cos(tm*1.77),1.07,1.45,-.57,-.15+.09*sin(tm*1.25))
 }
 }else if(sceneLab)labView(d)
 else if(mode==='play')gameView()
 else storyFarm(d)
 $('fx').style.opacity=String(flash)
 renderer.render(scene,cam)
}
function tick(dt){
 if(paused)return
 tm+=dt;flash=Math.max(0,flash-dt*2.8)
 if(speech>=0&&tm>=voiceEnd)hush()
 if(ep>1){if(mode!=='home'&&mode!=='done')seasonTick(dt);return}
 if(mode==='play'){let n=Math.ceil(dt/.023);for(let i=0;i<n&&mode==='play';i++)play(dt/n)}
 else if(!['home','done'].includes(mode))cut()
}
let last=performance.now()
function frame(now){
 requestAnimationFrame(frame);let dt=sat((now-last)/1000,0,.25);last=now
 if(!paused){tick(dt);paint()}
}
home();paint()
if(location.hash==='#studio'){
 window.test={start,home,hit,level,finish,skip:()=>{if($('skip'))$('skip').click()},run:n=>{home(n);launch()},state:()=>({ep,round,wet,pulses,cx,heating,pick,route,won,stage,mode,tm,cue,speech,h,x,bx,score,success,v,bounces,paused,tri:renderer.info.render.triangles}),sound:async()=>({context:ac?.state,decoded:(await Promise.all(Object.values(decoded))).filter(Boolean).length,voice:!!voice,music:!!loop}),step:(s=0,key='',draw=true)=>{keys=new Set(key.split(''));while(s>1e-5){let dt=Math.min(s,1/40);tick(dt);s-=dt}if(draw)paint()},draw:()=>{size();paint()}}
}else requestAnimationFrame(frame)
