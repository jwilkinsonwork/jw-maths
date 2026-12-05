const fs=require('fs'); eval(fs.readFileSync('/tmp/bu/inktest.js','utf8').split("const nums")[0]);
const out={}; for (const s of process.argv.slice(2)) out[s]=write(s, Math.random()<0.5);
console.log(JSON.stringify(out));
