import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const urun = process.env.URUN ?? 'kilif'; const kan = process.env.KANAL ?? 'pazaryeri_a'; const GUN = 120;
for (const rek of (process.env.BUTCE ?? '0,300,1000,3000,10000').split(',').map(Number)) {
  const r: string[] = [];
  for (const tohum of [1, 2, 3]) {
    const d = yeniDunya(tohum); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' }); d.para.banka = 500000000;
    komutUygula(d, { t: 'kanalAc', kanal: kan, acik: true });
    komutUygula(d, { t: 'urunEkle', kartId: urun, fiyat: kartlar(d)[urun].fiyat_pazar_kurus, kanallar: [kan], tedarikci: 'dengeli' });
    const id = Object.keys(d.magaza.urunler)[0];
    komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 3000 });
    if (rek) komutUygula(d, { t: 'reklam', urun: id, kanal: kan, butce: rek });
    let sip = 0, rk = 0, net = 0, mal = 0, kom = 0, kar = 0;
    for (let g = 0; g < GUN; g++) { gunIlerle(d); const x = d.gunluk[d.gunluk.length - 1]; sip += x.siparis; rk += x.reklam; net += x.netSatis; mal += x.maliyet; kom += x.komisyon; kar += x.kargo; }
    r.push(`${sip} sip, net ${Math.round(net / 100)} - mal ${Math.round(mal / 100)} - rek ${Math.round(rk / 100)} - kom/kargo ${Math.round((kom + kar) / 100)} = ${Math.round((net - mal - rk - kom - kar) / 100)} TL`);
  }
  console.log(urun, 'bütçe', rek / 100, 'TL/gün:', r.join(' | '));
}
