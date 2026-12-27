// İnsan etmenleri (grup Q): uyku, enerji, hastalık, hata olasılığı, çalışanlar, fazla mesai.
// Hepsi insan.etkin ayarıyla kapatılabilir; kapalıyken motor insan etkisini hiç uygulamaz.
import { a } from './ayar';
import { us } from './rng';
import { olayTetikle } from './olaylar';
import { enflasyonluKurus, gider, m, mesajEkle, rg, ay, yillikKurus } from './yardim';
import type { Dunya, Insan, Komut } from './tipler';

interface CalisanTipi { ad: string; maas_carpan: number; kapasite_siparis_gun?: number; hata: number }
const tipler = (d: Dunya): Record<string, CalisanTipi> => ay(d, 'insan.calisan_tipleri');
const c = (d: Dunya, k: string): number => ay<number>(d, 'insan.' + k);

/** Kullanıcıya zaman ayırma ve cevap hakkı kuralı: bu komutlar işlem süresi yemez. */
const MUAF = new Set(['mesajOku', 'moda', 'ogrenme', 'olayAyar', 'ayarDegistir', 'saatDagilimi', 'kuralSil', 'bilinmeyen', 'kredi', 'krediOde', 'yapiSec']);
const ISLEM: Record<string, string> = { fiyat: 'fiyat_degistir', urunEkle: 'urun_ekle', ozelUrun: 'urun_ekle', tedarikSiparis: 'stok_siparis', reklam: 'reklam_ayar', reklamYenile: 'reklam_ayar', yorumaCevap: 'yoruma_cevap', mesajCevap: 'mesaj_cevap', belgeEkle: 'belge_islem', kuralEkle: 'kural_yaz' };

export function insanKapasiteDakika(d: Dunya): number {
  const dg = d.insan.dagilim; const sick = d.insan.hasta >= d.gun;
  return Math.floor(dg.isletme * 60 * (sick ? 1 - c(d, 'hastalik_kapasite_dusus') : 1));
}

/** Gün başı: enerji, uyku borcu, hastalık, çalışan morali ve fazla mesai ücreti. */
export function insanAdim(d: Dunya): void {
  const i = d.insan;
  if (!d.ayar.insanEtmeni) { i.bugunKalanIslem = Number.MAX_SAFE_INTEGER; return; }
  const dg = i.dagilim; const lo = c(d, 'uyku_ideal_alt_saat'); const hi = c(d, 'uyku_ideal_ust_saat');
  // uyku borcu: ideal alt sınırın altındaki her saat borç, üstündeki fazlalık borcu geri öder
  if (dg.uyku < lo) i.uykuBorcu += lo - dg.uyku;
  else i.uykuBorcu = Math.max(0, i.uykuBorcu - (dg.uyku - lo) * m(d, 'uyku_borcu_geri_oran'));
  const yen = c(d, 'enerji_yenilenme_ideal') * Math.min(dg.uyku, hi) / lo;
  i.enerji = Math.min(c(d, 'enerji_ust'), Math.max(c(d, 'enerji_alt'), i.enerji + Math.min(yen, c(d, 'enerji_yenilenme_ideal')) + dg.dinlenme * c(d, 'enerji_dinlenme_saat') - dg.isletme * c(d, 'enerji_tuketim_is_saat')));
  // hastalık ve tükenmişlik
  const r = rg(d, 'insan_saglik');
  if (i.hasta < d.gun) {
    const tuk = i.enerji < c(d, 'tukenmislik_esik_enerji') && r.olasilik(c(d, 'tukenmislik_gunluk_olasilik'));
    const has = r.olasilik(Math.min(1, i.uykuBorcu * c(d, 'uyku_borcu_hasta_artis')));
    if (tuk) i.tukenmis += 1;
    if (tuk || has) olayTetikle(d, 'kullanici_hastalik');
  }
  i.bugunKalanIslem = insanKapasiteDakika(d);
  // çalışanlar
  const t = tipler(d);
  for (const cl of [...d.calisanlar].sort((x, y) => x.id - y.id)) {
    if (!cl.aktif) continue;
    if (cl.mesaiSaat > 0) {
      cl.moral = Math.max(0, cl.moral - c(d, 'fazla_mesai_moral_dusus') * cl.mesaiSaat);
      const saatlik = cl.maas / (m(d, 'ay_gun') * c(d, 'calisan_is_saati'));
      gider(d, '770', Math.round(saatlik * cl.mesaiSaat * c(d, 'fazla_mesai_ucret_carpan')), `Fazla mesai (${cl.ad})`, null);
    } else cl.moral = Math.min(m(d, 'moral_ust'), cl.moral + c(d, 'moral_iyilesme_gunluk'));
    if (cl.moral < c(d, 'istifa_moral_esik') && rg(d, 'istifa', String(cl.id)).olasilik(m(d, 'istifa_gunluk_olasilik'))) {
      cl.aktif = false; mesajEkle(d, 'personel', `${cl.ad} istifa etti`, `Düşük moral nedeniyle ${t[cl.tip]?.ad ?? cl.tip} çalışanı işten ayrıldı.`);
    }
  }
}

/** Günlük sevkiyat hazırlama kapasitesi (sipariş sayısı). İnsan etmeni kapalıysa sınırsız. */
export function kargoKapasitesi(d: Dunya): number {
  if (!d.ayar.insanEtmeni) return Number.MAX_SAFE_INTEGER;
  const t = tipler(d);
  const bugunYok = (x: { yokBitis: number }) => x.yokBitis >= d.gun;
  let k = m(d, 'sahip_kapasite_siparis_gun') * (d.insan.hasta >= d.gun ? 1 - c(d, 'hastalik_kapasite_dusus') : 1);
  for (const cl of d.calisanlar) if (cl.aktif && !bugunYok(cl)) k += (t[cl.tip]?.kapasite_siparis_gun ?? 0) * (1 + cl.mesaiSaat / c(d, 'calisan_is_saati'));
  return Math.floor(k);
}

/** Komut öncesi: zaman bütçesi ve yazım hatası. Kullanıcıyı uyarmaz; sonucu normal ekranlarda görür. */
export function insanKomutOn(d: Dunya, k: Komut): { komut: Komut; hata?: string } {
  if (!d.ayar.insanEtmeni || MUAF.has(k.t)) return { komut: k };
  const dk = ay<Record<string, number>>(d, 'insan.islem_sureleri_dakika')[ISLEM[k.t] ?? ''] ?? m(d, 'islem_varsayilan_dakika');
  if (d.insan.bugunKalanIslem < dk) return { komut: k, hata: 'Bugün işletmeye ayırdığın süre bitti. Saat dağılımını Takvim ve enerji ekranından değiştirebilirsin.' };
  d.insan.bugunKalanIslem -= dk;
  const r = rg(d, 'insan_hata', d.gun + ':' + JSON.stringify(k));
  let p = c(d, 'temel_hata_olasiligi') * us(c(d, 'uyku_borcu_hata_carpan'), d.insan.uykuBorcu);
  if (d.insan.enerji < c(d, 'tukenmislik_esik_enerji')) p *= m(d, 'dusuk_enerji_hata_carpan');
  if (!r.olasilik(Math.min(1, p))) return { komut: k };
  const ters = r.olasilik(a<number>('model.yari', d.ayar.yama));
  const f = (x: number): number => Math.max(1, Math.round(ters ? x / m(d, 'insan_hata_carpan') : x * m(d, 'insan_hata_carpan')));
  switch (k.t) {
    case 'fiyat': return { komut: { ...k, fiyat: f(k.fiyat) } };
    case 'tedarikSiparis': return { komut: { ...k, adet: f(k.adet) } };
    case 'reklam': return { komut: { ...k, butce: f(k.butce) } };
    default: return { komut: k };
  }
}

export function personelAl(d: Dunya, tip: string): { ok: boolean; mesaj: string } {
  const t = tipler(d)[tip]; if (!t) return { ok: false, mesaj: 'Böyle bir çalışan türü yok.' };
  const maas = Math.round(yillikKurus(d, ay<number>(d, 'vergi.asgari_ucret_net_aylik_kurus')) * t.maas_carpan);
  gider(d, '770', c(d, 'ise_alim_maliyet_kurus'), `İşe alım maliyeti (${t.ad})`, null);
  const id = ++d.sayac.calisan;
  d.calisanlar.push({ id, ad: `${t.ad} ${id}`, tip, maas, moral: c(d, 'calisan_baslangic_moral'), enerji: c(d, 'baslangic_enerji'), yokBitis: -1, mesaiSaat: 0, basGun: d.gun, aktif: true });
  return { ok: true, mesaj: `${t.ad} çalışanı işe alındı (#${id}).` };
}

export function personelCikar(d: Dunya, id: number): { ok: boolean; mesaj: string } {
  const cl = d.calisanlar.find((x) => x.id === id && x.aktif); if (!cl) return { ok: false, mesaj: 'Çalışan yok.' };
  const yil = Math.max(m(d, 'tazminat_kidem_yil_asgari'), (d.gun - cl.basGun) / m(d, 'yil_gun'));
  const tazminat = Math.round(cl.maas * c(d, 'tazminat_aylik_kidem') * yil);
  gider(d, '770', tazminat, `Kıdem tazminatı (${cl.ad})`, null);
  cl.aktif = false;
  return { ok: true, mesaj: `${cl.ad} işten çıkarıldı. Tazminat: ${(tazminat / 100).toLocaleString('tr-TR')} sanal TL.` };
}

export function mesaiAyarla(d: Dunya, id: number, saat: number): { ok: boolean; mesaj: string } {
  const cl = d.calisanlar.find((x) => x.id === id && x.aktif); if (!cl) return { ok: false, mesaj: 'Çalışan yok.' };
  if (!(saat >= 0) || saat > c(d, 'calisan_is_saati')) return { ok: false, mesaj: 'Geçersiz mesai saati.' };
  cl.mesaiSaat = saat; return { ok: true, mesaj: 'Fazla mesai ayarlandı.' };
}

export function saatDagilimiAyarla(d: Dunya, dg: Insan['dagilim']): { ok: boolean; mesaj: string } {
  const v = Object.values(dg);
  if (v.some((x) => !(x >= 0))) return { ok: false, mesaj: 'Saatler negatif olamaz.' };
  if (Math.abs(v.reduce((s, x) => s + x, 0) - c(d, 'gunluk_saat_toplam')) > 0) return { ok: false, mesaj: `Saatlerin toplamı ${c(d, 'gunluk_saat_toplam')} olmalı.` };
  d.insan.dagilim = { ...dg }; return { ok: true, mesaj: 'Saat dağılımı değişti.' };
}
