const fs=require('fs'); eval(fs.readFileSync('/tmp/bu/inktest.js','utf8').split("const work")[0]);
const src=fs.readFileSync('/tmp/bu/ink_full.js','utf8').replace("return { inkBox, inkPage, readLocal, T };","return { inkBox, inkPage, readLocal, T, segment, classify };");
eval(src.replace('const INK =','globalThis.INK2 ='));
for (let i=0;i<6;i++){ const st=write('y=-x+3', i%2==1); const g=INK2.segment(st,96); const tall=Math.max(...g.map(q=>q.b.y1-q.b.y0));
 const got=INK.readLocal(st,96,'eq'); if(got==='y=-x+3') continue;
 console.log(got, g.length, g.map(x=>INK2.classify(x,tall,'0123456789-/.x+=y').slice(0,3).map(o=>o.ch+':'+o.d.toFixed(2)).join(' ')).join(' | ')); }
