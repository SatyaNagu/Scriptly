// Pull the "- Hinglish || Devanagari" pairs out of the long-script story files.
const fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '../../../long-scripts/stories');
const out = {};
for (const f of fs.readdirSync(dir).filter(f => /\.txt$/.test(f)).sort()) {
  const pairs = [];
  for (const ln of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
    const m = ln.match(/^(.*?)\s*\|\|\s*(.*)$/);
    if (!m || !/[\u0900-\u097F]/.test(m[2])) continue;
    let rom = m[1].replace(/^\s*[-*]\s*/, '').replace(/^[A-Za-z' ]{1,24}:\s+(?=\S)/, s => s).replace(/[<>]/g, '');
    pairs.push([rom.trim(), m[2].trim()]);
  }
  out[f.slice(0, 2)] = pairs;
  console.log(f, pairs.length);
}
fs.writeFileSync(path.join(__dirname, 'script-pairs.json'), JSON.stringify(out, null, 0));
