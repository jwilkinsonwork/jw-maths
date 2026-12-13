const fs=require('fs'); let src=fs.readFileSync('/home/claude/web/u14.common.js','utf8'); src=src.slice(src.indexOf('const V3')).replace(/^const /gm,'var '); global.EXTRA_GRAPHS={}; global.document=undefined;
global.esc=(x)=>x; eval(src);
const close=(S)=>{const C=S.f.map(f=>f.reduce((s,i)=>V3.add(s,S.v[i]),[0,0,0]).map(x=>+(x/f.length).toFixed(3)).join(','));return [new Set(C).size,C.length];};
const tri=[[0,0],[4,0],[2,3]], L=[[0,0],[5,0],[5,1.8],[1.8,1.8],[1.8,4],[0,4]];
for (const [nm,N] of [["tri",PRISMNET3(tri,6,1)],["L",PRISMNET3(L,4,0)],["hex",PRISMNET3(REGPOLY3(6,2,0.3),5,2)],["tri bad",PRISMNET3(tri,6,0,[[0,'top'],[2,'top']])],["tri ok2",PRISMNET3(tri,6,0,[[0,'top'],[2,'bottom']])],["sqpy",PYRNET3([[-2,-2],[2,-2],[2,2],[-2,2]],3)],["tet",PYRNET3(REGPOLY3(3,2,0),2.8)]]){
  const S=NETFOLD3(N.net,1); const [u,n]=close(S);
  // check that each prism end lands in plane y=0 or y=L by comparing edges: verify every vertex coincides with another face's vertex (closed)
  const key=p=>p.map(x=>(Math.round(x*100)/100+0).toFixed(2).replace('-0.00','0.00')).join(','); const cnt={}; S.f.forEach(f=>f.forEach(i=>{const k=key(S.v[i]); cnt[k]=(cnt[k]||0)+1;}));
  const lonely=Object.values(cnt).filter(c=>c<3).length;
  console.log(nm, 'distinct centres', u, 'of', n, 'vertices meeting <3 faces:', lonely);
}
