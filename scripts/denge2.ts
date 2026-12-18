import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const med = (x: number[]) => [...x].sort((a, b) => a - b)[Math.floor(x.length / 2)];
const kartIds = Object.keys(kartlar(yeniDunya(1)));
console.log('kart'.padEnd(14), 'kanal'.padEnd(12), 'reklam', 'yıl sonu banka medyan (TL)', 'sipariş ort', 'eksi');
for (const kart of kartIds) for (const kanal of ['kendi_site', 'pazaryeri_a', 'pazaryeri_b']) for (const rek of [0, 5000]) {
  const son: number[] = [], sip: number[] = []; let eksi = 0;
  for (let t = 1; t <= 8; t++) {
    const d = yeniDunya(t); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
    komutUygula(d, { t: 'kanalAc', kanal, acik: true });
    const fiyat = kartlar(d)[kart].fiyat_pazar_kurus;
    const r = komutUygula(d, { t: 'urunEkle', kartId: kart, fiyat, kanallar: [kanal], tedarikci: 'dengeli' });
    const id = Object.keys(d.magaza.urunler)[0]; if (!id) { console.log(kart, kanal, r.mesaj); break; }
    komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 200 });
    if (rek) komutUygula(d, { t: 'reklam', urun: id, kanal, butce: rek });
    for (let g = 0; g < 365; g++) { gunIlerle(d); if (g % 20 === 10) { const s = d.magaza.urunler[id].partiler.reduce((x, p) => x + p.adet, 0) + d.tedarik.filter((x) => x.durum === 'yolda').reduce((x, y) => x + y.adet, 0); if (s < 40 && d.para.banka > 200000) komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 150 }); } }
    son.push(d.para.banka / 100); sip.push(d.istatistik.toplamSiparis); if (d.para.banka < 0) eksi++;
  }
  if (son.length) console.log(kart.padEnd(14), kanal.padEnd(12), String(rek / 100).padEnd(6), med(son).toFixed(0).padStart(9), String(Math.round(sip.reduce((a, b) => a + b, 0) / sip.length)).padStart(6), eksi + '/8');
}
