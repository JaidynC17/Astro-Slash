import {bosses,awaken,bossStep} from './bosses.js';
import {levels} from './maps.js';
export {levels};
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const dist=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v);
const offset=(l,u,v)=>({u:l.u+u,v:l.v+v,y:l.y,isle:l.id});
const norm=Math.hypot;
export const powerNames={jet:'Jetpack',shield:'Invincibility',blaster:'Rapid blaster',strength:'Super strength'};
export const duration=7;
export const flashing=left=>left<=2&&left>0&&Math.floor((2-left)*5)%2===0;
const tick=(obj,keys,dt)=>{for(const k of keys)obj[k]=Math.max(0,(obj[k]||0)-dt-1e-12)};
const heading=(a,b)=>Math.atan2(b.u-a.u,a.v-b.v);
const powerKeys=Object.keys(powerNames);
function onIsland(p,l,margin=0) {
 const a=Math.abs(p.u-l.u),b=Math.abs(p.v-l.v);
 return a+b<=l.r+margin && Math.max(a,b)<=l.r+margin-.1;
}
function keepIn(p,l,margin=.75) {
 const x=p.u-l.u,z=p.v-l.v,k=Math.min(1,(l.r-margin)/(Math.abs(x)+Math.abs(z)||.00001));
 p.u=l.u+x*k;p.v=l.v+z*k;
}
function gap(l,b){
 // Diagonal squares become axis-aligned in this basis.
 const x=Math.abs(l.u-b.u),y=Math.abs(l.v-b.v),r=l.r+b.r;
 return Math.hypot(Math.max(0,x+y-r),Math.max(0,Math.abs(x-y)-r))*Math.SQRT1_2
}
const breathingRoom=e=>e.type===3?1.25:e.type===5?.96:.81;
const center=e=>e.y+e.hop+(e.type===4?1.22:e.type===3?1:.65);
// Speed changes enemy movement and projectile travel. Pace changes the
// gap between attacks, while warning time stays long enough for a dodge.
export const difficulties={
 easy:      {label:'Easy',      speed:.80,pace:1.30,tell:1.22,damage:.5, bossHP:.75,inv:1.8},
 medium:    {label:'Medium',    speed:1,pace:1,tell:1,damage:1,bossHP:1,inv:1.45},
 hard:      {label:'Hard',      speed:1.15,pace:.85,tell:.87,damage:1.5,bossHP:1.17,inv:1.18},
 impossible:{label:'Impossible',speed:1.31,pace:.65,tell:.74,damage:2,bossHP:1.45,inv:.96}
};
export class Field {
 constructor(stage=0,fx=()=>{},random=Math.random,difficulty='medium',entryHP=5){
  this.difficulty=difficulty;
  this.entryHP=stage>0&&difficulty==='impossible'?clamp(entryHP,.5,5):5;
  this.rules=difficulties[difficulty];
  const map=this.map=levels[stage];this.stage=stage;this.fx=fx;this.random=random;
  this.land=map.land.map(([u,v,y,w],id)=>({u,v,y,w,id,r:w*Math.SQRT1_2}));
  for(const l of this.land)l.near=this.land.filter(b=>b!==l&&gap(l,b)<4.18).map(b=>b.id);
  const place=([id,u,v])=>offset(this.land[id],u,v);
  this.gate=place(map.gate);
  this.mobs=map.mobs.map((m,i)=>{
   let type=m[3],q=place(m),hp=[2,2,3,9,4,3][type];
   return {...q,type,id:i,home:{...q},hp,max:hp,angle:q.u>0?-.32:.27,step:i*1.47,stun:0,hop:0,cd:(type===4?1.9+i*.13:.55+i*.09)*this.rules.pace,wind:0,charge:0,dead:0,ku:0,kv:0,jumpCD:(2.85+(i%3)*.61)*this.rules.pace,flight:null,landing:null};
  });
  this.boss=this.mobs.find(e=>e.type===3);
  const boss=bosses[stage],hp=Math.round(boss.hp*this.rules.bossHP);
  Object.assign(this.boss,boss,{hp,max:hp,variant:stage,engaged:false});
  this.stars=map.stars.map((v,id)=>({...place(v),id,taken:false}));
  this.p={...offset(this.land[0],...map.start),a:.52,du:0,dv:0,dy:0,run:0,hp:this.entryHP,inv:0,grace:.12,attack:0,recharge:1,force:1,cd:0,dash:0,dashCd:0,combo:0,swing:0,step:0,hop:0,squash:0,bu:0,bv:0,
    powers:{jet:0,shield:0,blaster:0,strength:0},firing:0,thrust:false};
  this.last={...offset(this.land[0],...map.start)};
  this.count=this.score=this.time=0;this.active=false;this.end='';this.finished=false;
  this.waves=[];this.drops=[];this.shots=[];this.bag=[];this.spawn(true);
 }
 // Randomized bag guarantees each of the four appears once per cycle.
 spawn(first=false){
  const p=this.p,rand=this.random;
  if(!this.bag.length)this.bag=powerKeys.slice();
  const kind=this.bag.splice(Math.floor(rand()*this.bag.length),1)[0];
  const home=this.land[p.isle<0?this.last.isle:p.isle];
  let near=this.land.filter(l=>l!==home&&dist(p,l)<9.4&&home.near.includes(l.id));
  let l=near.length&&rand()<.28&&!first?near[Math.floor(near.length*rand())]:home;
  let best,value=-Infinity;
  for(let k=0;k<36;k++){
   let a=rand()*Math.PI*2,s=(.21+rand()*.65)*(l.r-.58)/(Math.abs(Math.sin(a))+Math.abs(Math.cos(a)));
   let pos=offset(l,Math.cos(a)*s,Math.sin(a)*s);
   if(first&&this.stage===0)pos=offset(l,-3.46+rand()*.85,.68+rand()*.87);
   const h=dist(p,pos);
   const clearance=Math.min(2,dist(pos,this.gate)-.78,...this.stars.filter(x=>!x.taken).map(x=>dist(x,pos)),...this.mobs.filter(x=>x.hp).map(x=>dist(x,pos)-.33),...this.drops.map(x=>dist(x,pos)-1.25));
   const rating=clearance+rand()*.26-Math.max(0,1.9-h)*3-Math.max(0,h-6)*.4;
   if(rating>value){value=rating;best=pos}
  }
  const item={...best,kind,left:duration};
  this.drops.push(item);this.nextDrop=12+rand()*6;
  if(!first)this.fx('spawn',item)
 }
 press(k){
  if(this.end)return;
  this.active=true;const p=this.p;
  if(k==='jump')p.jumpBuf=.15;
  if(k==='slash')p.slashBuf=.2;
  if(k==='dash'&&p.dashCd<=0)p.dashBuf=.14;
 }
 wave(e,kind){
  const l=this.land[e.isle],x=Math.abs(e.u-l.u),z=Math.abs(e.v-l.v);
  // Reach the farthest corner, even for an off-center landing.
  const limit=norm(l.r+Math.max(x,z),Math.min(x,z))+1.08;
  this.waves.push({u:e.u,v:e.v,y:l.y,isle:l.id,kind,r:0,limit,spent:false});
 }
 advanceWaves(dt){
  const p=this.p;
  for(let i=this.waves.length-1;i>=0;i--){
   const w=this.waves[i],prev=w.r;
   w.r+=dt*this.rules.speed*(w.kind==='boss'?8:w.kind==='frog'?7:6.4);
   const distance=dist(w,p);
   if(!w.spent&&distance<=w.r+.13&&distance>=prev-.23){
    // Resolve the passing edge just once, even if the player jumps over it.
    w.spent=true;
    if(p.isle===w.isle){
     const damage=w.kind==='boss'?2:w.kind==='meteor'?1:Math.max(.5,2-.5*Math.floor(distance/1.5));
     this.hurt(w,damage);
    }
   }
   if(w.r>w.limit)this.waves.splice(i,1);
  }
 }
 hurt(e,damage=1){
  const p=this.p;if(p.inv>0||p.powers.shield||p.dash>0||p.y< -2||this.end)return;
  const d=dist(p,e)||1;
  p.bu=(p.u-e.u)/d*5.6;p.bv=(p.v-e.v)/d*5.6;
  const hearts=Math.max(.5,Math.round(damage*this.rules.damage*2)*.5);
  p.inv=this.rules.inv;p.hp=Math.max(0,p.hp-hearts);this.fx('hurt',p);
  if(!p.hp)this.end='lose';
 }
 kill(e){
  if(e.deadMarked)return;
  e.hp=0;e.deadMarked=true;e.landing=e.flight=null;e.wind=e.charge=0;
  this.count++;this.fx('pop',e);
  if(this.count===this.mobs.length){
   this.waves.length=0;
   this.finished=true;this.fx('gate',this.gate);
  }else if(this.count===this.mobs.length-1)this.fx('arrival',this.boss);
 }
 knock(e,du,dv,gun=false){
  const f=norm(du,dv)||1,boss=e.type===3,strong=!!this.p.powers.strength;
  if(boss&&!e.engaged)return;
  const force=gun?1:this.p.force;
  const kick=(gun?3.7:13.6)*(strong?1.93:1)*(boss?.26:1)*force;
  if(!boss||(!e.wind&&!e.charge)){e.ku=du/f*kick;e.kv=dv/f*kick}
  if(boss)e.stun=.096;
  else if(force>=.28){
   e.stun=gun?.155:.325*force;e.cd=gun?.46:.7*force;e.wind=e.charge=0;
   if(!e.flight)e.landing=null;
  }
  const swordBoost=strong?(boss?2:4):1;
  e.hp-=gun?(strong?2:1)*(boss?.36:1):force*swordBoost;
  if(e.hp<=1e-8){this.kill(e);return}
  this.fx('hit',e)
 }
 shoot(actor,friend,target){
  const a=actor.a??actor.angle,x=friend?.44:.575,z=friend?1.04:.81;
  const start={u:actor.u+x*Math.cos(a)+z*Math.sin(a),v:actor.v+x*Math.sin(a)-z*Math.cos(a),y:actor.y+(friend?.85:1.49)};
  // Player shots follow the barrel. Only alien gunners use a target point.
  const du=friend?Math.sin(a):target.u-start.u;
  const dv=friend?-Math.cos(a):target.v-start.v;
  const dy=friend?0:target.y-start.y;
  const speed=friend?21:(5.25+this.stage*.4)*this.rules.speed;
  const factor=speed/Math.max(.01,norm(du,dv,dy));
  const bolt={...start,du:du*factor,dv:dv*factor,dy:dy*factor,friend,left:friend?.68:2.4};
  this.shots.push(bolt);this.fx(friend?'laser':'bolt',bolt);
 }
 advanceShots(dt){
  const p=this.p;
  for(let i=this.shots.length-1;i>=0;i--){
   const s=this.shots[i];
   s.u+=s.du*dt;s.v+=s.dv*dt;s.y+=s.dy*dt;s.left-=dt;
   if(s.friend){
    for(const e of this.mobs){
     if(!e.hp||(e.type===3&&!e.engaged)||dist(e,s)>(e.type===3?.99:.75)||Math.abs(center(e)-s.y)>(e.type===4?1.2:e.type===3?1.03:.75))continue;
     this.knock(e,e.u-p.u,e.v-p.v,true);s.left=0;break
    }
   }else if(this.finished)s.left=0;
   else if(dist(p,s)<.603&&Math.abs(p.y+.89-s.y)<.9){
    this.hurt(s);this.fx('spark',s);s.left=0
   }
   if(s.left<=0||s.y< -2||this.land.some(l=>onIsland(s,l)&&s.y<l.y-.04&&s.y>l.y-1.5))this.shots.splice(i,1)
  }
 }
 player(dt,move,attackHeld,jumpHeld){
  const p=this.p;
  tick(p,['cd','dashCd','inv','attack','dash','squash','jumpBuf','slashBuf','dashBuf','grace','firing'],dt);
  tick(p.powers,powerKeys,dt);
  p.recharge=Math.min(1,p.recharge+dt+1e-12);
  const len=norm(move.u,move.v),u=move.u/Math.max(1,len),v=move.v/Math.max(1,len);
  if(p.dashBuf&&p.dashCd<=0){
   p.dashBuf=0;p.dash=.152;p.dashCd=.87;p.dashU=len?move.u/len:Math.sin(p.a);p.dashV=len?move.v/len:-Math.cos(p.a);
   this.fx('dash',p);
  }
  if(p.jumpBuf&&p.grace>0){
   p.dy=10.8;p.jumpBuf=0;p.grace=0;p.isle=-1;this.fx('jump',p);
  }
  p.thrust=!!(jumpHeld&&p.powers.jet);
  if(p.thrust&&p.isle!==-1){p.dy=6.8;p.isle=-1;p.grace=0}
  const speed=p.thrust?7.65:6.2;
  const drag=Math.exp(-dt*(p.isle===-1?14:24));
  p.du=u*speed+(p.du-u*speed)*drag;p.dv=v*speed+(p.dv-v*speed)*drag;
  p.bu*=Math.exp(-dt*8);p.bv*=Math.exp(-dt*8);
  p.u+=dt*((p.dash?p.dashU*15:p.du)+p.bu);p.v+=dt*((p.dash?p.dashV*15:p.dv)+p.bv);
  p.run=norm(p.du,p.dv)/speed;
  p.step+=dt*p.run*14;
  const prev=p.y,standing=p.isle;
  if(p.thrust){
   const ceiling=this.last.y+3.64;
   p.dy+=clamp(Math.min(6.6,(ceiling-p.y)*6)-p.dy,-dt*46,dt*48)
  }else p.dy-=dt*25.4;
  p.y+=p.dy*dt;p.isle=-1;
  if(p.dy<=0)for(let l of this.land)if(prev>=l.y-.001&&p.y<=l.y&&onIsland(p,l,.16)){
   p.y=l.y;p.isle=l.id;p.grace=.125;
   if(standing<0&&p.dy< -2){p.squash=.14;this.fx('land',p)}
   p.dy=0;
   if(onIsland(p,l,-.58))this.last={u:p.u,v:p.v,y:p.y,isle:l.id};
   break;
  }
  if(p.y< -4){
   if(!p.powers.shield){p.hp=Math.max(0,p.hp-1);this.fx('fall',p)}
   if(!p.hp){this.end='lose';return}
   Object.assign(p,this.last,{inv:1.75,du:0,dv:0,dy:0,bu:0,bv:0,grace:.125,dash:0,attack:0});this.fx('respawn',p);
  }
  for(const s of this.stars)if(!s.taken&&dist(p,s)<.76&&Math.abs(p.y-s.y-.32)<1.48){
   s.taken=true;this.score++;this.fx('gem',s);
  }
  for(let i=this.drops.length-1;i>=0;i--){
   const item=this.drops[i];
   item.left-=dt;
   if(item.left<=1e-8){this.drops.splice(i,1);continue}
   if(dist(item,p)<.94&&Math.abs(p.y-item.y-.25)<1.42){
    this.drops.splice(i,1);p.powers[item.kind]=duration;this.fx('pickup',item);
   }
  }
  this.nextDrop-=dt;
  if(this.nextDrop<=0)this.spawn();
  const gun=p.powers.blaster>0;
  if(len&&(gun||p.attack<.05))p.a=Math.atan2(u,-v);
  // Each tap strikes immediately. A held sword waits for a full charge.
  const attack=gun?(p.slashBuf||attackHeld)&&!p.cd:p.slashBuf||(attackHeld&&p.recharge===1);
  if(attack&&p.y> -1.3){
   p.slashBuf=0;
   if(gun){
    p.firing=.159;p.cd=.115;p.attack=0;
    this.shoot(p,true)
   }else{
    let d=2.75,target=null;
    for(const e of this.mobs){
     if(!e.hp||(e.type===3&&!e.engaged)||Math.abs(center(e)-p.y-.81)>=1.57)continue;
     const range=dist(e,p);
     if(range<d){d=range;target=e}
    }
    if(target)p.a=heading(p,target);
    p.force=p.recharge**1.45;p.recharge=0;p.attack=.285;p.swing++;p.combo=p.swing%2===1?1:-1;
    this.fx('slash',p)
   }
  }
 }
 leapTarget(e,l){
  const p=this.p;
  if(p.isle<0||p.isle===l.id||e.jumpCD||dist(e,p)>13.25)return;
  const dest=this.land[p.isle];
  const n=l.near.includes(dest.id)?dest:l.near.map(i=>this.land[i]).filter(b=>b.near.includes(dest.id)&&dist(b,p)+1<dist(l,p)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
  if(!n)return;
  const pos=offset(n,(p.u-n.u)*.9,(p.v-n.v)*.9);
  keepIn(pos,n,1.14);
  return pos;
 }
 enemy(e,dt){
  if(!e.hp){
   e.dead+=dt;e.u+=e.ku*dt;e.v+=e.kv*dt;e.ku*=Math.exp(-dt*6);e.kv*=Math.exp(-dt*6);return
  }
  const p=this.p,l=this.land[e.isle],d=dist(p,e),dx=(p.u-e.u)/(d||1),dz=(p.v-e.v)/(d||1),big=e.type===3,gun=e.type===4,frog=e.type===5;
  if(big&&!e.engaged)return;
  if(p.attack>.055&&e.hitBy!==p.swing&&Math.abs(center(e)-p.y-.81)<1.57&&d<(big?2.63:2.25)&&(d<1.1||-dx*Math.sin(p.a)+dz*Math.cos(p.a)>-.18)){
   e.hitBy=p.swing;
   this.knock(e,d>.03?-dx:Math.sin(p.a),d>.03?-dz:-Math.cos(p.a));
   if(!e.hp)return;
  }
  if(big){bossStep(this,e,dt);return}
  const wasWind=e.wind;
  tick(e,['cd','stun','wind','charge','jumpCD'],dt);
  e.step+=dt*(e.wind?24:5.8);
  if(wasWind&&!e.wind&&!e.stun){
   if(e.landing){
    e.flight={from:{u:e.u,v:e.v,y:e.y},elapsed:0,length:(.81+.032*dist(e,e.landing))/this.rules.speed};
    this.fx('hop',e)
   }else if(gun){
    this.shoot(e,false,e.aim);e.cd=(2.63-this.stage*.22)*this.rules.pace;
   }else{e.charge=.27;e.cd=1.45*this.rules.pace;}
  }
  if(e.flight){
   const b=e.flight,q=e.landing;
   b.elapsed+=dt;const k=Math.min(1,b.elapsed/b.length);
   for(const axis of ['u','v','y'])e[axis]=b.from[axis]+(q[axis]-b.from[axis])*k;
   e.hop=4*k*(1-k)*3.22;
   if(k===1){
    e.isle=q.isle;e.home={...q};e.jumpCD=2.3*this.rules.pace;e.cd=.93*this.rules.pace;e.flight=e.landing=null;
    this.fx('stomp',e);
    this.wave(e,'frog');
   }
   return
  }
  const aggro=onIsland(p,l,.6)&&Math.abs(p.y-e.y)<2.7;
  if(e.stun){
   e.u+=e.ku*dt;e.v+=e.kv*dt;e.ku*=Math.exp(-dt*7.3);e.kv*=Math.exp(-dt*7.3);
   e.hop=Math.sin(Math.min(1,e.stun/.33)*Math.PI)*.38;
   if(!onIsland(e,l,.29)){this.kill(e);return}
   return;
  }else if(e.charge){
   e.u+=e.cu*dt*7.2;e.v+=e.cv*dt*7.2;e.hop=.48*Math.sin(Math.PI*e.charge/.27);
   if(dist(e,p)<.94&&p.y>=e.y-.55&&p.y<e.y+1.1)this.hurt(e);
  }else{
   e.hop=0;
   const dest=frog&&!e.wind&&this.leapTarget(e,l);
   if(dest){
    e.wind=e.tell=.57*this.rules.tell;e.landing=dest;e.angle=heading(e,dest)
   }else if(gun&&!e.wind&&d<10.45&&p.y> -1.21){
    e.angle=heading(e,p);
    if(!e.cd){
     e.wind=e.tell=.74*this.rules.tell;e.aim={u:p.u,v:p.v,y:p.y+.85};this.fx('wind',e);
    }else if(d<2.9){e.u-=dx*dt*.64;e.v-=dz*dt*.64}
   }else if(aggro&&!e.wind&&!gun){
    e.angle=heading(e,p);
    if(!e.cd&&d<2.25&&p.y>e.y-.45){
     e.wind=.55*this.rules.tell;e.cu=dx;e.cv=dz;
    }else if(d>1.3||e.cd<.34){
     const speed=(1.05+this.stage*.17+(e.type===1?.23:0))*this.rules.speed;
     e.u+=dx*speed*dt;e.v+=dz*speed*dt;
    }
   }else if(!e.wind){
    const factor=1-Math.exp(-dt*1.8);
    e.u+=(e.home.u+Math.sin(this.time+e.id)*.28-e.u)*factor;
    e.v+=(e.home.v+Math.cos(this.time+.8*e.id)*.2-e.v)*factor;
    e.angle=(e.home.u>0?-.32:.27)+Math.sin(this.time*1.4+e.id)*.37;
   }
  }
  for(const f of this.mobs)if(e!==f&&f.hp&&f.type!==3&&!f.flight&&e.isle===f.isle){
   const sep=dist(e,f)||.001,push=Math.max(0,1.25-sep)*dt*5;
   e.u+=(e.u-f.u)/sep*push;e.v+=(e.v-f.v)/sep*push;
  }
  keepIn(e,l,breathingRoom(e));
 }
 update(dt,move,attackHeld=false,jumpHeld=false){
  if(this.end)return;
  this.time+=dt;
  if(move.u||move.v||attackHeld||jumpHeld)this.active=true;
  if(!this.active)return;
  this.player(dt,move,attackHeld,jumpHeld);
  if(this.end)return;
  awaken(this);
  for(const e of this.mobs)this.enemy(e,dt);
  this.advanceWaves(dt);
  this.advanceShots(dt);
  if(this.finished&&this.shots.length)this.shots.length=0;
  const p=this.p;
  if(this.finished&&dist(p,this.gate)<.8&&p.isle===this.gate.isle&&p.hp){
   p.hp=this.difficulty==='impossible'?Math.min(5,p.hp+1):5;
   this.end=this.stage===levels.length-1?'win':'warp';
   this.fx('clear',p);
  }
 }
}
