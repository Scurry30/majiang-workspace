const fs=require('fs');
const f='C:\\学习\\麻将\\majiang-core\\lib\\hule.js';
const t=fs.readFileSync(f,'utf8');
const names=[...t.matchAll(/name:\s*'([^']+)'/g)].map(m=>m[1]);
const uniq=[...new Set(names)];
console.log('役种/点数名称去重:', uniq.length);
console.log(uniq.join('\n'));
