/* SkeletonUtils.clone aus three.js r160 (examples/jsm/utils/SkeletonUtils.js), MIT-Lizenz, Copyright 2010-2024 three.js authors.
   Als Browser-Global gebündelt (window.SkeletonUtils), damit geriggte GLB-Fahrer je Kart korrekt geklont werden können. */
(function(){
 function parallelTraverse(a,b,cb){cb(a,b);for(let i=0;i<a.children.length;i++)parallelTraverse(a.children[i],b.children[i],cb)}
 function clone(source){
  const sourceLookup=new Map(),cloneLookup=new Map();const c=source.clone();
  parallelTraverse(source,c,(s,d)=>{sourceLookup.set(d,s);cloneLookup.set(s,d)});
  c.traverse(node=>{if(!node.isSkinnedMesh)return;const sm=sourceLookup.get(node);const sb=sm.skeleton;node.skeleton=sb.clone();node.bindMatrix.copy(sm.bindMatrix);node.skeleton.bones=sb.bones.map(b=>cloneLookup.get(b)||b);node.bind(node.skeleton,node.bindMatrix)});
  return c}
 window.SkeletonUtils={clone};
})();
