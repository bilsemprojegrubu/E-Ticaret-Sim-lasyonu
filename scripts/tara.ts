import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const GUN = Number(process.env.GUN ?? 1500);
function dene(urunler: string[], kanallar: string[], fc: number, rek: number, tohum: number): number {
  const d = yeniDunya(tohum); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
  for (const k of kanallar) komutUygula(d, { t: 'kanalAc', kanal: k, acik: true });
  for (const kart of urunler) komutUygula(d, { t: 'urunEkle', kartId: kart, fiyat: Math.round(kartlar(d)[kart].fiyat_pazar_kurus * fc), kanallar, tedarikci: 'dengeli' });
  const ids = Object.entries(d.magaza.urunler);
  for (const [id, u] of ids) {
    const mal = kartlar(d)[u.kartId].maliyet_kurus;
    komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: Math.max(10, Math.min(120, Math.floor(1200000 / Math.max(1, mal)))) });
    if (rek) for (const k of kanallar) komutUygula(d, { t: 'reklam', urun: id, kanal: k, butce: rek });
  }
  for (let g = 0; g < GUN; g++) {
    gunIlerle(d);
    if (g % 5 === 1) for (const [id, u] of ids) {
      const mal = kartlar(d)[u.kartId].maliyet_kurus; const son = d.gunluk.slice(-14);
      const hiz = son.reduce((x, r) => x + Object.entries(r.talep).reduce((y, [k, v]) => y + (k.startsWith(id + ':') ? v.siparis : 0), 0), 0) / Math.max(1, son.length);
      const st = d.magaza.urunler[id].partiler.reduce((x, p) => x + p.adet, 0) + d.tedarik.filter((x) => x.urun === id && x.durum === 'yolda').reduce((x, y) => x + y.adet, 0);
      const hedef = Math.ceil(Math.max(15, hiz * 30)); const al = Math.min(hedef - st, Math.floor((Math.max(0, d.para.banka) * 0.3) / Math.max(1, mal) / ids.length));
      if (al >= Math.max(5, hiz * 3) && al > 0) komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: al });
    }
  }
  return Math.round((d.para.banka + d.gunluk[d.gunluk.length - 1].stokDegeri) / 100);
}
const KOMB = [['pazaryeri_a'], ['pazaryeri_a', 'pazaryeri_b'], ['pazaryeri_a', 'pazaryeri_b', 'kendi_site'], ['pazaryeri_a', 'pazaryeri_b', 'kendi_site', 'sosyal']];
for (const kan of KOMB) for (const fc of [0.8, 1, 1.15]) for (const rek of [0, 2000]) {
  const r = [1, 2, 3, 4].map((t) => { try { return dene(['kurs'], kan, fc, rek, t); } catch (e) { return NaN; } });
  console.log(kan.length + 'kanal', 'x' + fc, 'rek' + rek, r.join(' '));
}
