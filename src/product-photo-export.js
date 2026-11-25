import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
// Photography inputs: unchanged GLB triangles with the approved controller pose,
// UVs and a captured frame of the existing LED source. No new product geometry.
export async function exportPhotographyPose(asset){
 const root=asset.root.clone(true),materials=new Map(),textures=new Map();
 root.traverse(o=>{if(!o.isMesh)return;o.material=(Array.isArray(o.material)?o.material:[o.material]).map(m=>{if(materials.has(m))return materials.get(m);const copy=m.clone();if(m.map){if(!textures.has(m.map)){const source=m.map.image,canvas=document.createElement('canvas');canvas.width=source.videoWidth||source.naturalWidth||source.width;canvas.height=source.videoHeight||source.naturalHeight||source.height;canvas.getContext('2d').drawImage(source,0,0);const texture=new T.CanvasTexture(canvas);texture.colorSpace=m.map.colorSpace;texture.flipY=m.map.flipY;texture.wrapS=m.map.wrapS;texture.wrapT=m.map.wrapT;texture.repeat.copy(m.map.repeat);texture.offset.copy(m.map.offset);textures.set(m.map,texture)}copy.map=textures.get(m.map)}materials.set(m,copy);return copy});if(o.material.length===1)o.material=o.material[0]});
 const result=await new GLTFExporter().parseAsync(root,{binary:true,onlyVisible:false});const bytes=new Uint8Array(result);let raw='';for(let i=0;i<bytes.length;i+=32768)raw+=String.fromCharCode(...bytes.subarray(i,i+32768));const data=btoa(raw);materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());return {data,bytes:bytes.length};
}
