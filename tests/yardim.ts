import { yeniDunya, komutUygula } from '../engine/dunya';
import type { Dunya, Komut } from '../engine/tipler';

/** Testler için standart mağaza: şahıs işletmesi, 1 ürün, kendi site, 500 adet stok. */
export function kurulu(tohum = 42, fiyat = 17000, reklam = 20000): { d: Dunya; id: string } {
  const d = yeniDunya(tohum);
  komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
  komutUygula(d, { t: 'urunEkle', kartId: 'su', fiyat, kanallar: ['kendi_site'], tedarikci: 'dengeli' });
  komutUygula(d, { t: 'kanalAc', kanal: 'kendi_site', acik: true });
  const id = Object.keys(d.magaza.urunler)[0];
  komutUygula(d, { t: 'tedarikSiparis', urun: id, adet: 500 });
  if (reklam > 0) komutUygula(d, { t: 'reklam', urun: id, kanal: 'kendi_site', butce: reklam });
  return { d, id };
}
export const uygula = (d: Dunya, k: Komut) => komutUygula(d, k);
