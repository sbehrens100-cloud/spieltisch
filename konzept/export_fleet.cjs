// Reproduzierbarer Export aus dem bestehenden Fleet-Modellcode, ohne externe Abhängigkeit.
function fleetGlb(T,model,id){
 const parts=new Map(),normalMatrix=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3();model.updateMatrixWorld(true);
 model.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,mat=o.material,key=mat.name;
  if(!parts.has(key))parts.set(key,{mat,p:[],n:[],uv:[]});const part=parts.get(key);
  normalMatrix.getNormalMatrix(o.matrixWorld);const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,idx=g.index,count=idx?idx.count:P.count;
  if(count%3)throw Error('Non-triangle mesh');const flip=o.matrixWorld.determinant()<0;
  for(let i=0;i<count;i+=3)for(const j of flip?[0,2,1]:[0,1,2]){const k=idx?idx.getX(i+j):i+j;p.fromBufferAttribute(P,k).applyMatrix4(o.matrixWorld);n.fromBufferAttribute(N,k).applyNormalMatrix(normalMatrix);
   if(![...p.toArray(),...n.toArray()].every(Number.isFinite))throw Error('Invalid vertex');part.p.push(...p.toArray());part.n.push(...n.toArray());part.uv.push(U?U.getX(k):0,U?U.getY(k):0)}
 });
 const views=[],accessors=[],chunks=[],materials=[],primitives=[];let offset=0;
 const add=(arr,type,size,target,minmax=false)=>{const data=new Float32Array(arr),view=views.length,acc=accessors.length;views.push({buffer:0,byteOffset:offset,byteLength:data.byteLength,target});offset+=data.byteLength;chunks.push(data);
  const a={bufferView:view,componentType:5126,count:data.length/size,type};if(minmax){a.min=Array(size).fill(Infinity);a.max=Array(size).fill(-Infinity);for(let i=0;i<data.length;i++){a.min[i%size]=Math.min(a.min[i%size],data[i]);a.max[i%size]=Math.max(a.max[i%size],data[i])}}accessors.push(a);return acc};
 for(const [name,v] of parts){const m=v.mat,index=materials.length;materials.push({name,pbrMetallicRoughness:{baseColorFactor:[m.color.r,m.color.g,m.color.b,1],metallicFactor:m.metalness,roughnessFactor:m.roughness}});
  primitives.push({attributes:{POSITION:add(v.p,'VEC3',3,34962,true),NORMAL:add(v.n,'VEC3',3,34962),TEXCOORD_0:add(v.uv,'VEC2',2,34962)},material:index,mode:4})}
 const json={asset:{version:'2.0',generator:'Spieltisch fleet geometry exporter'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:id,mesh:0}],meshes:[{name:id,primitives}],materials,accessors,bufferViews:views,buffers:[{byteLength:offset}]};
 const j=JSON.stringify(json),jl=Math.ceil(j.length/4)*4,total=12+8+jl+8+offset,buf=new Uint8Array(total),dv=new DataView(buf.buffer);
 dv.setUint32(0,0x46546c67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,jl,true);dv.setUint32(16,0x4e4f534a,true);buf.fill(32,20,20+jl);for(let i=0;i<j.length;i++)buf[20+i]=j.charCodeAt(i);
 const bin=20+jl;dv.setUint32(bin,offset,true);dv.setUint32(bin+4,0x004e4942,true);let at=bin+8;for(const chunk of chunks)for(const x of chunk){dv.setFloat32(at,x,true);at+=4}
 return {bytes:buf,json,triangles:[...parts.values()].reduce((s,v)=>s+v.p.length/9,0)};
}

if(typeof require==='function'&&require.main===module){
 const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),T=require(path.join(root,'vendor/three.min.js')),src=fs.readFileSync(path.join(root,'src/41-flotte.js'),'utf8');
 const spec=src.slice(src.indexOf('const FTYPES='),src.indexOf('const FWEAP=')),model=src.slice(src.indexOf('function fShipModel('),src.indexOf('/* ---- Partikel:'));
 const {FTYPES,fShipModel}=new Function(spec+model+';return {FTYPES,fShipModel}')();
 const M=Object.fromEntries(Object.entries({steel:0xaeb6bb,deck:0x5a6166,deckC:0x3f464b,dark:0x3a4248,black:0x15181b,rail:0x9aa4aa,red:0x7a2a22,glass:0x183040}).map(([k,color])=>[k,new T.MeshStandardMaterial({name:'fleet_'+k,color,metalness:k==='steel'?.3:0,roughness:k==='glass'?.15:.7})]));
 FTYPES.slice(1).forEach((t,i)=>{const out=fleetGlb(T,fShipModel(T,{...t,t:i+1},M),t.id);fs.writeFileSync(path.join(root,'assets/ships',t.id+'.glb'),out.bytes);console.log(t.id,out.triangles,out.bytes.length)});
}
