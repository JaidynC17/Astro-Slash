// Astro Slash • collectible models & wearable effects.
// Local +Z points through the face of the pickup, and forward for the player.
import * as T from './three.js';
import {group,shape,ball,box,cyl,tor,glow,batch,Q,TAU} from './art.js';

const ink='#242049', ice='#edfcff', engine='!#88ffff', gold='#ffb419';
const enamel={jet:'#39ecff',shield:'#ffe355',blaster:'#ff60e1',strength:'#ff7544'};

function plate(root,color,points,z,depth,edge){
 const s=new T.Shape();
 points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
 s.closePath();
 const geom=new T.ExtrudeGeometry(s,{depth,steps:1,bevelThickness:edge,bevelSize:edge,bevelSegments:2});
 return shape(root,geom,color,0,0,z);
}
function pack(parent){
 box(parent,ink,0,.04,0,.47,.41,.18,.05);
 box(parent,'#138ebe',0,.04,.106,.223,.34,.112,.039);
 for(let i=0;i<3;i++)box(parent,engine,0,.129-i*.082,.166,.127,.035,.012);
 for(let s of [-1,1]){
  const x=s*.213;
  cyl(parent,'#04bdda',x,.06,0,.124,.381,.124,12);
  ball(parent,'#42faff',x,.231,0,.124,.13,.124,12);
  cyl(parent,ice,x,.215,0,.135,.058,.135,12);
  cyl(parent,ink,x,-.09,0,.132,.072,.132,12);
  cyl(parent,'#4e5681',x,-.166,0,.134,.1,.095,12);
  cyl(parent,engine,x,-.215,0,.137,.031,.137,12);
  box(parent,engine,x-.037,.072,.11,.037,.15,.025,.01);
 }
}
function exhaust(parent){
 for(let i of [-1,1]){
  cyl(parent,'!#ff7926',i*.213,-.14,0,.006,.285,.11,9);
  cyl(parent,'!#fff451',i*.213,-.094,.029,.01,.191,.093,9);
  ball(parent,'!#fffdc1',i*.213,-.024,.057,.066,.063,.067,9);
 }
}
function crest(parent){
 const path=[[0,.346],[.32,.222],[.319,.013],[.264,-.146],[.17,-.269],[0,-.384],[-.17,-.269],[-.264,-.146],[-.319,.013],[-.32,.222]];
 plate(parent,'#f89e10',path,-.06,.083,.035);
 plate(parent,'!#fff382',path,.045,.016,.011);
 plate(parent,'#ffa50a',path.map(([x,y])=>[x*.85,y*.85]),.07,.02,.01);
 plate(parent,'#432a95',path.map(([x,y])=>[x*.762,y*.762]),.097,.012,.012);
 const star=[];
 for(let i=0;i<10;i++){
  const r=i%2?.09:.183;
  star.push([r*Math.sin(i*TAU/10),.018+r*Math.cos(i*TAU/10)]);
 }
 plate(parent,'!#fff57c',star,.13,.028,.008);
}
function cannon(parent){
 // +X is down the barrel until the whole model is aligned to the player's aim.
 const gun=group(parent);
 box(gun,ink,-.202,-.112,0,.142,.327,.135,.024).rotation.z=-.27;
 box(gun,'#ff4289',-.23,-.241,0,.164,.066,.16,.02).rotation.z=-.27;
 cyl(gun,'#502368',.209,.032,0,.092,.32,.092,12).rotation.z=-Q;
 box(gun,'#f71a97',-.086,.034,0,.47,.229,.2,.056);
 box(gun,'#ffb5ed',-.097,.134,0,.382,.049,.153,.021);
 box(gun,ink,-.12,.184,0,.11,.072,.066);
 cyl(gun,'#9647dc',-.094,.249,0,.066,.267,.076,10).rotation.z=-Q;
 cyl(gun,engine,.043,.249,0,.06,.024,.067,10).rotation.z=-Q;
 for(let s of [-1,1]){
  box(gun,'#732273',-.107,.041,.099*s,.23,.101,.027,.011);
  for(let i=0;i<3;i++)box(gun,engine,i*.057-.157,.039,.115*s,.024,.062,.018).rotation.z=-.29;
 }
 for(const [x,c,r,l] of [[.125,ice,.142,.066],[.203,engine,.102,.082],[.316,'#f91995',.129,.113],[.373,ice,.111,.024],[.393,ink,.084,.021],[.408,engine,.062,.013]]){
  cyl(gun,c,x,.033,0,r,l,r,12).rotation.z=-Q;
 }
}
function glove(parent){
 box(parent,'#b51647',-.035,-.232,0,.431,.204,.322,.063);
 box(parent,ice,-.035,-.201,0,.449,.132,.34,.042);
 box(parent,gold,-.035,-.203,.17,.164,.1,.028,.012);
 ball(parent,'#dc1931',-.033,.003,0,.278,.222,.178,14);
 box(parent,'#ff3c27',-.056,.127,0,.534,.397,.401,.156);
 ball(parent,'#ff4834',.218,.011,.07,.12,.173,.136,13).rotation.z=-.62;
 ball(parent,'!#ffb157',-.16,.241,.18,.089,.03,.019,10).rotation.z=.27;
 ball(parent,'!#ffede7',-.221,.219,.18,.036,.023,.017,9);
}
export function pickup(parent,kind){
 const card=group(parent),face=group(card),tint=enamel[kind];
 face.rotation.x=-.593;
 // The raised lip and the dark enamel field keep the silhouette legible against grass.
 cyl(face,ink,0,0,-.113,.538,.115,.538,32).rotation.x=Q;
 tor(face,'!'+tint,0,0,-.035,.508,.038);
 tor(face,'!#fff9df',0,0,-.019,.54,.011);
 const item=group(face,0,0,.14);
 if(kind==='jet'){
  pack(item);
  const fire=group(item,0,-.225,0);fire.scale.y=.82;exhaust(fire);
  item.rotation.set(.07,-.23,-.14);item.position.y=.042;
 }else if(kind==='shield'){
  crest(item);item.rotation.y=-.23;item.scale.setScalar(1.05);
 }else if(kind==='blaster'){
  cannon(item);item.rotation.set(.08,-.21,.41);item.position.y=.033;
 }else{
  glove(item);item.rotation.set(.07,-.17,-.3);item.scale.setScalar(1.12);
 }
 batch(face);
 glow(face,tint,0,0,-.22,1.97,1.97,.61);
 return card;
}
function bubble(parent){
 // An orthographic camera has a constant view vector. Shade the rim in
 // view space so it stays circular as the character turns and leans.
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{shine:{value:1}},
  vertexShader:`varying vec3 eyeNormal;
   void main(){
    eyeNormal=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec3 eyeNormal;
   uniform float shine;
   void main(){
    vec3 n=normalize(eyeNormal);
    float f=pow(1.-abs(n.z),2.);
    float rim=smoothstep(.35,.82,f);
    float glint=pow(max(0.,dot(n,normalize(vec3(-.57,.66,.462)))),90.);
    vec3 color=mix(vec3(1.,.58,.035),vec3(1.,1.,.79),rim+glint);
    gl_FragColor=vec4(color,min(1.,shine*(.062+.84*f+.38*rim+.56*glint)));
    #include <colorspace_fragment>
   }`
 });
 const o=shape(parent,new T.SphereGeometry(1.166,36,22),mat,0,1,0);
 o.castShadow=o.receiveShadow=false;o.renderOrder=7;
 return o;
}
export function equipment(hero){
 const shield=bubble(hero.body);
 const booster=group(hero.body,0,.91,-.47);
 booster.rotation.y=Math.PI;booster.scale.setScalar(1.46);
 pack(booster);batch(booster);
 const fire=group(booster,0,-.225,0);exhaust(fire);batch(fire);
 const gun=group(hero.pivot,.44,.153,.693);gun.rotation.y=-Q;
 gun.scale.setScalar(1.2);cannon(gun);batch(gun);
 const spark=glow(gun,'#ff9aff',.456,.033,0,.63,.63,.96);
 const heat=group(hero.body);
 const aura=glow(heat,'#ff5a19',0,.83,0,2.13,2.13,.59);
 const sparks=group(heat);
 for(let j=0;j<10;j++){
  const a=j*TAU/10,r=.61+.13*(j%3);
  const ember=shape(sparks,new T.OctahedronGeometry(1),j%2?'!#ffd54b':'!#ff5627',Math.sin(a)*r,.38+(j*7%10)*.113,Math.cos(a)*r);
  ember.scale.set(.045,.086+j%3*.035,.045);ember.rotation.z=.21;
 }
 batch(sparks);
 for(let g of [heat,gun,shield,booster])g.visible=false;
 for(let g of [heat,fire])g.traverse(o=>{o.castShadow=o.receiveShadow=false});
 return (p,t)=>{
  const charges=p.powers;
  shield.visible=charges.shield>0;
  if(shield.visible)shield.material.uniforms.shine.value=.94+.18*Math.sin(t*6);
  booster.visible=charges.jet>0;
  if(booster.visible){
   fire.visible=!!p.thrust;
   fire.scale.y=1.35+.23*Math.sin(t*39)+.14*Math.cos(t*47);
  }
  gun.visible=charges.blaster>0&&p.firing>0;
  if(gun.visible){
   const blast=.5+.5*Math.cos(t*53);
   gun.position.z=.693-.045*blast;
   spark.material.opacity=.25+.75*blast;
  }
  heat.visible=charges.strength>0;
  if(heat.visible){
   sparks.rotation.y=t*2.51;
   sparks.position.y=.132*Math.sin(t*7);
   aura.material.opacity=.51+.19*Math.cos(t*9);
  }
 };
}
