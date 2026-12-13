global.EXTRA_GRAPHS={}; global.esc=(s)=>s;
const src=require('fs').readFileSync('/home/claude/web/u14.common.js','utf8'); eval('//'+src.split('// ---------- Unit 14')[1].replace(/^const /gm,'var '));
const net=SQNET3([[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]],2);
const out=[0,0.35,0.7,1].map(t=>{const sh=NETFOLD3(net,t); return EXTRA_GRAPHS.solid({...sh,paint:true,az:-35,el:30});});
// is it closed at t=1? the six faces' centres should be distinct points on a unit cube
const sh=NETFOLD3(net,1); const cents=sh.f.map(ff=>ff.map(i=>sh.v[i]).reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4,s[2]+p[2]/4],[0,0,0]).map(x=>x.toFixed(2)).join(','));
console.log(cents.join(' | '));
const bad=SQNET3([[0,0],[1,0],[2,0],[3,0],[4,0],[2,1]],2); const sb=NETFOLD3(bad,1); console.log(sb.f.map(ff=>ff.map(i=>sb.v[i]).reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4,s[2]+p[2]/4],[0,0,0]).map(x=>x.toFixed(2)).join(',')).join(' | '));
require('fs').writeFileSync('/tmp/bu/fold.html','<html><body>'+out.map(x=>'<div style="width:320px;display:inline-block;border:1px solid #ccc">'+x+'</div>').join('')+'</body></html>');
