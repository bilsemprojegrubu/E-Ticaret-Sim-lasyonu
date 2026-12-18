import { kurulu } from '../tests/yardim';
import { gunIlerle } from '../engine/gun';
import { komutUygula } from '../engine/dunya';
const ort = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
const med = (x: number[]) => [...x].sort((a, b) => a - b)[Math.floor(x.length / 2)];
const strateji: [string, number, number, number][] = [
  ['reklamsız', 9500, 0, 0], ['reklam 20 TL', 9500, 2000, 0], ['reklam 50 TL', 9500, 5000, 0], ['reklam 200 TL', 9500, 20000, 0],
  ['reklam 50 TL, ucuz fiyat 80', 8000, 5000, 0], ['reklam 50 TL, pahalı 120', 12000, 5000, 0],
];
for (const [ad, fiyat, reklam] of strateji) {
  const son: number[] = [], sip: number[] = [], bos: number[] = [];
  for (let t = 1; t <= 20; t++) {
    const { d, id } = kurulu(t, fiyat, reklam);
    for (let g = 0; g < 365; g++) { gunIlerle(d); if (g % 20 === 10) { const stok = d.magaza.urunler[id].partiler.reduce((s, p) => s + p.adet, 0); const yolda = d.tedarik.filter((x) => x.durum === 'yolda').reduce((s, x) => s + x.adet, 0); if (stok + yolda < 100 && d.para.banka > 300000) komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 300 }); } }
    son.push(d.para.banka / 100); sip.push(d.istatistik.toplamSiparis); bos.push(d.para.banka < 0 ? 1 : 0);
  }
  console.log(ad.padEnd(30), 'yıl sonu banka medyan', med(son).toFixed(0), 'ort', ort(son).toFixed(0), '| sipariş ort', ort(sip).toFixed(0), '| eksiye düşen', bos.reduce((a, b) => a + b, 0) + '/20');
}
