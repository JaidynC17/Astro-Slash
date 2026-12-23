import * as T from './three.js';
import {showcase} from './showcase.js';
import {prefs,mute,choose,options} from './options.js';
import {cacheTerrain} from './cache.js';
import {Field,levels,clamp} from './world.js';
import {TAU,Q,island,asteroid,group,ball,shape,material,shadow} from './art.js';
import {astronaut,portal,star} from './cast.js';
import {alien} from './alien.js';
import {makeEffects,minimap} from './effects.js';
import {createWaves} from './waves.js';
import {bossCues} from './bossCues.js';
let renderFX,drawMap,waves,bossWarnings;
const $=id=>document.getElementById(id),canvas=$('game'),sky=$('sky'),sound=window.sfx;
const keys=new Set(),touches=new Map(),joy={u:0,v:0};
let preview,mode='home',held=false,world,scene,hero,mobs,stars,gate,debris,particles=[],toastUntil=0,shake=0,hurt=0,camU=0,camH=0,winStars=0,winKills=0,viewH=14,viewW=22,clock=0,acc=0;
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const cam=new T.OrthographicCamera(-11,11,7,-7,.1,110);
const pitch=.593,sin=Math.sin(pitch),cos=Math.cos(pitch);
const sparks=new T.OctahedronGeometry(1),dust=new T.IcosahedronGeometry(1,0);
const stageStars=levels.reduce((n,l)=>n+l.stars.length,0);

const icon=(id,s)=>$(id).querySelector('use').setAttribute('href','#'+s);
$('hearts').innerHTML='<svg><use class="back" href="#heart"/><use href="#heart"/></svg>'.repeat(5);
const typeTouch=()=>document.body.classList.add('touch');
if(matchMedia('(pointer:coarse)').matches)typeTouch();
function resize(){
 let w=innerWidth,h=innerHeight,ratio=w/h,scale=Math.min(devicePixelRatio||1,1.7,Math.sqrt(2750000/(w*h)));
 if(scaled&&world?.active)scale=Math.min(scale,.81);else scaled=false;
 renderer.setPixelRatio(scale);renderer.setSize(w,h,false);
 sky.width=Math.round(w*scale);sky.height=Math.round(h*scale);drawSky(sky,sky.width,sky.height,preview?3:world.stage);
 if(preview){preview.resize(w,h);preview.render(renderer,homeTime);return}
 viewH=Math.max(world.map.view[2],Math.min(18.9,18.8/ratio),11/ratio);
 viewW=viewH*ratio;cam.left=-viewW/2;cam.right=viewW/2;cam.top=viewH/2;cam.bottom=-viewH/2;cam.updateProjectionMatrix();
}
let cache=null,terrain,slowFrames=0,saveDraws=false;
function disposeScene(){
 waves?.dispose();
 if(cache){cache.free();cache=null}
 if(scene){
  const geometries=new Set(),mats=new Set();
  scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isMesh)geometries.add(o.geometry);if(o.material)mats.add(o.material);if(o.shadow)o.shadow.dispose()});
  for(let g of geometries)g.dispose();
  for(let m of mats){if(m.map&&m.map.image?.width>=512)m.map.dispose();m.dispose()}
 }
 waves=preview=world=scene=null;
}
function home(){
 clearKeys();disposeScene();mode='home';simTime=last=0;
 document.body.classList.add('atHome');
 $('menu').hidden=true;$('home').hidden=false;$('home').inert=false;
 canvas.inert=true;
 $('status').inert=$('touch').inert=true;
 $('toast').classList.remove('show');$('fade').style.opacity=0;
 scene=new T.Scene();preview=showcase(scene);
 homeFrame=0;resize()
}
function init(stage,entryHP){
 disposeScene();
 $('home').hidden=true;canvas.inert=false;
 document.body.classList.remove('atHome');
 world=new Field(stage,effects,Math.random,prefs.difficulty,entryHP);scene=new T.Scene();
 scene.add(new T.HemisphereLight(0xfff9ff,0xd2bcff,1.72));
 const key=new T.DirectionalLight(0xfff1d4,2.15);
 const depth=[8,11,15][stage];key.position.set(-13,25,10-depth);key.target.position.set(1,0,-depth);
 scene.add(key,key.target);key.castShadow=true;
 Object.assign(key.shadow.camera,{left:-20,right:20,top:22,bottom:-22,near:.2,far:58});key.shadow.camera.updateProjectionMatrix();
 key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.00035;key.shadow.normalBias=.028;key.shadow.intensity=.67;
 const fill=new T.DirectionalLight(0xb1dfff,1.52);fill.position.set(4,6,-8);scene.add(fill);
 terrain=group(scene);for(let l of world.land)island(terrain,l,stage);
 hero=astronaut(scene);mobs=world.mobs.map(e=>alien(scene,e));stars=world.stars.map(()=>star(scene));
 gate=portal(scene,world.gate);renderFX=makeEffects(scene,world,hero);drawMap=minimap(world);
 waves=createWaves(scene);bossWarnings=bossCues(scene,world);
 $('bossName').textContent=world.boss.name;
 $('bossLife').setAttribute('aria-label',world.boss.name+' health');
 $('bossLife').style.setProperty('--slice',100/world.boss.max+'%');
 debris=[[-7.8,-1.6,3.2,.43],[-8.43,-1.91,2.64,.18],[-6.7,-1.42,-3.7,.28],[-5.93,-1.37,-4.35,.13],[10.52,-1.19,-2.58,.37],[11.28,-.6,-2.61,.14],[10.41,-1.21,8.35,.25],[3.18,-1.77,-4.5,.21],[2.64,-1.97,-4.12,.12],[-8.8,-1.83,4.35,.32],[6.33,-1.1,13.73,.25],[7.12,-1.38,14.11,.135],[-2,-.87,15,.24]].map(a=>[asteroid(scene,...a),a[1]]);
 particles=[];shake=hurt=toastUntil=0;acc=0;
 updateHUD();clearKeys();resize();[camU,camH]=cameraTarget();setMenu('play');$('toast').classList.remove('show');
}
function updateHUD(){
 const p=world.p;
 $('kills').textContent=world.count;$('totalKills').textContent='/ '+world.mobs.length;
 $('stars').textContent=world.score;$('totalStars').textContent='/ '+world.stars.length;
 Array.from($('hearts').children).forEach((h,i)=>{
  h.classList.toggle('half',p.hp-i===.5);
  h.lastChild.style.visibility=i>=p.hp?'hidden':'visible';
 });
 $('hearts').setAttribute('aria-label',p.hp+' hearts left');
}
const attackNames={leap:'Island slam',rush:'Pincer rush',snap:'Claw snap',fan:'Prism fan',nova:'Starburst',impact:'Meteor slam',rain:'Meteor rain'};
function combatHUD(){
 const b=world.boss,p=world.p,on=b.engaged&&b.hp>0;
 const meter=$('power'),amount=Math.floor(p.recharge*100);
 meter.hidden=!!p.powers.blaster;
 if(meter.getAttribute('aria-valuenow')!==String(amount)){
  meter.setAttribute('aria-valuenow',amount);
  meter.querySelector('i').style.transform='scaleX('+p.recharge+')';
  meter.lastElementChild.textContent=amount+'%';
  meter.classList.toggle('charging',amount<100)
 }
 const hud=$('bossHud');
 if(hud.hidden===on){
  hud.hidden=!on;$('counts').hidden=on;$('status').classList.toggle('fighting',on)
 }
 if(!on)return;
 const hp=b.hp/b.max,life=$('bossLife');
 const incoming=b.flight&&b.landing.isle===(p.isle<0?world.last.isle:p.isle);
 const jumpNow=incoming&&b.flight.length-b.flight.elapsed<.37;
 const label=jumpNow?'Jump!':b.wind||b.charge||b.flight?attackNames[b.move]:Math.ceil(100*hp)+'%';
 if($('bossAction').textContent!==label)$('bossAction').textContent=label;
 hud.classList.toggle('danger',!!(b.wind||b.flight));
 if(life.dataset.health!==String(b.hp)){
  life.dataset.health=b.hp;
  life.setAttribute('aria-valuenow',Math.ceil(100*hp));
  for(const el of life.firstElementChild.children)el.style.transform='scaleX('+hp+')'
 }
}
function pulse(id){
 $(id).animate([{transform:'scale(1)'},{transform:'scale(1.24)'},{transform:'scale(1)'}],{duration:280})
}
function message(str,sec=2.3){
 $('toast').textContent=str;$('toast').classList.add('show');toastUntil=clock+sec
}
function burst(e,n,cols,force,dy=.65,kind=false){
 const ran=Math.random;
 for(let i=0;i<n;i++){
  let o=shape(scene,kind?dust:sparks,material('!'+cols[i%cols.length]),e.u,e.y+dy,-e.v);o.castShadow=o.receiveShadow=false;
  let a=ran()*TAU,s=(.4+.6*ran())*force,life=.24+ran()*.33;
  particles.push({o,x:Math.cos(a)*s,z:Math.sin(a)*s,y:ran()*s+.48,life,total:life,size:(kind?.09:.061)+.093*ran(),kind})
 }
}
function effects(name,e){
 sound.play(name);
 if(name==='arrival'){
  if(world.p.isle!==e.isle)message(e.name+' awaits!',2.4);
  burst(e,27,['#ff8945','#ffe972','#ffffff'],4,.8)
 }else if(name==='boss'){
  shake=.14;
  $('toast').classList.remove('show');
  burst(e,24,['#ffb428','#fff495','#ffffff'],3,.68)
 }else if(name==='launch'){
  burst(e,14,['#fc886c','#ffdb83','#fff5ce'],3.8,.1,true)
 }else if(name==='slam'){
  shake=world.p.isle===e.isle?.32:.13;
  burst(e,32,['#fff7cd','#ff881f','#ff275c'],6.4,.13,true)
 }else if(name==='impact'){
  shake=.22;burst(e,16,['#f55019','#ff9643','#fff77a'],4.3,.22,true)
 }else if(name==='claw'){
  shake=.115;burst(e,12,['#ffb958','#ffded6'],3.8,.16,true)
 }else if(name==='pickup'){
  const mobile=document.body.classList.contains('touch');
  const tips={jet:mobile?'Hold jump to fly':'Hold Space to fly',shield:'Invincible!',blaster:mobile?'Aim with stick · Hold fire':'Move to aim · Hold J',strength:'Super strength!'};
  message(tips[e.kind],1.35);
  burst(e,18,['#59ffd7','#fff9d3','#ffce46'],3.44,1);
 }else if(name==='spawn'){burst(e,8,['#ffffff','#ffed86'],1.65,.9)}
 else if(name==='stomp'){if(world.p.isle===e.isle)shake=.14;burst(e,17,['#ffbc59','#fff4bf'],3,.09,true)}
 else if(name==='spark'){burst(e,6,['#ff5092','#ffffff'],2,0)}
 else if(name==='pop'||name==='hit'){
  shake=name==='pop'?.13:.074;
  burst(e,name==='pop'?22:10,['#fff29a','#ffffff',['#b3ff49','#ff76be','#cc8aff','#ffb332','#26d9de','#ffca26'][e.type]],4.7,.65+(e.hop||0));
  if(name==='pop')pulse('killCounter');
 }else if(name==='gem'){burst(e,10,['#ffdc25','#fff7b6','#ffffff'],2.4);pulse('starCounter')}
 else if(name==='hurt'||name==='fall'){shake=.18;hurt=.6;pulse('hearts')}
 else if(name==='gate'){message('Gate open! Jump in',3);burst(e,30,['#77ffff','#9df7ff','#ffffff'],4.9,1)}
 else if(name==='land'||name==='jump'){burst(e,6,['#fff4cf','#e4ffcb'],1.94,.07,true)}
 else if(name==='respawn'||name==='dash'){burst(e,10,['#ccfaff','#58fafe'],3,.55)}
 if(['gem','pop','hurt','fall','clear'].includes(name))updateHUD()
}
function cameraTarget(){
 const [u,h]=world.map.view,p=world.p;
 const boss=world.boss;
 if(boss.engaged&&boss.hp&&boss.canLeap&&(boss.flight||boss.isle!==(p.isle<0?world.last.isle:p.isle))){
  // Frame the crossing without losing the player on narrow screens.
  const ground=p.isle<0?world.last.y:p.y;
  const y=p.v*sin+ground*cos+1.24;
  const bossY=boss.v*sin+(boss.y+boss.hop)*cos+1.2;
  return [p.u+clamp((boss.u-p.u)*.43,-viewW*.28,viewW*.28),y+clamp((bossY-y)*.38,-viewH*.21,viewH*.21)]
 }
 if(boss.engaged&&boss.hp&&(p.isle===boss.isle||p.isle<0&&world.last.isle===boss.isle)){
  const arena=world.land[boss.isle];
  return [arena.u+(p.u-arena.u)*.32,arena.v*sin+arena.y*cos+1.17+(p.v-arena.v)*.2]
 }
 const weight=clamp((17.3-viewW)/5.5,0,1);
 const follow=world.stage?1:clamp(Math.hypot(p.v+.7,p.u+1.45)/8.5,0,1);
 const x=p.u*.91+(u+1.45*.91)*(1-follow);
 const ground=world.last.y;
 const rise=clamp(p.y-ground,-.85,3.9);
 const y=(p.v*sin+ground*cos+1.31)*follow+(h+.44*(p.v+.7)*sin)*(1-follow)+rise*.31;
 return [x*(1-weight)+p.u*weight, Math.max(-1,y+weight*.35)];
}
const mark=document.createElement('div');mark.id='marker';document.body.insertBefore(mark,$('menu'));
mark.innerHTML='<svg><use href="#alien"/></svg><strong>GATE</strong><b></b>';
function markers(){
 const p=world.p;
 let target=world.gate;
 if(!world.finished)target=world.mobs.filter(e=>e.hp&&(e!==world.boss||world.count===world.mobs.length-1)).sort((a,b)=>Math.hypot(a.u-p.u,a.v-p.v)-Math.hypot(b.u-p.u,b.v-p.v))[0];
 const x=(target.u-camU)/viewW,y=(camH-target.v*sin-(target.y+(target.hop||0)+.84)*cos)/viewH;
 const edgeX=.5-36/innerWidth,edgeY=.5-60/innerHeight;
 if((Math.abs(x)<edgeX&&Math.abs(y)<edgeY)||!world.active){mark.hidden=true;return}
 mark.hidden=false;
 const q=Math.max(Math.abs(x)/edgeX,Math.abs(y)/edgeY);
 mark.style.left=(50+x*100/q)+'%';mark.style.top=(50+y*100/q)+'%';
 mark.classList.toggle('ready',world.finished);
 mark.lastChild.style.transform='rotate('+Math.atan2(y*innerHeight,x*innerWidth)+'rad)';
}
let dashState=false;
function render(dt){
 const t=world.time,p=world.p,H=hero,walk=p.isle>=0?p.run:0,bob=.036*Math.sin(t*3.7)+walk*.09*Math.abs(Math.sin(p.step));
 const hit=p.attack>0?1-p.attack/.285:0,cut=Math.min(1,hit*1.38),swing=hit?Math.min(1,hit*10,(1-hit)*4):0;
 H.body.position.set(p.u,p.y+bob,-p.v);H.body.visible=true;
 H.body.scale.set(1+p.squash*.4,1-p.squash*.9+Math.sin(t*33)*p.inv*.038,1+p.squash*.4);
 H.body.rotation.order='YXZ';H.body.rotation.y=p.a;H.body.rotation.x=p.dash?.49:walk*.11;
 H.head.rotation.x=-.275+.027*Math.sin(t*3.7);H.scarf.rotation.z=-.14-.11*Math.sin(t*7)-.27*walk;
 H.feet.forEach((leg,i)=>leg.rotation.x=(p.isle<0?.59:Math.sin(p.step)*walk*.81)*(i?1:-1));
 H.pivot.rotation.y=swing*p.combo*(-1.85+cut*3.66)-swing*.64;
 H.grip.rotation.x=.06+swing*1.45;H.grip.rotation.z=-.86+Math.sin(t*3.7)*.041+swing*.76;
 H.slash.scale.setScalar(.75+.25*p.force);
 H.slash.visible=hit>.09&&hit<.94;
 H.slash.rotation.y=p.combo*(-1.1+cut*2.2);H.slash.rotation.z=p.combo*.165;
 H.slash.children.forEach((o,i)=>o.material.opacity=swing*(.42+.58*p.force)*Math.sin(hit*Math.PI)*[.29,.66,.96][i]);
 let land=world.land.find(l=>Math.abs(p.u-l.u)+Math.abs(p.v-l.v)<l.r+.07&&p.y>=l.y-.02);
 H.drop.visible=!!land;
 if(land){H.drop.position.set(p.u,land.y+.024,-p.v);H.drop.material.opacity=.6-Math.min(.31,(p.y-land.y)*.133)}
 combatHUD();renderFX(t,land);drawMap(t);
 waves.update(world,dt);bossWarnings(t);
 for(let i=0;i<mobs.length;i++){
  const a=mobs[i],e=world.mobs[i],b=Math.sin(e.step+t*(world.active?0:3.9)),stretch=1+b*.053-(e.wind?.18:0);
  if(e.type===3){
   a.g.visible=world.count>=world.mobs.length-1;
   if(!a.g.visible){a.drop.visible=false;continue}
  }
  if(!e.hp&&e.dead>.27){a.g.visible=a.drop.visible=false;continue}
  a.g.position.set(e.u,e.y+e.hop+e.dead*3+(e.stun?.13:0),-e.v);
  a.drop.position.set(e.u,e.y+.017,-e.v);a.drop.visible=!!e.hp&&!e.flight;
  a.g.scale.setScalar(a.size*(1-3.4*e.dead));
  a.body.scale.set(2-stretch,stretch,2-stretch);
  if(e.flight)a.body.scale.set(.88,1.18,.88);
  a.body.rotation.order='YXZ';a.body.rotation.y=e.angle+e.dead*14;a.body.rotation.z=e.stun?Math.sin(e.stun*42)*.29:b*.059;
  a.updateBar(e,t);
  a.stalks.forEach((s,i)=>s.rotation.z=(i?-1:1)*(.39+.153*b));
  a.arms.forEach((s,i)=>s.rotation.z=(i?1:-1)*(.14+b*.46+(e.charge?.76:0)));
  a.legs.forEach((s,i)=>s.rotation.x=e.flight?1.01:(i?1:-1)*b*.45);
  a.eyes.forEach(s=>s.scale.y=(((t+i*.74)%4.8)<.085?.13:1)*(e.type===1||e.type===3?1.41:1))
 }
 for(let i=0;i<stars.length;i++){
  const s=stars[i],a=world.stars[i];
  s.g.visible=s.drop.visible=!a.taken;if(a.taken)continue;
  s.g.position.set(a.u,a.y+.656+Math.sin(t*2.6+i)*.086,-a.v);
  s.drop.position.set(a.u,a.y+.018,-a.v);
  s.gem.rotation.order='XYZ';s.gem.rotation.x=-pitch;s.gem.rotation.y=Math.sin(t*2.22+i*.43)*.51;s.gem.rotation.z=.12*Math.sin(t+i);
 }
 gate.vortex.visible=world.finished;gate.lock.visible=!world.finished;gate.vortex.rotation.z=t*2;
 if(world.finished){gate.neon.color.set('#6fffff');gate.surface.material.color.set('#237cff')}
 for(let i=0;i<debris.length;i++){
  let [o,b]=debris[i];o.rotation.y=.174*t+i;o.position.y=b+Math.sin(t*.85+i)*.17
 }
 for(let i=particles.length-1;i>=0;i--){
  const s=particles[i];s.life-=dt;
  if(s.life<=0){s.o.removeFromParent();particles.splice(i,1);continue}
  const f=s.life/s.total;
  s.o.position.x+=s.x*dt;s.o.position.z+=s.z*dt;s.o.position.y+=s.y*dt;s.y-=dt*(s.kind?2:11);
  s.o.scale.setScalar(s.size*f);s.o.rotation.z+=dt*12;
 }
 const [tu,th]=cameraTarget(),rate=1-Math.exp(-dt*5.1);
 camU+=(tu-camU)*rate;camH+=(th-camH)*rate;
 shake=prefs.shake?shake*Math.exp(-dt*14):0;hurt=Math.max(0,hurt-2*dt);$('hit').style.opacity=hurt;
 const x=camU+(Math.random()-.5)*shake,y=camH/cos+(Math.random()-.5)*shake;
 cam.position.set(x,y+sin*34,cos*34);cam.lookAt(x,y,0);
 if(!!p.dashCd!==dashState){
  dashState=!!p.dashCd;for(let id of ['dashBtn','dashLabel'])$(id).classList.toggle('spent',dashState)
 }
 if(clock>toastUntil)$('toast').classList.remove('show');
 if(saveDraws&&!cache)cache=cacheTerrain(renderer,scene,cam,terrain,pitch,world.stage);
 if(cache)cache.update();
 markers();
 renderer.render(scene,cam)
}
function clearKeys(){
 held=false;keys.clear();touches.clear();joy.u=joy.v=0;$('stick').firstElementChild.style.transform='';document.querySelectorAll('.down').forEach(b=>b.classList.remove('down'));
}
function change(stage,entryHP=5){
 mode='load';$('home').inert=true;clearKeys();$('fade').style.opacity=1;
 setTimeout(()=>{
  init(stage,entryHP);render(0);$('fade').style.opacity=0;
  message('Stage '+(stage+1)+'  ·  '+world.map.name,1.95)
 },310)
}
function setMenu(next){
 mode=next;clearKeys();last=0;simTime=0;
 const on=mode==='play';$('menu').hidden=on;$('status').inert=!on;$('touch').inert=!on;
 if(on){canvas.focus({preventScroll:true});return}
 const win=mode==='win',pause=mode==='pause';
 $('levelName').textContent=world.rules.label+'  ·  '+(win?'All three stages cleared':'Stage '+(world.stage+1)+'   ·   '+world.map.name);
 $('quit').textContent=pause?'Quit to menu':'Main menu';
 $('heading').textContent=win?'Orbit saved!':pause?'Paused':'Out of hearts!';
 $('summary').textContent=win?(winKills+world.count)+' aliens defeated and '+(winStars+world.score)+' of '+stageStars+' stars collected.':pause?(world.finished?(world.difficulty==='impossible'?'Enter the gate to recover one heart, up to five.':'Enter the glowing gate to finish this stage.'):(world.boss.engaged?world.boss.tip:'Clear the islands, then face the boss at the gate. Jump over landing waves.')+' Hold attack for full power once per second. Quick taps deal less damage.'):'You defeated '+world.count+' of '+world.mobs.length+' aliens. '+(world.boss.engaged?world.boss.tip:'Jump over landing waves. Hold attack for full power.');
 $('primary').textContent=win?'Play again':pause?'Resume':'Try again';
 $('secondary').textContent=pause?'Restart stage':'Restart game';$('secondary').hidden=win||(!pause&&world.stage===0);
 $('primary').focus({preventScroll:true});
}
function pause(){
 if(mode==='pause')setMenu('play');else if(mode==='play')setMenu('pause')
}
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{message('Full screen unavailable')}
}
if(!document.fullscreenEnabled)$('fullBtn').hidden=true;
document.addEventListener('fullscreenchange',()=>{
 const f=!!document.fullscreenElement;icon('fullBtn',f?'shrink':'expand');$('fullBtn').title=f?'Exit full screen (F)':'Full screen (F)';$('fullBtn').setAttribute('aria-label',f?'Exit full screen':'Full screen')
});
function restart(){winStars=winKills=0;change(0)}
for(const [id,fn] of Object.entries({audioBtn:mute,fullBtn:full,pauseBtn:pause,play:restart,quit:home,
 primary:()=>mode==='pause'?pause():mode==='win'?restart():change(world.stage,world.entryHP),
 secondary:()=>mode==='pause'?change(world.stage,world.entryHP):restart()})){
 $(id).onclick=()=>{if(mode==='load')return;sound.unlock();fn();sound.play('click');if(mode==='play')canvas.focus({preventScroll:true})}
}
const map={Space:'jump',KeyJ:'slash',KeyX:'slash',ShiftLeft:'dash',ShiftRight:'dash',KeyK:'dash'};
const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'];
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||$('settings').open)return;
 const k=e.code;
 if(e.repeat||mode==='load')return;sound.unlock();
 if(mode==='home'){
  if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();choose(k==='ArrowLeft'?-1:1);return}
  if((k==='Enter'||k==='Space')&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();$('play').click();return}
 }
 if(k==='Escape'||k==='KeyP'){pause();return}
 if(k==='KeyM'){mute();sound.play('click');return}
 if(k==='KeyF'&&document.fullscreenEnabled){full();return}
 if(mode!=='play'||(!map[k]&&!movement.includes(k)))return;
 e.preventDefault();advanceTo(e.timeStamp);keys.add(k);
 if(map[k])world.press(map[k]);else world.active=true;
});
addEventListener('keyup',e=>{if(keys.has(e.code))advanceTo(e.timeStamp);keys.delete(e.code)});
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'){typeTouch();return}
 if(mode!=='play'||e.button!==0)return;
 canvas.focus();sound.unlock();advanceTo(e.timeStamp);world.press('slash');held=true;canvas.setPointerCapture(e.pointerId);
});
function release(e){
 if(held||touches.has(e.pointerId))advanceTo(e.timeStamp);
 if(e.target===canvas)held=false;
 let btn=touches.get(e.pointerId);touches.delete(e.pointerId);
 if(btn==='stick'){joy.u=joy.v=0;$('stick').firstElementChild.style.transform=''}
 else if(btn)$(btn).classList.remove('down')
}
addEventListener('pointerup',release);addEventListener('pointercancel',release);
function moveStick(e){
 if(touches.get(e.pointerId)!=='stick')return;
 advanceTo(e.timeStamp);
 const r=$('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5,len=Math.hypot(x,y),radius=r.width*.33;
 const f=1/Math.max(len,radius);
 joy.u=len<5?0:x*f;joy.v=len<5?0:-y*f;
 $('stick').firstElementChild.style.transform='translate('+x*f*radius+'px,'+y*f*radius+'px)'
}
for(const btn of ['stick','jumpBtn','dashBtn','slashBtn']){
 const el=$(btn);
 el.addEventListener('pointerdown',e=>{
  if(mode!=='play')return;
  e.preventDefault();advanceTo(e.timeStamp);el.setPointerCapture(e.pointerId);touches.set(e.pointerId,btn);sound.unlock();
  if(btn==='stick')moveStick(e);else{el.classList.add('down');world.press(btn.slice(0,-3))}
 })
}
$('stick').addEventListener('pointermove',moveStick);
addEventListener('blur',()=>{clearKeys();if(mode==='play'&&world.active)pause()});
addEventListener('resize',()=>{resize();if(world&&mode!=='play')render(0)});
const down=(...codes)=>+codes.some(c=>keys.has(c));
// Sample held inputs up to the event timestamp, including taps between frames.
let last=0,simTime=0,scaled=false;
function advanceTo(ms){
  if(mode!=='play'||world.end||ms<=simTime)return;
  const dt=simTime?Math.min(.5,(ms-simTime)*.001):0;simTime=ms;
  const uv={u:down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joy.u,v:down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+joy.v};
  const slash=held||down('KeyJ','KeyX')||Array.from(touches.values()).includes('slashBtn');
  const fly=keys.has('Space')||Array.from(touches.values()).includes('jumpBtn');
  acc+=dt;clock+=dt;
  while(acc>=1/120){world.update(1/120,uv,slash,fly);acc-=1/120}
}

let homeTime=.73,homeFrame=0;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function frame(ms){
 let dt=last?Math.min(.35,(ms-last)*.001):0;last=ms;
 if(mode==='home'&&!document.hidden&&!reduced.matches&&!$('settings').open){
  homeTime+=dt;
  if(ms-homeFrame>=32){preview.render(renderer,homeTime);homeFrame=ms}
 }
 if(mode==='play'){
  if(!saveDraws&&ms>1200){
   slowFrames=dt>.053?slowFrames+1:Math.max(0,slowFrames-1);
   if(slowFrames>=6)saveDraws=true;
  }
  advanceTo(ms);
  if(saveDraws&&world.active&&!scaled&&dt>.1){
    scaled=true;
    renderer.setPixelRatio(Math.min(renderer.getPixelRatio(),.81,Math.sqrt(990000/(innerWidth*innerHeight))));
  }
  render(dt);
  if(world.end){
   sound.play(world.end);
   if(world.end==='warp'){winStars+=world.score;winKills+=world.count;change(world.stage+1,world.p.hp)}else setMenu(world.end)
  }
 }
 requestAnimationFrame(frame)
}
options();home();requestAnimationFrame(frame);
