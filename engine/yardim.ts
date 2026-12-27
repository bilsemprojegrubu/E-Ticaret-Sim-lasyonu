// Ortak küçük yardımcılar: ayar okuma, rastgele akış, açıklama günlüğü, KDV, banka hareketi, gider fişi.
import { a, bolum } from './ayar';
import { rngUret, type Rng } from './rng';
import { AL, B, fis } from './muhasebe';
import type { Dunya, Mesaj } from './tipler';
import type { Kurus } from './para';

export const m = (d: Dunya, k: string): number => a<number>('model.' + k, d.ayar.yama);
export const ay = <T = number>(d: Dunya, yol: string): T => a<T>(yol, d.ayar.yama);
export const ayBolum = (d: Dunya, dosya: string): Record<string, number> => bolum(dosya, d.ayar.yama);
export const rg = (d: Dunya, modul: string, anahtar = ''): Rng => rngUret(String(d.tohum), modul, d.gun, anahtar);

export const sinirla = (x: number, alt: number, ust: number): number => (x < alt ? alt : x > ust ? ust : x);

/** Bugünün "neden böyle oldu" günlüğüne satır ekler. Son N gün tutulur. */
export function ac(d: Dunya, etmen: string, metin: string, deger?: number): void {
  let son = d.aciklama[d.aciklama.length - 1];
  if (!son || son.gun !== d.gun) {
    son = { gun: d.gun, satirlar: [] };
    d.aciklama.push(son);
    const tut = m(d, 'aciklama_gun_sayisi');
    if (d.aciklama.length > tut) d.aciklama.splice(0, d.aciklama.length - tut);
  }
  if (son.satirlar.length < m(d, 'aciklama_gunluk_satir_siniri')) son.satirlar.push({ etmen, metin, deger });
}

export function kdvOran(d: Dunya, k: 'g1' | 'g10' | 'g20'): number { return ay<Record<string, number>>(d, 'vergi.kdv')[k]; }
/** KDV dahil tutardan net ve KDV ayırır. net + kdv = brut (kuruş tam). */
export function netKdv(d: Dunya, brut: Kurus, k: 'g1' | 'g10' | 'g20'): { net: Kurus; kdv: Kurus } {
  const net = Math.round(brut / (1 + kdvOran(d, k)));
  return { net, kdv: brut - net };
}

export function mesajEkle(d: Dunya, tur: string, baslik: string, metin: string, ek?: Partial<Mesaj>): Mesaj {
  const ms: Mesaj = { no: ++d.sayac.mesaj, gun: d.gun, tur, baslik, metin, okundu: false, sonGun: null, ...ek };
  d.gelenKutusu.push(ms);
  return ms;
}

/** Bankaya giriş/çıkış. Fişteki 102 satırı ile birlikte çağrılır; para.banka muhasebe 102 ile her zaman eşittir. */
export function bankaDegis(d: Dunya, tutar: Kurus): void { d.para.banka += tutar; }

/** Gider: net + KDV (indirilebilir) bankadan çıkar. hesap: 760/770/780 vb. */
export function gider(d: Dunya, hesap: string, net: Kurus, aciklama: string, kdv: 'g1' | 'g10' | 'g20' | null = 'g20'): Kurus {
  if (net <= 0) return 0;
  const kdvT = kdv ? Math.round(net * kdvOran(d, kdv)) : 0;
  fis(d, aciklama, [B(hesap, net), ...(kdvT ? [B('191', kdvT)] : []), AL('102', net + kdvT)]);
  bankaDegis(d, -(net + kdvT));
  return net + kdvT;
}

/** Yılda bir (1 Ocak) güncellenen tutarlar: asgari ücret, Bağ-Kur, vergi dilimleri, yasal cezalar, müşavir ücreti. */
export function yillikKurus(d: Dunya, kurus: Kurus): Kurus { return Math.round(kurus * (d.pazar.yilIndeks ?? 1)); }

export function enflasyonluKurus(d: Dunya, kurus: Kurus): Kurus { return Math.round(kurus * d.pazar.enflasyonIndeks); }

function olayAktifMi(d: Dunya, o: { baslangic: number; bitis: number; urun?: string; kanal?: string }, urun?: string, kanal?: string): boolean {
  if (o.baslangic > d.gun || o.bitis < d.gun) return false;
  if (o.urun && urun && o.urun !== urun) return false;
  if (o.kanal && kanal && o.kanal !== kanal) return false;
  return true;
}
/** Etkin olayların bir etki anahtarındaki çarpanlarının çarpımı (olay yoksa 1). */
export function olayCarpan(d: Dunya, anahtar: string, urun?: string, kanal?: string): number {
  let c = 1;
  for (const o of d.pazar.aktifOlaylar) if (olayAktifMi(d, o, urun, kanal) && o.etki[anahtar] !== undefined) c *= o.etki[anahtar];
  return c;
}
/** Etkin olayların bir etki anahtarındaki değerlerinin toplamı (olay yoksa 0). */
export function olayToplam(d: Dunya, anahtar: string, urun?: string, kanal?: string): number {
  let t = 0;
  for (const o of d.pazar.aktifOlaylar) if (olayAktifMi(d, o, urun, kanal) && o.etki[anahtar] !== undefined) t += o.etki[anahtar];
  return t;
}
