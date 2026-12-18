import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
import { bakiye } from '../engine/muhasebe';
const kart = process.argv[2] ?? 'kahve';
const d = yeniDunya(3); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
komutUygula(d, { t: 'kanalAc', kanal: 'pazaryeri_a', acik: true });
komutUygula(d, { t: 'urunEkle', kartId: kart, fiyat: kartlar(d)[kart].fiyat_pazar_kurus, kanallar: ['pazaryeri_a'], tedarikci: 'dengeli' });
const id = Object.keys(d.magaza.urunler)[0];
komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 300 });
let st = 0; for (let g = 0; g < 365; g++) { gunIlerle(d); if (g % 20 === 10) { const s = d.magaza.urunler[id].partiler.reduce((x, p) => x + p.adet, 0); if (s < 60) komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 150 }); } }
const tl = (x: number) => Math.round(x / 100);
const hesaplar = Object.keys(d.muhasebe.bakiye).sort();
for (const h of hesaplar) { try { console.log(h, tl(bakiye(d, h))); } catch {} }
console.log('banka', tl(d.para.banka), 'siparis', d.istatistik.toplamSiparis, 'stok', d.magaza.urunler[id].partiler.reduce((x, p) => x + p.adet, 0));
