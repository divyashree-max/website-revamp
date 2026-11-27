import * as T from 'three';

/** Rebind the genuine source hose between its base and elbow attachments. No connector is added. */
export function createCableRig(model){
 const mesh=model.source.getObjectByName('Cable'),base=model.bones[0],elbow=model.bones[2];
 if(!mesh?.isMesh)return {update(){},diagnostics:{corrected:false,reason:'Source Cable mesh missing'}};
 const original=mesh.geometry,geometry=original.clone();mesh.geometry=geometry;
 if(!model.meshes.some(m=>m!==mesh&&m.geometry===original))original.dispose();
 const position=geometry.attributes.position,normal=geometry.attributes.normal,rest=new Float32Array(position.array),normals=new Float32Array(normal.array),weights=new Float32Array(position.count);
 const bindMesh=mesh.matrixWorld.clone(),bindBase=base.matrixWorld.clone().invert(),bindElbow=elbow.matrixWorld.clone().invert();
 const invMesh=new T.Matrix4(),lower=new T.Matrix4(),upper=new T.Matrix4(),lowerNormal=new T.Matrix3(),upperNormal=new T.Matrix3(),last=new T.Matrix4().makeScale(0,0,0);
 const p=new T.Vector3();
 for(let i=0;i<position.count;i++){p.fromArray(rest,i*3).applyMatrix4(bindMesh);weights[i]=T.MathUtils.smoothstep(p.y,.7,1.8);}
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);let updates=0;
 function update(){
  invMesh.copy(mesh.matrixWorld).invert();lower.copy(invMesh).multiply(base.matrixWorld).multiply(bindBase).multiply(bindMesh);upper.copy(invMesh).multiply(elbow.matrixWorld).multiply(bindElbow).multiply(bindMesh);
  if(upper.elements.every((v,i)=>Math.abs(v-last.elements[i])<1e-10))return;
  last.copy(upper);lowerNormal.getNormalMatrix(lower);upperNormal.getNormalMatrix(upper);
  // Same two-anchor blend as Vector3.applyMatrix4/applyMatrix3/lerp/normalize, written
  // against the raw arrays so a moving arm does not pay per-vertex method overhead.
  const L=lower.elements,U=upper.elements,LN=lowerNormal.elements,UN=upperNormal.elements,out=position.array,outN=normal.array;
  for(let i=0,j=0;i<position.count;i++,j+=3){
   const w=weights[i],x=rest[j],y=rest[j+1],z=rest[j+2];
   const lw=1/(L[3]*x+L[7]*y+L[11]*z+L[15]),uw=1/(U[3]*x+U[7]*y+U[11]*z+U[15]);
   const lx=(L[0]*x+L[4]*y+L[8]*z+L[12])*lw,ly=(L[1]*x+L[5]*y+L[9]*z+L[13])*lw,lz=(L[2]*x+L[6]*y+L[10]*z+L[14])*lw;
   const ux=(U[0]*x+U[4]*y+U[8]*z+U[12])*uw,uy=(U[1]*x+U[5]*y+U[9]*z+U[13])*uw,uz=(U[2]*x+U[6]*y+U[10]*z+U[14])*uw;
   out[j]=lx+(ux-lx)*w;out[j+1]=ly+(uy-ly)*w;out[j+2]=lz+(uz-lz)*w;
   const nx=normals[j],ny=normals[j+1],nz=normals[j+2];
   const ax=LN[0]*nx+LN[3]*ny+LN[6]*nz,ay=LN[1]*nx+LN[4]*ny+LN[7]*nz,az=LN[2]*nx+LN[5]*ny+LN[8]*nz;
   const bx=UN[0]*nx+UN[3]*ny+UN[6]*nz,by=UN[1]*nx+UN[4]*ny+UN[7]*nz,bz=UN[2]*nx+UN[5]*ny+UN[8]*nz;
   const mx=ax+(bx-ax)*w,my=ay+(by-ay)*w,mz=az+(bz-az)*w,len=Math.sqrt(mx*mx+my*my+mz*mz)||1;
   outN[j]=mx/len;outN[j+1]=my/len;outN[j+2]=mz/len;
  }
  position.needsUpdate=true;normal.needsUpdate=true;geometry.computeBoundingBox();geometry.computeBoundingSphere();updates++;
 }
 return {update,get diagnostics(){return {corrected:true,sourceMesh:'Cable',method:'two-anchor deformation of original hose mesh',vertices:position.count,updates,addedConnectorMeshes:0}}};
}
