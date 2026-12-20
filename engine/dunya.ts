// Dünya durumu oluşturma ve kullanıcı komutlarının uygulanması.
import { varyantlar } from './stok';
import { ithalatVer } from './lojistik';
import { davaAc, avukatTut, savunmaVer, uzlas } from './hukuk';
import { insanKapasiteDakika, insanKomutOn, saatDagilimiAyarla, personelAl, personelCikar, mesaiAyarla } from './insan';
import { a } from './ayar';
import { AL, B, fis } from './muhasebe';
import { tarihD, tarihYaz } from './tarih';
import { KAYIT_SURUMU, type Ayarlar, type Dunya, type Komut, type Rakip, type Urun } from './tipler';
import { ac, bankaDegis, ay, enflasyonluKurus, gider, m, mesajEkle, netKdv, rg, sinirla } from './yardim';
import { kart, kartlar } from './talep';
import { olayCevap } from './olaylar';
import { fenomenAnlasma, yorumaCevap, yasakSecenek, yasakIcerikMi, yasakMesaji } from './yasak';
import { TL, type Kurus } from './para';

export interface YeniDunyaSecenek { ad?: string; sermaye?: Kurus; yama?: Record<string, unknown> }
export interface KomutSonuc { ok: boolean; mesaj: string }

export function yeniDunya(tohum: number, sec: YeniDunyaSecenek = {}): Dunya {
  const yama = sec.yama ?? {};
  const ayar: Ayarlar = {
    mod: a<'serbest'>('onayarlar.varsayilan_mod', yama), gorunum: a<'basit'>('onayarlar.varsayilan_gorunum', yama),
    olayOnayar: 'gercekci', olaylar: {},
    insanEtmeni: Boolean(a<number>('insan.etkin', yama)),
    sozluk: false, nedenPaneli: false, egerYapsaydim: false, ipuclari: false, basarimlar: false, yama,
  };
  const sermaye = sec.sermaye ?? a<number>('onayarlar.baslangic_sermaye_kurus', yama);
  const kanallar: Dunya['magaza']['kanallar'] = {};
  for (const id of Object.keys(a<Record<string, unknown>>('kanallar.kanallar', yama))) {
    kanallar[id] = { id, acik: false, acilisGun: -1, askida: 0, cezaBitis: -1, senkron: 'gunluk' };
  }
  const d: Dunya = {
    surum: KAYIT_SURUMU, tohum, gun: 0, ayar,
    magaza: {
      ad: sec.ad ?? 'Benim mağazam', yapi: 'sahis', acilisGun: 0, sermaye, urunler: {}, kanallar,
      puan: 0, guven: a<number>('talep.guven_yeni_magaza', yama), yorumlar: [],
      kuruldu: false, depoKiralik: false, ortakVar: false, tedarikGecmisi: {},
      kargoNot: { sevkiyat: 0, hasar: 0, gecikme: 0, kayip: 0 }, performans: {}, musteriTekrar: {},
      eposta: 0, sosyalIcerikAcik: false, abonelikler: [],
      vergiHazirlik: { yilGelir: 0, yilGider: 0, geciciOdenen: 0, stopajPesin: 0, kdvDevreden: 0, kdvSnap: { k391: 0, b191: 0 }, yilKapanisGun: 0 },
      yasakKullanimi: {}, yakalandi: [],
    },
    pazar: {
      trend: {}, viral: {}, rakipler: [], enflasyonIndeks: 1, kur: a<number>('ekonomi.kur_baslangic_usd_try', yama), kurSoku: null,
      faiz: a<number>('ekonomi.mevduat_faizi_yillik', yama), aktifOlaylar: [], seo: 0, marka: 0, sosyal: 0, eposta: 0, fenomen: null, seoAcik: false,
      markaButce: 0, platformCarpan: {}, kargoZam: null, navlun: null, guvenZaman: 0, tedarikZam: 1, enflasyonGecmis: [1],
    },
    para: { banka: 0, alacaklar: [], borclar: [], krediler: [], bloke: null, eksiFaiziBiriken: 0 },
    muhasebe: { bakiye: {}, yevmiye: [], yilBasiKar: 0, fisSayisi: 0 },
    siparisler: [], tedarik: [], sevkiyatlar: [], gelenKutusu: [], belgeler: [], davalar: [], calisanlar: [],
    insan: {
      enerji: a<number>('insan.baslangic_enerji', yama), uykuBorcu: 0, hasta: -1,
      dagilim: a<Dunya['insan']['dagilim']>('insan.varsayilan_dagilim', yama), bugunKalanIslem: 0, tukenmis: -1,
    },
    kurallar: [], kayit: [], gunluk: [], aciklama: [],
    sayac: { siparis: 0, tedarik: 0, mesaj: 0, belge: 0, dava: 0, calisan: 0, kural: 0, sevkiyat: 0, kredi: 0, rakip: 0 },
    kesinti: {}, yokSatisBitis: {}, istatistik: { toplamSiparis: 0, toplamCiro: 0, toplamIade: 0 },
  };
  d.para.banka = sermaye;
  fis(d, 'Başlangıç sermayesi', [B('102', sermaye), AL('500', sermaye)]);
  d.insan.bugunKalanIslem = d.ayar.insanEtmeni ? insanKapasiteDakika(d) : Number.MAX_SAFE_INTEGER;
  return d;
}

export function rakipUret(d: Dunya, kartId: string, adet?: number): void {
  const r = rg(d, 'rakip_uret', kartId + d.sayac.rakip);
  const tipler = ay<Record<string, { fiyat_carpan: number; puan: number; reklam: number }>>(d, 'rakip.tipler');
  const dag = ay<Record<string, number>>(d, 'rakip.tip_dagilimi');
  const k = kart(d, kartId);
  const n = adet ?? r.tam(m(d, 'rakip_sayisi_alt'), m(d, 'rakip_sayisi_ust'));
  for (let i = 0; i < n; i++) {
    const tip = r.agirlikli(Object.keys(dag), (x) => dag[x]);
    const t = tipler[tip];
    const sapma = m(d, 'rakip_baslangic_fiyat_sapma');
    const x: Rakip = {
      id: `r${++d.sayac.rakip}`, ad: `Rakip ${d.sayac.rakip}`, urun: kartId, tip,
      fiyat: Math.round(enflasyonluKurus(d, k.fiyat_pazar_kurus) * t.fiyat_carpan * r.aralik(1 - sapma, 1 + sapma)),
      puan: t.puan, marka: r.aralik(0, m(d, 'rakip_baslangic_marka_ust')), reklam: t.reklam, stoksuzGun: 0, aktif: true, sonFiyatGun: d.gun,
    };
    d.pazar.rakipler.push(x);
  }
}

export function urunBul(d: Dunya, id: string): Urun | undefined { return d.magaza.urunler[id]; }

/** Komut uygular. Her komut kayda yazılır (aynı tohum + aynı kayıt = aynı sonuç). */
export function komutUygula(d: Dunya, k: Komut, kaydet = true, insanEtkisi = true): KomutSonuc {
  if (insanEtkisi) {
    const on = insanKomutOn(d, k);
    if (on.hata) return hata(on.hata);
    k = on.komut;
  }
  const s = uygula(d, k);
  if (kaydet && s.ok) d.kayit.push({ gun: d.gun, komut: k });
  return s;
}
const hata = (mesaj: string): KomutSonuc => ({ ok: false, mesaj });
const tamam = (mesaj: string): KomutSonuc => ({ ok: true, mesaj });

function uygula(d: Dunya, k: Komut): KomutSonuc {
  const y = d.ayar.yama;
  switch (k.t) {
    case 'urunEkle': {
      const karts = kartlar(d);
      if (!karts[k.kartId]) return hata(`Bilinmeyen ürün kartı: ${k.kartId}`);
      const kd = karts[k.kartId];
      const n = Object.values(d.magaza.urunler).filter((u) => u.kartId === k.kartId).length;
      const id = n === 0 ? k.kartId : `${k.kartId}_${n + 1}`;
      const u: Urun = {
        id, kartId: k.kartId, ad: kd.ad, fiyat: k.fiyat, bekleyenFiyat: null, kanallar: [...k.kanallar], tedarikci: k.tedarikci, dropship: Boolean(k.dropship),
        partiler: [], onSiparis: false, bekleyenOnSiparis: 0, icerikKalitesi: m(d, 'icerik_baslangic'),
        teslimSozuGun: m(d, 'teslim_sozu_varsayilan'), ucretsizKargoEsik: ay(d, 'kargo.ucretsiz_kargo_esigi_varsayilan_kurus'), kargoFirma: 'hizli',
        odemeYontemleri: ['kart', 'havale'], taksit: false, reklamButce: {}, reklamYorgunluk: 0, kapasiteHizmet: 0, aktif: true,
        satilanAdet: 0, yorumSayisi: 0, puanToplami: 0, kayipSatis: 0, sonSatisGunu: -1,
      };
      d.magaza.urunler[id] = u;
      if (d.pazar.trend[k.kartId] === undefined) d.pazar.trend[k.kartId] = 1;
      if (!d.pazar.rakipler.some((r) => r.urun === k.kartId)) rakipUret(d, k.kartId);
      return tamam(`${kd.ad} eklendi (${id}).`);
    }
    case 'urunKapat': { const u = urunBul(d, k.urun); if (!u) return hata('Ürün yok.'); u.aktif = k.aktif; return tamam(k.aktif ? 'Ürün satışa açıldı.' : 'Ürün satışa kapatıldı.'); }
    case 'fiyat': {
      const u = urunBul(d, k.urun); if (!u) return hata('Ürün yok.');
      if (k.fiyat <= 0) return hata('Fiyat sıfırdan büyük olmalı.');
      const r = rg(d, 'fiyat_gecikme', k.urun);
      const gec = r.tam(ay<number>(d, 'talep.fiyat_guncelleme_gecikme_min'), ay<number>(d, 'talep.fiyat_guncelleme_gecikme_max'));
      u.bekleyenFiyat = { gun: d.gun + gec, fiyat: k.fiyat };
      return tamam(`Fiyat ${gec} gün içinde yansıyacak.`);
    }
    case 'kanalSec': { const u = urunBul(d, k.urun); if (!u) return hata('Ürün yok.'); u.kanallar = [...k.kanallar]; return tamam('Satış kanalları güncellendi.'); }
    case 'kanalAc': {
      const kn = d.magaza.kanallar[k.kanal]; if (!kn) return hata('Kanal yok.');
      const kd = ay<Record<string, { tip: string; kurulum_kurus: number; alan_adi_yillik_kurus: number }>>(d, 'kanallar.kanallar')[k.kanal];
      if (!k.acik) { kn.acik = false; return tamam('Kanal kapatıldı.'); }
      if (kn.acik) return tamam('Kanal zaten açık.');
      if (kd.tip === 'pazaryeri' && !d.magaza.kuruldu) return hata('Pazaryerine girmek için önce işletmeyi kurman gerekir (yapı seçimi).');
      if (kn.cezaBitis > d.gun) return hata('Bu kanal şu an ceza nedeniyle kapalı.');
      kn.acik = true; kn.acilisGun = d.gun;
      const ucret = kd.kurulum_kurus + kd.alan_adi_yillik_kurus;
      if (ucret > 0) gider(d, '770', ucret, `Kanal kurulumu: ${k.kanal}`);
      return tamam('Kanal açıldı.');
    }
    case 'senkron': { const kn = d.magaza.kanallar[k.kanal]; if (!kn) return hata('Kanal yok.'); kn.senkron = k.mod; return tamam('Stok eşitleme ayarı değişti.'); }
    case 'tedarikSiparis': return tedarikSiparisVer(d, k);
    case 'tedarikciDegistir': { const u = urunBul(d, k.urun); if (!u) return hata('Ürün yok.'); u.tedarikci = k.tedarikci; return tamam('Tedarikçi değişti.'); }
    case 'reklam': {
      const u = urunBul(d, k.urun); if (!u) return hata('Ürün yok.');
      if (k.butce < 0 || k.butce > ay(d, 'pazarlama.reklam.maks_gunluk_butce_kurus')) return hata('Bütçe sınırın dışında.');
      u.reklamButce[k.kanal] = k.butce; return tamam('Reklam bütçesi ayarlandı.');
    }
    case 'reklamYenile': {
      const u = urunBul(d, k.urun); if (!u) return hata('Ürün yok.');
      gider(d, '760', ay(d, 'pazarlama.reklam_yenileme_maliyet_kurus'), 'Reklam görseli yenileme');
      u.reklamYorgunluk = 0; return tamam('Reklam yenilendi.');
    }
    case 'seoIcerik': d.pazar.seoAcik = k.acik; return tamam('İçerik yazımı ayarı değişti.');
    case 'markaButce': d.pazar.markaButce = Math.max(0, k.gunluk); return tamam('Marka bütçesi ayarlandı.');
    case 'icerikIyilestir': {
      const u = urunBul(d, k.urun); if (!u) return hata('Ürün yok.');
      gider(d, '760', ay(d, 'pazarlama.kaliteli_icerik_maliyet_kurus'), 'Ürün sayfası içeriği');
      u.icerikKalitesi = sinirla(u.icerikKalitesi + m(d, 'icerik_artis'), 0, 1); return tamam('İçerik iyileştirildi.');
    }
    case 'teslimAyar': {
      const u = urunBul(d, k.urun); if (!u) return hata('Ürün yok.');
      if (k.sozGun !== undefined) u.teslimSozuGun = Math.max(1, Math.round(k.sozGun));
      if (k.ucretsizKargoEsik !== undefined) u.ucretsizKargoEsik = Math.max(0, k.ucretsizKargoEsik);
      if (k.kargoFirma !== undefined) { if (!ay<Record<string, unknown>>(d, 'kargo.firmalar')[k.kargoFirma]) return hata('Kargo firması yok.'); u.kargoFirma = k.kargoFirma; }
      return tamam('Teslimat ayarı değişti.');
    }
    case 'odemeAyar': { const u = urunBul(d, k.urun); if (!u) return hata('Ürün yok.'); u.odemeYontemleri = [...k.yontemler]; u.taksit = k.taksit; return tamam('Ödeme ayarı değişti.'); }
    case 'onSiparis': { const u = urunBul(d, k.urun); if (!u) return hata('Ürün yok.'); u.onSiparis = k.acik; return tamam('Ön sipariş ayarı değişti.'); }
    case 'olayAyar': {
      if (k.onayar) d.ayar.olayOnayar = k.onayar;
      if (k.olay && k.ayar) { d.ayar.olayOnayar = 'ozel'; d.ayar.olaylar[k.olay] = { ...(d.ayar.olaylar[k.olay] ?? { acik: true, siklikCarpan: 1, siddetCarpan: 1 }), ...k.ayar }; }
      return tamam('Olay ayarı değişti.');
    }
    case 'mesajCevap': { const ms = d.gelenKutusu.find((x) => x.no === k.no); if (!ms) return hata('Mesaj yok.'); return olayCevap(d, ms, k.secim); }
    case 'ayarDegistir': d.ayar.yama = { ...d.ayar.yama, [k.yol]: k.deger }; return tamam('Ayar değişti.');
    case 'moda': d.ayar.mod = k.mod; if (k.gorunum) d.ayar.gorunum = k.gorunum; return tamam('Mod değişti.');
    case 'ogrenme': Object.assign(d.ayar, k.ayar); return tamam('Öğrenme ayarı değişti.');
    case 'mesajOku': { const ms = d.gelenKutusu.find((x) => x.no === k.no); if (ms) ms.okundu = true; return tamam('Okundu.'); }
    case 'yapiSec': {
      if (d.magaza.kuruldu && d.magaza.yapi === k.yapi) return tamam('Zaten bu yapıda.');
      const ucret = k.yapi === 'sahis' ? ay<number>(d, 'vergi.kurulus_sahis_kurus') : ay<number>(d, 'vergi.kurulus_limited_kurus');
      gider(d, '770', ucret, 'Kuruluş giderleri', null);
      d.magaza.yapi = k.yapi; d.magaza.kuruldu = true;
      d.belgeler.push({ id: ++d.sayac.belge, gun: d.gun, tur: 'kurulus', ad: k.yapi === 'sahis' ? 'Şahıs işletmesi kuruluş belgesi' : 'Limited şirket kuruluş belgesi' });
      return tamam('İşletme kuruldu.');
    }
    case 'depoKirala': d.magaza.depoKiralik = k.acik; return tamam(k.acik ? 'Depo kiralandı.' : 'Depo bırakıldı.');
    case 'kuralEkle': {
      if (d.kurallar.length >= ay<number>(d, 'onayarlar.kalici_kural_maks')) return hata('Kalıcı kural sınırına ulaştın.');
      d.kurallar.push({ ...k.kural, id: ++d.sayac.kural, son: -1 }); return tamam('Kalıcı kural eklendi.');
    }
    case 'kuralSil': d.kurallar = d.kurallar.filter((x) => x.id !== k.id); return tamam('Kural silindi.');
    case 'belgeEkle': d.belgeler.push({ id: ++d.sayac.belge, gun: d.gun, tur: k.tur, ad: k.ad, ilgili: k.ilgili }); return tamam('Belge arşive eklendi.');
    case 'saatDagilimi': return saatDagilimiAyarla(d, k.dagilim);
    case 'ithalat': return ithalatVer(d, k.urun, k.adet, k.yol, k.ulke, k.sigorta, k.belgeTamam);
    case 'davaAc': return davaAc(d, k.tur, k.konu, k.tutar, k.avukat);
    case 'avukatTut': return avukatTut(d, k.dava, k.avukat);
    case 'savunma': return savunmaVer(d, k.dava);
    case 'uzlas': return uzlas(d, k.dava);
    case 'personelAl': return personelAl(d, k.tip);
    case 'personelCikar': return personelCikar(d, k.id);
    case 'mesai': return mesaiAyarla(d, k.id, k.saat);
    case 'ozelUrun': {
      const ad = k.ad.trim();
      if (!ad) return hata('Ürün adı boş olamaz.');
      if (yasakIcerikMi(ad)) return hata(yasakMesaji());
      const taban = kartlar(d)[k.benzer];
      if (!taban) return hata('Benzer ürün kartı bulunamadı.');
      if (k.birimMaliyet < 0 || (k.birimMaliyet === 0 && taban.tip === 'fiziksel')) return hata('Birim maliyet fiziksel üründe sıfırdan büyük olmalı, eksi olamaz.');
      const n = Object.keys(kartlar(d)).filter((x) => x.startsWith('ozel_')).length;
      const kid = `ozel_${n + 1}`;
      // "Benzer ürüne göre doldur": taban kartın tüm alanları kopyalanır, ad ve maliyet kullanıcınınki olur.
      d.ayar.yama['urunler.urunler'] = { ...kartlar(d), [kid]: { ...taban, ad, maliyet_kurus: k.birimMaliyet } };
      return uygula(d, { t: 'urunEkle', kartId: kid, fiyat: k.fiyat, kanallar: k.kanallar, tedarikci: k.tedarikci, dropship: k.dropship });
    }
    case 'fenomen': return fenomenAnlasma(d, k.paket);
    case 'yorumaCevap': return yorumaCevap(d, k.urun, k.adet);
    case 'yasakSecenek': return yasakSecenek(d, k.id, k.urun);
    case 'kredi': return krediAl(d, k.tip, k.tutar);
    case 'krediOde': return krediOde(d, k.id, k.tutar);
    case 'bilinmeyen': mesajEkle(d, 'sistem', 'Anlaşılamayan komut', k.metin); return hata('Komut anlaşılamadı.');
    default: return hata('Bu komut bu sürümde henüz çalışmıyor.');
  }
  void y; void tarihD; void tarihYaz; void ac; void bankaDegis; void netKdv; void TL;
}

export function tedarikSiparisVer(d: Dunya, k: Extract<Komut, { t: 'tedarikSiparis' }>): KomutSonuc {
  const u = urunBul(d, k.urun); if (!u) return hata('Ürün yok.');
  const profiller = ay<Record<string, { fiyat_carpan: number; min_carpan: number; sure_carpan: number; guvenilirlik: number; hatali_parti: number; odeme: 'pesin' | 'vade30'; iskonto: [number, number][] }>>(d, 'tedarik.profiller');
  const tid = k.tedarikci ?? u.tedarikci; const p = profiller[tid]; if (!p) return hata('Tedarikçi yok.');
  const kd = kart(d, u.kartId);
  if (u.dropship) return hata('Dropshipping ürününde stok alınmaz.');
  if ((d.kesinti['tedarik:' + tid] ?? -1) >= d.gun) return hata('Bu tedarikçi şu an sipariş alamıyor.');
  if (k.varyant && k.varyant !== 'tek' && !varyantlar(kd).some((x) => x.anahtar === k.varyant)) return hata('Bu üründe böyle bir beden/renk yok.');
  const minAdet = Math.ceil(kd.min_adet_tedarik * p.min_carpan);
  if (!Number.isInteger(k.adet) || k.adet < minAdet) return hata(`Bu tedarikçide en az ${minAdet} adet alınır.`);
  let iskonto = 0; for (const [esik, oran] of p.iskonto) if (k.adet >= esik) iskonto = oran;
  const vadeFark = p.odeme === 'vade30' ? ay<number>(d, 'tedarik.vade_fiyat_farki') : 0;
  const birim = Math.round(enflasyonluKurus(d, kd.maliyet_kurus) * d.pazar.tedarikZam * p.fiyat_carpan * (1 + vadeFark) * (1 - iskonto));
  const r = rg(d, 'tedarik_gecikme', String(d.sayac.tedarik + 1));
  const sure = Math.max(1, Math.round(kd.tedarik_sure_gun * p.sure_carpan));
  const gecikmeli = !r.olasilik(p.guvenilirlik);
  const aralik = ay<[number, number]>(d, 'tedarik.gecikme_gun_araligi');
  const gecik = gecikmeli ? r.tam(aralik[0], aralik[1]) : 0;
  const hatali = r.olasilik(p.hatali_parti);
  const net = birim * k.adet; const kdvT = Math.round(net * (kdvOranK(d, kd.kdv)));
  const id = ++d.sayac.tedarik;
  d.tedarik.push({ id, urun: u.id, varyant: k.varyant ?? 'tek', adet: k.adet, birim, tedarikci: tid, verilisGun: d.gun, beklenenGun: d.gun + sure, gelisGun: d.gun + sure + gecik, durum: 'yolda', gecikmeli, hatali, odeme: p.odeme, odendi: p.odeme === 'pesin' });
  if (p.odeme === 'pesin') { fis(d, `Peşin tedarik avansı (#${id})`, [B('190', net + kdvT), AL('102', net + kdvT)]); bankaDegis(d, -(net + kdvT)); }
  return tamam(`Sipariş verildi (#${id}). Tahmini varış: ${sure} gün.`);
}
function kdvOranK(d: Dunya, k: 'g1' | 'g10' | 'g20'): number { return ay<Record<string, number>>(d, 'vergi.kdv')[k]; }

function krediAl(d: Dunya, tip: string, tutar: Kurus): KomutSonuc {
  const tipler = ay<Record<string, { faiz_yillik: number; vade_ay: number; maks_kurus: number }>>(d, 'onayarlar.kredi_tipleri');
  const t = tipler[tip]; if (!t) return hata('Kredi türü yok.');
  const toplam = d.para.krediler.filter((x) => x.tip === tip).reduce((s, x) => s + x.kalan, 0);
  if (tutar <= 0 || toplam + tutar > t.maks_kurus) return hata('Kredi sınırı aşıldı.');
  d.para.banka += tutar;
  if (tip === 'yatirimci') { fis(d, 'Yatırımcı sermayesi', [B('102', tutar), AL('500', tutar)]); return tamam('Yatırımcıdan sermaye alındı.'); }
  fis(d, `Kredi kullanımı (${tip})`, [B('102', tutar), AL('300', tutar)]);
  d.para.krediler.push({ id: `k${++d.sayac.kredi}`, tip, anapara: tutar, kalan: tutar, faizYillik: t.faiz_yillik, taksitGun: m(d, 'kredi_taksit_gun'), sonrakiGun: d.gun + m(d, 'kredi_taksit_gun'), taksitSayisi: t.vade_ay, kalanTaksit: t.vade_ay });
  return tamam('Kredi hesabına yattı.');
}
function krediOde(d: Dunya, id: string, tutar: Kurus): KomutSonuc {
  const kr = d.para.krediler.find((x) => x.id === id); if (!kr) return hata('Kredi yok.');
  const o = Math.min(tutar, kr.kalan); if (o <= 0) return hata('Tutar geçersiz.');
  fis(d, 'Kredi erken ödeme', [B('300', o), AL('102', o)]); bankaDegis(d, -o); kr.kalan -= o;
  if (kr.kalan === 0) d.para.krediler = d.para.krediler.filter((x) => x.id !== id);
  return tamam('Ödendi.');
}
