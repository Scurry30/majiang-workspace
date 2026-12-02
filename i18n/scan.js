const fs=require('fs'), path=require('path');
const W='C:\\学习\\麻将';
const targets=[
  ['core',   path.join(W,'majiang-core','lib')],
  ['ai',     path.join(W,'majiang-ai','lib')],
  ['ui',     path.join(W,'majiang-ui','lib')],
  ['app-js', path.join(W,'Majiang','src','js')],
  ['app-html',path.join(W,'Majiang','src','html')],
];
const KANA=/[\u3041-\u309F\u30A0-\u30FF\u30FC]/;
function walk(d,out=[]){ for(const e of fs.readdirSync(d,{withFileTypes:true})){
  const p=path.join(d,e.name);
  if(e.isDirectory()){ if(e.name!=='node_modules') walk(p,out); }
  else if(/\.(js|pug|json|styl)$/.test(e.name)) out.push(p);
} return out; }
const rows=[];
for(const [tag,dir] of targets){
  if(!fs.existsSync(dir)) continue;
  for(const f of walk(dir)){
    const lines=fs.readFileSync(f,'utf8').split(/\r?\n/);
    lines.forEach((line,i)=>{
      if(!KANA.test(line)) return;
      const rel=path.relative(W,f).replace(/\\/g,'/');
      // 抽出引号内的字面量
      const lits=[...line.matchAll(/'([^'\n]{1,80})'|"([^"\n]{1,80})"/g)]
        .map(m=>m[1]||m[2]).filter(s=>KANA.test(s));
      rows.push({tag,file:rel,line:i+1,lits,text:line.trim().slice(0,140)});
    });
  }
}
const outDir=path.join(W,'i18n'); fs.mkdirSync(outDir,{recursive:true});
fs.writeFileSync(path.join(outDir,'kana-lines.json'), JSON.stringify(rows,null,1),'utf8');
const byFile={};
for(const r of rows){ byFile[r.file]=(byFile[r.file]||0)+1; }
const top=Object.entries(byFile).sort((a,b)=>b[1]-a[1]);
console.log('含假名的行数合计:', rows.length);
console.log('涉及文件数:', top.length);
console.log('--- 前 25 个文件 ---');
for(const [f,n] of top.slice(0,25)) console.log(String(n).padStart(5), f);
const lits=new Set(); for(const r of rows) for(const s of r.lits) lits.add(s);
console.log('--- 引号内字面量去重:', lits.size);
