import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
function kos(tohum: number) {
  const d = yeniDunya(tohum); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
  komutUygula(d, { t: 'kanalAc', kanal: 'pazaryeri_a', acik: true });
  komutUygula(d, { t: 'urunEkle', kartId: 'kahve', fiyat: kartlar(d).kahve.fiyat_pazar_kurus, kanallar: ['pazaryeri_a'], tedarikci: 'dengeli' });
  const id = Object.keys(d.magaza.urunler)[0];
  komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 120 });
  for (let g = 0; g < 365; g++) { gunIlerle(d);
    if (g % 5 === 1) { const st = d.magaza.urunler[id].partiler.reduce((x, p) => x + p.adet, 0); if (st < 40) komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 80 }); } }
  const b = d.muhasebe.bakiye as Record<string, number>;
  const ozet = ['600','620','610','689','760','770','780','642'].map((h) => `${h}:${Math.round((b[h] ?? 0) / 100000)}k`).join(' ');
  console.log('tohum', tohum, 'banka', Math.round(d.para.banka / 100000) + 'k', ozet);
  const ev = d.gelenKutusu.filter((m) => /ceza|dava|kurul|iflas|haciz/i.test(m.baslik + m.metin)).slice(0, 4).map((m) => `g${m.gun} ${m.baslik}`);
  const fl: any[] = d.muhasebe.yevmiye ?? []; for (const f of fl) { const t = (f.satirlar).filter((x: any) => x.hesap === '689' && x.borc > 100000); if (t.length) console.log('  689 fiş g' + f.gun, f.aciklama, Math.round(t[0].borc / 100) + ' TL'); }
  console.log('  olaylar:', ev.join(' | ') || '-');
}

kos(6);
