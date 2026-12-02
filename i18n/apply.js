// 按 i18n/zh-cn.json 把日文文案替换成简中。
// - protect 里的规则键：先把「带引号的键名」换成占位符，避免键名被误改
// - pairs 按 key 长度倒序应用，保证长词优先（如 裏ドラ 先于 ドラ）
const fs = require('fs');
const path = require('path');

const W = 'C:\\学习\\麻将';
const map = JSON.parse(fs.readFileSync(path.join(W, 'i18n', 'zh-cn.json'), 'utf8'));

const apply = process.argv.includes('--apply');

function walk(dir, out = []) {
    if (!fs.existsSync(dir)) return out;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) { if (e.name !== 'node_modules') walk(p, out); }
        else if (/\.(js|pug)$/.test(e.name)) out.push(p);
        else if (/\.json$/.test(e.name) && /[\\/]conf[\\/]/.test(p)) out.push(p);
    }
    return out;
}

const pairs = map.pairs.slice().sort((a, b) => b[0].length - a[0].length);
const stats = new Map();
let total = 0, touched = 0;

for (const dir of map.targets) {
    for (const file of walk(path.join(W, dir))) {
        let text = fs.readFileSync(file, 'utf8');
        const before = text;

        // 1) 保护带引号的规则键
        const held = [];
        for (const key of map.protect) {
            for (const q of [`'${key}'`, `"${key}"`]) {
                let i;
                while ((i = text.indexOf(q)) !== -1) {
                    const ph = `\u0000${held.length}\u0000`;
                    held.push(text.slice(i, i + q.length));
                    text = text.slice(0, i) + ph + text.slice(i + q.length);
                }
            }
        }

        // 2) 逐条替换（长词优先），同一文件内不重复计数
        for (const [jp, zh] of pairs) {
            let n = 0;
            let idx = text.indexOf(jp);
            while (idx !== -1) { text = text.slice(0, idx) + zh + text.slice(idx + jp.length); n++; idx = text.indexOf(jp, idx + zh.length); }
            if (n) {
                total += n;
                const k = `${jp} → ${zh}`;
                stats.set(k, (stats.get(k) || 0) + n);
            }
        }

        // 3) 还原规则键
        for (let i = held.length - 1; i >= 0; i--) text = text.replace(`\u0000${i}\u0000`, held[i]);

        if (text !== before) {
            touched++;
            if (apply) fs.writeFileSync(file, text, 'utf8');
        }
    }
}

console.log(`${apply ? '已写入' : '预览'}：${touched} 个文件，${total} 处替换`);
const top = [...stats.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
for (const [k, n] of top) console.log(String(n).padStart(4), k);
