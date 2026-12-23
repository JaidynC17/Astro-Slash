import * as T from './three.js';

// Build a continuous pressure ring, three curved blades and their trailing
// streaks as a single indexed mesh. Width and height stay in world units.
function slashGeometry(){
 const pos=[],lift=[],gold=[],fire=[],slam=[],index=[];
 function ribbon(count,arc,start,sweep,profile){
  const base=lift.length,n=profile.length;
  const bands=profile.map(([x,y,a,c,m,h,b=a])=>[x,y,a,new T.Color(c),new T.Color(m),new T.Color(h),b]);
  for(let i=0;i<=count;i++){
   const t=i/count,theta=start+arc*t;
   const taper=sweep?Math.sin(Math.PI*t)*(.44+1.05*t):1;
   const bend=sweep?sweep*(t-1):0;
   for(let j=0;j<n;j++){
    const [x,y,a,c,m,h,b]=bands[j];
    pos.push(Math.cos(theta),bend+x*taper,Math.sin(theta));
    lift.push(y*taper);
    gold.push(c.r,c.g,c.b,a);fire.push(m.r,m.g,m.b,a);slam.push(h.r,h.g,h.b,b);
    if(i&&j){
     const k=base+n*i+j;
     index.push(k-n-1,k-n,k,k-n-1,k,k-1);
    }
   }
  }
 }
 const tau=Math.PI*2;
 ribbon(144,tau,0,0,[
  [-1.06,0,0,'#ff8913','#cd1231','#aa0042'],
  [-.44,0,.33,'#ffa315','#eb102b','#d1003f'],
  [-.15,.02,.84,'#ff7010','#ff311a','#f10635'],
  [-.055,.05,1,'#ffc52b','#ff7117','#ff8900'],
  [.005,.065,1,'#ffffb4','#ffe685','#fff9ca'],
  [.07,0,.83,'#ff7a0e','#ff1725','#ff3408'],
  [.22,0,0,'#ffb740','#fa1344','#ff133b']
 ]);
 for(let i=0;i<3;i++){
  const start=i*tau/3;
  ribbon(52,tau*.33,start,.53,[
   [-.63,.23,0,'#ff900a','#ff0e29','#99002c'],
   [-.44,.31,.83,'#ff8806','#ff1d13','#e50941'],
   [-.27,.33,1,'#ffdc21','#ff6d04','#ff5606'],
   [-.15,.33,1,'#fffaa7','#ffbd4a','#ffca19'],
   [-.035,.30,1,'#ffffff','#fffce5','#ffffdb'],
   [.02,.24,1,'#fffdd4','#ffe575','#ffffff'],
   [.07,.13,.24,'#ffb612','#ff460e','#ffc73f']
  ]);
  ribbon(30,1.18,start+.36,.30,[
   [-.93,.15,0,'#ff9408','#ff2b1a','#c90045'],
   [-.80,.19,.90,'#fff69c','#ff9321','#ff162a'],
   [-.72,.18,.86,'#ffffed','#fffabe','#ffda4b']
  ]);
  for(let k=0;k<4;k++){
   const h=.45+.17*Math.sin(k*4+i),x=-.14-.23*(k%3);
   ribbon(6,.19+.105*(k%2),start+.24+k*.52,.18,[
    [x-.14,h-.07,.1,'#ffc51d','#ff3118','#ff2c20'],
    [x-.045,h,.94,'#ffd23e','#ff701e','#ffbb04'],
    [x,h+.04,1,'#fffedb','#fff690','#fffef1']
   ]);
  }
 }
 // Raised jagged crests trail a boss slam. Their other palettes are
 // transparent so all three wave styles can share one draw and mesh pool.
 for(let i=0;i<18;i++){
  const h=.40+.27*(.5+.5*Math.cos(i*7.7));
  ribbon(10,.28,i*tau/18,.26,[
   [-.64,.03,0,'#000000','#000000','#9f0636',0],
   [-.55,.18,0,'#000000','#000000','#fe0e32',.84],
   [-.41,h*.81,0,'#000000','#000000','#ff9e0c',.92],
   [-.38,h,0,'#000000','#000000','#fffbdc',.93]
  ]);
 }
 const g=new T.BufferGeometry();
 g.setIndex(index);
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('elevation',new T.Float32BufferAttribute(lift,1));
 g.setAttribute('gold',new T.Float32BufferAttribute(gold,4));
 g.setAttribute('fire',new T.Float32BufferAttribute(fire,4));
 g.setAttribute('slam',new T.Float32BufferAttribute(slam,4));
 return g;
}
function makeWave(scene,geometry){
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{radius:{value:0},meteor:{value:0},boss:{value:0},rim:{value:0},origin:{value:new T.Vector2()}},
  vertexShader:`
   attribute float elevation;
   attribute vec4 gold,fire,slam;
   uniform float radius,meteor,boss;
   uniform vec2 origin;
   varying vec2 tile;
   varying vec4 tint;
   void main(){
    float spin=radius*mix(.55,-.42,meteor)+boss*1.25;
    float c=cos(spin),s=sin(spin);
    float expand=min(1.,radius*.85);
    vec2 xy=mat2(c,s,-s,c)*position.xz*max(0.,radius+position.y*expand*(1.+boss*.73));
    tile=origin+xy;
    tint=mix(mix(gold,fire,meteor),slam,boss);
    float rise=elevation*expand*(1.+meteor*.47+boss*1.34);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(xy.x,rise,-xy.y,1.);
   }`,
  fragmentShader:`
   uniform float rim;
   varying vec2 tile;
   varying vec4 tint;
   void main(){
    // Rotate into the island's frame and trim the slashes at its rounded lip.
    vec2 d=abs(vec2(tile.x+tile.y,tile.x-tile.y))*.70710678 - (rim-.41);
    float edge=length(max(d,vec2(0.)));
    if(edge>.41) discard;
    gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.30,.41,edge)));
    #include <colorspace_fragment>
   }`
 });
 const mesh=new T.Mesh(geometry,mat);
 mesh.frustumCulled=false; // Vertex shader expands past the unit bounding sphere.
 scene.add(mesh);
 return mesh;
}

export function createWaves(scene){
 const geometry=slashGeometry(),pool=[];
 return {
  update(world,dt){
   let n=0;
   for(const wave of world.waves){
    const l=world.land[wave.isle];
    if(!l||wave.r<=0||wave.r>wave.limit)continue;
    const mesh=pool[n]??(pool[n]=makeWave(scene,geometry));
    n++;
    mesh.visible=true;
    mesh.position.set(wave.u,wave.y+.087,-wave.v);
    const u=mesh.material.uniforms;
    u.radius.value=wave.r;
    u.meteor.value=wave.kind==='meteor'?1:0;
    u.boss.value=wave.kind==='boss'?1:0;
    u.origin.value.set(wave.u-l.u,wave.v-l.v);
    u.rim.value=l.r*Math.SQRT1_2-.024;
   }
   for(;n<pool.length;n++)pool[n].visible=false;
  },
  dispose(){
   for(const mesh of pool){mesh.removeFromParent();mesh.material.dispose()}
   geometry.dispose();pool.length=0;
  }
 };
}
