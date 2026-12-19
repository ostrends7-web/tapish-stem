import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const pi=Math.PI, sin=Math.sin,cos=Math.cos,vec=(...a)=>new T.Vector3(...a)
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
const cast=new T.Group()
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
function actBot(t,m,wave,point,shock){
 let blink=(t%3.68<.118)?.085:1
 bot.eyes.forEach((e,i)=>{e.scale.y=blink*(shock?1.19:1);e.position.x=(i-.5)*.89+.07*sin(t*1.53);e.position.y=.154+(shock?.06:0)})
 bot.spring.rotation.z=.22*sin(t*5);bot.head.rotation.z=.056*sin(t*2.5)+(shock?.16:0);bot.head.rotation.y=.1*sin(t*2.2)+point*.39;bot.head.rotation.x=.06*sin(t*4)+point*.29
 bot.arms[0].rotation.z=wave?-1.87+.19*sin(t*10):shock?-2.03:-.31+.2*sin(t*3.1)
 bot.arms[1].rotation.z=shock?2.05:.31+point*.89+.12*sin(t*3.4)
 bot.arms[1].rotation.x=point*(-.78);bot.arms[0].rotation.x=wave?-.57:-.26*Math.abs(sin(t*2))
 bot.feet.forEach((f,id)=>f.rotation.x=.16*sin(t*4+id*pi))
 bot.faceSmile.visible=!m&&!shock;bot.mouth.visible=!bot.faceSmile.visible
 bot.mouth.scale.set(shock?.79:1,m?.35+.87*Math.abs(sin(t*15)):(shock?1.49:.1),1)
}

// The Tapish rig and primitive helpers above are from the team's original five stories.
const ink=0x202753,ivory=0xfff9ea
function capsule(i) {
  const p=new T.Group(),accent=i?0x9850ff:0xf66014, edge=i?0xf091ff:0xffbb14
  // Raised lid, rounded pressure hull, porthole seals, landing feet and insignia
  ball(p,ivory,0,.06,0,.695,.846,.695)
  cyl(p,ivory,0,-.16,0,.687,.57,.578)
  cyl(p,accent,0,-.46,0,.61,.176,.57)
  cyl(p,ink,0,-.59,0,.53,.114,.5)
  cyl(p,edge,0,-.656,0,.462,.059,.404)
  cyl(p,accent,0,.72,0,.36,.105,.463)
  cyl(p,ink,0,.81,0,.26,.084,.33)
  ball(p,edge,0,.86,0,.194,.116,.194)
  cyl(p,0x23395d,0,.98,0,.032,.20)
  ball(p,0xff5450,0,1.113,0,.088)
  for(const d of [-1,1]) {
    let wing=G(p,d*.629,-.342,-.02)
    box(wing,accent,0,0,0,.323,.746,.45,.13).rotation.z=d*.412
    box(wing,edge,d*.12,-.244,0,.291,.245,.46,.08).rotation.z=d*.25
    box(wing,ink,d*.135,-.439,0,.28,.19,.413,.072)
    box(wing,0xffeed1,d*.125,-.529,0,.314,.058,.434,.021)
    cyl(p,ink,d*.51,.201,.389,.097,.095).rotation.x=Math.PI/2
    ball(p,edge,d*.51,.201,.452,.07)
  }
  let window=G(p,0,.15,.59)
  for(const [r,z,c] of [[.532,-.06,accent],[.469,.026,ink],[.39,.074,0x155085],[.353,.097,0x102853]])ball(window,c,0,0,z,r,r,.142)
  for(let d of [-1,1])ball(window,0x5bfff9,d*.125,.01,.251,.041,.093,.018,true)
  arc(window,0x68fff9,[[-.061,-.08,.257],[0,-.119,.261],[.061,-.08,.257]],.015)
  ball(window,0xc5fbff,-.143,.206,.218,.089,.034,.018,true).rotation.z=.45
  ball(window,ivory,-.248,.123,.19,.025)
  for(let j=0;j<4;j++){
    let t=j*pi/2+pi/4
    ball(window,ivory,.424*cos(t),.424*sin(t),.114,.024)
  }
  compact(window)
  p.children.filter(o=>o.isGroup&&o!==window).forEach(compact)
  return compact(p)
}
function pad(i) {
  const p=new T.Group(),light=i?0xff9dff:0x85ffef,rail=i?0x8f5ebc:0x137a9d
  for(let d of [-1,1])box(p,ink,d*.578,-.135,.13,.24,.173,.85,.037)
  cyl(p,ink,0,-.063,0,.943,.185,.893)
  cyl(p,rail,0,-.03,0,1,.088,.985)
  cyl(p,ivory,0,.042,0,.987,.093,1)
  cyl(p,ink,0,.1,0,.852,.034)
  for(let r of [.29,.61,.763])ring(p,light,0,.121,0,r,.017,true).rotation.x=pi/2
  for(let a=0;a<16;a++){
    const t=pi*a/8
    box(p,a%2?ink:light,.945*cos(t),.064,.945*sin(t),.125,.066,.137,.023,!(a%2)).rotation.y=-t
  }
  compact(p);return p
}
export function rig(canvas) {
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true})
  if(!context) throw Error('WebGL 2 unavailable')
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  renderer.setClearColor(0x111021,0)
  const scene=new T.Scene(),cam=new T.OrthographicCamera(0,1,1,0,.1,1600)
  cam.position.z=800
  let key=new T.DirectionalLight(0xffecd6,2.32);key.position.set(-4,7,4)
  let rim=new T.DirectionalLight(0xcdeeff,2.65);rim.position.set(5,5,-4)
  scene.add(key,rim,new T.HemisphereLight(0xfffbef,0xe7bada,1.71))
  const items=[bot.p,capsule(0),capsule(1),pad(0),pad(1)]
  scene.add(...items)
  const units=[4.56,2.55,2.55,2.14,2.14]
  let width=0,height=0
  function fit(w,h,dpr){
    if(w===width && h===height)return
    width=w;height=h
    cam.right=w;cam.top=h;cam.updateProjectionMatrix()
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
  }
  function draw(layout,t,talk=false,happy=false) {
    actBot(t,talk,true,.15, false)
    items.forEach((obj,i)=>{
      let b=layout[i];obj.visible=!!b;if(!b)return
      obj.position.set(b.x,height-b.y,i===0?120:i<3?80:-100)
      obj.scale.setScalar(b.w/units[i])
      if(i===0)obj.rotation.set(.02,.23,-.115+.04*sin(t*2)+(happy?.09:0))
      else if(i<3)obj.rotation.set(.076,(i===1?1:-1)*(.12+.128*sin(1.9*t)),(i===1?-1:1)*.034*cos(t*2))
      else obj.rotation.set(.267,t*.105,0)
    })
    renderer.render(scene,cam)
  }
  return {fit,draw}
}

