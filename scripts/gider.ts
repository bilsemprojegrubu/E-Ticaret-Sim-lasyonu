import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const d = yeniDunya(1); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
for (let i = 0; i < 365; i++) gunIlerle(d);
const g = d.gunluk; const t = (f: (r: typeof g[0]) => number) => (g.reduce((s, r) => s + f(r), 0) / 100).toFixed(0);
console.log('boş mağaza 1 yıl: sabit', t(r => r.sabitGider), 'personel', t(r => r.personel), 'vergi', t(r => r.vergiOdeme), 'faiz', t(r => r.faiz), 'banka', (d.para.banka / 100).toFixed(0));
const hesap = Object.entries(d.muhasebe.bakiye).filter(([h, v]) => h.startsWith('7') && v).map(([h, v]) => h + ':' + (v / 100).toFixed(0)); console.log(hesap.join(' '));
console.log(Object.entries(kartlar(d)).map(([k, c]) => `${k}(${c.fiyat_pazar_kurus / 100}/${c.maliyet_kurus / 100})`).join(' '));
