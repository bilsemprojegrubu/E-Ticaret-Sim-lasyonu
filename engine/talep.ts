// Etmen A (talep/pazar) + B (müşteri davranışı) + C (fiyat) + J (rakip payı). Bölüm 10.1.
import { a } from './ayar';
import { olayCarpan } from './yardim';
import { exp, ln, us } from './rng';
import { tarihD } from './tarih';
import { oyunGunuIcin } from './tarih';
import type { Dunya, Rakip, Urun, TalepDokumu } from './tipler';

export type UrunKarti = {
  ad: string; kategori: string; tip: string; kdv: 'g1' | 'g10' | 'g20'; temel_talep: number; fiyat_pazar_kurus: number; maliyet_kurus: number;
  fiyat_duyarlilik: number; mevsim: number[]; hafta: number[]; kampanya_ilgisi: Record<string, number>; agirlik_kg: number; yerel_teslim_kurus?: number; boyut_cm: number[];
  iade_orani: [number, number]; yeniden_satilabilir: number; fire: { kirilma: number; calinma: number; raf_omru_gun: number | null };
  min_adet_tedarik: number; tedarik_sure_gun: number; kalite_beklentisi: number; sepet_adedi_ort: number; cayma_istisnasi: string | null; trend_yillik: number;
  varyantlar?: { beden: Record<string, number>; renk: Record<string, number>; beden_iade_carpani: number };
  gelir_ilgisi?: { dusuk: number; orta: number; yuksek: number };
  tekrar_carpani?: number;
  hizmet?: { kapasite_gun_kisi: number; saat_kisi_hizmet: number; iptal_orani: number; gelmeme_orani: number };
  abonelik?: { donem_gun: number; aylik_ayrilma: [number, number]; ilk_ay_ayrilma_ek: number; tekrar_tahsilat_basarisizlik: number };
  uretim?: { gelistirme_maliyet_kurus: number; gelistirme_gun: number; platform_barindirma_aylik_kurus: number; lisans_gerekir: number };
};

export function kartlar(d: Dunya): Record<string, UrunKarti> { return a<Record<string, UrunKarti>>('urunler.urunler', d.ayar.yama); }
export function kart(d: Dunya, id: string): UrunKarti { return kartlar(d)[id]; }

export function sinirla(x: number, alt: number, ust: number): number { return x < alt ? alt : x > ust ? ust : x; }
export function dogrusalGecis(x: number, basamaklar: [number, number][]): number {
  if (x <= basamaklar[0][0]) return basamaklar[0][1];
  for (let i = 1; i < basamaklar.length; i++) {
    const [x1, y1] = basamaklar[i]; const [x0, y0] = basamaklar[i - 1];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return basamaklar[basamaklar.length - 1][1];
}

/** Takvimden kampanya çarpanı: ürünün ilgisiyle ölçeklenir. Zirve çevresinde rampa. */
export function kampanyaCarpani(d: Dunya, kartId: string, gun = d.gun): { carpan: number; adlar: string[] } {
  const t = tarihD(d, gun); const k = kart(d, kartId);
  const yama = d.ayar.yama;
  const sabit = a<{ id: string; ad: string; ay: number; gun: number; once: number; sonra: number; zirve: number }[]>('takvim.sabit_gunler', yama);
  type Hareketli = { ad: string; zirve: number; once: number; sonra: number; tarihler?: Record<string, [number, number]>; ayin_haftasi?: { ay: number; hafta: number; gun_adi?: string } };
  const hareketli = a<Record<string, Hareketli>>('takvim.hareketli_gunler', yama);
  const zirveler: { id: string; ad: string; zirveGun: number; once: number; sonra: number; zirve: number }[] = [];
  for (const yilD of [t.yil - 1, t.yil, t.yil + 1]) {
    for (const s of sabit) zirveler.push({ id: s.id, ad: s.ad, zirveGun: oyunGunuIcin(yilD, s.ay, s.gun, yama), once: s.once, sonra: s.sonra, zirve: s.zirve });
    for (const [id, h] of Object.entries(hareketli)) {
      let zg: number | null = null;
      if (h.tarihler && h.tarihler[String(yilD)]) { const [ay, g] = h.tarihler[String(yilD)]; zg = oyunGunuIcin(yilD, ay, g, yama); }
      else if (h.ayin_haftasi) {
        const hw = h.ayin_haftasi;
        const hedefGun = hw.gun_adi === 'cuma' ? 4 : 6; // 0=pzt
        if (hw.hafta > 0) {
          const ilk = oyunGunuIcin(yilD, hw.ay, 1, yama); const ilkHg = (((ilk + baslangicHaftaGunu(d)) % 7) + 7) % 7;
          zg = ilk + (((hedefGun - ilkHg) % 7) + 7) % 7 + (hw.hafta - 1) * 7;
        } else {
          const sonrakiAyIlk = hw.ay === 12 ? oyunGunuIcin(yilD + 1, 1, 1, yama) : oyunGunuIcin(yilD, hw.ay + 1, 1, yama);
          const son = sonrakiAyIlk - 1; const sonHg = (((son + baslangicHaftaGunu(d)) % 7) + 7) % 7;
          zg = son - ((((sonHg - hedefGun) % 7) + 7) % 7);
        }
      }
      if (zg !== null) zirveler.push({ id, ad: h.ad, zirveGun: zg, once: h.once, sonra: h.sonra, zirve: h.zirve });
    }
  }
  let carpan = 1; const adlar: string[] = [];
  const varsayilan = a<number>('takvim.varsayilan_kampanya_ilgisi', yama);
  for (const z of zirveler) {
    const fark = gun - z.zirveGun;
    if (fark < -z.once || fark > z.sonra) continue;
    const ramp = fark <= 0 ? 1 - Math.abs(fark) / (z.once + 1) : 1 - fark / (z.sonra + 1);
    const ilgi = k.kampanya_ilgisi[z.id] ?? varsayilan;
    const c = 1 + (z.zirve - 1) * ilgi * sinirla(ramp, 0, 1);
    if (c > 1) { carpan *= c; adlar.push(z.ad); }
  }
  return { carpan: sinirla(carpan, a<number>('talep.kampanya_alt', yama), a<number>('talep.kampanya_ust', yama)), adlar };
}
function baslangicHaftaGunu(d: Dunya): number {
  // oyun günü 0 hangi haftanın günü? tarihAl(0).haftaGunu
  return tarihD(d, 0).haftaGunu;
}

export function puanCarpani(d: Dunya, puan: number): number {
  return dogrusalGecis(puan, a<[number, number][]>('talep.puan_basamaklari', d.ayar.yama));
}
export function teslimCarpani(d: Dunya, sozGun: number, beklenti: number): number {
  const y = d.ayar.yama;
  return sinirla(1 + (beklenti - sozGun) * a<number>('talep.teslim_etki_gun_basina', y), a<number>('talep.teslim_alt', y), a<number>('talep.teslim_ust', y));
}

/** Pazar çapı çarpanı (sezon, hafta, kampanya, trend, olay). Çarpımı [alt, üst] içine sıkıştırılır. */
export function pazarCarpani(d: Dunya, u: Urun): { mevsim: number; hafta: number; kampanya: number; trend: number; olay: number; carpim: number; kampanyaAdlari: string[] } {
  const y = d.ayar.yama; const k = kart(d, u.kartId); const t = tarihD(d);
  const mevsim = sinirla(k.mevsim[t.ay - 1], a<number>('talep.mevsim_alt', y), a<number>('talep.mevsim_ust', y));
  const hafta = sinirla(k.hafta[t.haftaGunu], a<number>('talep.haftanin_gunu_alt', y), a<number>('talep.haftanin_gunu_ust', y));
  const kc = kampanyaCarpani(d, u.kartId);
  let trend = d.pazar.trend[u.kartId] ?? 1;
  const v = d.pazar.viral[u.kartId]; if (v && v.bitis >= d.gun) trend *= v.carpan;
  trend = sinirla(trend, a<number>('talep.trend_alt', y), a<number>('talep.trend_ust', y) * 3);
  let olay = 1;
  for (const o of d.pazar.aktifOlaylar) {
    if (o.baslangic > d.gun || o.bitis < d.gun) continue;
    if (o.urun && o.urun !== u.kartId) continue;
    if (o.etki.talep_carpan) olay *= o.etki.talep_carpan;
  }
  olay = sinirla(olay, a<number>('talep.olay_alt', y), a<number>('talep.olay_ust', y));
  const carpim = sinirla(mevsim * hafta * kc.carpan * trend * olay, a<number>('talep.carpim_tavani_alt', y), a<number>('talep.carpim_tavani_ust', y));
  return { mevsim, hafta, kampanya: kc.carpan, trend, olay, carpim, kampanyaAdlari: kc.adlar };
}

/** Ödeme isteği tavanı kapısı (yumuşak): fiyat tavanın üstündeyse ~0. */
export function tavanKapisi(d: Dunya, fiyat: number, tavan: number): number {
  const k = a<number>('talep.fiyat_tavan_keskinlik', d.ayar.yama);
  const x = k * (fiyat / tavan - 1);
  if (x > 40) return 0; if (x < -40) return 1;
  return 1 / (1 + exp(x));
}

export interface SatıcıGirdisi { fiyat: number; gorunurluk: number; puan: number; sozGun: number; guven: number; marka: number; stok: boolean }

/** Bir müşteri grubu için bir satıcının çekiciliği (logit öncesi). */
export function cekicilik(d: Dunya, s: SatıcıGirdisi, urunKartId: string, grupId: string, fiyatRef: number): number {
  const y = d.ayar.yama; const k = kart(d, urunKartId);
  const g = a<Record<string, { fiyat_duyarlilik_katsayi: number; marka_sadakati: number; hiz_beklentisi_gun: number; yorum_agirligi: number; tavan_carpan: number }>>('musteri.gruplar', y)[grupId];
  const gelirOrt = 1; // gelir dağılımının ortalama tavan etkisi ayrı işlenir
  if (!s.stok) return 0;
  const tavan = fiyatRef * g.tavan_carpan * gelirOrt * olayCarpan(d, 'fiyat_tavan_carpan', urunKartId);
  const kapi = tavanKapisi(d, s.fiyat, tavan);
  if (kapi <= 0) return 0;
  const eps = k.fiyat_duyarlilik * g.fiyat_duyarlilik_katsayi;
  const fiyatTerimi = -eps * a<number>('talep.fiyat_logit_katsayi', y) * ln(s.fiyat / fiyatRef);
  const puanTerimi = g.yorum_agirligi * ln(puanCarpani(d, s.puan));
  const teslimTerimi = ln(teslimCarpani(d, s.sozGun, g.hiz_beklentisi_gun));
  const guvenTerimi = ln(sinirla(s.guven, a<number>('talep.guven_alt', y), a<number>('talep.guven_ust', y)));
  const markaTerimi = a<number>('talep.marka_logit_katsayi', y) * g.marka_sadakati * ln(1 + s.marka * 4);
  const vis = us(s.gorunurluk > 0 ? s.gorunurluk : Number.EPSILON, a<number>('talep.gorunurluk_logit_ussu', y));
  return vis * exp(fiyatTerimi + puanTerimi + teslimTerimi + guvenTerimi + markaTerimi) * kapi;
}

export function rakipGirdisi(r: Rakip, gorunurluk: number): SatıcıGirdisi {
  return { fiyat: r.fiyat, gorunurluk, puan: r.puan, sozGun: 3, guven: 1, marka: r.marka, stok: r.aktif && r.stoksuzGun <= 0 };
}
export type { TalepDokumu };
