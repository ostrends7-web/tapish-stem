// Scenery is painted once per resize, independently of the 3D renderer.
export function landscape(c, moon) {
  const w=c.clientWidth,h=c.clientHeight
  if (!w||!h) return
  const d=Math.min(2,devicePixelRatio||1)
  c.width=w*d; c.height=h*d
  const ctx=c.getContext('2d'), W=600,H=400,ratio=w/h
  ctx.scale(c.width/W,c.height/H)
  const rand=(()=>{let s=moon?248:117;return ()=>((s=(s*16807)%2147483647)/2147483647)})()
  function gradient(y,a,b,...extra){
    let g=ctx.createLinearGradient(0,y,0,H)
    let arr=[a,b,...extra];arr.forEach((col,i)=>g.addColorStop(i/(arr.length-1),col));return g
  }
  function oval(x,y,a,b,col){ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,7);ctx.fillStyle=col;ctx.fill()}
  function disc(x,y,r,col){oval(x,y,r,r*ratio/1.5,col)}
  function draw(pts,col){ctx.beginPath();pts.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=col;ctx.fill()}
  function path(d,col){ctx.fillStyle=col;ctx.fill(new Path2D(d))}
  function glow(x,y,r,col){
    let g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
    oval(x,y,r,r,g)
  }
  function sparkle(x,y,r,col='#fff'){
    draw([[x,y-r*1.6],[x+r*.22,y-r*.24],[x+r,y],[x+r*.22,y+r*.24],[x,y+r*1.6],[x-r*.22,y+r*.24],[x-r,y],[x-r*.22,y-r*.24]],col)
  }
  function cloud(x,y,r){
    ctx.save();ctx.translate(x,y);ctx.scale(r,r)
    const shape='M-101 17 Q-103 1 -78 0 Q-65 -28 -39 -20 C-20 -67 28 -65 36 -27 Q70 -34 80 0 Q105 -1 106 17 Q49 29 -101 17Z'
    path(shape,'#9cddff');ctx.translate(0,-7);path(shape,'#eafaff')
    oval(-12,-24,31,23,'#fffffa');oval(54,-5,21,13,'#fcffff')
    ctx.restore()
  }
  function mountain(x,y,r,tint,side,ice){
    let A=[[x-r*1.3,358],[x-r*.82,y+68],[x-r*.57,y+78],[x-r*.28,y+27],[x,y],[x+r*.2,y+18],[x+r*.61,y+75],[x+r*.68,y+68],[x+r*1.35,355]]
    draw(A,tint);draw([[x,y],[x-r*.06,y+44],[x+r*.23,y+77],[x+r*.13,y+88],[x+r*.21,341],...A.slice(7).reverse(),A[6],A[5]],side)
    if(ice){
      draw([A[3],A[4],A[5],[x+r*.43,y+50],[x+r*.13,y+34],[x+r*.11,y+46],[x-r*.04,y+31],[x-r*.26,y+56],[x-r*.24,y+39],[x-r*.42,y+51]],'#eaf9ff')
      draw([A[4],A[5],[x+r*.43,y+50],[x+r*.13,y+34],[x+r*.11,y+46],[x-r*.04,y+31]],'#b9e2ff')
    }
  }
  function pine(x,y,r){
    ctx.save();ctx.translate(x,y);ctx.scale(r,r)
    draw([[-3,0],[-2,-58],[2,-58],[4,0]],'#3f325d')
    for(let i=0;i<3;i++){
      let w=22-4*i,t=-15-i*18
      draw([[-w,t],[0,t-46],[w,t],[0,t+4]],i?'#156374':'#15546a')
      draw([[-w,t],[0,t-46],[3,t-15],[-4,t-17],[-2,t-9]],i===2?'#63d88a':'#27b39a')
    }ctx.restore()
  }
  function crater(x,y,r){
    oval(x,y+2,r+2,r*.236,'#b3acee')
    oval(x,y,r,r*.23,'#554f8b')
    oval(x+1,y+1,r*.83,r*.139,'#7c74b9')
  }
  function stone(x,y,r){
    draw([[x-r*1.07,y],[x-r*.66,y-r*.71],[x+r*.19,y-r],[x+r*.84,y-r*.67],[x+r,y],[x,y+r*.16]],'#575582')
    draw([[x-r*1.07,y],[x-r*.66,y-r*.71],[x+.19*r,y-r],[x+r*.84,y-r*.67],[x+r*.12,y-r*.55],[x-r*.16,y-r*.27]],'#bcb5ed')
    draw([[x-r*.16,y-r*.27],[x+r*.12,y-r*.55],[x+r*.84,y-r*.67],[x+r,y],[x+.15*r,y]],'#827cc5')
  }
  ctx.fillStyle=moon?gradient(0,'#151544','#35317d','#865bd5','#ffb8d5','#cdbcea'):gradient(0,'#1867c6','#26adf3','#68def4','#ffe8b0','#ffc585')
  ctx.fillRect(0,0,W,H)
  if(!moon) {
    glow(123,142,145,'#fff4a7ca');disc(122,141,32,'#fff8b2')
    cloud(27,143,.76);cloud(538,110,.68);cloud(466,160,.35);cloud(118,200,.38);cloud(612,217,.85)
    for(let i=0;i<16;i++)oval(rand()*W,148+rand()*78,14+rand()*60,1+rand()*3,'#ffffff38')
    for(let i=0;i<4;i++){
      let x=375+rand()*66, y=96+rand()*33;ctx.beginPath();ctx.moveTo(x-7,y-4);ctx.quadraticCurveTo(x,y-3,x+2,y);ctx.quadraticCurveTo(x+5,y-5,x+10,y-4);ctx.strokeStyle='#095799a0';ctx.lineWidth=1.65;ctx.stroke()
    }
    for(let i=0;i<7;i++)mountain(i*100,199+rand()*41,117,'#8baed8','#78a6d5',true)
    mountain(410,183,128,'#6c99cf','#5c80bb',true);mountain(106,171,145,'#72a5d4','#5883bf',true)
    mountain(540,163,107,'#5c8ccb','#4769ac',true)
    path('M0 208 Q110 275 167 274 Q267 270 341 293 Q440 244 600 236 L600 400H0Z','#3e92a8')
    path('M0 256 Q98 244 219 303 Q410 324 600 233 V400 H0Z','#258686')
    path('M0 302 Q230 274 600 306 V350H0Z','#62cce0')
    for(let i=0;i<24;i++)oval(80+rand()*410,296+rand()*22,rand()*44,1.1,'#b8f9efaf')
    path('M0 268 Q88 273 220 310 Q300 339 428 289 L600 257V400H0Z','#4eb376')
    for(let i=0;i<36;i++){
      let x=rand()*W
      if(Math.abs(x-300)>128)pine(x,315-Math.abs(x-300)*.071,.32+rand()*.31)
    }
    path('M0 296 Q200 325 355 313 Q527 280 600 288 V400H0Z',gradient(288,'#bfed5c','#57bd64','#197377'))
    for(let [x,y,r] of [[46,328,1.35],[145,328,.78],[513,325,1.13],[576,327,1.5],[2,348,1.75],[95,318,.89],[474,347,.66]])pine(x,y,r)
    path('M0 334 Q300 304 600 333 V400H0Z',gradient(315,'#b4ec63','#63c36b','#209072'))
    for(let i=0;i<43;i++)oval(rand()*600,338+rand()*71,6+rand()*22,1+rand()*3,'#1f786b33')
    for(let i=0;i<130;i++){
      let x=rand()*600,y=326+rand()*90
      if(Math.abs(x-300)<110)continue
      let r=3+rand()*4
      draw([[x-r,y-r],[x,y-r*.45],[x+r*.96,y-r*1.3],[x+1,y+2]],rand()>.5?'#d8f370':'#2b9a69')
      if(i%7===0)disc(x,y-r*1.4,3,i%2?'#fff4b2':'#ffd358')
    }
    for(let i=0;i<24;i++) {
      let x=rand()*130,y=389+rand()*32,r=12+rand()*22
      for(let u of [x,600-x]) {oval(u,y,r,r,'#146077');oval(u,y-7,r*.84,r*.81,'#238878')}
    }
  } else {
    glow(440,107,169,'#cb85fa50')
    for(let i=0;i<163;i++){
      let x=rand()*600,y=rand()*239
      if(i%17===0)sparkle(x,y,2+rand()*3)
      else disc(x,y,.48+1.1*rand(),'#eaeaffb0')
    }
    for(let [x,y] of [[130,112],[500,54],[348,175]]) {
      let g=ctx.createLinearGradient(x,y,x+72,y-35);g.addColorStop(0,'#fff');g.addColorStop(1,'#f7a6ff00')
      draw([[x,y],[x+73,y-37],[x+4,y+1]],g)
    }
    // Earth above the lunar horizon
    ctx.save();ctx.translate(474,132);ctx.scale(1,ratio/1.5);ctx.rotate(-.26)
    glow(0,0,102,'#56bfff8a');discSafe()
    function discSafe(){
      oval(0,0,48,48,'#a5faff');ctx.save();ctx.clip()
      let g=ctx.createLinearGradient(-30,-42,22,31);g.addColorStop(0,'#abfeff');g.addColorStop(.48,'#38afeb');g.addColorStop(1,'#3943af')
      oval(1,1,47,47,g)
      path('M-48 -37 L-21 -42 -3 -30 -6 -20 -18 -19 -24 -7 -35 0 -36 12 -49 3Z M-32 5 L-13 7 -3 15 -10 22 -16 33 -27 49 -28 26 -36 18Z M4 -41 L45 -26 53 5 27 -2 20 -13 3 -17 -4 -20 11 -27 Z M12 -8 L33 -6 40 3 21 17 19 30 7 31 -2 10Z','#67e5be')
      for(let i=0;i<13;i++)oval(rand()*76-40,rand()*80-40,6+rand()*18,rand()*3,'#f4fdffb8')
      path('M-47 -3 Q14 56 35 -40 L66 -22 V60H-58Z','#251c8470')
      ctx.restore()
    }
    ctx.restore()
    for(let i=0;i<6;i++)mountain(i*125,195+rand()*30,150,'#9977ca','#725db1',false)
    mountain(92,186,125,'#af9dda','#6968b0',false)
    mountain(537,204,145,'#bfa0e4','#7573ca',false)
    path('M0 252 L64 272 148 258 280 278 422 272 535 236 600 222V400H0Z','#605b9f')
    path('M0 260 Q209 312 385 283 Q492 259 600 266 V400 H0Z',gradient(260,'#e4d5ff','#a69cd9','#7771ae'))
    path('M0 279 Q222 346 600 278 L600 331 Q215 313 0 357Z','#d4c6f388')
    for(let [x,y,r] of [[422,303,31],[86,298,37],[502,361,58],[34,331,12],[215,287,16],[161,355,23],[254,398,55]])crater(x,y,r)
    for(let i=0;i<80;i++){
      let x=rand()*600,y=292+rand()*115
      if(Math.abs(x-300)<100)continue
      if(i%5===0)stone(x,y,4+rand()*9)
      else oval(x,y,1+rand()*6,1+rand()*2,'#564b9166')
    }
    for(let [x,y,r] of [[560,325,36],[611,310,63],[30,397,62],[88,401,38],[564,402,36],[99,340,15],[3,314,30]])stone(x,y,r)
  }
  oval(300,351,92,12,moon?'#23145065':'#1c615980')
}

