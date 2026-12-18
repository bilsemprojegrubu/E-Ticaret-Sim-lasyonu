// Stok: FIFO parti tüketimi, stok değeri.
import type { Dunya, Urun } from './tipler';
import type { Kurus } from './para';

export const stokAdet = (u: Urun): number => u.partiler.reduce((s, p) => s + p.adet, 0);
export function stokDegeri(d: Dunya): Kurus {
  let t = 0;
  for (const u of Object.values(d.magaza.urunler)) for (const p of u.partiler) t += p.adet * p.maliyet;
  return t;
}
/** En eski partiden başlayarak adet tüketir. Toplam maliyet ve hatalı parçadan kaç adet çıktığını verir. */
export function fifoTuket(u: Urun, adet: number): { maliyet: Kurus; alinan: number; hatali: number } {
  let kalan = adet, maliyet = 0, hatali = 0;
  u.partiler.sort((x, y) => x.geldiGun - y.geldiGun);
  for (const p of u.partiler) {
    if (kalan <= 0) break;
    const al = Math.min(p.adet, kalan);
    p.adet -= al; kalan -= al; maliyet += al * p.maliyet; if (p.hatali) hatali += al;
  }
  u.partiler = u.partiler.filter((p) => p.adet > 0);
  return { maliyet, alinan: adet - kalan, hatali };
}
