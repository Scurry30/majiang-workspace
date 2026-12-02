const fs=require('fs');
const rows=JSON.parse(fs.readFileSync('C:\\学习\\麻将\\i18n\\kana-lines.json','utf8'));
const skip=(f)=>f.endsWith('rule.pug')||f.endsWith('rule.js')||f.endsWith('rule.json');
const seen=new Set();
for(const r of rows){
  if(skip(r.file)) continue;
  const s = r.lits.length ? r.lits.join(' | ') : r.text.replace(/^\|?\s*/,'');
  const key=r.file+'::'+s;
  if(seen.has(key)) continue; seen.add(key);
  console.log(`${r.file}:${r.line}  ${s}`);
}
