import * as T from './three.js';
import {group,ball,shape,glow,shadow,TAU,Q,batch} from './art.js';
import {pickup,equipment} from './gear.js';
import {flashing,duration,powerNames} from './world.js';
const colors={jet:'#39ecff',shield:'#ffe355',blaster:'#ff60e1',strength:'#ff7544'};
const ids=Object.keys(colors);
const ui=document.getElementById('buffs');
const buttons={};
for(const id of ids){
 const card=document.createElement('div');
 card.className='buff';card.style.setProperty('--ink',colors[id]);card.hidden=true;
 card.innerHTML='<span>'+powerNames[id]+'</span><strong></strong><i></i>';
 ui.appendChild(card);buttons[id]=card
}
function ring(g,col,r,width){
 const m=new T.MeshBasicMaterial({color:col,transparent:true,depthWrite:false,side:T.DoubleSide});
 const o=shape(g,new T.RingGeometry(r-width,r,48),m);o.castShadow=o.receiveShadow=false;
 o.rotation.x=-Q;return o
}
function warning(g,type){
 if(type!==4&&type!==5)return;
 const cue=group(g),halo=ring(cue,type===4?'#ff237a':'#ff6f21',1.15,.085),inner=ring(cue,'#fff3c7',.96,.038);
 const dots=[];
 if(type===4){
  for(let i=0;i<14;i++){
   const dot=ball(g,'!#ff65ac',0,0,0,.045,.045,.045,6);dot.castShadow=false;dots.push(dot)
  }
 }
 return e=>{
  const dest=type===4?e.aim:e.landing;
  const on=!!(e.hp&&dest&&(e.wind||e.flight));cue.visible=on;
  for(const o of dots)o.visible=on;
  if(!on)return;
  const left=e.flight?1-e.flight.elapsed/e.flight.length:e.wind/e.tell;
  cue.position.set(dest.u,type===4?dest.y-.79:dest.y+.055,-dest.v);
  cue.scale.setScalar(type===4?.56:1.04);
  halo.material.opacity=.89+.11*Math.sin(21*left);
  inner.scale.setScalar(Math.max(.16,left));
  for(let i=0;i<dots.length;i++){
   const a=e.angle,k=(i+1)/15,mu=e.u+.575*Math.cos(a)+.81*Math.sin(a),mv=e.v+.575*Math.sin(a)-.81*Math.cos(a);
   dots[i].position.set(mu+(dest.u-mu)*k,(e.y+1.49)*(1-k)+dest.y*k,-mv-(dest.v-mv)*k);
   dots[i].scale.setScalar(.031+.022*(.5+.5*Math.cos(11*left+i)))
  }
 }
}
function dart(scene,friend){
 const g=group(scene),tint=friend?'#52faff':'#ff1670';
 const b=group(g);
 if(friend){
  ball(b,'!#3bc6ef',0,0,0,.105,.105,.416,10);
  ball(b,'!#ecffff',0,0,.049,.077,.077,.404,10)
 }else{
  ball(b,'!#ff1456',0,0,0,.221,.221,.244,12);
  ball(b,'!#ff8ed1',0,0,-.196,.134,.134,.246,10);
  ball(b,'!#ffede3',-.043,.087,.125,.095,.095,.114,9)
 }
 batch(b);g.traverse(o=>{o.castShadow=false});
 glow(g,tint,0,0,0,friend?.87:1.35,friend?.87:1.35,.94);
 return g
}
function dropModel(scene,kind){
 const card=pickup(scene,kind),drop=shadow(scene,1.18,.37),halo=ring(scene,colors[kind],.55,.038);
 return {card,drop,halo}
}
export function makeEffects(scene,world,hero){
 const gear=equipment(hero);
 const warn=world.mobs.map(e=>warning(scene,e.type));
 const pool=[[],[]],loot=Object.fromEntries(ids.map(id=>[id,dropModel(scene,id)]));
 const guide=ring(scene,'#f9ffff',.415,.041);
 const jumpHint=document.getElementById('jumpHint'),slashHint=document.getElementById('slashHint');
 let hadGun=false,hadJet=false;
 function controls(gun,jet){
  jumpHint.textContent=jet?'Hold to fly':'Jump';slashHint.textContent=gun?'Fire':'Slash';
  document.querySelector('#slashBtn use').setAttribute('href',gun?'#gun':'#sword');
  document.getElementById('slashBtn').setAttribute('aria-label',gun?'Fire':'Slash');
  document.getElementById('jumpBtn').setAttribute('aria-label',jet?'Hold to fly':'Jump');
 }
 controls(false,false);
 return function update(t,l){
  const p=world.p;
  gear(p,t);hero.grip.visible=!(p.powers.blaster&&p.firing);
  if(!!p.powers.blaster!==hadGun||!!p.powers.jet!==hadJet){
   hadGun=!!p.powers.blaster;hadJet=!!p.powers.jet;controls(hadGun,hadJet);
  }
  guide.visible=!!l&&p.y-l.y>.28;
  if(guide.visible)guide.position.set(p.u,l.y+.043,-p.v);
  for(let i=0;i<warn.length;i++)if(warn[i])warn[i](world.mobs[i]);
  for(const kind of ids){
   const button=buttons[kind],left=p.powers[kind];
   button.hidden=!left;
   if(left){
    button.lastChild.style.transform='scaleX('+(left/duration)+')';
    const txt=Math.ceil(left)+'s';
    if(button.children[1].textContent!==txt)button.children[1].textContent=txt;
    button.classList.toggle('pulse',flashing(left))
   }
   const gem=world.drops.find(it=>it.kind===kind),{card,drop,halo}=loot[kind];
   card.visible=drop.visible=halo.visible=!!gem;
   if(!gem)continue;
   const blink=flashing(gem.left);
   card.visible=!blink;halo.material.opacity=blink?.49:1;
   card.position.set(gem.u,gem.y+.91+.106*Math.sin(3.2*t),-gem.v);
   card.rotation.y=.16*Math.sin(t*2);
   drop.position.set(gem.u,gem.y+.032,-gem.v);
   halo.position.set(gem.u,gem.y+.039,-gem.v);
   halo.scale.setScalar(1+.11*Math.sin(t*4));
  }
  const counts=[0,0];
  for(const shot of world.shots){
   const key=+shot.friend,n=counts[key]++;
   const o=pool[key][n]??(pool[key][n]=dart(scene,shot.friend));
   o.visible=true;o.position.set(shot.u,shot.y,-shot.v);o.lookAt(shot.u+shot.du,shot.y+shot.dy,-shot.v-shot.dv)
  }
  for(let i=0;i<2;i++)for(let j=counts[i];j<pool[i].length;j++)pool[i][j].visible=false;
 }
}
export function minimap(world){
 const el=document.getElementById('radar'),ctx=el.getContext('2d'),ls=world.land;
 const min=Math.min(...ls.map(l=>l.u-l.r)),max=Math.max(...ls.map(l=>l.u+l.r));
 const low=Math.min(...ls.map(l=>l.v-l.r)),high=Math.max(...ls.map(l=>l.v+l.r));
 const scale=Math.min(246/(max-min),246/((high-low)*.74));
 const X=a=>142+(a.u-(min+max)/2)*scale,Y=a=>142-(a.v-(low+high)/2)*scale*.74;
 function dot(p,r,c,stroke='#191640'){
  ctx.beginPath();ctx.arc(X(p),Y(p),r,0,TAU);ctx.fillStyle=c;ctx.fill();ctx.lineWidth=2.2;ctx.strokeStyle=stroke;ctx.stroke()
 }
 let last=-1;
 return t=>{
  el.hidden=!world.active;
  if(el.hidden||t-last<.066)return;
  last=t;ctx.clearRect(0,0,284,284);
  for(const l of ls){
   const x=X(l),y=Y(l),r=l.r*scale;
   ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x,y-r*.74);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r*.74);ctx.closePath();
   ctx.fillStyle=l.id===world.p.isle?'#67cfac':'#6e6ab6';ctx.fill();
   ctx.lineJoin='round';ctx.strokeStyle='#c6c7fa';ctx.lineWidth=1.7;ctx.stroke();
  }
  dot(world.gate,9,world.finished?'#44faff':'#34306d',world.finished?'white':'#ffafa9');
  for(const d of world.drops)if(!flashing(d.left))dot(d,6,'#ffe751');
  for(const e of world.mobs)if(e.hp&&(e!==world.boss||world.count===world.mobs.length-1))dot(e,e.type===3?8:6,'#ff4965');
  dot(world.p,8,'white','#1e254c');
 }
}
