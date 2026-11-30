import * as T from 'three';
import {PRODUCTS} from './products-config.js';
/** Camera inspection is composed inside the existing product update, never on the model. */
export function createProductInspection(){
 let state=null;const front=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(0,1,0),center=new T.Vector3(),size=new T.Vector3(),position=new T.Vector3(),target=new T.Vector3(),cameraUp=new T.Vector3(),corner=new T.Vector3();
 return {set(value){state=value},get state(){return state},apply(asset,view,aim,dt,width,height){
  if(!state)return;
  const p=PRODUCTS[state.index],mobile=width<=900;
  (asset.presentationBounds||asset.bounds).getSize(size);asset.bounds.getCenter(center);
  if(p.heroDirection)front.fromArray(p.heroDirection).applyQuaternion(asset.root.quaternion);else front.set(state.index===2?-.55:state.index===0?.55:.23,0,1);
  front.y=0;front.normalize();if(state.auto&&!state.paused)state.yaw+=dt*.035;
  front.applyAxisAngle(up,state.yaw);right.crossVectors(up,front).normalize();front.multiplyScalar(Math.cos(state.pitch)).addScaledVector(up,Math.sin(state.pitch)).normalize();
  const tan=Math.tan(T.MathUtils.degToRad(17.5)),aspect=width/height;
  // Detail-specific envelopes: tall DNA/Helix, broad Matrix and deep Orbit.
  // Bounds include Helix's open pose; the homepage camera is untouched.
  const vertical=[.72,.66,.65,.68][state.index],horizontal=[.51,.54,.57,.55][state.index];
  const layout=state.viewerLayout,mobileHeight=layout?layout.height/height*.72:(width<=380?.34:.38);
  let distance=Math.max(size.y*.5/tan/(mobile?mobileHeight:vertical),size.x*.5/tan/aspect/(mobile?.78:horizontal),size.z*1.45);
  if(!mobile&&!state.centered){
   // Solve against final projected corners, including depth and the off-axis
   // composition. This keeps the complete base inside the default stage.
   const box=asset.presentationBounds||asset.bounds,h=tan*aspect;cameraUp.crossVectors(front,right).normalize();
   for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
    corner.set(x,y,z).sub(center);const px=corner.dot(right),py=corner.dot(cameraUp),depth=corner.dot(front);
    distance=Math.max(distance,(px+.94*h*depth)/(.52*h),(-px+.12*h*depth)/(.54*h),(py+.78*tan*depth)/(.78*tan),(-py+.84*tan*depth)/(.84*tan));
   }
  }
  distance*=state.zoom;
  target.copy(center).addScaledVector(right,mobile||state.centered?0:-distance*tan*aspect*.42);
  if(mobile){const screenCenter=layout?layout.top+layout.height*.42:Math.max(height*.64,370+height*.19);target.y+=distance*tan*(screenCenter/height-.5)*2}
  target.y+=(state.screenOffset??0)/height*2*distance*tan;
  position.copy(target).addScaledVector(front,distance);
  position.y=Math.max(asset.bounds.min.y+.35,position.y);
  const progress=state.cameraProgress??state.progress;
  if(state.entryCamera&&state.entryTarget){view.fromArray(state.entryCamera);aim.fromArray(state.entryTarget)}
  view.lerp(position,progress);aim.lerp(target,progress);
 },reset(){if(state)Object.assign(state,{yaw:0,pitch:.10,zoom:1,auto:false})}};
}
