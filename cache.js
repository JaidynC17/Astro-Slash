// Reuse the static island pass on slower devices. The orthographic view only
// translates, so the depth buffer can be offset exactly as the player moves.
import * as T from './three.js';
export function cacheTerrain(renderer,scene,camera,terrain,pitch,stage){
 const w=29,h=[26,29,36][stage],x=[2,.75,0][stage],y=[5,7.5,10][stage],c=Math.cos(pitch),s=Math.sin(pitch);
 const px=Math.min(74,renderer.capabilities.maxTextureSize/Math.max(w,h));
 const target=new T.WebGLRenderTarget(Math.floor(px*w),Math.floor(px*h),{minFilter:T.LinearFilter,magFilter:T.LinearFilter,type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace});
 target.depthTexture=new T.DepthTexture(target.width,target.height,T.UnsignedIntType);
 const ortho=camera.clone();Object.assign(ortho,{left:-w/2,right:w/2,bottom:-h/2,top:h/2});ortho.updateProjectionMatrix();
 ortho.position.set(x,y/c+34*s,c*34);ortho.lookAt(x,y/c,0);
 const hidden=scene.children.filter(a=>a!==terrain&&a.visible&&!a.isLight);
 for(const a of hidden)a.visible=false;
 renderer.setRenderTarget(target);renderer.render(scene,ortho);renderer.setRenderTarget(null);
 for(const a of hidden)a.visible=true;
 terrain.visible=false;
 renderer.shadowMap.enabled=false;
 const uniforms={map:{value:target.texture},zMap:{value:target.depthTexture},offsetZ:{value:0}};
 const mat=new T.ShaderMaterial({uniforms,
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 vUv;
 uniform sampler2D map,zMap;
 uniform float offsetZ;
 void main(){
  vec4 tex=texture2D(map,vUv);
  if(tex.a<0.44)discard;
  gl_FragDepth=texture2D(zMap,vUv).x+offsetZ;
  gl_FragColor=vec4(tex.rgb/max(tex.a,0.01),1.);
  #include <colorspace_fragment>
 }`});
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),mat);
 panel.rotation.x=-pitch;panel.position.set(x,y/c,0);panel.renderOrder=-10;
 scene.add(panel);
 return {
  update:()=>{uniforms.offsetZ.value=(camera.position.y-ortho.position.y)*s/(ortho.far-ortho.near)-.00003},
  free:()=>{panel.removeFromParent();panel.geometry.dispose();mat.dispose();target.dispose();renderer.shadowMap.enabled=true}
 }
}
