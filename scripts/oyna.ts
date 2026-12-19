import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const tohum = Number(process.env.TOHUM ?? 8); const GUN = Number(process.env.GUN ?? 10000);
const LISTE = (process.env.URUNLER ?? 'kahve,elektronik').split(',');
const KANALLAR = (process.env.KANALLAR ?? 'pazaryeri_a,pazaryeri_b').split(',');
const FC = Number(process.env.FIYAT ?? 1.2); const REK = Number(process.env.REKLAM ?? 3000);
const d = yeniDunya(tohum); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
for (const k of KANALLAR) komutUygula(d, { t: 'kanalAc', kanal: k, acik: true });
const ids: Record<string, string> = {};
for (const kart of LISTE) {
  const fiyat = Math.round(kartlar(d)[kart].fiyat_pazar_kurus * FC);
  komutUygula(d, { t: 'urunEkle', kartId: kart, fiyat, kanallar: KANALLAR, tedarikci: 'dengeli' });
}
for (const [id, u] of Object.entries(d.magaza.urunler)) { ids[u.kartId] = id; for (const k of KANALLAR) if (REK) komutUygula(d, { t: 'reklam', urun: id, kanal: k, butce: REK }); }
for (const [kart, id] of Object.entries(ids)) { const mal = kartlar(d)[kart].maliyet_kurus; komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: Math.max(10, Math.min(150, Math.floor(1500000 / mal))) }); }
let tepe = 0;
for (let g = 0; g < GUN; g++) {
  gunIlerle(d);
  if (g % 7 === 1) for (const [kart, id] of Object.entries(ids)) {
    const mal = kartlar(d)[kart].maliyet_kurus; const son = d.gunluk.slice(-14);
    const hiz = son.reduce((x, r) => x + r.adet + r.kayipSatis, 0) / Math.max(1, son.length) / LISTE.length;
    const st = d.magaza.urunler[id].partiler.reduce((x, p) => x + p.adet, 0) + d.tedarik.filter((x) => x.urun === id && x.durum === 'yolda').reduce((x, y) => x + y.adet, 0);
    const hedef = Math.ceil(Math.max(30, hiz * 40)); const gerek = hedef - st;
    const al = Math.min(gerek, Math.floor((d.para.banka * 0.4) / mal / LISTE.length));
    if (gerek > hiz * 4 && al >= 5) komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: al });
  }
  tepe = Math.max(tepe, d.para.banka);
  if ([364, 999, 1999, 2999, 4999, 7499, GUN - 1].includes(g)) console.log('gün', g + 1, 'banka TL', Math.round(d.para.banka / 100), 'ciro30', Math.round(d.gunluk.slice(-30).reduce((x, r) => x + r.ciro, 0) / 100));
}
console.log('tepe', Math.round(tepe / 100));
