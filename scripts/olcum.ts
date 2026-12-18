import { kurulu } from '../tests/yardim';
import { gunIlerle } from '../engine/gun';
const { d } = kurulu(42, 9500, 20000);
let t = performance.now(); for (let i = 0; i < 365; i++) gunIlerle(d); const ms = performance.now() - t;
console.log('365 gün:', ms.toFixed(0), 'ms; gün başı', (ms / 365).toFixed(2), 'ms');
const s = d.gunluk; const top = (a: number, b: number, f: (r: typeof s[0]) => number) => s.slice(a, b).reduce((x, r) => x + f(r), 0);
for (const [a, b] of [[0, 30], [30, 90], [90, 180], [180, 365]]) console.log(`gün ${a}-${b}: sipariş ${top(a, b, r => r.siparis)}, ciro ${(top(a, b, r => r.ciro) / 100).toFixed(0)} TL, reklam ${(top(a, b, r => r.reklam) / 100).toFixed(0)} TL, banka ${(s[b - 1].banka / 100).toFixed(0)} TL, kaçan ${top(a, b, r => r.kayipSatis)}`);
const r = s[40]; console.log(JSON.stringify(r.huni), JSON.stringify(Object.values(r.talep)[0]));
