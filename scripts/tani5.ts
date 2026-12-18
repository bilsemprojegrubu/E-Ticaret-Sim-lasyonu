import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const kart = process.argv[2] ?? 'elektronik'; const kanal = process.argv[3] ?? 'pazaryeri_a';
const sonuc: number[][] = [];
for (let t = 1; t <= 6; t++) {
  const d = yeniDunya(t); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
  d.para.banka += 500000000; d.muhasebe.bakiye['102'] += 500000000; d.muhasebe.bakiye['500'] -= 500000000;
  komutUygula(d, { t: 'kanalAc', kanal, acik: true });
  komutUygula(d, { t: 'urunEkle', kartId: kart, fiyat: kartlar(d)[kart].fiyat_pazar_kurus, kanallar: [kanal], tedarikci: 'dengeli' });
  const id = Object.keys(d.magaza.urunler)[0];
  komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 2000 });
  for (let g = 0; g < 365; g++) { gunIlerle(d); if (g % 30 === 15) komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 400 }); }
  const b = (h: string) => Math.round((d.muhasebe.bakiye[h] ?? 0) / 100000);
  sonuc.push([d.istatistik.toplamSiparis, -b('600'), b('620'), b('760'), b('770'), b('780'), b('689'), Math.round((d.para.banka - 500000000 - 5000000) / 100000)]);
}
console.log(kart, kanal, '[sip, satış, SMM, 760, 770, 780, 689, kâr] (bin TL)'); sonuc.forEach((x) => console.log(x.join('\t')));
