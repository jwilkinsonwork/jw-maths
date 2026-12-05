const fs = require('fs');
eval(fs.readFileSync('/tmp/bu/ink_full.js','utf8') + '; globalThis.INK = INK;');
const T = INK.T;
// alternative handwriting not in the templates
const ALT = {
  "1": [[[46,0],[52,50],[50,100]]], "4": [[[55,0],[12,62],[90,64]],[[70,35],[66,100]]], "9": [[[80,20],[60,0],[30,4],[15,25],[30,48],[60,45],[82,22],[78,60],[60,100]]],
  "7": [[[8,4],[92,0],[50,55],[38,100]]], "2": [[[10,30],[35,0],[70,5],[80,30],[55,65],[10,100],[95,98]]], "5": [[[85,2],[25,4],[18,42],[55,35],[85,55],[82,85],[55,100],[12,92]]],
  "3": [[[15,8],[50,0],[80,15],[60,45],[40,48],[80,60],[85,85],[55,100],[12,90]]], "6": [[[70,0],[30,20],[15,60],[30,95],[65,98],[80,75],[60,55],[30,60],[16,72]]],
  "8": [[[70,10],[50,0],[25,10],[30,35],[70,60],[75,90],[50,100],[25,90],[30,60],[70,35],[70,10]]], "0": [[[45,0],[15,20],[12,70],[40,100],[75,85],[85,35],[60,2],[45,0]]],
};
const rnd = (a,b)=>a+Math.random()*(b-a);
function glyph(ch, alt){ let src = alt && ALT[ch] ? ALT[ch] : (T[ch] || T[Object.keys(T).find(k=>k[0]===ch)]);
  const vars = Object.keys(T).filter(k=>k[0]===ch); if(!alt && vars.length) src = T[vars[Math.floor(Math.random()*vars.length)]];
  return src; }
function write(str, alt){
  const H=96, strokes=[]; let x=10; const sz = rnd(48,70), base = rnd(70,84);
  const sh=rnd(-0.25,0.25), sx=rnd(0.75,1.25), rot=rnd(-0.12,0.12);
  for (const ch of str){
    if (ch==='.') { strokes.push([[x+3, base-2,0],[x+4,base-1,0]]); x+=12; continue; }
    const OP = '-+x=÷×'.includes(ch); const g = glyph(ch==='×'?'x':ch, alt);
    let w = OP? sz*0.7 : (ch==='1'? sz*0.35 : ch==='m'? sz*0.8 : sz*0.62); let h = ch==='-'? 0 : (OP? sz*0.6 : (ch==='m'||ch==='c')? sz*0.6 : ch==='y'? sz*0.9 : sz);
    const y0 = OP ? base - sz*0.5 - h/2 : ch==='y' ? base - sz*0.55 : base - h;
    for (const s of g){ const st=[]; for (let i=0;i<s.length-1;i++){ const [ax,ay]=s[i],[bx,by]=s[i+1]; const n=Math.max(2,Math.round(Math.hypot(bx-ax,by-ay)/6)); for(let j=0;j<n;j++){ const t=j/n; let px=(ax+(bx-ax)*t)/100, py=(ay+(by-ay)*t)/100; px = px*w*sx + sh*(1-py)*h; py = py*h; const rx = px*Math.cos(rot)-py*Math.sin(rot), ry=px*Math.sin(rot)+py*Math.cos(rot); st.push([x+rx+rnd(-1.2,1.2), y0+ry+rnd(-1.2,1.2), 0]); } }
      const [lx,ly]=s[s.length-1]; st.push([x+(lx/100)*w*sx+sh*(1-ly/100)*h, y0+(ly/100)*h,0]); strokes.push(st); }
    x += w*sx + rnd(8,18);
  }
  return strokes;
}
const nums = ["3","-3","2","-2","1/2","-1/2","4","-4","5","1","-1","6","7","8","9","0","10","12","-6","1/3","3/2","0.5","-5","2/3","15"];
const work = ["6÷2=3","-4÷2=-2","m=3","m=-2","6/2=3","c=4","3×2=6"];
const eqy = ["y=2x+1","y=-x+3","y=3x-2"];
const eqs = ["2x+1","-x+4","3x-2","1/2x-3","-2x-5","x+3","-3x","4x+2","-1/2x+1","5x-4"];
let ok=0,tot=0; const fails={};
for (const alt of [false,true]) for (let r=0;r<12;r++){ for (const s of nums){ const got=INK.readLocal(write(s,alt),96,'num'); tot++; if(got===s) ok++; else { const k=s+'→'+got; fails[k]=(fails[k]||0)+1; } }
  for (const s of work){ const got=INK.readLocal(write(s,alt),96,'num'); tot++; if(got===s) ok++; else { const k=s+'→'+got; fails[k]=(fails[k]||0)+1; } }
  for (const s of eqy){ const got=INK.readLocal(write(s,alt),96,'eq'); tot++; if(got===s) ok++; else { const k=s+'→'+got; fails[k]=(fails[k]||0)+1; } }
  for (const s of eqs){ const got=INK.readLocal(write(s,alt),96,'eq'); tot++; if(got===s) ok++; else { const k=s+'→'+got; fails[k]=(fails[k]||0)+1; } } }
console.log('accuracy', ok, '/', tot, (100*ok/tot).toFixed(1)+'%');
console.log(Object.entries(fails).sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k,v])=>k+' x'+v).join('  '));
