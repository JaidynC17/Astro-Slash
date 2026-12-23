import * as T from './three.js';
import {astronaut,star} from './cast.js';
import {alien} from './alien.js';
import {group,island,asteroid,glow} from './art.js';

// A separate diorama shares the game's renderer and models without waking up
// the level simulation, so time spent on the title screen costs no pickups.
export function showcase(scene){
 const camera=new T.OrthographicCamera(-10,10,5,-5,.1,90);
 const pitch=.39;
 camera.position.set(0,28*Math.sin(pitch),28*Math.cos(pitch));
 camera.lookAt(0,0,0);
 scene.add(new T.HemisphereLight(0xfff8ff,0xcab5fd,1.66));
 const sun=new T.DirectionalLight(0xffefda,2.13);sun.position.set(-4,10,6);
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-6,right:6,bottom:-6,top:6,near:.1,far:28});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.019;sun.shadow.bias=-.00038;
 const fill=new T.DirectionalLight(0x91eaff,2.16);fill.position.set(5,4,-5);
 scene.add(sun,fill);
 const g=group(scene);
 island(g,{id:0,w:6.6,u:0,v:0,y:0},3);
 const h=astronaut(g);
 h.slash.visible=false;
 h.body.scale.setScalar(2.03);
 h.body.rotation.order='YXZ';h.body.rotation.y=-.28;
 h.head.rotation.x=-.21;h.head.rotation.y=.16;
 h.pivot.rotation.order='YXZ';h.pivot.rotation.y=.67;
 h.grip.rotation.z=-.78;h.grip.rotation.x=-.16;
 h.grip.scale.set(1.21,1.24,1.19);
 h.scarf.scale.x=1.26;
 h.scarf.rotation.y=-.14;
 h.feet[0].rotation.z=-.34;h.feet[1].rotation.z=.33;
 h.feet[0].rotation.x=-.53;h.feet[1].rotation.x=.34;
 h.drop.position.set(-.17,.028,-.28);h.drop.scale.set(2.82,2.44,1);
 const sheen=glow(h.grip,'#2bcaff',0,1.32,-.25,1.05,1.7,.67);
 const friends=[0,1].map(i=>{
  const a=alien(g,{type:i,hp:1,max:1,wind:0});
  a.bars.visible=a.alert.visible=false;
  a.body.rotation.y=i?-.38:.27;
  a.face.rotation.x=-.24;
  a.g.scale.setScalar(i?1.26:1.42);
  a.drop.position.set(i?2.41:-2.57,.035,i?.34:.6);
  a.drop.scale.set(1.99,1.88,1);
  return a
 });
 const stars=[[-3.46,2.47,-.54,1.29],[-3.63,3.59,-.75,.73],[3.61,1.99,-.65,.86]].map(([x,y,z,s])=>{
  const o=star(g);o.g.scale.setScalar(s);o.g.position.set(x,y,z);o.drop.visible=false;
  return [o,y]
 });
 const rocks=[[-4.43,-.98,-1.64,.37],[-4.99,-.64,-1.42,.157],[4.31,-1.01,-1.43,.262],[4.68,-.72,-1.15,.124],[-2.31,-2.34,-.68,.21],[1.51,-2.67,-.76,.175]].map(([x,y,z,s])=>[asteroid(g,x,y,z,s),y]);
 return {
  resize(w,h){
   const portrait=w/h<.94;
   const scale=portrait?Math.min(w*.096,h*.0515):Math.min(w*.0515,h*.098);
   const x=portrait?.5:.728, y=portrait?.528:.611;
   const width=w/scale,height=h/scale;
   Object.assign(camera,{left:-width*x,right:width*(1-x),top:height*y,bottom:-height*(1-y)});
   camera.updateProjectionMatrix();
  },
  render(renderer,t){
   g.position.y=.086*Math.sin(t*1.48);
   h.body.position.set(-.15,.30+.09*Math.sin(t*2.22),-.23);
   h.body.rotation.z=.045+.029*Math.sin(t*2);
   h.head.rotation.z=.071*Math.cos(t*1.77);
   h.pivot.rotation.x=-.28+.046*Math.sin(t*2);
   h.scarf.rotation.z=-.23+.085*Math.cos(t*4);
   sheen.material.opacity=.61+.22*Math.sin(t*3);
   friends.forEach((a,i)=>{
    const f=Math.sin(t*3.1+i*3),hop=Math.max(0,f)**5;
    a.g.position.set(a.drop.position.x,.02+.34*hop,a.drop.position.z);
    a.body.scale.set(1-.05*f,1+.065*f,1-.05*f);
    a.body.rotation.z=.095*Math.sin(t*2+i*2);
    a.drop.material.opacity=.49-.15*hop;
    a.arms.forEach((arm,k)=>arm.rotation.z=(k?1:-1)*(.47+f*.42));
    a.stalks.forEach((o,k)=>o.rotation.z=(k?-1:1)*(.37+.21*f));
    a.eyes.forEach(o=>o.scale.y=((t+i*2)%4.16<.11?.09:1)*(i?1.41:1))
   });
   stars.forEach(([o,y],i)=>{
    o.g.position.y=y+.12*Math.sin(t*2+i);
    o.gem.rotation.set(-pitch,.52*Math.sin(t*2.14+i),.18*Math.cos(t*1.42+i))
   });
   rocks.forEach(([o,y],i)=>{o.position.y=y+.13*Math.sin(t*1.17+i);o.rotation.y=.21*t+i});
   renderer.render(scene,camera)
  }
 }
}
