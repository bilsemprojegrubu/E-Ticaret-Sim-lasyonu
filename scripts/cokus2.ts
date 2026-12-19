import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const kan = ['pazaryeri_a', 'pazaryeri_b', 'kendi_site', 'sosyal'];
const d = yeniDunya(2); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
for (const k of kan) komutUygula(d, { t: 'kanalAc', kanal: k, acik: true });
komutUygula(d, { t: 'urunEkle', kartId: 'kurs', fiyat: Math.round(kartlar(d)['kurs'].fiyat_pazar_kurus * 0.8), kanallar: kan, tedarikci: 'dengeli' });
for (let g = 1; g <= 12100; g++) { gunIlerle(d); if (d.gunluk.length > 800) d.gunluk.splice(0, d.gunluk.length - 800); }
const top: Record<string, number> = {};
for (const f of d.muhasebe.yevmiye) for (const sa of f.satirlar) if (sa.hesap === '102') top[f.aciklama] = (top[f.aciklama] ?? 0) + sa.borc - sa.alacak;
console.log('banka', Math.round(d.para.banka / 100), 'yevmiye gün', d.muhasebe.yevmiye[0].gun, '-', d.gun);
for (const [k, v] of Object.entries(top).sort((a, b) => a[1] - b[1]).slice(0, 8)) console.log(k, Math.round(v / 100));
