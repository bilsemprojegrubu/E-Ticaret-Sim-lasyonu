import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kart } from '../engine/talep';
for (const id of ['temizlik', 'premium_ev']) {
  const d = yeniDunya(5);
  komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
  komutUygula(d, { t: 'kanalAc', kanal: 'kendi_site', acik: true });
  komutUygula(d, { t: 'urunEkle', kartId: id, fiyat: kart(d, id).fiyat_pazar_kurus, kanallar: ['kendi_site'], tedarikci: 'dengeli' });
  const b0 = d.para.banka;

  for (let g = 0; g < 365; g++) { gunIlerle(d); }
  console.log(id, 'banka değişimi TL:', Math.round((d.para.banka - b0) / 100));
}
// hesap bazında yıllık toplam (TL)
for (const id of ['temizlik', 'premium_ev']) {
  const d = yeniDunya(5);
  komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
  komutUygula(d, { t: 'kanalAc', kanal: 'kendi_site', acik: true });
  komutUygula(d, { t: 'urunEkle', kartId: id, fiyat: kart(d, id).fiyat_pazar_kurus, kanallar: ['kendi_site'], tedarikci: 'dengeli' });
  for (let g = 0; g < 365; g++) gunIlerle(d);
  const t: Record<string, number> = {};
  for (const f of d.muhasebe.yevmiye) for (const s of f.satirlar) t[s.hesap] = (t[s.hesap] ?? 0) + (s.borc ?? 0) - (s.alacak ?? 0);
  console.log(id, Object.entries(t).filter(([h]) => /^[67]/.test(h)).map(([h, v]) => h + ':' + Math.round(v / 100)).join(' '));
}
