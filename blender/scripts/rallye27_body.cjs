// Rallye 27: reproducible GLB coachwork prototype. Node >=18, no dependencies.
// Usage: node blender/scripts/rallye27_body.cjs INPUT.glb OUTPUT.glb
const fs=require('node:fs');
function rebuild(input){
 const dv=new DataView(input.buffer,input.byteOffset,input.byteLength);
 if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2)throw Error("GLB expected");
 const jl=dv.getUint32(12,true),j=JSON.parse(String.fromCharCode(...input.slice(20,20+jl))),bl=dv.getUint32(20+jl,true);
 const oldbin=input.slice(28+jl,28+jl+bl);
 const chassis=j.nodes.find(n=>n.name==="Chassis"),root=j.nodes.find(n=>n.name==="KartRoot");
 if(!chassis||!root||!j.nodes.find(n=>n.name==="Engine"))throw Error("Rallye 27 Phase 2 required");
 const mesh=j.meshes[chassis.mesh], original=mesh.primitives.slice();
 const replaced=original.filter(p=>/^(lacquer_|lamp_|tyre_)/.test(j.materials[p.material].name));
 if(replaced.length!==11)throw Error("Unexpected body layout: "+replaced.length);
 mesh.primitives=original.filter(p=>!replaced.includes(p));
 const chunks=[oldbin]; let length=oldbin.length;
 function acc(a,type,component,target){
   const pad=(4-length%4)%4;if(pad){chunks.push(new Uint8Array(pad));length+=pad;}
   const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let vi=j.bufferViews.length;j.bufferViews.push({buffer:0,byteOffset:length,byteLength:b.length,target});chunks.push(b);length+=b.length;
   let dim=type==="VEC3"?3:type==="VEC2"?2:1,ob={bufferView:vi,componentType:component,count:a.length/dim,type};
   if(target===34962&&type==="VEC3"){ob.min=[Infinity,Infinity,Infinity];ob.max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<a.length;i++){ob.min[i%3]=Math.min(ob.min[i%3],a[i]);ob.max[i%3]=Math.max(ob.max[i%3],a[i]);}}
   return j.accessors.push(ob)-1;
 }
 const batches={}; let shapes=0;
 function loft(mat,sections,steps=32,power=.72){
   // Section: z, centerX, centerY, halfWidth, halfHeight. Smooth interpolation in z.
   if(sections.some((v,i)=>v[3]<=0||v[4]<=0||(i&&v[0]<=sections[i-1][0])))throw Error("bad section");
   const rings=[]; const mix=(a,b,t)=>a+(b-a)*t;
   for(let i=0;i<sections.length-1;i++){let a=sections[i],b=sections[i+1];let n=Math.max(2,Math.ceil((b[0]-a[0])/.035));for(let k=0;k<n;k++){let t=k/n,u=t*t*(3-2*t);rings.push(a.map((x,h)=>mix(x,b[h],h===0?t:u)));}}
   rings.push(sections[sections.length-1]);
   let v=[],uv=[],f=[];let z0=rings[0][0],z1=rings.at(-1)[0];
   for(let i=0;i<rings.length;i++){let [z,x,y,w,h]=rings[i];for(let k=0;k<steps;k++){let a=2*Math.PI*k/steps,c=Math.cos(a),s=Math.sin(a);v.push([x+w*Math.sign(c)*Math.abs(c)**power,y+h*Math.sign(s)*Math.abs(s)**power,z]);uv.push([k/steps,(z-z0)/.35]);}}
   for(let i=0;i<rings.length-1;i++)for(let k=0;k<steps;k++){let a=i*steps+k,b=i*steps+(k+1)%steps,c=b+steps,d=a+steps;f.push([a,b,d],[b,c,d]);}
   let first=v.length;v.push([rings[0][1],rings[0][2],z0]);uv.push([.5,0]);let last=v.length;v.push([rings.at(-1)[1],rings.at(-1)[2],z1]);uv.push([.5,(z1-z0)/.35]);
   for(let k=0;k<steps;k++){f.push([first,(k+1)%steps,k]);f.push([last,(rings.length-1)*steps+k,(rings.length-1)*steps+(k+1)%steps]);}
   let normals=v.map(()=>[0,0,0]);let volume=0;
   for(let [a,b,c] of f){let A=v[a],B=v[b],C=v[c],u=B.map((x,i)=>x-A[i]),w=C.map((x,i)=>x-A[i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(Math.hypot(...n)<1e-10)throw Error("degenerate");volume+=(A[0]*n[0]+A[1]*n[1]+A[2]*n[2])/6;for(let q of [a,b,c])for(let t=0;t<3;t++)normals[q][t]+=n[t];}
   if(volume<=0)throw Error("wrong winding");
   let m=batches[mat]??(batches[mat]={v:[],n:[],uv:[],f:[]});const offset=m.v.length/3;
   // Split texture seam without changing smooth normals. Cap triangles use planar UVs.
   const seen=new Map();
   for(let tri of f){let seam=Math.max(...tri.map(i=>uv[i][0]))-Math.min(...tri.map(i=>uv[i][0]))>.5;let cap=tri.includes(first)||tri.includes(last);
     for(let q of tri){let U=uv[q][0],V=uv[q][1];if(seam&&U<.5&&!cap)U+=1;if(cap){U=v[q][0]/.35;V=v[q][1]/.35;}
       let key=q+":"+U+":"+V,idx=seen.get(key);if(idx===undefined){idx=m.v.length/3;seen.set(key,idx);m.v.push(...v[q]);let n=normals[q],l=Math.hypot(...n);if(l<1e-10||!Number.isFinite(l))throw Error("invalid normal");m.n.push(...n.map(x=>x/l));m.uv.push(U,V);}m.f.push(idx);}
   } shapes++;
 }
 const orange="lacquer_ff7214",dark="lacquer_263244",teal="lacquer_03b5bb",carbon="carbon_202326",white="lamp_fff0ce",red="lamp_e92038";
 // Low, sculpted nose; keeps the front axle and steering clearance.
 loft(orange,[[-1.42,0,.36,.19,.075],[-1.37,0,.41,.39,.135],[-1.18,0,.46,.48,.19],[-.92,0,.52,.45,.24],[-.63,0,.58,.34,.27],[-.44,0,.57,.29,.19],[-.40,0,.54,.19,.08]],48,.82);
 // Dark splitter and central raised panel, as separate material surfaces.
 loft(carbon,[[-1.47,0,.26,.23,.033],[-1.40,0,.25,.48,.043],[-1.13,0,.24,.47,.045],[-.98,0,.25,.29,.025]],32,.40);
 loft(dark,[[-1.34,0,.54,.08,.015],[-1.20,0,.65,.13,.025],[-.92,0,.765,.15,.024],[-.69,0,.85,.10,.018],[-.56,0,.81,.07,.009]],24,.75);
 for(let s of [-1,1]){
   // Sculpted sidepods stay between tires, wheel inner edge >= 0.545.
   loft(orange,[[-.55,s*.39,.39,.07,.08],[-.42,s*.43,.41,.115,.145],[-.20,s*.48,.43,.16,.17],[.15,s*.48,.46,.17,.19],[.42,s*.43,.47,.12,.17],[.55,s*.39,.43,.075,.09]],32,.68);
   loft(dark,[[-.47,s*.48,.43,.035,.075],[-.31,s*.57,.45,.065,.09],[-.12,s*.62,.46,.035,.08],[.16,s*.63,.47,.035,.06],[.35,s*.56,.49,.035,.05]],24,.55);
   // Contrasting sills and intake ribs.
   loft(teal,[[-.43,s*.49,.32,.045,.018],[-.18,s*.59,.33,.06,.021],[.2,s*.60,.35,.06,.021],[.43,s*.48,.37,.025,.014]],16,.55);
   for(let k=0;k<3;k++){let z=-.21+k*.11;loft(carbon,[[z-.025,s*.642,.46,.013,.055],[z+.025,s*.642,.48,.014,.055]],12,.65);}
   // Headlight housing and inset lamp. Nose has sloped corners.
   loft(dark,[[-1.425,s*.27,.44,.075,.045],[-1.38,s*.31,.47,.10,.055],[-1.26,s*.36,.50,.085,.045]],24,.58);
   loft(white,[[-1.444,s*.27,.443,.063,.029],[-1.425,s*.28,.453,.073,.035],[-1.39,s*.30,.47,.07,.027]],24,.65);
   // Rear haunches, open centre leaves newly modelled engine visible.
   loft(orange,[[.38,s*.34,.43,.09,.08],[.55,s*.40,.48,.12,.17],[.83,s*.40,.46,.11,.15],[1.13,s*.38,.44,.16,.16],[1.28,s*.34,.43,.14,.12],[1.34,s*.30,.40,.08,.055]],32,.72);
   loft(red,[[1.27,s*.39,.53,.105,.032],[1.32,s*.38,.53,.105,.032],[1.35,s*.36,.53,.08,.025]],20,.55);
 }
 // Rear lower diffuser with open space around the exhausts.
 loft(carbon,[[1.05,0,.255,.32,.04],[1.21,0,.235,.46,.055],[1.37,0,.23,.48,.055],[1.46,0,.25,.36,.035]],32,.45);
 let newTris=0;
 for(let [name,m] of Object.entries(batches)){const material=j.materials.findIndex(x=>x.name===name);if(material<0)throw Error("missing "+name);if(m.v.length/3>=65536)throw Error("too many vertices");newTris+=m.f.length/3;mesh.primitives.push({attributes:{POSITION:acc(new Float32Array(m.v),"VEC3",5126,34962),NORMAL:acc(new Float32Array(m.n),"VEC3",5126,34962),TEXCOORD_0:acc(new Float32Array(m.uv),"VEC2",5126,34962)},indices:acc(new Uint16Array(m.f),"SCALAR",5123,34963),material,mode:4});}
 let pad=(4-length%4)%4;if(pad){chunks.push(new Uint8Array(pad));length+=pad;}j.buffers[0].byteLength=length;
 const count=p=>j.accessors[p.indices].count/3; const oldTris=original.reduce((a,p)=>a+count(p),0),removedTris=replaced.reduce((a,p)=>a+count(p),0);
 // Compact unused binary views and accessors is deliberately deferred; preserve all imported wheel and cockpit data exactly.
 let json=JSON.stringify(j);while(json.length%4)json+=" ";let out=new Uint8Array(28+json.length+length),h=new DataView(out.buffer);h.setUint32(0,0x46546c67,true);h.setUint32(4,2,true);h.setUint32(8,out.length,true);h.setUint32(12,json.length,true);h.setUint32(16,0x4e4f534a,true);for(let i=0;i<json.length;i++){if(json.charCodeAt(i)>127)throw Error("nonascii");out[20+i]=json.charCodeAt(i);}h.setUint32(20+json.length,length,true);h.setUint32(24+json.length,0x004e4942,true);let offset=28+json.length;for(let b of chunks){out.set(b,offset);offset+=b.length;}
 if(offset!==out.length)throw Error("size");
 const totalTris=j.nodes.reduce((sum,n)=>sum+(n.mesh===undefined?0:j.meshes[n.mesh].primitives.reduce((a,p)=>a+count(p),0)),0);
 return {out,report:{shapes,newTris,oldChassisTris:oldTris,removedTris,totalTris,nodeCount:j.nodes.length,bytes:out.length,materialBatches:Object.keys(batches),sockets:j.nodes.filter(n=>/Socket|DriverSeat|CameraTarget/.test(n.name)).length}};
}
const [src,dst]=process.argv.slice(2);if(!src||!dst||src===dst)throw Error('Use distinct input/output paths');const r=rebuild(fs.readFileSync(src));fs.writeFileSync(dst,r.out);console.log(JSON.stringify(r.report,null,2));
