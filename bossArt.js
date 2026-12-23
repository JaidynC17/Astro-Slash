import * as T from './three.js';
import {group,ball,cyl,box,tor,shape,shadow,glow,batch,TAU,Q} from './art.js';

const ink='#201332',cream='#fff6cb',gold='#ffad0d',aqua='!#81ffff';
const sides=[-1,1],up=new T.Vector3(0,1,0);
function rod(g,c,from,to,r,end=r){
 const a=new T.Vector3(...from),b=new T.Vector3(...to);
 const m=a.clone().lerp(b,.5);
 const o=cyl(g,c,m.x,m.y,m.z,r,a.distanceTo(b),end,8);
 o.quaternion.setFromUnitVectors(up,b.sub(a).normalize());
}
function jewel(g,c,x,y,z,r,h=r){
 const o=shape(g,new T.OctahedronGeometry(1),c,x,y,z);
 o.scale.set(r,h,r);o.rotation.y=.52;
 return o
}
function eye(g,x,y,z,r,iris){
 const a=group(g,x,y,z);
 a.scale.setScalar(r);
 ball(a,'#fffafe',0,0,0,1,1.065,.87,16);
 ball(a,iris,0,.01,.755,.641,.72,.29,12);
 ball(a,ink,0,.01,.84,.495,.587,.29,12);
 ball(a,'!#ffffff',-.196,.3,1.1,.201,.2,.1,8);
 ball(a,'!#b2ecff',.219,-.214,1.1,.094,.103,.06,8);
}
function crown(g,y,r,stone){
 const band=group(g,0,y,-.045);
 cyl(band,gold,0,.076,0,r,.16,r*1.048,10);
 tor(band,'#ffdc41',0,.03,0,r,.044).rotation.x=Q;
 for(let i=0;i<5;i++){
  const a=TAU*i/5,x=Math.sin(a),z=Math.cos(a);
  const tip=[r*x*1.17,i?.403:.476,r*z*1.17];
  rod(band,gold,[r*x*.84,.1,r*z*.84],tip,.178,.022);
  ball(band,'#fff88d',...tip,.061,.067,.061,8)
 }
 jewel(band,stone,0,.145,r*1.295,.112,.137);
}

// The crab has a separate thumb joint so a wind-up opens each pincer.
function clawford(body){
 const shell=group(body,0,.934,0),legs=[],claws=[];
 shell.rotation.x=-.325;
 const coral='#ff5626',red='#de2140',melon='#ff963a';
 ball(shell,red,0,-.135,0,.947,.551,.643,20);
 ball(shell,coral,0,.012,0,.982,.613,.703,20);
 ball(shell,melon,0,-.226,.268,.823,.43,.454,22);
 ball(shell,cream,0,-.423,.414,.559,.275,.332,22);
 ball(shell,ink,0,-.115,.711,.328,.156,.055,14);
 ball(shell,'#ff5270',0,-.205,.759,.158,.063,.032,10);
 for(const i of sides){
  box(shell,cream,.107*i,-.043,.767,.141,.141,.044,.023);
  ball(shell,red,.529*i,-.011,.569,.126,.069,.044,10);
  for(let j=0;j<3;j++){
   const x=(.56+j*.158)*i;
   ball(shell,melon,x,.295-j*.046,-.294+j*.083,.115,.144,.126,9);
   const leg=group(body,.59*i,.537,.411*(j-1));legs.push({leg,i,j});
   const knee=[.416*i,.02,.147*(j-1)];
   rod(leg,red,[0,0,0],knee,.157,.106);
   ball(leg,coral,...knee,.115,.124,.132,9);
   rod(leg,coral,knee,[.512*i,-.515,.223*(j-1)],.125,.037);
   batch(leg)
  }
  rod(shell,coral,[.279*i,.26,.22],[.365*i,.791,.194],.142,.1);
  ball(shell,red,.37*i,.768,.138,.332,.34,.31,14);
  eye(shell,.37*i,.814,.237,.294,'#2f84ba');
  box(shell,ink,.378*i,1.048,.453,.446,.084,.082,.039).rotation.z=i*.32;

  const arm=group(body,.78*i,.79,.128);
  rod(arm,red,[0,0,0],[.523*i,.125,.315],.143,.162);
  const palm=group(arm,.572*i,.215,.343);palm.rotation.x=-.4;
  ball(palm,red,0,0,0,.412,.443,.341,14);
  ball(palm,coral,.033*i,.062,.025,.411,.432,.337,14);
  rod(palm,coral,[.197*i,.135,0],[.264*i,.628,0],.236,.157);
  rod(palm,melon,[.265*i,.603,0],[.05*i,.941,0],.16,.017);
  ball(palm,melon,.123*i,.186,.336,.121,.082,.023,9);
  const thumb=group(palm,-.193*i,.144,0);
  rod(thumb,red,[0,0,0],[-.096*i,.35,0],.178,.136);
  rod(thumb,melon,[-.095*i,.35,0],[.035*i,.648,0],.137,.01);
  batch(thumb);batch(arm);
  claws.push({i,arm,thumb})
 }
 batch(shell);
 return (t,w,c,e)=>{
  const snap=e.move==='snap';
  for(const {leg,i,j} of legs)leg.rotation.x=.27*i*Math.sin(2*t+j*Math.PI);
  for(const {i,arm,thumb} of claws){
   arm.rotation.z=i*(.057+.109*Math.sin(t+i)+.493*w-.31*c);
   arm.rotation.y=-i*((snap?1.24:.71)*c-.21*w);
   arm.position.z=.128+.473*c;
   arm.position.x=i*(.78-(snap?.46:.05)*c);
   thumb.rotation.z=i*(.24+.16*Math.sin(t*1.31)+.49*w-.31*c)
  }
 }
}

function prismQueen(body){
 const float=group(body),bell=group(float,0,1.477,0),frills=[],satellites=[];
 bell.rotation.x=-.346;
 const lilac='#bb60ff',pink='#ff70dc',purple='#7724c7';
 ball(bell,purple,0,-.051,0,.935,.599,.811,20);
 ball(bell,lilac,0,.257,0,.906,.601,.783,20);
 ball(bell,'#48187d',0,-.045,.44,.711,.51,.433,16);
 for(let j=0;j<10;j++){
  const a=TAU*(j+.5)/10,x=Math.sin(a),z=Math.cos(a);
  ball(bell,j%2?pink:lilac,x*.77,-.35,z*.575,.24,.197,.209,12);
  jewel(bell,j%2?'#ffe8ad':aqua,x*.867,.397,z*.762,.08,.106);
  const tentacle=group(float,.62*x,1.084,.51*z);
  const bend=[x*.29,-.435,z*.266],tip=[x*.139,-.842-(j%2)*.091,z*.142];
  rod(tentacle,purple,[0,.175,0],bend,.13,.096);
  ball(tentacle,pink,...bend,.105,.13,.105,9);
  rod(tentacle,j%2?pink:lilac,bend,tip,.092,.055);
  ball(tentacle,aqua,...tip,.082,.113,.082,8);
  batch(tentacle);frills.push({tentacle,x,z,a})
 }
 for(const i of sides){
  eye(bell,.274*i,.02,.786,.201,'#b51b96');
  rod(bell,ink,[i*.349,.164,.918],[i*.584,.231,.849],.06,.014);
  rod(bell,ink,[i*.4,.112,.901],[i*.58,.14,.862],.05,.012);
  ball(bell,pink,.458*i,-.152,.754,.092,.043,.036,9);
  const gem=group(float,1.24*i,1.267,.178);
  jewel(gem,'#1ecbff',0,0,0,.205,.409);
  jewel(gem,aqua,0,0,.123,.098,.263);
  tor(gem,gold,0,0,0,.248,.038).rotation.x=Q;
  batch(gem);satellites.push({i,gem})
 }
 ball(bell,ink,0,-.188,.861,.113,.101,.045,11);
 ball(bell,pink,0,-.227,.894,.066,.044,.018,9);
 jewel(bell,aqua,0,.347,.793,.116,.152);
 crown(bell,.764,.367,aqua);
 batch(bell);
 return (t,w,c,e)=>{
  float.position.y=.115*Math.sin(t*.61)+.172*w;
  bell.scale.x=1+.06*Math.sin(t*.61)+c*.1;
  for(const {tentacle,x,z,a} of frills){
   const drift=.329*Math.sin(t*.81+a)+.509*w-.126*c;
   tentacle.rotation.z=x*drift;tentacle.rotation.x=-z*drift
  }
  for(const {gem,i} of satellites){
   gem.rotation.y=t*.842;gem.rotation.z=i*.243*Math.sin(t);
   gem.position.y=1.267+.176*Math.sin(.63*t+i)+.594*w;
   gem.position.z=.178+.594*c;
   gem.position.x=i*(1.24+(e.move==='nova'?.324:-.378)*c);
  }
 }
}

// A glowing inner body shows through the gaps between the basalt plates.
function kingMeteor(body){
 const core=group(body,0,1.301,0),fists=[];
 const basalt='#2c2b58',slate='#45406c',obsidian='#191834',fire='!#ff531b',lava='!#ffb116';
 core.rotation.x=-.36;
 const stone=new T.DodecahedronGeometry(1);
 function boulder(g,c,x,y,z,sx,sy,sz,tilt=0){
  const r=shape(g,stone,c,x,y,z);
  r.scale.set(sx,sy,sz);r.rotation.z=tilt;return r
 }
 boulder(core,fire,0,-.04,0,.948,.907,.793);
 for(let j=0;j<9;j++){
  const a=j*TAU/9;
  boulder(core,j%2?basalt:slate,.682*Math.sin(a),.643*Math.cos(a),-.146,.397,.374,.611,-a)
 }
 boulder(core,obsidian,0,.095,.243,1.003,.795,.671);
 boulder(core,basalt,0,-.063,-.617,.461,.443,.291);
 jewel(core,fire,0,-.07,-.879,.137,.236);
 for(const i of sides){
  boulder(body,basalt,i*.458,.303,.092,.448,.329,.521,-i*.11);
  boulder(core,basalt,.67*i,-.052,.391,.329,.54,.355,-i*.46);
  rod(core,slate,[i*.674,.479,0],[1.045*i,.838,0],.265,.182);
  rod(core,fire,[1.045*i,.838,0],[1.082*i,.92,0],.182,.157);
  rod(core,cream,[1.082*i,.92,0],[1.142*i,1.331,0],.161,.02);
  // Fierce angled brows and bright molten eyes.
  const eye=group(core,.348*i,.142,.839);eye.rotation.z=i*.366;eye.rotation.y=i*.29;
  ball(eye,fire,0,0,0,.272,.181,.087,12);
  ball(eye,'!#ffe65a',0,0,.044,.207,.136,.081,12);
  ball(eye,ink,-.019*i,0,.122,.048,.118,.026,9);
  box(eye,slate,0,.145,0,.676,.177,.187,.044);
  const fissure=[[.91*i,.17,.578],[.754*i,.005,.708],[.856*i,-.102,.666],[.693*i,-.299,.762]];
  for(let j=0;j<3;j++)rod(core,fire,fissure[j],fissure[j+1],.04,.034);
  rod(core,cream,[i*.322,-.201,.813],[i*.282,-.398,.848],.091,.016);

  const fist=group(body,1.179*i,1.016,.185);
  boulder(fist,fire,0,0,0,.49,.465,.455);
  boulder(fist,basalt,0,.149,0,.548,.375,.501,-i*.221);
  boulder(fist,obsidian,.063*i,-.237,.027,.466,.284,.439,i*.056);
  for(let j=-1;j<=1;j++){
   boulder(fist,slate,j*.267,.064,.387,.168,.243,.194,-.12*i);
   jewel(fist,lava,j*.267,.071,.552,.052,.09)
  }
  boulder(fist,basalt,-i*.336,-.156,.154,.202,.214,.224);
  batch(fist);fists.push({i,fist})
 }
 ball(core,ink,0,-.299,.743,.46,.206,.065,16);
 ball(core,fire,0,-.359,.804,.254,.074,.043,10);
 jewel(core,lava,0,.491,.753,.118,.216);
 crown(core,.874,.437,fire);
 batch(core);batch(body);
 return (t,w,c,e)=>{
  for(const {i,fist} of fists){
   const lift=e.move==='rain'?1.084:.792;
   fist.position.y=1.016+.116*Math.sin(t*.82+i)+lift*w-.457*c;
   fist.position.x=i*(1.179+.192*w);
   fist.position.z=.185+.381*c;
   fist.rotation.z=i*(.151*Math.sin(t*.774+i)+.314*w);
   fist.rotation.x=-.687*w+.548*c
  }
 }
}

export function bossAlien(parent,e){
 const g=group(parent),body=group(g),id=e.variant??0;
 const pose=[clawford,prismQueen,kingMeteor][id](body);
 const drop=shadow(parent,[3.28,2.82,3.45][id],.58);
 const colors=['#ff8037','#ff5ad2','#ff520d'];
 const aura=glow(body,colors[id],0,1.18,-.168,4.57,3.93,0);
 // Isolate the glow from the shared material used by terrain and other actors.
 let paint;
 body.traverse(o=>{
  if(o.isMesh&&o.material.isMeshPhongMaterial){
   paint??=o.material.clone();
   o.material=paint
  }
 });
 function updateBar(mob,time){
  const t=time===undefined?mob.step:time*5.8;
  const ready=mob.wind/(mob.tell||1),release=mob.charge/(mob.duration||1);
  const w=mob.wind>0?.25+.75*Math.sin(Q*(1-ready)):0;
  const c=mob.charge>0?Math.min(1,release*3):0;
  const flash=Math.min(1,mob.stun*9);
  paint.emissive.set(flash?'#fff5fc':colors[id]);
  paint.emissiveIntensity=flash*.68+w*(.234+.101*Math.sin(t*4));
  aura.material.opacity=w*(.57+.17*Math.sin(t*4))+c*.34;
  aura.visible=aura.material.opacity>0;
  pose(t,w,c,mob)
 }
 updateBar(e);
 return {g,body,drop,size:1,eyes:[],legs:[],arms:[],stalks:[],updateBar}
}
