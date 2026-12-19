import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const kan = ['pazaryeri_a', 'pazaryeri_b', 'kendi_site', 'sosyal'];
const d = yeniDunya(2); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
for (const k of kan) komutUygula(d, { t: 'kanalAc', kanal: k, acik: true });
komutUygula(d, { t: 'urunEkle', kartId: 'kurs', fiyat: Math.round(kartlar(d)['kurs'].fiyat_pazar_kurus * 0.8), kanallar: kan, tedarikci: 'dengeli' });
let onceki = 0;
for (let g = 1; g <= 15000; g++) {
  gunIlerle(d); if (d.gunluk.length > 800) d.gunluk.splice(0, d.gunluk.length - 800);
  if (g % 1500 === 0 && g >= 3000) {
    const r = d.gunluk[d.gunluk.length - 1];
    console.log(g, 'banka', Math.round(d.para.banka / 100), 'ciro', Math.round(r.ciro / 100), 'sabit', Math.round(r.sabitGider / 100), 'pers', Math.round(r.personel / 100), 'rek', Math.round(r.reklam / 100), 'kom', Math.round(r.komisyon / 100), 'enf', JSON.stringify(Object.fromEntries(Object.entries(d.pazar).filter(([k, v]) => typeof v === 'number' && /enf|kur|zam/i.test(k)))));
  }
}
