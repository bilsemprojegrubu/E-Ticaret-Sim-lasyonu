// Çift taraflı muhasebe. Her fiş dengeli olmak zorundadır (borç = alacak), değilse hata fırlatır.
import { a } from './ayar';
import type { Dunya, FisSatiri } from './tipler';
import type { Kurus } from './para';

export const YEVMIYE_SINIRI = 4000;

export function fis(d: Dunya, aciklama: string, satirlar: FisSatiri[]): void {
  let b = 0, al = 0;
  for (const s of satirlar) { b += s.borc; al += s.alacak; }
  if (b !== al) throw new Error(`Dengesiz fiş (${aciklama}): borç ${b} alacak ${al}`);
  for (const s of satirlar) {
    if (s.borc === 0 && s.alacak === 0) continue;
    d.muhasebe.bakiye[s.hesap] = (d.muhasebe.bakiye[s.hesap] ?? 0) + s.borc - s.alacak;
  }
  d.muhasebe.fisSayisi += 1;
  d.muhasebe.yevmiye.push({ gun: d.gun, aciklama, satirlar: satirlar.filter((s) => s.borc !== 0 || s.alacak !== 0) });
  if (d.muhasebe.yevmiye.length > YEVMIYE_SINIRI) d.muhasebe.yevmiye.splice(0, d.muhasebe.yevmiye.length - YEVMIYE_SINIRI);
}
export const B = (hesap: string, tutar: Kurus): FisSatiri => ({ hesap, borc: tutar, alacak: 0 });
export const AL = (hesap: string, tutar: Kurus): FisSatiri => ({ hesap, borc: 0, alacak: tutar });

export function bakiye(d: Dunya, hesap: string): number { return d.muhasebe.bakiye[hesap] ?? 0; }
export function grupBakiye(d: Dunya, onek: string): number {
  let t = 0;
  for (const [k, v] of Object.entries(d.muhasebe.bakiye)) if (k === onek || k.startsWith(onek + '.')) t += v;
  return t;
}
export function hesapAdi(kod: string, yama?: Record<string, unknown>): string {
  const h = a<Record<string, string>>('muhasebe.hesaplar', yama);
  return h[kod] ?? h[kod.split('.')[0]] ?? kod;
}
/** Mizan: tüm hesapların borç/alacak bakiyesi. Toplamı her zaman sıfırdır (borç bakiyesi - alacak bakiyesi). */
export function mizan(d: Dunya): { hesap: string; ad: string; borcBakiye: number; alacakBakiye: number }[] {
  return Object.keys(d.muhasebe.bakiye).sort().map((k) => {
    const v = d.muhasebe.bakiye[k];
    return { hesap: k, ad: hesapAdi(k, d.ayar.yama), borcBakiye: v > 0 ? v : 0, alacakBakiye: v < 0 ? -v : 0 };
  });
}
export function mizanDengeli(d: Dunya): boolean {
  let t = 0;
  for (const v of Object.values(d.muhasebe.bakiye)) t += v;
  return t === 0;
}
/** Gelir tablosu: 6xx ve 7xx hesaplarının yıl içi toplamı. */
export function gelirTablosu(d: Dunya): { gelir: Kurus; gider: Kurus; net: Kurus } {
  let gelir = 0, gider = 0;
  for (const [k, v] of Object.entries(d.muhasebe.bakiye)) {
    const ilk = k[0];
    if (ilk === '6') { if (v < 0) gelir += -v; else gider += v; }
    if (ilk === '7') gider += v;
  }
  return { gelir, gider, net: gelir - gider };
}

/** Gelir tablosu satırları: her 6xx/7xx hesabı ayrı satır. Gelir artı, gider eksi işaretli; toplam net kâr/zarardır. */
export function gelirTablosuSatirlari(d: Dunya): { hesap: string; ad: string; tutar: Kurus }[] {
  return Object.keys(d.muhasebe.bakiye).sort()
    .filter((k) => (k[0] === '6' || k[0] === '7') && d.muhasebe.bakiye[k] !== 0)
    .map((k) => ({ hesap: k, ad: hesapAdi(k, d.ayar.yama), tutar: -d.muhasebe.bakiye[k] }));
}
