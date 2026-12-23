// The final enemy in each stage owns a distinct, interrupt-resistant attack cycle.
export const bosses=[
 {name:'Clawford',hp:7,moves:['rush','snap'],tip:'Dodge the charge. Stay outside the claws.'},
 {name:'Prism Queen',hp:9,moves:['fan','nova'],tip:'Jump over the pink bolts or dash through a gap.'},
 {name:'King Meteor',hp:12,moves:['impact','rain'],tip:'Leave the red circles and jump over the fire wave.'}
];
const tells={rush:.83,snap:.74,fan:.86,nova:.98,impact:1.08,rain:1.14};
const length={rush:.50,snap:.24,fan:.47,nova:.44,impact:.33,rain:.4};
const TAU=2*Math.PI;
const distance=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v);
function target(l,u,v,margin){
 const x=u-l.u,z=v-l.v,k=Math.min(1,(l.r-margin)/(Math.abs(x)+Math.abs(z)||1));
 return {isle:l.id,u:l.u+x*k,v:l.v+z*k,y:l.y};
}
export function awaken(field){
 const b=field.boss,p=field.p;
 if(b.engaged||field.count!==field.mobs.length-1||p.isle!==b.isle)return;
 b.engaged=true;b.cd=1.2*field.rules.pace;b.cycle=0;
 b.canLeap=field.difficulty==='hard'||field.difficulty==='impossible';
 b.nextLeap=1;b.excursions=0;
 if(b.canLeap)b.tip+=' Jump over the shockwave when the boss lands.';
 field.shots.length=field.waves.length=0;
 field.fx('boss',b);
}
// One hop per edge, so a retreating player can draw the boss through the map.
function nextIsland(land,source,dest){
 const queue=[dest],seen=new Set(queue);
 for(const i of queue){
  for(const near of land[i].near){
   if(near===source)return land[i];
   if(!seen.has(near)){seen.add(near);queue.push(near)}
  }
 }
}
function leap(f,b,l,playerIsland){
 const chasing=playerIsland!==b.isle;
 const neighbors=l.near.map(i=>f.land[i]).sort((a,c)=>distance(l,a)-distance(l,c));
 const dest=chasing?nextIsland(f.land,l.id,playerIsland):neighbors[b.excursions++%neighbors.length];
 if(!dest)return false;
 const aim=dest.id===playerIsland?f.p:dest;
 // Leave a little room between the player and the boss at impact.
 const span=distance(b,aim)||1,shift=aim===f.p?1.16:.56;
 b.landing=target(dest,aim.u+(b.u-aim.u)*shift/span,aim.v+(b.v-aim.v)*shift/span,1.25);
 b.angle=Math.atan2(b.landing.u-b.u,b.v-b.landing.v);
 b.move='leap';b.wind=b.tell=.63*f.rules.tell;
 b.ku=b.kv=0;b.targets=[];
 b.nextLeap=b.cycle+2;
 f.fx('tell',b);
 return true
}
function fly(f,b,dt){
 const q=b.landing;
 if(!b.flight){
  b.wind=Math.max(0,b.wind-dt);
  if(b.wind)return;
  b.flight={from:{u:b.u,v:b.v,y:b.y},elapsed:0,length:(.88+.026*distance(b,q))/f.rules.speed};
  f.fx('launch',b)
 }
 const flight=b.flight;
 flight.elapsed+=dt;
 const k=Math.min(1,flight.elapsed/flight.length);
 for(const axis of ['u','v','y'])b[axis]=flight.from[axis]*(1-k)+q[axis]*k;
 b.hop=4*k*(1-k)*3.9;
 if(k<1)return;
 b.isle=q.isle;b.flight=b.landing=null;b.move='';b.ku=b.kv=0;
 b.angle=Math.atan2(f.p.u-b.u,b.v-f.p.v);
 b.cd=(b.isle===(f.p.isle<0?f.last.isle:f.p.isle)?1.28:.55)*f.rules.pace;
 f.wave(b,'boss');f.fx('slam',b);
}
function prepare(f,b,l){
 const p=f.p,phase=b.hp<=b.max/2;
 b.move=b.moves[b.cycle++%2];b.wind=b.tell=(tells[b.move]-(phase?.09:0))*f.rules.tell;
 b.aim=Math.atan2(p.u-b.u,b.v-p.v);b.angle=b.aim;
 b.targets=[];
 switch(b.move){
  case 'rush':{
   const reach=Math.min(7,distance(p,b)+2.15);
   b.from={u:b.u,v:b.v};
   b.to=target(l,b.u+Math.sin(b.aim)*reach,b.v-Math.cos(b.aim)*reach,1.18);
   if(distance(b.from,b.to)<.85)b.to=target(l,l.u,l.v,1);
   b.angle=Math.atan2(b.to.u-b.u,b.v-b.to.v);break
  }
  case 'snap': b.radius=phase?2.86:2.56;break;
  case 'fan':case 'nova': {
   const circle=b.move==='nova',n=circle?(phase?13:10):(phase?7:5);
   b.angles=Array.from({length:n},(_,i)=>b.aim+(circle?TAU*i/n:(i-(n-1)*.5)*.31));break
  }
  case 'impact':case 'rain':{
   const rain=b.move==='rain',r=rain?1.47:1.22;
   b.targets=[{...target(l,p.u,p.v,.18),radius:r}];
   if(rain){
    const a=Math.atan2(l.v-p.v,l.u-p.u);
    for(const side of [-1,1]){
     const ang=a+side*.94;
     b.targets.push({...target(l,p.u+3.2*Math.cos(ang),p.v+3.2*Math.sin(ang),.58),radius:r})
    }
   }
  }
 }
 f.fx('tell',b);
}
function release(f,b){
 b.charge=b.duration=length[b.move];b.cd=(1.21-(b.hp<=b.max/2?.31:0))*f.rules.pace;
 const p=f.p;
 if(b.variant===1){
  for(const angle of b.angles){
   const x=Math.sin(angle),z=-Math.cos(angle);
   f.shots.push({u:b.u+x*.44,v:b.v+z*.44,y:b.y+.76,du:x*4.8*f.rules.speed,dv:z*4.8*f.rules.speed,dy:0,friend:false,left:2})
  }
  f.fx('bolt',b)
 }else if(b.variant===2){
  for(const spot of b.targets){
   f.fx('impact',spot);
   if(p.isle===b.isle&&distance(p,spot)<=spot.radius)f.hurt(spot,b.move==='impact'?2:1);
   if(b.move==='impact')f.wave(spot,'meteor');
  }
 }else f.fx('claw',b);
}
export function bossStep(f,b,dt){
 if(!b.engaged)return;
 const p=f.p,l=f.land[b.isle],d=distance(b,p);
 b.stun=Math.max(0,b.stun-dt);b.step+=dt*(b.wind?10:4.3);
 if(b.landing){fly(f,b,dt);return}
 b.hop=0;
 if(b.wind){
  b.wind=Math.max(0,b.wind-dt);
  if(!b.wind)release(f,b);
  else return
 }
 if(b.charge){
  b.charge=Math.max(0,b.charge-dt);
  if(b.variant===0){
   const k=1-b.charge/b.duration;
   if(b.move==='rush'){
    b.u=b.from.u+(b.to.u-b.from.u)*k;b.v=b.from.v+(b.to.v-b.from.v)*k;
    b.hop=Math.sin(k*Math.PI)*.22
   }
   if(distance(b,p)<(b.move==='rush'?1.14:b.radius)&&p.y>=b.y-.16&&p.y<b.y+1.06)f.hurt(b)
  }
  return
 }
 const playerIsland=p.isle<0?f.last.isle:p.isle;
 if(playerIsland!==b.isle){
  if(b.canLeap){
   b.cd=Math.max(0,b.cd-dt);
   if(!b.cd)leap(f,b,l,playerIsland);
  }
  return
 }
 const a=b.angle=Math.atan2(p.u-b.u,b.v-p.v);
 const space=[1.45,2.16,1.94][b.variant],speed=[1.7,1.58,1.2][b.variant]*f.rules.speed;
 const move=Math.max(-.48,Math.min(1,d-space))*dt*speed;
 const drift=b.variant===1?Math.sin(f.time*1.7)*dt*.93:0;
 const pos=target(l,b.u+Math.sin(a)*move+Math.cos(a)*drift+b.ku*dt,b.v-Math.cos(a)*move+Math.sin(a)*drift+b.kv*dt,1.5);
 b.u=pos.u;b.v=pos.v;
 b.ku*=Math.exp(-dt*10);b.kv*=Math.exp(-dt*10);
 b.cd=Math.max(0,b.cd-dt);
 if(!b.cd&&p.y>=b.y-.2){
  if(b.canLeap&&b.cycle>=b.nextLeap&&leap(f,b,l,playerIsland))return;
  b.ku=b.kv=0;prepare(f,b,l)
 }
}
