import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const kart='kahve';
const d = yeniDunya(3); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
komutUygula(d, { t: 'kanalAc', kanal: 'pazaryeri_a', acik: true });
komutUygula(d, { t: 'urunEkle', kartId: kart, fiyat: kartlar(d)[kart].fiyat_pazar_kurus, kanallar: ['pazaryeri_a'], tedarikci: 'dengeli' });
const id = Object.keys(d.magaza.urunler)[0];
komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 80 });
let onc = d.magaza.guven;
for (let g = 0; g < 150; g++) { gunIlerle(d); const f = d.magaza.guven - onc; if (f < -0.03 || g % 15 === 0) console.log(g, d.magaza.guven.toFixed(3), f.toFixed(3), d.gunluk[d.gunluk.length-1].olaylar?.join?.(',') ?? '', 'sip', d.gunluk[d.gunluk.length-1].siparis, 'iptal', d.gunluk[d.gunluk.length-1].fazlaSatisIptal); onc = d.magaza.guven; }
