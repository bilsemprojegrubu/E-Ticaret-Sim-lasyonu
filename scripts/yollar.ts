// Motor kodunda geçen tüm ayar yollarını bulur ve ayarda gerçekten var olup olmadığını denetler.
import { readdirSync, readFileSync } from 'node:fs';
import { a } from '../engine/ayar';
const eksik: string[] = [];
for (const f of readdirSync('engine').filter((x) => x.endsWith('.ts'))) {
  const s = readFileSync('engine/' + f, 'utf8');
  const re = /\b(?:ay|a)(?:<[^>]*(?:<[^>]*>[^>]*)*>)?\(\s*(?:d\s*,\s*)?['"`]([a-z_0-9]+(?:\.[a-z_0-9]+)+)['"`]/g;
  for (const x of s.matchAll(re)) {
    try { a(x[1]); } catch { eksik.push(`${f}: ${x[1]}`); }
  }
}
console.log(eksik.length ? eksik.join('\n') : 'tüm yollar var');
process.exitCode = eksik.length ? 1 : 0;
