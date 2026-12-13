const fs=require('fs'); let src=fs.readFileSync('/home/claude/web/u14.common.js','utf8'); src=src.slice(src.indexOf('const V3')).replace(/^const /gm,'var '); global.EXTRA_GRAPHS={}; eval(src);
console.log(JSON.stringify(PRISMNET3([[0,0],[4,0],[2,3]],6,1).faces.slice(3).map(f=>f.p.map(p=>p.map(x=>+x.toFixed(4))))));
console.log(JSON.stringify(PYRNET3([[-2,-2],[2,-2],[2,2],[-2,2]],3).faces[1].p.map(p=>p.map(x=>+x.toFixed(4)))));
console.log(NETCHECK3(PRISMNET3([[0,0],[4,0],[2,3]],6,0,[[0,'top'],[2,'top']]).net), NETCHECK3(PRISMNET3([[0,0],[4,0],[2,3]],6,1).net));
