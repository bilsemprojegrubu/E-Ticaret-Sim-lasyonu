// Stok: FIFO parti tüketimi, stok değeri.
import type { Dunya, Urun } from './tipler';
import type { Kurus } from './para';
import type { UrunKarti } from './talep';

export const stokAdet = (u: Urun): number => u.partiler.reduce((s, p) => s + p.adet, 0);
export function stokDegeri(d: Dunya): Kurus {
  let t = 0;
  for (const u of Object.values(d.magaza.urunler)) for (const p of u.partiler) t += p.adet * p.maliyet;
  return t;
}
/** En eski partiden başlayarak adet tüketir. Toplam maliyet ve hatalı parçadan kaç adet çıktığını verir. */
export function fifoTuket(u: Urun, adet: number, varyant?: string): { maliyet: Kurus; alinan: number; hatali: number } {
  let kalan = adet, maliyet = 0, hatali = 0;
  u.partiler.sort((x, y) => x.geldiGun - y.geldiGun);
  for (const p of u.partiler) {
    if (kalan <= 0) break;
    if (varyant !== undefined && p.varyant !== varyant && p.varyant !== 'tek') continue;
    const al = Math.min(p.adet, kalan);
    p.adet -= al; kalan -= al; maliyet += al * p.maliyet; if (p.hatali) hatali += al;
  }
  u.partiler = u.partiler.filter((p) => p.adet > 0);
  return { maliyet, alinan: adet - kalan, hatali };
}

/** Kartın varyant anahtarları ("beden/renk") ve pay oranları. Varyantsız kartta boş liste. */
export function varyantlar(k: UrunKarti): { anahtar: string; pay: number }[] {
  const v = k.varyantlar; if (!v) return [];
  const out: { anahtar: string; pay: number }[] = [];
  for (const [b, pb] of Object.entries(v.beden)) for (const [r, pr] of Object.entries(v.renk)) out.push({ anahtar: `${b}/${r}`, pay: pb * pr });
  return out.sort((x, y) => (x.anahtar < y.anahtar ? -1 : 1));
}
/** Genel ('tek') geleni varyant paylarına böler (en büyük kalan yöntemi, rastgelesiz). */
export function varyantBol(k: UrunKarti, adet: number, varyant: string): { varyant: string; adet: number }[] {
  const vs = varyantlar(k);
  if (!vs.length || varyant !== 'tek') return [{ varyant, adet }];
  const toplam = vs.reduce((a, x) => a + x.pay, 0);
  const ham = vs.map((x) => ({ x, tam: Math.floor(adet * x.pay / toplam), kalan: (adet * x.pay / toplam) % 1 }));
  let eksik = adet - ham.reduce((a, h) => a + h.tam, 0);
  [...ham].sort((a, b) => b.kalan - a.kalan || (a.x.anahtar < b.x.anahtar ? -1 : 1)).forEach((h) => { if (eksik > 0) { h.tam++; eksik--; } });
  return ham.filter((h) => h.tam > 0).map((h) => ({ varyant: h.x.anahtar, adet: h.tam }));
}
