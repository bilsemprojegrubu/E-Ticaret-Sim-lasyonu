// Dış dünya (enflasyon, kur, trend), rakipler, tedarik varışı ve pazarlama etmenleri.
import { exp, ln, us } from './rng';
import { kart, sinirla } from './talep';
import { varyantBol } from './stok';
import { fis, B, AL } from './muhasebe';
import { ac, ay, enflasyonluKurus, gider, kdvOran, m, mesajEkle, rg } from './yardim';
import { rakipUret } from './dunya';
import type { Dunya, GunRapor, Urun } from './tipler';

export function ilgiliKartlar(d: Dunya): string[] {
  const s = new Set<string>();
  for (const u of Object.values(d.magaza.urunler)) s.add(u.kartId);
  for (const r of d.pazar.rakipler) s.add(r.urun);
  return [...s].sort();
}

/** Adım 1: dış dünya (enflasyon, kur, trend). Olaylar ayrı modülde. */
export function disDunya(d: Dunya): void {
  const y = m(d, 'yil_gun');
  const r = rg(d, 'ekonomi');
  const g = us(1 + ay(d, 'ekonomi.enflasyon_yillik'), 1 / y) - 1;
  d.pazar.enflasyonIndeks *= 1 + g + r.normal(0, ay(d, 'ekonomi.enflasyon_gunluk_oynaklik'));
  const kg = us(1 + ay(d, 'ekonomi.kur_yillik_artis'), 1 / y) - 1;
  let kur = d.pazar.kur * (1 + kg + r.normal(0, ay(d, 'ekonomi.kur_gunluk_oynaklik')));
  if (d.pazar.kurSoku && d.pazar.kurSoku.bitis >= d.gun) kur += (d.pazar.kurSoku.hedef - kur) * m(d, 'kur_soku_gunluk_yaklasma');
  d.pazar.kur = kur;
  // Tedarikçi zammı enflasyonun erken yansımasıdır: pazar zamanla yetişir, kalıcı olarak üst üste binmez.
  d.pazar.tedarikZam = 1 + (d.pazar.tedarikZam - 1) * (1 - m(d, 'tedarik_zam_yetisme_gunluk'));
  for (const kartId of ilgiliKartlar(d)) {
    const rr = rg(d, 'trend', kartId);
    const cur = d.pazar.trend[kartId] ?? 1;
    const drift = ln(1 + kart(d, kartId).trend_yillik) / y;
    const yeni = exp(ln(cur) * (1 - m(d, 'trend_geri_cekim')) + drift + rr.normal(0, m(d, 'trend_gunluk_sapma')));
    d.pazar.trend[kartId] = sinirla(yeni, ay(d, 'talep.trend_alt'), ay(d, 'talep.trend_ust'));
  }
}

const oyuncuUrunu = (d: Dunya, kartId: string): Urun | undefined =>
  Object.values(d.magaza.urunler).filter((u) => u.kartId === kartId && u.aktif).sort((x, y) => (x.id < y.id ? -1 : 1))[0];

/** Adım 2: rakipler. Stok bitişi, fiyat değişimi, çıkış ve giriş. */
export function rakiplerAdim(d: Dunya): void {
  const tipler = ay<Record<string, { fiyat_carpan: number; stok_olasiligi: number; fiyat_degistirme_ay: number }>>(d, 'rakip.tipler');
  const bitis = ay<[number, number]>(d, 'rakip.stok_bitis_gun');
  const ortSure = (bitis[0] + bitis[1]) / 2;
  const adim = ay(d, 'rakip.fiyat_degisim_adimi');
  const y = m(d, 'yil_gun');
  for (const r of d.pazar.rakipler) {
    if (!r.aktif) continue;
    const rr = rg(d, 'rakip', r.id);
    const t = tipler[r.tip]; const k = kart(d, r.urun);
    if (r.stoksuzGun > 0) r.stoksuzGun--;
    else if (rr.olasilik((1 - t.stok_olasiligi) / (t.stok_olasiligi * ortSure))) r.stoksuzGun = rr.tam(bitis[0], bitis[1]);
    if (rr.olasilik(t.fiyat_degistirme_ay / m(d, 'ay_gun'))) {
      const hedef = enflasyonluKurus(d, k.fiyat_pazar_kurus) * t.fiyat_carpan;
      let yeni = (r.fiyat + (hedef - r.fiyat) * m(d, 'rakip_hedefe_yaklasma')) * (1 + rr.aralik(-adim, adim));
      const o = oyuncuUrunu(d, r.urun);
      const maliyet = enflasyonluKurus(d, k.maliyet_kurus);
      if (o && (r.tip === 'fiyat_kiran' || r.tip === 'acikgozlu') && o.fiyat < r.fiyat * ay(d, 'rakip.fiyat_savasi_tetik_oran')) {
        yeni = Math.min(yeni, o.fiyat * m(d, 'rakip_tepki_fiyat_carpani'));
        ac(d, 'rakip', `${r.ad} senin düşük fiyatına karşılık verdi.`, Math.round(yeni));
      }
      const alt = maliyet * (rr.olasilik(ay(d, 'rakip.zararina_satis_olasiligi')) ? m(d, 'rakip_zararina_taban') : ay<number>(d, 'rakip.fiyat_alt_sinir_maliyet_carpani'));
      r.fiyat = Math.max(Math.round(alt), Math.round(yeni)); r.sonFiyatGun = d.gun;
    }
    if (rr.olasilik(ay(d, 'rakip.rakip_cikis_yillik') / y)) { r.aktif = false; ac(d, 'rakip', `${r.ad} pazardan çekildi.`); }
  }
  for (const kartId of ilgiliKartlar(d)) {
    if (!oyuncuUrunu(d, kartId)) continue;
    if (rg(d, 'rakip_giris', kartId).olasilik(ay(d, 'rakip.rakip_giris_yillik') / y)) { rakipUret(d, kartId, 1); ac(d, 'rakip', `Pazara yeni bir rakip girdi (${kartId}).`); }
  }
}

/** Adım 3: tedarik varışları, fire, son kullanma tarihi. */
export function tedarikVaris(d: Dunya): void {
  for (const t of d.tedarik) {
    if (t.durum !== 'yolda' || t.gelisGun > d.gun) continue;
    t.durum = 'geldi';
    const u = d.magaza.urunler[t.urun]; if (!u) continue;
    const kd = kart(d, u.kartId);
    const net = t.birim * t.adet; const kdv = Math.round(net * kdvOran(d, kd.kdv));
    for (const b of varyantBol(kd, t.adet, t.varyant)) u.partiler.push({ adet: b.adet, maliyet: t.birim, geldiGun: d.gun, sonKullanma: kd.fire.raf_omru_gun ? d.gun + kd.fire.raf_omru_gun : null, hatali: t.hatali, varyant: b.varyant });
    const yeniParti = u.partiler.slice(-Math.max(1, varyantBol(kd, t.adet, t.varyant).length));
    if (t.odeme === 'pesin') fis(d, `Tedarik geldi (#${t.id})`, [B('153', net), B('191', kdv), AL('190', net + kdv)]);
    else {
      fis(d, `Tedarik geldi, vadeli (#${t.id})`, [B('153', net), B('191', kdv), AL('320', net + kdv)]);
      d.para.borclar.push({ gun: d.gun + ay(d, 'tedarik.vade_gun'), kurus: net + kdv, kime: t.tedarikci, aciklama: `Tedarik #${t.id}`, tur: 'tedarik' });
    }
    const fire = rg(d, 'fire', String(t.id)).binom(t.adet, kd.fire.kirilma + kd.fire.calinma);
    if (fire > 0) {
      let fk = fire; for (const pr of [...yeniParti].sort((x, y) => y.adet - x.adet)) { const al = Math.min(pr.adet, fk); pr.adet -= al; fk -= al; }
      fis(d, `Fire (#${t.id})`, [B('689', fire * t.birim), AL('153', fire * t.birim)]);
      ac(d, 'stok', `${fire} adet kırıldı veya çalındı (fire).`, fire);
    }
    const gec = d.magaza.tedarikGecmisi[t.tedarikci] ?? { siparis: 0, zamaninda: 0, hatali: 0, ortGecikme: 0 };
    const gecikme = Math.max(0, d.gun - t.beklenenGun);
    gec.ortGecikme = (gec.ortGecikme * gec.siparis + gecikme) / (gec.siparis + 1);
    gec.siparis++; if (gecikme === 0) gec.zamaninda++; if (t.hatali) gec.hatali++;
    d.magaza.tedarikGecmisi[t.tedarikci] = gec;
    mesajEkle(d, 'tedarik', 'Tedarik geldi', `#${t.id} numaralı sipariş depoya girdi (${t.adet} adet).`);
  }
  for (const u of Object.values(d.magaza.urunler)) {
    for (const p of u.partiler) {
      if (p.sonKullanma !== null && p.sonKullanma < d.gun && p.adet > 0) {
        fis(d, 'Son kullanma tarihi geçti', [B('689', p.adet * p.maliyet), AL('153', p.adet * p.maliyet)]);
        ac(d, 'stok', `${p.adet} adet ürün son kullanma tarihini geçtiği için atıldı.`, p.adet); p.adet = 0;
      }
    }
    u.partiler = u.partiler.filter((p) => p.adet > 0);
  }
}

/** Adım 4: pazarlama harcamaları, reklam yorgunluğu, SEO, marka, sosyal. */
export function pazarlamaAdim(d: Dunya, rap: GunRapor): void {
  const maks = ay<{ maks_gunluk_butce_kurus: number }>(d, 'pazarlama.reklam').maks_gunluk_butce_kurus;
  const yg = ay<{ gunluk_artis: number }>(d, 'pazarlama.reklam_yorgunluk').gunluk_artis;
  for (const u of Object.values(d.magaza.urunler)) {
    if (!u.aktif) continue;
    let harca = 0;
    for (const [kanal, b] of Object.entries(u.reklamButce)) { if (d.magaza.kanallar[kanal]?.acik) harca += Math.min(b, maks); }
    if (harca > 0) { rap.reklam += gider(d, '760', harca, `Reklam (${u.ad})`); u.reklamYorgunluk = Math.min(1, u.reklamYorgunluk + yg); }
    else u.reklamYorgunluk = Math.max(0, u.reklamYorgunluk - m(d, 'yorgunluk_azalma_gunluk'));
  }
  const seo = ay<{ gunluk_artis: number; icerik_katki: number; hiz_katki: number; yorum_katki: number; tavan: number }>(d, 'pazarlama.seo');
  if (d.pazar.seoAcik) {
    rap.reklam += gider(d, '760', ay(d, 'pazarlama.seo_icerik_gunluk_maliyet_kurus'), 'SEO içeriği');
    const us = Object.values(d.magaza.urunler).filter((u) => u.aktif);
    const icerik = us.length ? us.reduce((s, u) => s + u.icerikKalitesi, 0) / us.length : 0;
    const yorum = Math.min(1, us.reduce((s, u) => s + u.yorumSayisi, 0) / ay(d, 'huni.yorum_sayisi_doygunluk'));
    const hiz = Math.min(1, ay(d, 'huni.site_hizi_referans_ms') / ay(d, 'kanallar.kanallar.kendi_site.site_hizi_ms'));
    const kal = (seo.icerik_katki * icerik + seo.hiz_katki * hiz + seo.yorum_katki * yorum) / (seo.icerik_katki + seo.hiz_katki + seo.yorum_katki);
    d.pazar.seo = Math.min(seo.tavan, d.pazar.seo + seo.gunluk_artis * kal);
  } else d.pazar.seo *= 1 - m(d, 'seo_azalma_gunluk');
  const mk = ay<{ harcama_basi_artis: number; azalma_gunluk: number; tavan: number }>(d, 'pazarlama.marka');
  if (d.pazar.markaButce > 0) { rap.reklam += gider(d, '760', d.pazar.markaButce, 'Marka çalışması'); d.pazar.marka += (d.pazar.markaButce / m(d, 'kurus_tl')) * mk.harcama_basi_artis * (1 - d.pazar.marka / mk.tavan); }
  d.pazar.marka = Math.max(0, d.pazar.marka * (1 - mk.azalma_gunluk));
  const so = ay<{ gunluk_icerik_maliyet_kurus: number; organik_artis: number; azalma: number; tavan: number }>(d, 'pazarlama.sosyal');
  if (d.magaza.sosyalIcerikAcik) { rap.reklam += gider(d, '760', so.gunluk_icerik_maliyet_kurus, 'Sosyal medya içeriği'); d.pazar.sosyal = Math.min(so.tavan, d.pazar.sosyal + so.organik_artis); }
  else d.pazar.sosyal *= 1 - so.azalma;
}
