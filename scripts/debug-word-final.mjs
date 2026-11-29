import fs from 'node:fs';
const buf = fs.readFileSync('docs/word/PROYECTO_GALAX_PC_REPAIR_PEDRO_ALDAIR_ARRIASPLATA.docx');
let off = 0; let doc;
while (off < buf.length && buf.readUInt32LE(off) === 0x04034b50) {
  const nlen = buf.readUInt16LE(off + 26), elen = buf.readUInt16LE(off + 28), csize = buf.readUInt32LE(off + 18);
  const name = buf.slice(off + 30, off + 30 + nlen).toString(), start = off + 30 + nlen + elen;
  if (name === 'word/document.xml') doc = buf.slice(start, start + csize).toString('utf8');
  off = start + csize; if (buf.readUInt32LE(off) === 0x02014b50) break;
}
const text = [...doc.matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)].map((m) => m[1]).join(' ');
console.log('has DESCRIPCION', text.includes('DESCRIPCIÓN'), 'has descripcion lower', text.toLowerCase().includes('descripción'));
console.log('SLICE:', text.slice(1500, 3200));
console.log('JC sample:', (doc.match(/<w:jc w:val="[^"]+"/g) || []).slice(0, 10));
