/* node test-icon.js file.exe ...: is every picture of icon.ico inside? */
const fs = require('fs'), path = require('path'), I = fs.readFileSync(path.join(__dirname, 'icon.ico')); let bad = 0;
for (const f of process.argv.slice(2)) { const E = fs.readFileSync(f), miss = [];
  for (let i = 0; i < I.readUInt16LE(4); i++) { const e = 6 + 16 * i, n = I.readUInt32LE(e + 8), o = I.readUInt32LE(e + 12); if (!E.includes(I.subarray(o, o + n))) miss.push(I[e] || 256); }
  console.log(path.basename(f), miss.length ? 'icon WRONG, missing ' + miss : 'icon ok'); bad += miss.length; }
process.exit(bad ? 1 : 0);
