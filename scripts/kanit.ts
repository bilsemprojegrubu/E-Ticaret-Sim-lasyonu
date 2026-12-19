// 1 milyar sanal TL kanıtı: kayıt dosyalarını kritik anlarda yazar (UI'da yüklenip ekran görüntüsü alınır).
import { writeFileSync } from 'node:fs';
import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
import { kayitYaz } from '../engine/kayitdosya';
const tohum = Number(process.env.TOHUM ?? 2); const HEDEF = 1e11; const FC = 0.8;
const KLASOR = process.env.KLASOR ?? '.';
const kan = ['pazaryeri_a', 'pazaryeri_b', 'kendi_site', 'sosyal'];
const d = yeniDunya(tohum);
const yaz = (ad: string) => { writeFileSync(`${KLASOR}/${ad}.json`, kayitYaz(d)); console.log(ad, 'gün', d.gun, 'banka TL', Math.round(d.para.banka / 100)); };
yaz('01-baslangic');
komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
for (const k of kan) komutUygula(d, { t: 'kanalAc', kanal: k, acik: true });
yaz('02-yapi-ve-kanallar');
komutUygula(d, { t: 'urunEkle', kartId: 'kurs', fiyat: Math.round(kartlar(d)['kurs'].fiyat_pazar_kurus * FC), kanallar: kan, tedarikci: 'dengeli' });
yaz('03-urun-eklendi');
const uid = Object.keys(d.magaza.urunler)[0];
const ara = new Set([365, 1000, 2000, 5000, 7500]);
for (let g = 1; g <= 400000; g++) {
  gunIlerle(d);
  if (g % 30 === 0) komutUygula(d, { t: 'fiyat', urun: uid, fiyat: Math.round(kartlar(d)['kurs'].fiyat_pazar_kurus * d.pazar.enflasyonIndeks * FC) });
  if (d.gunluk.length > 800) d.gunluk.splice(0, d.gunluk.length - 800);
  if (ara.has(g)) yaz(`04-gun-${String(g).padStart(5, '0')}`);
  if (d.para.banka >= HEDEF) { yaz('99-hedef-1-milyar'); break; }
}
