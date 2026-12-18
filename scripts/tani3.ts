import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const kart = process.argv[2] ?? 'kahve';
const d = yeniDunya(3); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
komutUygula(d, { t: 'kanalAc', kanal: 'pazaryeri_a', acik: true });
komutUygula(d, { t: 'urunEkle', kartId: kart, fiyat: kartlar(d)[kart].fiyat_pazar_kurus, kanallar: ['pazaryeri_a'], tedarikci: 'dengeli' });
const id = Object.keys(d.magaza.urunler)[0]; const mal = kartlar(d)[kart].maliyet_kurus;
komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 60 });
for (let g = 0; g < 365; g++) { gunIlerle(d);
  if (g % 7 === 3) { const son = d.gunluk.slice(-14); const hiz = son.reduce((x, r) => x + r.adet + r.kayipSatis, 0) / son.length; const st = d.magaza.urunler[id].partiler.reduce((x, p) => x + p.adet, 0) + d.tedarik.filter((x) => x.durum === 'yolda').reduce((x, y) => x + y.adet, 0); const al = Math.min(Math.ceil(hiz * 40) - st, Math.floor(d.para.banka * 0.6 / mal)); if (al >= 5) komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: al }); }
  if (g % 60 === 59) { const s = d.gunluk.slice(-60); const t = (f: (r: any) => number) => s.reduce((x, r) => x + f(r), 0); console.log('gün', g + 1, 'sip', t((r) => r.siparis), 'adet', t((r) => r.adet), 'kayıp', Math.round(t((r) => r.kayipSatis)), 'iade', t((r) => r.iadeAdet), 'ciro TL', Math.round(t((r) => r.ciro) / 100), 'banka TL', Math.round(d.para.banka / 100), 'puan', d.magaza.puan.toFixed(2), 'guven', d.magaza.guven.toFixed(2), 'borc', d.para.borclar.length); }
}
const dok = Object.values(d.gunluk[200].talep)[0] as any; console.log(JSON.stringify(dok));
console.log('temel talep', kartlar(d)[kart].temel_talep);
console.log(JSON.stringify(d.magaza.kargoNot), 'toplam sip', d.istatistik.toplamSiparis);
