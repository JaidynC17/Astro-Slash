import * as T from './three.js';
import {group,shape,cyl,glow,batch,TAU,Q} from './art.js';

// Project hazards onto the arena. The local plane follows the turf edges,
// while the capsule, chevrons and circles use the simulation's coordinates.
// A boss can change arenas. Fit the projection to the active island on every
// use, including its height, so the warning never floats over a previous stop.
function floorMarker(g,mat){
 const plane=new T.Mesh(new T.PlaneGeometry(1,1),mat);
 plane.rotation.set(-Q,Q/2,0,'YXZ');g.add(plane);
 return l=>{
  plane.position.set(l.u,l.y+.077,-l.v);
  plane.scale.set(l.w-.13,l.w-.13,1)
 }
}

// The outer rail warns that *all* of this island will be swept. The white
// clock closes on the landing point and meets the central flash at impact.
function landingCue(scene){
 const g=group(scene);
 g.visible=false;
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{spot:{value:new T.Vector2()},remaining:{value:1},clock:{value:0},width:{value:1}},
  vertexShader:`
   varying vec2 coord,localUV;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    coord=vec2(p.x,-p.z);
    localUV=position.xy;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 coord,localUV;
   uniform vec2 spot;
   uniform float remaining,clock,width;
   float stripe(float d,float size){return 1.-smoothstep(size-.023,size+.023,abs(d));}
   void main(){
    vec2 p=coord-spot;
    float d=length(p);
    float a=atan(p.y,p.x+.00001);
    float flare=.5+.5*cos(clock*13.);
    float edge=(.5-max(abs(localUV.x),abs(localUV.y)))*width;
    float dash=smoothstep(.02,.15,sin(clock*5.+(localUV.x+localUV.y)*width*7.));
    float rail=stripe(edge-.125,.066)*(.38+.62*dash);
    float core=1.-smoothstep(1.31,1.35,d);
    float halo=stripe(d-1.34,.092);
    float inner=stripe(d-1.14,.025);
    float dial=stripe(d-remaining*1.99-.07,.061);
    float angle=abs(fract((a+clock*.40)*1.27324+.5)-.5);
    float arrow=stripe(d-1.49-angle*.52,.065)*(1.-smoothstep(.31,.37,angle));
    float marks=max(arrow,rail);
    float flash=max(dial,stripe(d,.148));
    vec3 red=vec3(.90,.003,.038);
    vec3 ink=mix(red,vec3(.31,.004,.023),stripe(d-1.33,.179));
    ink=mix(ink,vec3(1.,.29,.007),halo);
    ink=mix(ink,vec3(1.,.77,.019),max(inner,marks));
    ink=mix(ink,vec3(1.,1.,.88),flash);
    float alpha=.072+.055*flare+core*(.30+.17*flare);
    alpha=max(alpha,.97*max(max(flash,marks),max(halo,inner)));
    gl_FragColor=vec4(ink,alpha);
    #include <colorspace_fragment>
   }`
 });
 const fit=floorMarker(g,mat),u=mat.uniforms;
 return (b,land,t)=>{
  g.visible=!!(b.hp&&b.engaged&&b.move==='leap'&&b.landing&&(b.wind||b.flight));
  if(!g.visible)return;
  const q=b.landing,l=land[q.isle];
  fit(l);
  u.spot.value.set(q.u,q.v);
  u.clock.value=t;u.width.value=l.w-.13;
  u.remaining.value=b.flight ? .7*(1-b.flight.elapsed/b.flight.length):.7+.3*b.wind/b.tell;
 }
}

function projection(g,king){
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{
   startUV:{value:new T.Vector2()},endUV:{value:new T.Vector2()},
   radius:{value:1},progress:{value:0},released:{value:0},
   king:{value:+king},lane:{value:0}
  },
  vertexShader:`
   varying vec2 coord;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    coord=vec2(p.x,-p.z);
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 coord;
   uniform vec2 startUV,endUV;
   uniform float radius,progress,released,king,lane;
   void main(){
    vec2 p=coord-startUV,path=endUV-startUV;
    float reach=max(length(path),.001);
    vec2 dir=path/reach;
    float along=dot(p,dir);
    float d=length(p-dir*clamp(along,0.,reach));
    float edge=radius-d;
    if(edge<0.)discard;
    float shine=0.;
    float rim=1.-smoothstep(.09,.13,edge);
    if(lane>.5){
     float side=abs(dot(p,vec2(-dir.y,dir.x)));
     float dist=abs(mod(along+side*.68-progress*1.85,.93)-.465);
     float arrow=(1.-smoothstep(.085,.12,dist))*(1.-smoothstep(.39,.45,side));
     float stripe=step(.29,fract(along*1.78-progress*2.));
     shine=max(arrow,rim*stripe);
    }else{
     float clock=abs(d-radius*(1.-progress));
     float band=1.-smoothstep(.025,.065,clock);
     float tip=min(abs(p.x),abs(p.y));
     float ticks=step(tip*2.2+edge,.36)*step(.08,edge);
     shine=max(ticks,band*.88);
     if(released>.5)shine=1.-smoothstep(.07,.24,abs(d-radius*progress));
    }
    float pulse=.5+.5*cos(progress*13.);
    vec3 ink=mix(vec3(1.,.105,.008),vec3(1.,.006,.045),king);
    float alpha=.23+.14*progress+.09*pulse;
    if(released>.5){
     alpha=.46;
     ink=mix(ink,vec3(1.,.49,.035),.63);
    }
    vec3 rgb=mix(ink,vec3(1.,.946,.57),shine);
    alpha=max(alpha,max(shine,rim)*.96);
    gl_FragColor=vec4(rgb,alpha*(1.-released*smoothstep(.62,1.,progress)));
    #include <colorspace_fragment>
   }`
 });
 const fit=floorMarker(g,mat);
 return (b,spot,k,l)=>{
  fit(l);
  const u=mat.uniforms,rush=b.move==='rush';
  u.startUV.value.set(spot.u,spot.v);
  u.endUV.value.copy(u.startUV.value);
  if(rush)u.endUV.value.set(b.to.u,b.to.v);
  u.radius.value=rush?1.14:spot.radius;
  u.progress.value=k;
  u.released.value=+!b.wind;
  u.lane.value=+rush;
 };
}

function meteor(g,i){
 const root=group(g),stone=group(root),tail=group(root);
 shape(stone,new T.IcosahedronGeometry(.52,1),'!#ff7912');
 // Offset basalt facets leave slivers of liquid rock between them.
 const geo=new T.IcosahedronGeometry(1,0);
 for(let j=0;j<17;j++){
  const h=(j+.5)*2/17-1,r=Math.sqrt(1-h*h),a=j*2.4;
  const rock=shape(stone,geo,j%3?'#612035':'#371338',Math.cos(a)*r*.395,h*.395,Math.sin(a)*r*.395);
  rock.scale.setScalar(.22+.053*Math.cos(j*5));rock.rotation.set(j,a,h);
 }
 cyl(tail,'!#ff4413',0,1,0,.47,2.04,.025,8);
 for(let j=0;j<8;j++){
  const a=j*TAU/8,h=1.15+.54*Math.sin(j*8+i);
  const flame=cyl(tail,j%2?'!#ff8913':'!#ffdc46',Math.cos(a)*.36,h*.5,Math.sin(a)*.36,.205,h,.005,6);
  flame.rotation.z=.18*Math.cos(a);flame.rotation.x=-.18*Math.sin(a);
  const spark=shape(tail,geo,'!#fff288',Math.cos(a)*.43,h+.59,Math.sin(a)*.43);
  spark.scale.set(.048,.175,.048)
 }
 batch(stone);batch(tail);
 glow(root,'#ff6414',0,.03,0,2.36,2.36,.78);
 root.traverse(o=>{o.castShadow=o.receiveShadow=false});
 return (spot,k,t)=>{
  root.visible=k<1;
  root.position.set(spot.u,spot.y+.49+8.2*(1-k*k),-spot.v);
  stone.rotation.set(7*t+i,4*t,3*t);
  tail.rotation.y=t*4+i;tail.scale.y=.89+.31*k+.074*Math.sin(t*37+i)
 };
}

// One instanced mesh previews all 13 potential shot directions. The first
// diamond brightens as the volley approaches, then the real shots replace it.
function prism(g,b){
 const mesh=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),13*8);
 const outline=new T.InstancedMesh(mesh.geometry,new T.MeshBasicMaterial({color:'#3c0c48',side:T.BackSide}),13*8);
 mesh.frustumCulled=outline.frustumCulled=false;g.add(mesh,outline);
 const m=new T.Object3D(),pink=new T.Color('#ff1687'),pearl=new T.Color('#ffe4fc'),c=new T.Color();
 return k=>{
  mesh.visible=outline.visible=!!b.wind;
  if(!mesh.visible)return;
  let n=0;
  for(const a of b.angles){
   m.rotation.y=a;
   for(let j=0;j<8;j++){
    const d=1.04+j*.49;
    const pulse=.5+.5*Math.cos(12*k-j*1.2);
    const size=j===0?.098+k*.073:.054+.023*pulse;
    m.scale.set(size,size,size*1.81);
    m.position.set(b.u+d*Math.sin(a),b.y+.76,-b.v+d*Math.cos(a));
    m.updateMatrix();mesh.setMatrixAt(n,m.matrix);
    m.scale.multiplyScalar(1.55);m.updateMatrix();outline.setMatrixAt(n,m.matrix);
    mesh.setColorAt(n++,c.copy(pink).lerp(pearl,j===0?k:.36*pulse*pulse));
   }
  }
  mesh.count=outline.count=n;
  outline.instanceMatrix.needsUpdate=mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
 };
}
export function bossCues(scene,world){
 const b=world.boss,root=group(scene),warnLanding=landingCue(scene);
 const queen=b.variant===1,king=b.variant===2;
 const fan=queen&&prism(root,b);
 const spots=Array.from({length:queen?0:king?3:1},(_,i)=>{
  const g=group(root);
  return {g,draw:projection(g,king),fall:king&&meteor(g,i)}
 });
 root.visible=false;
 return function update(t){
  warnLanding(b,world.land,t);
  root.visible=!!(b.hp&&b.engaged&&b.move!=='leap'&&(b.wind||b.charge));
  if(!root.visible)return;
  const k=1-(b.wind?b.wind/b.tell:b.charge/b.duration);
  if(queen){fan(k);return}
  for(let i=0;i<spots.length;i++){
   const {g,draw,fall}=spots[i],spot=king?b.targets[i]:b;
   g.visible=!!spot;
   if(!spot)continue;
   draw(b,spot,k,world.land[b.isle]);
   if(king)fall(spot,b.wind?k:1,t);
  }
 };
}
