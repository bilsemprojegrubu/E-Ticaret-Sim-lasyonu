import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const GUN = Number(process.env.GUN ?? 365);
const SET = (process.env.URUNLER ?? 'su,kilif,kahve,elbise').split(',');
const KAN = (process.env.KANAL ?? 'pazaryeri_a,pazaryeri_b').split(',');
const REK = Number(process.env.REK ?? 0);
function hesap(d: any) { const o: Record<string, number> = {}; for (const f of d.muhasebe.yevmiye) for (const s of f.satirlar) o[s.hesap] = (o[s.hesap] ?? 0) + (s.borc ?? 0) - (s.alacak ?? 0); return o; }
for (const tohum of [1, 2, 3, 4, 5, 6]) {
  const d = yeniDunya(tohum); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
  for (const k of KAN) komutUygula(d, { t: 'kanalAc', kanal: k, acik: true });
  for (const kart of SET) komutUygula(d, { t: 'urunEkle', kartId: kart, fiyat: kartlar(d)[kart].fiyat_pazar_kurus, kanallar: KAN, tedarikci: 'dengeli' });
  const ids = Object.entries(d.magaza.urunler);
  for (const [id, u] of ids) {
    const mal = kartlar(d)[u.kartId].maliyet_kurus;
    komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: Math.max(10, Math.min(60, Math.floor(600000 / Math.max(1, mal)))) });
    if (REK) for (const k of KAN) komutUygula(d, { t: 'reklam', urun: id, kanal: k, butce: REK });
  }
  for (let g = 0; g < GUN; g++) {
    gunIlerle(d);
    if (process.env.FIYAT && g % 30 === 29) for (const [id, u] of ids) komutUygula(d, { t: 'fiyat', urun: id, fiyat: Math.round(kartlar(d)[u.kartId].fiyat_pazar_kurus * d.pazar.enflasyonIndeks) });
    if (g % 5 === 1) for (const [id, u] of ids) {
      const mal = kartlar(d)[u.kartId].maliyet_kurus; const son = d.gunluk.slice(-14);
      const hiz = son.reduce((x, r) => x + Object.entries(r.talep).reduce((y, [k, v]) => y + (k.startsWith(id + ':') ? v.siparis : 0), 0), 0) / Math.max(1, son.length);
      const st = d.magaza.urunler[id].partiler.reduce((x, p) => x + p.adet, 0) + d.tedarik.filter((x) => x.urun === id && x.durum === 'yolda').reduce((x, y) => x + y.adet, 0);
      const hedef = Math.ceil(Math.max(10, hiz * 30)); const al = Math.min(hedef - st, Math.floor((Math.max(0, d.para.banka) * 0.25) / Math.max(1, mal) / ids.length));
      if (al >= Math.max(5, hiz * 3) && al > 0) komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: al });
    }
  }
  if (process.env.CEZA) for (const f of d.muhasebe.yevmiye) for (const x of f.satirlar) if (x.hesap === '689' && (x.borc ?? 0) > 3000000) console.log('   ceza fişi gün', f.gun, f.aciklama, Math.round((x.borc ?? 0) / 100), 'TL');
  const h = hesap(d); const t = (k: string) => Math.round((h[k] ?? 0) / 100000);
  const deg = Math.round((d.para.banka + d.gunluk[d.gunluk.length - 1].stokDegeri) / 100000);
  console.log(`t${tohum} değer ${deg}k | satış ${-t('600')}k iade ${t('610')}k mal ${t('620')}k reklam+kom ${t('760')}k genel ${t('770')}k faiz ${t('780')}k ceza ${t('689')}k`);
}
