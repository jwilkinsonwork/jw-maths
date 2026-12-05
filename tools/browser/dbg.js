const fs=require('fs'); eval(fs.readFileSync('/tmp/bu/inktest.js','utf8').split("const nums")[0]);
// expose classify by re-evaluating internals
const src=fs.readFileSync('/tmp/bu/ink.js','utf8').replace("return { inkBox, readLocal, T };","return { inkBox, readLocal, T, segment, classify };");
eval(src.replace('const INK =','globalThis.INK2 ='));
for (const ch of ['2','2','2','/','1','8']) { const st=write(ch,false); const g=INK2.segment(st,96); console.log(ch, g.length, g.map(x=>INK2.classify(x,96,'0123456789-/.').map(o=>o.ch+':'+o.d.toFixed(2)).join(' ')).join(' | ')); }
for (const s of ['2/3','1/2']) { const st=write(s,false); const g=INK2.segment(st,96); console.log(s, g.map(x=>INK2.classify(x,96,'0123456789-/.').slice(0,3).map(o=>o.ch+':'+o.d.toFixed(2)).join(' ')).join(' | ')); }
