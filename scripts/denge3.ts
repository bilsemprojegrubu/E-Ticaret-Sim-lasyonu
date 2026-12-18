import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const med = (x: number[]) => [...x].sort((a, b) => a - b)[Math.floor(x.length / 2)];
const FIZ = (process.env.URUNLER ?? 'su,elbise,kilif,elektronik,kahve,yemek_kutusu').split(',');
interface S { ad: string; kanal: string; fiyat: number; reklam: number; adet: number; yenile: boolean }
const STR: S[] = [
  { ad: 'iyi_pazaryeri', kanal: 'pazaryeri_a', fiyat: 1, reklam: 0, adet: 200, yenile: true },
  { ad: 'iyi+reklam30', kanal: 'pazaryeri_a', fiyat: 1, reklam: 3000, adet: 200, yenile: true },
  { ad: 'kendi+reklam50', kanal: 'kendi_site', fiyat: 1, reklam: 5000, adet: 200, yenile: true },
  { ad: 'fiyat x1.5', kanal: 'pazaryeri_a', fiyat: 1.5, reklam: 0, adet: 200, yenile: true },
  { ad: 'asiri reklam', kanal: 'pazaryeri_a', fiyat: 1, reklam: 50000, adet: 200, yenile: true },
  { ad: 'stok yenilemez', kanal: 'pazaryeri_a', fiyat: 1, reklam: 0, adet: 200, yenile: false },
  { ad: 'zararina fiyat 0.8', kanal: 'pazaryeri_a', fiyat: 0.8, reklam: 0, adet: 200, yenile: true },
];
const sonuc: Record<string, number[]> = {};
console.log('strateji'.padEnd(20), FIZ.map((x) => x.slice(0, 7).padStart(8)).join(''), '  pozitif');
for (const s of STR) {
  const satir: number[] = []; let poz = 0, tum = 0;
  for (const kart of FIZ) {
    const son: number[] = [];
    for (let t = 1; t <= 8; t++) {
      const d = yeniDunya(t); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
      komutUygula(d, { t: 'kanalAc', kanal: s.kanal, acik: true });
      const fiyat = Math.round(kartlar(d)[kart].fiyat_pazar_kurus * s.fiyat);
      komutUygula(d, { t: 'urunEkle', kartId: kart, fiyat, kanallar: [s.kanal], tedarikci: 'dengeli' });
      const id = Object.keys(d.magaza.urunler)[0];
      const mal = kartlar(d)[kart].maliyet_kurus; const ilk = Math.max(10, Math.min(s.adet, Math.floor(2000000 / mal)));
      komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: ilk });
      if (s.reklam) komutUygula(d, { t: 'reklam', urun: id, kanal: s.kanal, butce: s.reklam });
      for (let g = 0; g < 365; g++) {
        gunIlerle(d);
        if (s.yenile && g % 7 === 3) {
          const son14 = d.gunluk.slice(-14); const hiz = son14.reduce((x, r) => x + r.adet + r.kayipSatis, 0) / Math.max(1, son14.length);
          const st = d.magaza.urunler[id].partiler.reduce((x, p) => x + p.adet, 0) + d.tedarik.filter((x) => x.durum === 'yolda').reduce((x, y) => x + y.adet, 0);
          const hedef = Math.ceil(Math.max(20, hiz * 40)); const gerek = hedef - st;
          const al = Math.min(gerek, Math.floor((d.para.banka * 0.6) / mal));
          if (gerek > hiz * 5 && al >= 5) komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: al });
        }
      }
      son.push((d.para.banka - 5000000) / 100); if (d.para.banka > 5000000) poz++; tum++;
    }
    satir.push(med(son));
  }
  console.log(s.ad.padEnd(20), satir.map((x) => (Math.round(x / 1000) + 'k').padStart(8)).join(''), `  ${poz}/${tum}`);
  sonuc[s.ad] = satir;
}
