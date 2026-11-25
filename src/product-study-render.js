import * as T from 'three';
import {PRODUCTS} from './products-config.js';

// Offline camera studies use the actual animated meshes and the shared studio.
// Regions are in normalized product world space, chosen after mesh inspection.
const STUDIES=[
 {display:{center:[0,.70,.22],size:[1.85,1.4,.4],dir:[.08,.08,1]},component:{center:[0,.85,0],size:[1.9,1.55,.9],dir:[.9,.18,1]},opposite:{center:[0,.65,0],size:[1.85,1.65,.75],dir:[-.65,.18,-1]},base:{center:[.70,-1.92,.22],size:[.62,.72,.75],dir:[.65,.20,1]}},
 {display:{center:[.82,1.2,0],size:[1.6,1.7,.65],dir:[.60,.13,1]},opposite:{center:[-1.15,1.15,0],size:[1.10,1.55,.65],dir:[-.70,.14,1]},component:{center:[0,.48,0],size:[1.6,1.7,.8],dir:[.45,.18,1]},base:{center:[0,-1.68,.10],size:[3.15,1.22,2.4],dir:[.45,.25,1]}},
 {display:{center:[-.75,.32,.61],size:[1.65,1.20,.18],dir:[-.22,.10,1]},component:{center:[1.48,.32,.53],size:[.95,1.25,.35],dir:[1.1,.15,1]},opposite:{center:[-1.95,.05,.48],size:[.65,1.25,.35],dir:[-1.6,.12,1]},base:{center:[-1.30,-1.06,.28],size:[1.8,.84,.95],dir:[-.7,.18,1]}},
 {display:{center:[0,.80,0],size:[2.45,1.35,1.5],dir:[1,.08,.08]},component:{subject:'Helix_assembly_unit004001',dir:[-.18,.12,-1],tight:.8},base:{center:[0,-1.84,0],size:[2.25,.8,2.4],dir:[1,.28,.25]}},
];
export function captureProductStudy({renderer,scene,camera,asset,index,shot,render}){
 asset.root.updateWorldMatrix(true,true);
 if(shot==='inspect'){const meshes=[];asset.source.traverse(o=>{if(o.isMesh){const b=new T.Box3().setFromObject(o);meshes.push({name:o.name,min:b.min.toArray(),max:b.max.toArray(),materials:(Array.isArray(o.material)?o.material:[o.material]).map(m=>m.name)})}});return {bounds:[asset.bounds.min.toArray(),asset.bounds.max.toArray()],meshes}}
 const plan=STUDIES[index][shot],front=new T.Vector3();
 if(PRODUCTS[index].heroDirection)front.fromArray(PRODUCTS[index].heroDirection).applyQuaternion(asset.root.quaternion);else front.set(index===2?-.55:index===0?.55:.23,0,1);
 let box=(shot==='motion'?asset.presentationBounds:null)?.clone()||new T.Box3().setFromObject(asset.root),subject=null;
 if(plan){
  if(plan.subject){subject=asset.source.getObjectByName(plan.subject);if(subject)box.setFromObject(subject);if(plan.tight){const c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3()).multiplyScalar(plan.tight);box.setFromCenterAndSize(c,s)}}
  else box.setFromCenterAndSize(new T.Vector3(...plan.center),new T.Vector3(...plan.size));
  front.fromArray(plan.dir);
 }
 front.y=plan?front.y:.16;front.normalize();
 const aim=box.getCenter(new T.Vector3()),measure=box.getSize(new T.Vector3()),corners=[],v=new T.Vector3();
 for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])corners.push(new T.Vector3(x,y,z));
 const old={position:camera.position.clone(),quaternion:camera.quaternion.clone(),aspect:camera.aspect,fov:camera.fov,exposure:renderer.toneMappingExposure,alpha:renderer.getClearAlpha(),color:renderer.getClearColor(new T.Color())};
 camera.aspect=1440/1080;camera.fov=plan?27:32;camera.updateProjectionMatrix();
 let distance=Math.max(measure.length()*.7,.4);
 for(let i=0;i<90;i++){camera.position.copy(aim).addScaledVector(front,distance);camera.lookAt(aim);camera.updateMatrixWorld();if(corners.every(p=>{v.copy(p).project(camera);return Math.abs(v.x)<.90&&Math.abs(v.y)<.90&&v.z<1}))break;distance*=1.045}
 // Transparent background with the physical floor retained. Only the floor's
 // outer image perimeter feathers into transparency; model pixels stay sharp.
 const floor=scene.getObjectByName('Product grounding floor'),material=floor.material,compile=material.onBeforeCompile,cacheKey=material.customProgramCacheKey;
 material.onBeforeCompile=function(shader,...args){compile.call(this,shader,...args);shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', 'vec2 captureUV=gl_FragCoord.xy/vec2(1440.0,1080.0);\nvec2 captureEdge=smoothstep(vec2(0.0),vec2(0.12),min(captureUV,1.0-captureUV));\ndiffuseColor.a*=captureEdge.x*captureEdge.y;\n#include <opaque_fragment>')};
 material.customProgramCacheKey=()=>cacheKey()+'-editorial-alpha';material.needsUpdate=true;
 renderer.setClearColor(0x000000,0);render(camera);
 const data=renderer.domElement.toDataURL('image/webp',.92);
 const report={product:PRODUCTS[index].id,shot,subject:subject?.name??(plan?'inspected mesh region':'complete geometry'),target:aim.toArray(),camera:camera.position.toArray(),fov:camera.fov,subjectBounds:[box.min.toArray(),box.max.toArray()],dimensions:[1440,1080],transparent:true};
 material.onBeforeCompile=compile;material.customProgramCacheKey=cacheKey;material.needsUpdate=true;
 camera.position.copy(old.position);camera.quaternion.copy(old.quaternion);camera.aspect=old.aspect;camera.fov=old.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();renderer.toneMappingExposure=old.exposure;renderer.setClearColor(old.color,old.alpha);
 return {data,report};
}
