// Ayar yükleyici: config/*.json dosyalarını okur, "dosya.anahtar" yoluyla değer verir.
// Motordaki hiçbir ayarlanabilir sayı kod içinde yazılmaz; hepsi buradan gelir.
import ekonomi from '../config/ekonomi.json';
import talep from '../config/talep.json';
import huni from '../config/huni.json';
import musteri from '../config/musteri.json';
import kanallar from '../config/kanallar.json';
import odeme from '../config/odeme.json';
import kargo from '../config/kargo.json';
import tedarik from '../config/tedarik.json';
import itibar from '../config/itibar.json';
import rakip from '../config/rakip.json';
import takvim from '../config/takvim.json';
import olaylar from '../config/olaylar.json';
import vergi from '../config/vergi.json';
import insan from '../config/insan.json';
import hukuk from '../config/hukuk.json';
import lojistik from '../config/lojistik.json';
import muhasebe from '../config/muhasebe.json';
import onayarlar from '../config/onayarlar.json';
import pazarlama from '../config/pazarlama.json';
import urunler from '../config/urunler.json';
import sablonlar from '../config/sablonlar.json';
import model from '../config/model.json';

export interface AyarYaprak {
  deger: unknown;
  birim: string;
  aciklama: string;
  kaynak: string;
  tarih: string;
  guven: 'düşük' | 'orta' | 'yüksek';
  kontrol_et: boolean;
}

export const DOSYALAR: Record<string, Record<string, unknown>> = {
  ekonomi, talep, huni, musteri, kanallar, odeme, kargo, tedarik, itibar, rakip, takvim,
  olaylar, vergi, insan, hukuk, lojistik, muhasebe, onayarlar, pazarlama, urunler, sablonlar, model,
};

export function yaprakMi(x: unknown): x is AyarYaprak {
  return typeof x === 'object' && x !== null && 'deger' in x && 'kaynak' in x;
}

export type Yama = Record<string, unknown>;

/** Bir ayarın değerini verir. yama, kullanıcının oyun içinde değiştirdiği değerlerdir. */
export function a<T = number>(yol: string, yama?: Yama): T {
  if (yama && yol in yama) return yama[yol] as T;
  const [dosya, ...geri] = yol.split('.');
  const d = DOSYALAR[dosya];
  if (!d) throw new Error(`Bilinmeyen ayar dosyası: ${dosya} (${yol})`);
  const y = d[geri[0]];
  if (!yaprakMi(y)) throw new Error(`Ayar bulunamadı: ${yol}`);
  let v: unknown = y.deger;
  for (const k of geri.slice(1)) {
    if (typeof v !== 'object' || v === null || !(k in (v as object))) throw new Error(`Ayar bulunamadı: ${yol}`);
    v = (v as Record<string, unknown>)[k];
  }
  return v as T;
}

/** Bir ayar dosyasının tüm yapraklarını {anahtar: değer} olarak verir (yamalar uygulanır). */
export function bolum<T = Record<string, number>>(dosya: string, yama?: Yama): T {
  const d = DOSYALAR[dosya];
  if (!d) throw new Error(`Bilinmeyen ayar dosyası: ${dosya}`);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(d)) {
    if (k.startsWith('_') || !yaprakMi(v)) continue;
    const yol = `${dosya}.${k}`;
    out[k] = yama && yol in yama ? yama[yol] : v.deger;
  }
  return out as T;
}

export interface YaprakKaydi { yol: string; yaprak: AyarYaprak }
export function tumYapraklar(): YaprakKaydi[] {
  const out: YaprakKaydi[] = [];
  for (const [dosya, icerik] of Object.entries(DOSYALAR)) {
    for (const [k, v] of Object.entries(icerik)) {
      if (k.startsWith('_')) continue;
      out.push({ yol: `${dosya}.${k}`, yaprak: v as AyarYaprak });
    }
  }
  return out;
}
