import * as T from './three.js';
import {RoundedBoxGeometry} from './round.js';

export const TAU=Math.PI*2, Q=Math.PI/2;
const V=T.Vector3, col=new T.Color(), p=new V(), n=new V(), m4=new T.Matrix4(),m3=new T.Matrix3();
let seed=73811;
export function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296 }
const choose=list=>list[Math.floor(rand()*list.length)];
const geos=new Map(), mats=new Map();
function geo(key,f){if(!geos.has(key))geos.set(key,f());return geos.get(key)}
export function material(c){
 if(c?.isMaterial)return c;
 if(!mats.has(c)){
  const lit=c[0]!=='!',color=lit?c:c.slice(1);
  mats.set(c,lit?new T.MeshPhongMaterial({color,shininess:19,specular:0x161222}):new T.MeshBasicMaterial({color}));
 }
 return mats.get(c)
}
export function add(g,obj,x=0,y=0,z=0){g.add(obj);obj.position.set(x,y,z);return obj}
export const group=(g,...xyz)=>add(g,new T.Group(),...xyz);
export function shape(g,geometry,c,x=0,y=0,z=0){
 let o=add(g,new T.Mesh(geometry,material(c)),x,y,z);o.castShadow=true;o.receiveShadow=true;return o
}
export function ball(g,c,x,y,z,a,b=a,d=a,detail=14){
 const o=shape(g,geo('ball'+detail,()=>new T.SphereGeometry(1,detail,Math.floor(detail*.7))),c,x,y,z);
 o.scale.set(a,b,d);return o
}
export function box(g,c,x,y,z,a,b,d,r=0){
 let o=shape(g,r?geo([a,b,d,r].join(),()=>new RoundedBoxGeometry(a,b,d,2,r)):geo('box',()=>new T.BoxGeometry()),c,x,y,z);
 if(!r)o.scale.set(a,b,d);return o
}
export function cyl(g,c,x,y,z,r,h,rt=r,s=16){
 let o=shape(g,geo('c'+[rt/r,s].join(),()=>new T.CylinderGeometry(rt/r,1,1,s)),c,x,y,z);
 o.scale.set(r,h,r);return o
}
export function tor(g,c,x,y,z,r,t){
 return shape(g,geo('t'+[r,t].join(),()=>new T.TorusGeometry(r,t,8,40)),c,x,y,z)
}
function rock(g,c,x,y,z,a,b,d){
 const o=shape(g,geo('rock',()=>new T.DodecahedronGeometry(1)),c,x,y,z);
 o.scale.set(a,b,d);o.rotation.set(rand(),rand()*3,rand());return o
}
function geometry(pos,colors,normals){
 const a=new T.BufferGeometry();
 a.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 a.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 if(normals)a.setAttribute('normal',new T.Float32BufferAttribute(normals,3));else a.computeVertexNormals();
 return a
}
const bm=new T.MeshPhongMaterial({vertexColors:true,shininess:10,specular:0x090b11});
const unlit=new T.MeshBasicMaterial({vertexColors:true});
export function batch(g){
 const map=new Map(),del=[];
 g.updateWorldMatrix(true,true);
 const inv=new T.Matrix4().copy(g.matrixWorld).invert();
 g.traverse(o=>{
  if(!o.isMesh||o.material.vertexColors||o.material.map||o.material.transparent)return;
  const key=o.material.isMeshBasicMaterial?unlit:bm;
  if(!map.has(key))map.set(key,[[],[],[]]);
  const [ps,cs,ns]=map.get(key);
  const a=o.geometry.attributes,idx=o.geometry.index?.array;
  const color=o.material.color;
  m4.multiplyMatrices(inv,o.matrixWorld);m3.getNormalMatrix(m4);
  for(let j=0,jl=idx?idx.length:a.position.count;j<jl;j++){
   let i=idx?idx[j]:j;
   p.fromBufferAttribute(a.position,i).applyMatrix4(m4);
   n.fromBufferAttribute(a.normal,i).applyNormalMatrix(m3);
   ps.push(p.x,p.y,p.z);cs.push(color.r,color.g,color.b);ns.push(n.x,n.y,n.z);
  }
  del.push(o);
 });
 del.forEach(o=>o.removeFromParent());
 for(const [mat,arrays] of map) shape(g,geometry(...arrays),mat);
 return g
}
function tex(canvas){
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture
}
function canvas(size){
 let c=document.createElement('canvas');c.width=c.height=size;return c.getContext('2d')
}
let radial;
export function soft(){
 if(!radial){
  const c=canvas(128),r=c.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'#fff');r.addColorStop(.44,'#ffffffb8');r.addColorStop(1,'#fff0');
  c.fillStyle=r;c.fillRect(0,0,128,128);radial=tex(c.canvas)
 }
 return radial;
}
export function shadow(g,sz=1,opacity=.42){
 const o=shape(g,geo('plane',()=>new T.PlaneGeometry()),new T.MeshBasicMaterial({map:soft(),transparent:true,opacity,depthWrite:false,color:'#25214c'}));
 o.rotation.x=-Q;o.scale.set(sz,sz,sz);o.castShadow=o.receiveShadow=false;
 return o
}
export function glow(g,c,x,y,z,w,h=w,a=.55){
 const o=add(g,new T.Sprite(new T.SpriteMaterial({map:soft(),color:c,transparent:true,depthWrite:false,opacity:a,blending:T.AdditiveBlending})),x,y,z);
 o.scale.set(w,h,1);return o;
}
const palette=[
 ['#ffe398','#ffca6e','#f5ac51','#e58940','#b35c3b','#ffeda1','#3eaa70','#a4e948','#108f6d'],
 ['#e2c3ff','#c497ed','#a278da','#8258d5','#5238a8','#a0f8ff','#3153bc','#85fff9','#7a20bc'],
 ['#8478a7','#665887','#514674','#393051','#261c42','#a095bc','#614760','#ff8e32','#50324f'],
 ['#a6e94e','#75dd5a','#53c454','#35b75b','#138761','#c9ff61','#259850','#96f461','#107e6a']
];
// Each island gets one baked map for the ground, including the little cast shadows.
function turf(size,pal,stage){
 const c=canvas(size>5?768:512),w=c.canvas.width,S=w/size;
 let grad=c.createLinearGradient(w*.25,0,w*.85,w);grad.addColorStop(0,pal[0]);grad.addColorStop(.6,pal[1]);grad.addColorStop(1,pal[2]);
 c.fillStyle=grad;c.fillRect(0,0,w,w);
 for(let k=0;k<3;k++){
  for(let i=0;i<size*size*[1.65,5.2,12][k];i++){
   const x=rand()*w,y=rand()*w,r=(.35+rand())*[.41,.1,.036][k]*S;
   c.fillStyle=choose([pal[0],pal[3],pal[5],pal[2],pal[0],stage===2?'#423957':'#fcffc0']);c.globalAlpha=[.14,.21,.28][k];
   c.beginPath();c.ellipse(x,y,r,r*(.47+rand()*.5),rand()*3,0,TAU);c.fill();
  }
 }
 c.globalAlpha=1;c.translate(w*.5,w*.5);c.scale(S,S);
 if(stage===0){
  for(let i=0;i<size*size*.89;i++){
   const x=(rand()-.5)*size,z=(rand()-.5)*size;
   c.strokeStyle=choose(['#ffeeab95','#e792364c','#fff5dc95']);c.lineWidth=.026;
   c.beginPath();c.moveTo(x,z);c.quadraticCurveTo(x+.25,z-.09,x+.45,z+.035);c.stroke()
  }
 }else if(stage===1||stage===2){
  for(let i=0;i<size*size*1.5;i++){
   const x=(rand()-.5)*size,z=(rand()-.5)*size,r=.14+rand()*.77;
   c.fillStyle=choose([pal[5],pal[3],pal[0]])+'24';c.beginPath();c.moveTo(x,z);
   c.lineTo(x+r,z-r*rand());c.lineTo(x+rand()*r,z+r*rand());c.fill()
  }
  for(let side=0;side<4;side++){
   c.rotate(Q);
   if(stage===1) {
    c.strokeStyle='#ddfaff91';c.lineWidth=.036;
    for(let i=0;i<size;i++){
     const x=(rand()-.5)*(size-.6),z=-size/2+.12,s=.2+rand()*.48;
     c.beginPath();c.moveTo(x,z);c.lineTo(x+.12,z+s);c.lineTo(x+.43,z+.04);c.stroke()
    }
   }else{
    // Fissures stay near the edge so they never look like combat warnings.
    for(let j=0;j<size*.45;j++){
     const x=(rand()-.5)*(size-.55),z=-size/2,s=.68+rand()*Math.min(1.14,size*.1),d=rand()<.5?-1:1;
     c.beginPath();c.moveTo(x,z);c.lineTo(x+d*.11,z+.26*s);c.lineTo(x-d*.09,z+.57*s);
     c.lineTo(x+d*.23,z+.78*s);c.lineTo(x+d*.14,z+s);c.moveTo(x-d*.09,z+.57*s);c.lineTo(x-d*.45,z+.61*s);
     for(const [color,width] of [['#fd342e65',.20],['#ff5709',.092],['#ffd03d',.035]]){
      c.strokeStyle=color;c.lineWidth=width;c.stroke()
     }
    }
   }
  }
 }
 return c;
}
function ao(c,x,z,sz){
 c.save();c.translate(x,z);c.scale(sz,sz);let gr=c.createRadialGradient(0,0,0,0,0,1);
 gr.addColorStop(0,'#12324990');gr.addColorStop(.52,'#16336240');gr.addColorStop(1,'#27357000');
 c.fillStyle=gr;c.fillRect(-1,-1,2,2);c.restore()
}
function edges(w,r=.41){
 const a=[],L=w/2-r,N=Math.ceil(w*4);
 for(let side=0;side<4;side++){
  const cs=Math.cos(side*Q),sn=Math.sin(side*Q);
  const put=(x,z)=>a.push([x*cs-z*sn,z*cs+x*sn]);
  for(let j=0;j<N;j++)put(-L+2*L*j/N,-w/2);
  for(let j=0;j<5;j++)put(L+r*Math.sin(j*Q/5),-L-r*Math.cos(j*Q/5));
 }
 return a
}
function sod(g,w,pal,ctx,stage){
 const edge=edges(w-.16),pos=[],colors=[],uv=[],rim=[];
 for(let [x,z] of edge)rim.push([x,0,z]);
 for(let i=0;i<ringSize();i++){
  for(let pt of [[0,0,0],rim[(i+1)%ringSize()],rim[i]]){
   pos.push(...pt);uv.push(pt[0]/w+.5,.5-pt[2]/w)
  }
 }
 function ringSize(){return edge.length}
 const gt=new T.BufferGeometry();
 gt.setAttribute('position',new T.Float32BufferAttribute(pos,3));gt.setAttribute('uv',new T.Float32BufferAttribute(uv,2));gt.computeVertexNormals();
 const top=shape(g,gt,new T.MeshLambertMaterial({map:tex(ctx.canvas)}));top.castShadow=false;
 const ps=[],cs=[];
 function strip(a,b,c1,c2){
  const t=new T.Color(c1),d=new T.Color(c2);
  for(let j=0;j<a.length;j++){
   let k=(j+1)%a.length;
   ps.push(...a[j],...a[k],...b[j],...b[j],...a[k],...b[k]);
   for(let c of [t,t,d,d,t,d])cs.push(c.r,c.g,c.b);
  }
 }
 const wav=edge.map(([x,z],i)=>.042*Math.cos(i*1.6)+.042*Math.sin(i*.55)+rand()*.053);
 const layer=(e,y,a)=>edge.map(([x,z],i)=>[x*(1+e/w),y+wav[i]*a,z*(1+e/w)]);
 const d=layer(.15,-.069,.04),e=layer(.22,-.19,.22),f=layer(.18,-.38,.89),h=layer(.03,-.48,.9),j=layer(-.03,-.68,.62);
 strip(rim,d,pal[0],pal[5]);strip(d,e,pal[5],pal[1]);strip(e,f,pal[1],pal[3]);strip(f,h,pal[3],pal[4]);const [upper,lower]=[['#afffff','#00c4cc'],['#5d37c0','#f776ff'],['#ff4309','#ffbc12'],['#9d4b4b','#e98c4a']][stage];
 strip(h,j,upper,lower);
 shape(g,geometry(ps,cs),bm);
 // Deep faceted stone with broken vertical columns.
 const ledge=edges(w-.22,.42).filter((_,i)=>i%3===0);
 const crag=ledge.map(()=>rand());
 const shelf=(s,y,amount,a)=>ledge.map(([x,z],i)=>[x*(s+a*crag[i]),y-crag[i]*amount,z*(s+a*crag[i])]);
 const points=[],cc=[],depth=w*.165+.47;
 function facets(A,B,pal1,pal2){
  for(let i=0;i<A.length;i++){
   let k=(i+1)%A.length,c1=new T.Color(choose(pal1)),c2=new T.Color(choose(pal2));
   for(const tri of [[A[i],A[k],B[i]],[B[i],A[k],B[k]]]){
    const light=.87+rand()*.22;
    for(let v of tri){
     const col=(v===A[i]||v===A[k])?c1:c2;points.push(...v);cc.push(col.r*light,col.g*light,col.b*light)
    }
   }
  }
 }
 const a=shelf(.98,-.41,.04,.014),b=shelf(.95,-.82,.21,.044),t=shelf(.89,-.95-depth*.18,.32,.1),end=shelf(.58,-.99-depth*.58,.5,.25),core=shelf(.12,-.93-depth,.18,.29);
 const [rockA,rockB,rockC,rockD]=[
  [['#109ab4','#00cfc6','#1fc9cf'],['#0f79a2','#0c94ba','#2779b0'],['#454799','#694483','#4b4680'],['#3b275f','#3f3370','#523c7e']],
  [['#7248c6','#4b47cd','#d354fc'],['#4062c1','#357ad9','#594ccd'],['#6641c1','#ae38db','#6649cc'],['#392083','#4d318e','#22215d']],
  [['#e23b15','#c4281a','#fc5b0b','#ff7015'],['#562e52','#48234b','#7d3353'],['#3e2c55','#311f49','#4b2b53'],['#2d1c44','#271b3d','#43305b']],
  [['#d16a49','#cb6441','#b24951','#ae4650'],['#954659','#a4515d','#7a425d','#8f4460'],['#634278','#503874','#574078','#7c507e'],['#3b275f','#3f3370','#523c7e','#332766']]
 ][stage];
 facets(a,b,rockA,rockA);facets(b,t,rockB,rockC);facets(t,end,rockC,rockD);facets(end,core,rockD,['#34275f']);
 shape(g,geometry(points,cc),bm);
}
function sprout(g,x,z,s,pal,full){
 const n=full?7:3;
 for(let i=0;i<n;i++){
  let a=i/n*TAU+rand()*.71,k=s*(.49+rand()*.54),leaf=group(g,x,.008,z);leaf.rotation.y=a;
  const l=ball(leaf,choose(full?[pal[6],pal[8],pal[7],pal[8]]:[pal[0],pal[5],pal[6],pal[3]]),0,k*.32,k*.19,k*.18,k*.48,k*.09,6);
  l.rotation.x=.2+rand()*.84;
 }
}
function mushroom(g,x,z,s,c){
 const t=group(g,x,0,z);t.scale.setScalar(s);t.rotation.z=rand()*.24-.12;
 cyl(t,'#ffecc9',0,.21,0,.124,.47,.075,9);
 ball(t,c,0,.45,0,.33,.234,.33,12);
 ball(t,'#fff1d0',0,.38,0,.304,.098,.304,12);
 for(let i=0;i<5;i++){
  let a=TAU*i/5;
  ball(t,'#fff5d2',Math.cos(a)*.23,.603,Math.sin(a)*.23,.057,.031,.057,7);
 }
 ball(t,'#fff9d6',.042,.678,0,.094,.019,.075,7);
}
function daisy(g,x,z,s){
 const t=group(g,x,0,z);t.scale.setScalar(s);t.rotation.y=rand()*TAU;
 cyl(t,'#219d51',0,.126,0,.021,.25,.016,5);
 let h=group(t,0,.26,0);h.rotation.x=rand()*.85;const c=choose(['#fff5ed','#fffaf3','#fff77a','#ff779c']);
 for(let i=0;i<5;i++)ball(h,c,Math.cos(i*TAU/5)*.084,0,Math.sin(i*TAU/5)*.084,.066,.057,.066,7);
 ball(h,'#ff9b13',0,.049,0,.069,.047,.069,7)
}
function crystal(g,x,z,s,tint){
 const t=group(g,x,0,z);t.scale.setScalar(s);t.rotation.y=rand()*2;
 const [c,d]=[['#1cbbef','#93fcff'],['#b74aff','#ffacef'],['#4b6aff','#9aeeff']][tint];
 for(let i=-1;i<=1;i++){
  let a=group(t,i*.195,0,i*.095);a.rotation.z=-i*.46;a.scale.setScalar(i?.52+rand()*.23:1);
  cyl(a,c,0,.35,0,.19,.75,.182,5);cyl(a,d,0,.88,0,.182,.31,0,5);
 }
}
function stem(g,color,ax,ay,bx,by,r,tip=r){
 const branch=cyl(g,color,(ax+bx)/2,(ay+by)/2,0,r,Math.hypot(bx-ax,by-ay),tip,8);
 branch.rotation.z=-Math.atan2(bx-ax,by-ay);
}
function palm(g,x,z,s){
 const trunk=group(g,x,-.04,z);trunk.scale.setScalar(s);
 trunk.rotation.y=-.785+(x+z>0?0:Math.PI);
 for(let i=0;i<5;i++){
  const px=t=>t*t*.013;
  stem(trunk,'#a05434',px(i),i*.25,px(i+1),(i+1)*.25,.135-i*.006,.103-i*.006);
  cyl(trunk,'#eda756',px(i),i*.25+.03,0,.138-i*.006,.057,.13-i*.006,8)
 }
 const crown=group(trunk,.325,1.27,0);
 // Each bent leaf has a ridge and a tapered tip.
 const leaf=geo('frond',()=>{
  const points=[];
  const rows=[[0,0,.01],[.28,.16,.175],[.57,.15,.22],[.79,.046,.13],[.96,-.18,.001]];
  for(let j=1;j<rows.length;j++){
   const [a,b,w]=rows[j-1],[u,v,h]=rows[j];
   for(const d of [-1,1]){
    const A=[0,b+w*.48,a],B=[d*w,b,a],C=[0,v+h*.48,u],D=[d*h,v,u];
    for(const pt of [A,C,B,B,C,D,B,C,A,D,C,B])points.push(...pt)
   }
  }
  const buf=new T.BufferGeometry();buf.setAttribute('position',new T.Float32BufferAttribute(points,3));buf.computeVertexNormals();return buf
 });
 for(let i=0;i<9;i++){
  const frond=shape(crown,leaf,choose(i<5?['#069964','#059a78','#50c33e']:['#73d631','#95df2f','#45b94b']));
  frond.rotation.order='YXZ';frond.rotation.y=i<5?TAU*i/5:TAU*(i+.4)/4;
  frond.rotation.x=i<5?.05+rand()*.32:-.28-rand()*.4;frond.scale.z=.83+rand()*.22
 }
 for(let d of [-1,1])ball(crown,'#af4f2b',d*.103,-.025,.145,.116,.14,.12,9);
}
function coral(g,x,z,s){
 const root=group(g,x,0,z);root.rotation.y=-.785+rand()*.35;root.scale.setScalar(s);
 const c=choose(['#ff5738','#ff3756','#fa4541']);
 cyl(root,c,0,.32,0,.103,.64,.079,9);ball(root,'#ff936a',0,.64,0,.08);
 for(let d of [-1,1]){
  const y=d===1?.13:.25;
  stem(root,c,0,y,d*.245,y+.085,.077,.073);
  ball(root,c,d*.245,y+.085,0,.075);
  stem(root,c,d*.245,y+.085,d*.254,y+.32,.074,.06);
  ball(root,'#ffc699',d*.254,y+.32,0,.062)
 }
}
function shell(g,x,z,s){
 const base=group(g,x,.035,z);base.rotation.order='YXZ';
 base.rotation.y=-.76+rand()*.73;base.rotation.x=-.81;base.scale.setScalar(s);
 for(let j=-3;j<=3;j++){
  const a=j*.32;
  const rib=ball(base,j%2?'#ff9086':'#ffe2c8',Math.sin(a)*.11,Math.cos(a)*.11,0,.049,.149,.058,7);
  rib.rotation.z=-a
 }
}
function prism(g,x,z,s,shade){
 const base=group(g,x,0,z);base.rotation.y=-.58;base.scale.setScalar(s);
 const colors=[['#176bde','#25f1fb','!#c7ffff'],['#7234f0','#ed50ff','!#ffa7ef']];
 for(let i=-1;i<=1;i++){
  const [dark,body,tip]=colors[i===1?1-shade:shade];
  const a=group(base,i*.20,0,i===0?-.09:.026);
  a.rotation.z=-i*.42;a.rotation.x=rand()*.32-.12;a.scale.setScalar(i?.5+rand()*.28:1);
  cyl(a,dark,0,.13,0,.135,.38,.216,5);cyl(a,body,0,.528,0,.216,.416,.17,5);
  cyl(a,tip,0,.888,0,.17,.31,.002,5);
  const shine=box(a,'!#f7ffff',0,.53,.187,.031,.315,.018);shine.rotation.x=-.11
 }
}
function basalt(g,x,y,z,s){
 const base=group(g,x,y,z);base.rotation.y=-.72;base.scale.setScalar(s);
 for(let i=-1;i<=1;i++){
  const h=i?.25+rand()*.21:.68+rand()*.17;
  const a=group(base,i*.23,-.06,i===0?-.104:.095);a.rotation.z=i*-.18;
  cyl(a,i?'#483454':'#322b4a',0,h*.5,0,.151,h,.15,6);
  cyl(a,'!#ff6613',0,h,0,.151,.057,.151,6);
  cyl(a,'#59405f',0,h+.081,0,.151,.112,.126,6);
  cyl(a,'!#ffb020',0,h+.14,0,.066,.016,.05,6)
 }
}
function themedRim(g,c,l,stage,pal,spot){
 const w=l.w,r=w/2,small=w<5.3,s=small?.73:1;
 const tones=[['#ff9972','#ed9154','#fff6cb'],['#4376e1','#5d44ae','#f788ff'],['#382649','#59416d','#412842']][stage];
 for(let side=0;side<4;side++){
  // Only one palm, on a back-facing edge near a lateral corner.
  const tree=stage===0&&side===(l.id%2?3:0);
  const at=tree?(l.id%2?-1:1)*(r-.89):(side%2?-1:1)*(.19+rand()*.13)*w;
  const [x,z]=spot(side,at,.37);
  ao(c,x,z,.62*s);
  if(stage===0){
   sprout(g,x,z,.53*s,pal,true);
   if(tree)palm(g,x,z,Math.min(1.13,w*.147));
   else coral(g,x,z,s*(side===1||side===2?.77:1.03));
  }else if(stage===1)prism(g,x,z,s*(side===1||side===2?.68:1.12),side%2);
  else basalt(g,x,0,z,s*(side===1||side===2?.73:1));
  for(let i=0;i<w*.54;i++){
   const [a,b]=spot(side,(rand()-.5)*(w-.72),.25+rand()*.25);
   ao(c,a,b,.2);
   if(stage===0)shell(g,a,b,s*(.75+rand()*.45));
   else if(stage===1){
    const gem=shape(g,geo('prismChip',()=>new T.OctahedronGeometry(1)),choose(['!#e2ffff','!#ffafff','#6c36bb']),a,.085,b);
    gem.scale.set(.071,.148,.071);gem.rotation.z=rand()-.5
   }else rock(g,choose(['#362546','#5b4668','!#ff8622']),a,.04,b,.104,.088,.095)
  }
  for(let i=0;i<w*1.43;i++){
   const [a,b]=spot(side,(rand()-.5)*(w-.65),.125+rand()*.46),h=.045+rand()*.075;
   rock(g,choose(tones),a,.024,b,h,h*.66,h);
   const [rx,rz]=spot(side,(rand()-.5)*(w-.61),.153);
   if(stage===1){
    const shard=shape(g,geo('prismChip',()=>new T.OctahedronGeometry(1)),choose(['#5669ea','#4375d8','#bc56d6']),rx,-.98,rz);
    shard.scale.set(.171,.39+rand()*.47,.17);
   }else if(stage===2){
    const depth=.45+rand()*.92;
    cyl(g,choose(tones),rx,-.47-depth/2,rz,.168,depth,.19,6)
   }else rock(g,choose(['#217cb2','#21cfca','#3289b0']),rx,-.85,rz,h*1.5,h*2.1,h*1.5)
  }
 }
}
export function island(parent,l,stage){
 seed=19278+73*l.id+(stage%3)*7001;
 const g=group(parent,l.u,l.y,-l.v),decor=group(g);
 g.rotation.y=Math.PI/4;
 const pal=palette[stage],w=l.w,r=w*.5,c=turf(w,pal,stage);
 function spot(edge,along,off){
  const a=edge*Q,co=Math.cos(a),si=Math.sin(a);
  return [(r-off)*co-along*si,along*co+(r-off)*si]
 }
 if(stage!==3){
  themedRim(decor,c,l,stage,pal,spot);
  sod(g,w,pal,c,stage);batch(decor);return g
 }
 for(let side=0;side<4;side++){
  for(let i=0;i<w*2.8;i++){
   let [x,z]=spot(side,(rand()-.5)*(w-.81),rand()*.32+.14);
   sprout(decor,x,z,.13+rand()*.25,pal,false);
  }
  for(let i=0;i<w*.86;i++){
   const [x,z]=spot(side,(rand()-.5)*(w-.85),.25+rand()*.57);
   ao(c,x,z,.18);daisy(decor,x,z,.58+rand()*.63)
  }
  // Clusters of rocks, mushrooms and leaves around the rim.
  const at=(side%2?1:-1)*(.18+rand()*.22)*w;
  let [x,z]=spot(side,at,.46);
  const s=(w>5?1.13:.83)*(.92+rand()*.22);
  ao(c,x,z,.7*s);sprout(decor,x,z,.64*s,pal,true);
  const kind=(side+l.id+stage%3)%4;
  if(!kind||kind===3) {
   mushroom(decor,x,z,s,kind?'#fa5b87':'#ff5849');
   mushroom(decor,x+.34,z+.21,s*.59,'#ff7943')
  }else if(kind===2)crystal(decor,x,z,s*1.1,stage%3);
  else for(let i=0;i<3;i++){
   const k=s*(.31+rand()*.23);
   rock(decor,choose(['#7878a9','#77799d','#a5a9bd']),x+rand()*.36,.08,z+rand()*.32,k,k*.77,k*.69)
  }
  for(let i=0;i<w*.6;i++){
   const [rx,rz]=spot(side,(rand()-.5)*(w-.72),.045);
   const s=rand()*.17+.078;
   ball(decor,pal[3],rx,-.32,rz,s,s*(1.5+rand()),s,8);
   let [xx,zz]=spot(side,(rand()-.5)*(w-.69),.14);
   rock(decor,choose(['#794776','#513476','#634377']),xx,-1.16-rand()*.36,zz,s*1.26,s*2,s*1.3);
  }
 }
 for(let i=0;i<w*w*.58;i++){
  const x=(rand()-.5)*(w-1.1),z=(rand()-.5)*(w-1.1);
  sprout(decor,x,z,.09+rand()*.13,pal,false);
 }
 for(let i=0;i<w*1.25;i++){
  let [x,z]=spot(i%4,(rand()-.5)*(w-.7),.39+rand()*.47);
  for(let j=0;j<3;j++){
   const a=.05+rand()*.059;
   rock(decor,choose(['#818da9','#8ca7ad','#ebdc91']),x+rand()*.24,.029,z+rand()*.17,a,a*.75,a*.9)
  }
 }
 sod(g,w,pal,c,stage);batch(decor);
 return g;
}
export function asteroid(g,u,y,v,r){
 const a=group(g,u,y,-v);
 rock(a,'#7560af',0,0,0,r,r*.81,r);
 rock(a,'#9b81d3',r*.6,r*.21,r*.17,r*.53,r*.57,r*.64);
 rock(a,'#5c559d',-r*.54,-r*.6,.05,r*.41,r*.44,r*.44);
 return batch(a)
}
