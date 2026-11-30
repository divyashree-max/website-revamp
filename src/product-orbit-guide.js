import * as T from 'three';

/** Viewer UI in the product depth buffer; never a floor, light or shadow caster. */
export function createProductOrbitGuide(scene){
 const group=new T.Group();group.name='360 degree inspection guide';group.visible=false;scene.add(group);
 const lineMaterial=new T.LineBasicMaterial({color:0xfffbed,transparent:true,opacity:.60,depthTest:true,depthWrite:false,toneMapped:false});
 const brightMaterial=lineMaterial.clone();brightMaterial.opacity=.83;
 const fill=new T.MeshBasicMaterial({color:0xfffbed,transparent:true,opacity:.85,side:T.DoubleSide,depthTest:true,depthWrite:false,toneMapped:false});
 const ringGeometry=new T.BufferGeometry(),ring=new T.LineLoop(ringGeometry,lineMaterial),frontGeometry=new T.BufferGeometry(),front=new T.Line(frontGeometry,brightMaterial);
 const arrowGeometry=new T.BufferGeometry(),arrows=new T.Mesh(arrowGeometry,fill);
 const handle=new T.Mesh(new T.RingGeometry(.58,1,32),fill),handleCenter=new T.Mesh(new T.CircleGeometry(.58,32),new T.MeshBasicMaterial({color:0x080809,side:T.DoubleSide,depthTest:true,depthWrite:false,toneMapped:false}));
 handle.add(handleCenter);group.add(ring,front,arrows,handle);
 const contact=new T.Box3(),meshBox=new T.Box3(),center=new T.Vector3(),point=new T.Vector3(),marker=new T.Vector3(),cameraRight=new T.Vector3(),cameraUp=new T.Vector3(),tangent=new T.Vector3(),along=new T.Vector3(),across=new T.Vector3(),arrowPoint=new T.Vector3();
 const frontPoints=new Float32Array(65*3),arrowPoints=new Float32Array(18);
 frontGeometry.setAttribute('position',new T.BufferAttribute(frontPoints,3));arrowGeometry.setAttribute('position',new T.BufferAttribute(arrowPoints,3));
 let current=null,profile=null;
 function configure(asset,index,camera,state){
  current=asset;const b=asset.bounds,height=b.max.y-b.min.y;b.getCenter(center);contact.makeEmpty();
  asset.root.updateWorldMatrix(true,true);
  asset.source.traverse(o=>{if(o.isMesh){meshBox.setFromObject(o);if(meshBox.min.y<=b.min.y+height*.025)contact.union(meshBox)}});
  if(contact.isEmpty())contact.copy(b);
  // The camera's inspection axis is the original normalized GLB bounds center.
  const cx=center.x,cz=center.z,halfX=Math.max(Math.abs(contact.min.x-cx),Math.abs(contact.max.x-cx)),halfZ=Math.max(Math.abs(contact.min.z-cz),Math.abs(contact.max.z-cz));
  const margin=[1.24,1.12,1.10,1.24][index],rx=halfX*margin+.035,rz=Math.max(halfZ*margin+.035,rx*.50);
  const y=b.min.y+.006,zero=Math.atan2(camera.position.x-cx,camera.position.z-cz)-state.yaw;
  profile={cx,cz,y,rx,rz,zero};const positions=new Float32Array(128*3);
  for(let i=0;i<128;i++){const a=i*Math.PI/64;positions.set([cx+Math.sin(a)*rx,y,cz+Math.cos(a)*rz],i*3)}
  ringGeometry.setAttribute('position',new T.BufferAttribute(positions,3));ringGeometry.computeBoundingSphere();
 }
 function update(asset,index,camera,state,width,height){
  group.visible=!!state?.cueReady&&state.visible;if(!group.visible)return;
  if(current!==asset)configure(asset,index,camera,state);
  const p=profile,angle=Math.atan2(camera.position.x-p.cx,camera.position.z-p.cz),distance=camera.position.distanceTo(point.set(p.cx,p.y,p.cz));
  const pixel=2*distance*Math.tan(T.MathUtils.degToRad(camera.fov*.5))/height;
  for(let i=0;i<65;i++){const a=angle-Math.PI*.42+i*Math.PI*.84/64;frontPoints.set([p.cx+Math.sin(a)*p.rx,p.y+.0002,p.cz+Math.cos(a)*p.rz],i*3)}
  frontGeometry.attributes.position.needsUpdate=true;frontGeometry.computeBoundingSphere();
  cameraRight.setFromMatrixColumn(camera.matrixWorld,0);cameraUp.setFromMatrixColumn(camera.matrixWorld,1);
  for(let i=0;i<2;i++){
   const a=angle+(i?1:-1)*.85,sign=i?1:-1,x=p.cx+Math.sin(a)*p.rx,z=p.cz+Math.cos(a)*p.rz;
   tangent.set(Math.cos(a)*p.rx,0,-Math.sin(a)*p.rz);const tx=tangent.dot(cameraRight)*sign,ty=tangent.dot(cameraUp)*sign,len=Math.hypot(tx,ty);
   along.copy(cameraRight).multiplyScalar(tx/len).addScaledVector(cameraUp,ty/len).multiplyScalar(pixel*4.5);
   across.copy(cameraRight).multiplyScalar(-ty/len).addScaledVector(cameraUp,tx/len).multiplyScalar(pixel*3);
   point.set(x,p.y+.002,z);arrowPoint.copy(point).add(along).toArray(arrowPoints,i*9);arrowPoint.copy(point).addScaledVector(along,-.65).add(across).toArray(arrowPoints,i*9+3);arrowPoint.copy(point).addScaledVector(along,-.65).sub(across).toArray(arrowPoints,i*9+6);
  }
  arrowGeometry.attributes.position.needsUpdate=true;arrowGeometry.computeBoundingSphere();
  // A world-fixed azimuth marker moves around the projected orbit as the camera
  // is inspected. Its initial position is the front arc, not a screen-fixed dot.
  marker.set(p.cx+Math.sin(p.zero)*p.rx,p.y+.012,p.cz+Math.cos(p.zero)*p.rz);
  handle.position.copy(marker);handle.quaternion.copy(camera.quaternion);handle.scale.setScalar(pixel*4.2);
  marker.project(camera);const handleX=(marker.x*.5+.5)*width,handleY=(.5-marker.y*.5)*height;
  let left=Infinity,right=-Infinity,bottom=-Infinity;
  for(let i=0;i<64;i++){const a=i*Math.PI/32;point.set(p.cx+Math.sin(a)*p.rx,p.y,p.cz+Math.cos(a)*p.rz).project(camera);left=Math.min(left,(point.x*.5+.5)*width);right=Math.max(right,(point.x*.5+.5)*width);bottom=Math.max(bottom,(.5-point.y*.5)*height)}
  const offset=state.screenOffset??0,ui=state.cueElement,hit=state.handleElement;
  const layout=state.viewerLayout??{left:width*.39,top:height*.12,width:width*.59,height:height*.72},labelWidth=Math.min(254,layout.width-24);
  const x=Math.max(layout.left+labelWidth*.5+12,Math.min(layout.left+layout.width-labelWidth*.5-12,(left+right)*.5));
  // Reserve a viewer footer below both the guide and its 44px handle hit area.
  const y=Math.min(layout.top+offset+layout.height-64,Math.max(bottom+20,Math.cos(p.zero-angle)>0?handleY+26:bottom+20));
  state.cue={worldSpace:true,depthTest:true,axis:[p.cx,p.y,p.cz],radii:[p.rx,p.rz],x,y,width:right-left,baseBottom:bottom,handleX,handleY,handleFront:Math.cos(p.zero-angle)>0,azimuth:state.yaw};
  if(ui){const localX=x-layout.left,localY=y-offset-layout.top,stamp=[localX,localY].map(n=>n.toFixed(1)).join(',');if(state.cueStamp!==stamp){state.cueStamp=stamp;ui.style.setProperty('--orbit-x',localX.toFixed(1)+'px');ui.style.setProperty('--orbit-y',localY.toFixed(1)+'px');ui.parentElement.parentElement.style.setProperty('--viewer-cue-bottom',(y-offset+62).toFixed(1)+'px')}}
  if(hit){const stamp=[handleX,handleY-offset].map(n=>n.toFixed(1)).join(',');if(stamp!==state.handleStamp){state.handleStamp=stamp;hit.style.left=handleX.toFixed(1)+'px';hit.style.top=(handleY-offset).toFixed(1)+'px'}hit.hidden=!state.cue.handleFront&&!state.handleDragging;const degrees=Math.round(((state.yaw*180/Math.PI)%360+360)%360);if(degrees!==state.handleDegrees){state.handleDegrees=degrees;hit.setAttribute('aria-valuenow',String(degrees));hit.setAttribute('aria-valuetext',`${degrees} degrees`)}}
 }
 return {update,get diagnostics(){return {visible:group.visible,arrows:group.visible&&arrows.visible,handle:group.visible&&handle.visible}},hide(){group.visible=false;current=null},dispose(){group.removeFromParent();[ringGeometry,frontGeometry,arrowGeometry,handle.geometry,handleCenter.geometry].forEach(g=>g.dispose());[lineMaterial,brightMaterial,fill,handleCenter.material].forEach(m=>m.dispose())}};
}
