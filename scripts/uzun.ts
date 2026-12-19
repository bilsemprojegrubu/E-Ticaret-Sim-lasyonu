import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const tohum = Number(process.env.TOHUM ?? 2); const HEDEF = 1e11; const MAX = Number(process.env.MAX ?? 400000);
const kan = ['pazaryeri_a', 'pazaryeri_b', 'kendi_site', 'sosyal'];
const d = yeniDunya(tohum); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
for (const k of kan) komutUygula(d, { t: 'kanalAc', kanal: k, acik: true });
komutUygula(d, { t: 'urunEkle', kartId: 'kurs', fiyat: Math.round(kartlar(d)['kurs'].fiyat_pazar_kurus * 0.8), kanallar: kan, tedarikci: 'dengeli' });
const t0 = Date.now(); const FC = Number(process.env.FC ?? 0.8);
const uid = Object.keys(d.magaza.urunler)[0];
for (let g = 1; g <= MAX; g++) {
  gunIlerle(d);
  if (g % 30 === 0) komutUygula(d, { t: 'fiyat', urun: uid, fiyat: Math.round(kartlar(d)['kurs'].fiyat_pazar_kurus * d.pazar.enflasyonIndeks * FC) });
  if (d.gunluk.length > 800) d.gunluk.splice(0, d.gunluk.length - 800);
  if (g % 5000 === 0 || d.para.banka >= HEDEF) console.log('gün', g, 'banka TL', Math.round(d.para.banka / 100), 'ENF', Math.round(d.pazar.enflasyonIndeks), 'reel TL', Math.round(d.para.banka / 100 / d.pazar.enflasyonIndeks), 'sn', Math.round((Date.now() - t0) / 1000));
  if (d.para.banka >= HEDEF) { console.log('HEDEF'); break; }
}
