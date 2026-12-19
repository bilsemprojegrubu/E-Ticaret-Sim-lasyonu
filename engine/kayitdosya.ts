// Kayıt: dışa/içe aktarma, sürüm numarası, göç (migration), sağlama toplamı ve şema doğrulama.
// IndexedDB katmanı ui/depo.ts içindedir; burası saf mantıktır ve Node'da test edilir.
import { parmakIzi } from './rng';
import { yeniDunya } from './dunya';
import type { Dunya } from './tipler';

export const BICIM = 'eticaret-simulatoru-kayit';
export const GUNCEL_SURUM = 1;

export interface KayitZarfi { bicim: string; surum: number; tohum: number; gun: number; saglama: string; durum: Dunya }
export type KayitSonuc = { ok: true; d: Dunya; uyari?: string } | { ok: false; hata: string };

/** Eski sürümden yenisine göç adımları. Her adım bir sürümü bir üste çıkarır. */
const GOCLER: Record<number, (x: Record<string, unknown>) => Record<string, unknown>> = {};

/** Günlük raporun ayrıntılı talep dökümü (gün başına ~7 KB) yalnızca son bu kadar gün için saklanır;
 *  daha eskisi tanı amaçlıdır ve motor onu bir daha okumaz. Böylece uzun oyunlar tarayıcı kotasına sığar. */
export const TALEP_DOKUMU_GUN = 30;

function kayitIcin(d: Dunya): Dunya {
  const sinir = d.gun - TALEP_DOKUMU_GUN;
  return { ...d, gunluk: d.gunluk.map((r) => (r.gun >= sinir ? r : { ...r, talep: {} })) };
}

export function kayitYaz(d0: Dunya): string {
  const d = kayitIcin(d0);
  const govde = JSON.stringify(d);
  const z: KayitZarfi = { bicim: BICIM, surum: GUNCEL_SURUM, tohum: d.tohum, gun: d.gun, saglama: parmakIzi(govde), durum: d };
  return JSON.stringify(z);
}

type Tip = 'sayi' | 'metin' | 'mantik' | 'nesne' | 'dizi' | 'bos';
function tipi(x: unknown): Tip {
  if (x === null) return 'bos';
  if (Array.isArray(x)) return 'dizi';
  switch (typeof x) { case 'number': return 'sayi'; case 'string': return 'metin'; case 'boolean': return 'mantik'; default: return 'nesne'; }
}

/** Şema: taze dünyanın üst düzey anahtarları ve türleriyle karşılaştırır. */
function sema(x: Record<string, unknown>): string | null {
  const ref = yeniDunya(1) as unknown as Record<string, unknown>;
  for (const k of Object.keys(ref)) {
    if (!(k in x)) return `Kayıtta "${k}" alanı yok.`;
    const a = tipi(ref[k]), b = tipi(x[k]);
    if (a !== b && !(a === 'bos' || b === 'bos')) return `"${k}" alanının türü yanlış (beklenen ${a}, gelen ${b}).`;
  }
  for (const k of ['gun', 'tohum', 'surum']) if (!Number.isFinite(x[k] as number)) return `"${k}" sayı olmalı.`;
  if ((x['gun'] as number) < 0 || !Number.isInteger(x['gun'])) return 'Gün sayısı geçersiz.';
  const para = x['para'] as Record<string, unknown>;
  if (!Number.isFinite(para['banka'] as number)) return 'Banka bakiyesi sayı değil.';
  return null;
}

export function kayitOku(metin: string): KayitSonuc {
  let z: unknown;
  try { z = JSON.parse(metin); } catch { return { ok: false, hata: 'Dosya bozuk: JSON olarak okunamadı.' }; }
  if (tipi(z) !== 'nesne') return { ok: false, hata: 'Dosya bir kayıt dosyası değil.' };
  const k = z as Partial<KayitZarfi>;
  if (k.bicim !== BICIM) return { ok: false, hata: 'Bu dosya bu simülatörün kayıt dosyası değil.' };
  if (!Number.isInteger(k.surum)) return { ok: false, hata: 'Kayıt sürümü okunamadı.' };
  if ((k.surum as number) > GUNCEL_SURUM) return { ok: false, hata: `Kayıt daha yeni bir sürümden (${k.surum}). Önce uygulamayı güncelle.` };
  if (!k.durum || tipi(k.durum) !== 'nesne') return { ok: false, hata: 'Kayıtta oyun durumu yok.' };
  if (parmakIzi(JSON.stringify(k.durum)) !== k.saglama) return { ok: false, hata: 'Dosya bozuk: sağlama toplamı tutmuyor.' };
  let durum = k.durum as unknown as Record<string, unknown>;
  for (let s = k.surum as number; s < GUNCEL_SURUM; s++) { const g = GOCLER[s]; if (!g) return { ok: false, hata: `Sürüm ${s} için göç adımı yok.` }; durum = g(durum); }
  const h = sema(durum);
  if (h) return { ok: false, hata: 'Dosya bozuk: ' + h };
  return { ok: true, d: durum as unknown as Dunya, uyari: (k.surum as number) < GUNCEL_SURUM ? 'Eski kayıt yeni sürüme dönüştürüldü.' : undefined };
}
