// Satış hattı: talep -> huni -> sipariş partileri -> sevkiyat -> teslimat -> iade -> yorum/puan/güven.
// Etmenler: A, B, C, D (görünürlük), E (kanal), H (teslimat/iade), I (itibar), S (ödeme, fazla satış, ön sipariş).
import { kargoKapasitesi } from './insan';
import { exp, ln, us } from './rng';
import { cekicilik, kart, pazarCarpani, rakipGirdisi, sinirla, type SatıcıGirdisi, type UrunKarti } from './talep';
import { fifoTuket, stokAdet, varyantlar } from './stok';
import { fis, B, AL } from './muhasebe';
import { ac, ay, ayBolum, bankaDegis, enflasyonluKurus, gider, kdvOran, m, mesajEkle, netKdv, olayCarpan, olayToplam, rg } from './yardim';
import { bol } from './para';
import type { Alacak, Dunya, GunRapor, Rakip, Siparis, Urun } from './tipler';

type Grup = { ad: string; pay: number; fiyat_duyarlilik_katsayi: number; marka_sadakati: number; hiz_beklentisi_gun: number; yorum_agirligi: number; tavan_carpan: number; tekrar_alim: number };
type KanalCfg = {
  ad: string; tip: string; trafik_payi: number; organik_baslangic: number; komisyon: number | null; hizmet_bedeli_kurus: number; odeme_vade_gun: [number, number];
  odeme_saglayici_gerekli: number; site_hizi_ms: number; mobil_uyum: number | boolean; guvenlik_sertifikasi: number | boolean; zorunlu_uyelik: number | boolean;
  kargo_barem?: [number, number][]; kargo_anlasma_indirimi: number; puan_esik: number; gecikme_esik: number;
};
type Yontem = { pay: number; komisyon: number; sabit_kurus: number; tahsilat_gun: [number, number]; iade_komisyon_geri: number; teslim_reddi: number };
type KargoFirma = { fiyat_carpan: number; gun: [number, number]; gecikme: number; hasar: number; kayip: number; hizli_gun: number };

const kanalCfg = (d: Dunya): Record<string, KanalCfg> => ay(d, 'kanallar.kanallar');
const yontemler = (d: Dunya): Record<string, Yontem> => ay(d, 'odeme.yontemler');
const grupCfg = (d: Dunya): Record<string, Grup> => ay(d, 'musteri.gruplar');
const sirali = <T>(o: Record<string, T>): [string, T][] => Object.entries(o).sort((x, y) => (x[0] < y[0] ? -1 : 1));
const fizikselMi = (k: UrunKarti): boolean => k.tip === 'fiziksel';
const kargoluMu = (k: UrunKarti): boolean => k.tip === 'fiziksel';

/** Kartın gelir ilgisi tanımlıysa talep, gelir dağılımına göre ağırlıklanır; tanımsızsa 1 (davranış değişmez). */
function gelirIlgisiCarpani(d: Dunya, k: UrunKarti): number {
  if (!k.gelir_ilgisi) return 1;
  const dag = ay<Record<string, number>>(d, 'musteri.gelir_dagilimi');
  let t = 0;
  for (const [kod, pay] of Object.entries(dag)) t += pay * (k.gelir_ilgisi[kod as 'dusuk' | 'orta' | 'yuksek'] ?? 1);
  return t;
}

export function fiyatReferansi(d: Dunya, k: UrunKarti): number { return enflasyonluKurus(d, k.fiyat_pazar_kurus); }

/** Dropship ve hizmet/dijital için birim maliyet (kuruş). */
function uretimMaliyeti(d: Dunya, u: Urun, k: UrunKarti): number {
  const profil = ay<Record<string, { fiyat_carpan: number }>>(d, 'tedarik.profiller')[u.tedarikci];
  return Math.round(enflasyonluKurus(d, k.maliyet_kurus) * (profil ? profil.fiyat_carpan : 1));
}

/** Hizmet kapasitesi: sahip + aktif, o gün gelen çalışanlar × kişi başı günlük hizmet sayısı. */
function hizmetKapasitesi(d: Dunya, k: UrunKarti): number {
  const kisi = 1 + d.calisanlar.filter((c) => c.aktif && c.yokBitis < d.gun).length;
  return kisi * (k.hizmet?.kapasite_gun_kisi ?? 0);
}

function stokVarMi(u: Urun, k: UrunKarti): boolean {
  if (k.tip === 'fiziksel') return u.dropship || stokAdet(u) > 0 || u.onSiparis;
  if (k.tip === 'hizmet') return u.kapasiteHizmet > 0;
  return true;
}

function kanalKapali(d: Dunya, c: string, u: Urun): boolean {
  const kn = d.magaza.kanallar[c];
  if (!kn || !kn.acik || kn.askida > d.gun) return true;
  if ((d.kesinti[c] ?? -1) >= d.gun || (d.kesinti[u.kartId] ?? -1) >= d.gun) return true;
  if ((d.yokSatisBitis[c] ?? -1) >= d.gun) return true;
  return false;
}

// ---------------------------------------------------------------- görünürlük

function siralamaCarpani(d: Dunya, u: Urun, k: UrunKarti, fiyatRef: number, stok: boolean): number {
  const w = ay<Record<string, number>>(d, 'kanallar.pazaryeri_siralama_agirlik');
  const toplam = w.puan + w.teslim + w.fiyat + w.stok + w.reklam;
  const puanN = sinirla((d.magaza.puan - 1) / 4, 0, 1);
  const teslimN = sinirla(1 - (u.teslimSozuGun - 1) / m(d, 'siralama_teslim_olcek_gun'), 0, 1);
  const fiyatN = sinirla(0.5 - (0.5 * ln(u.fiyat / fiyatRef)) / ln(2), 0, 1);
  const reklamN = sinirla(Object.values(u.reklamButce).reduce((s, x) => s + x, 0) / ay<number>(d, 'pazarlama.reklam.referans_butce_kurus'), 0, 1);
  const skor = (w.puan * puanN + w.teslim * teslimN + w.fiyat * fiyatN + w.stok * (stok ? 1 : 0) + w.reklam * reklamN) / toplam;
  void k;
  return m(d, 'siralama_taban') + m(d, 'siralama_katsayi') * skor;
}

interface ReklamSonuc { gorunurluk: number; tiklama: number; gosterim: number }
/** Reklam bütçesinden görünürlük payı. I: bu kanal/ürün için gösterim havuzu. */
function reklamGorunurlugu(d: Dunya, u: Urun, c: string, havuz: number, pazarCarpim: number): ReklamSonuc {
  const b0 = Math.min(u.reklamButce[c] ?? 0, ay<number>(d, 'pazarlama.reklam.maks_gunluk_butce_kurus'));
  if (b0 <= 0 || havuz <= 0) return { gorunurluk: 0, tiklama: 0, gosterim: 0 };
  const r = ay<Record<string, number>>(d, 'pazarlama.reklam');
  const yg = ay<Record<string, number>>(d, 'pazarlama.reklam_yorgunluk');
  const rakipReklam = d.pazar.rakipler.filter((x) => x.aktif && x.urun === u.kartId).reduce((s, x) => s + x.reklam, 0);
  const tbm = r.tbm_taban_kurus * d.pazar.enflasyonIndeks * (1 + r.tbm_sezon_duyarlilik * (pazarCarpim - 1)) * (1 + r.tbm_rekabet_duyarlilik * (rakipReklam / m(d, 'rekabet_referans_toplam'))) * olayCarpan(d, 'tbm_carpan', u.kartId, c);
  const eff = r.referans_butce_kurus * us(b0 / r.referans_butce_kurus, r.getiri_azalma_ussu);
  const kalite = r.kalite_dusuk + (r.kalite_yuksek - r.kalite_dusuk) * u.icerikKalitesi;
  const yorgun = 1 - u.reklamYorgunluk * (1 - yg.taban_etki);
  const tik = (eff / Math.max(tbm, 1)) * kalite * yorgun;
  const gosterim = tik / ay<number>(d, 'huni.gorunme_tiklama');
  return { gorunurluk: gosterim / havuz, tiklama: tik, gosterim };
}

// ---------------------------------------------------------------- talep ve huni

interface Lot { grup: string; odeme: string; siparis: number; birim: number }
interface KanalPlani { kanal: string; lotlar: Lot[]; istenenBirim: number }

function huniCarpanlari(d: Dunya, u: Urun, c: string, kc: KanalCfg, k: UrunKarti, kargoUcretli: boolean, odemeKapsam: number) {
  const h = ayBolum(d, 'huni');
  const alt = h.adim_carpan_alt, ust = h.adim_carpan_ust;
  const tikAlt = h.tik_carpan_alt, tikUst = h.tik_carpan_ust;
  const icerik = (u.icerikKalitesi - 0.5) * 2;
  let tik = 1 + h.baslik_foto_etkisi * icerik;
  const hiz = c === 'kendi_site' || kc.tip === 'kendi' ? us(Math.min(1, h.site_hizi_referans_ms / kc.site_hizi_ms), m(d, 'site_hizi_ussu')) : 1;
  tik *= hiz;
  let sepet = 1 + h.aciklama_etkisi * icerik;
  if (!kc.mobil_uyum) sepet *= 1 - (1 - h.mobil_uyum_cezasi) * ay<number>(d, 'musteri.cihaz_telefon_payi');
  let odeme = 1;
  const ucretsiz = u.fiyat >= u.ucretsizKargoEsik || !kargoUcretli;
  if (ucretsiz && kargoluMu(k)) odeme *= h.ucretsiz_kargo_sepet_bonusu;
  if (kc.zorunlu_uyelik) odeme *= h.zorunlu_uyelik_cezasi;
  if (kc.guvenlik_sertifikasi) odeme *= h.guvenli_odeme_bonusu;
  if (u.taksit && u.odemeYontemleri.includes('kart')) odeme *= h.taksit_bonusu;
  const siparis = sinirla(odemeKapsam, 0, 1);
  return {
    tik: sinirla(tik, tikAlt, tikUst), sepet: sinirla(sepet, alt, ust), odeme: sinirla(odeme, alt, ust), siparis,
  };
}

function odemeDagilimi(d: Dunya, u: Urun, kc: KanalCfg): [string, number][] {
  const y = yontemler(d);
  if (kc.tip === 'pazaryeri') return [['kart', 1]];
  const liste = u.odemeYontemleri.filter((x) => y[x]);
  const topla = liste.reduce((s, x) => s + y[x].pay, 0);
  return liste.map((x) => [x, y[x].pay / (topla || 1)] as [string, number]);
}

/** Bir günün talebi: her kanal için lotlar üretir; fazla satış ve stok kontrolü ayrı yapılır. */
function talepUret(d: Dunya, u: Urun, rap: GunRapor): KanalPlani[] {
  const k = kart(d, u.kartId);
  const pz = pazarCarpani(d, u);
  const fiyatRef = fiyatReferansi(d, k);
  const grplar = sirali(grupCfg(d));
  const kcfg = kanalCfg(d);
  const stok = stokVarMi(u, k);
  const rakipler = d.pazar.rakipler.filter((r) => r.urun === u.kartId && r.aktif);
  const rakipAgirlik = rakipler.map((r) => m(d, 'rakip_gorunurluk_taban') + r.reklam + r.marka * m(d, 'marka_gorunurluk_katsayi'));
  const agToplam = rakipAgirlik.reduce((s, x) => s + x, 0) || 1;
  const rakipHavuz = ay<number>(d, 'rakip.gorunurluk_toplam_rakip');
  const digerGorunurluk = ay<number>(d, 'rakip.gorunurluk_diger');
  const digerGirdi = (g: string): SatıcıGirdisi => ({ fiyat: fiyatRef, gorunurluk: digerGorunurluk, puan: m(d, 'diger_puan'), sozGun: m(d, 'diger_soz_gun'), guven: 1, marka: m(d, 'diger_marka'), stok: true });
  const plan: KanalPlani[] = [];
  const huniAdim = ayBolum(d, 'huni');
  const taban = huniAdim.gorunme_tiklama * huniAdim.sayfa_sepet * huniAdim.sepet_odeme * huniAdim.odeme_siparis;
  const nSag: Record<string, number> = {};
  let tekrarVerildi = false;

  for (const c of [...u.kanallar].sort()) {
    const kc = kcfg[c]; if (!kc || kanalKapali(d, c, u)) continue;
    const talepKanal = k.temel_talep * gelirIlgisiCarpani(d, k) * pz.carpim * kc.trafik_payi;
    const havuz = talepKanal / taban; // gösterim havuzu
    // oyuncunun görünürlüğü
    const platform = d.pazar.platformCarpan[c] ?? 1;
    const siralama = kc.tip === 'pazaryeri' ? siralamaCarpani(d, u, k, fiyatRef, stok) : 1;
    const reklam = reklamGorunurlugu(d, u, c, havuz, pz.carpim);
    let ekstra = 0;
    if (kc.tip === 'kendi') ekstra += d.pazar.seo;
    if (kc.tip === 'sosyal') {
      ekstra += d.pazar.sosyal;
      const f = d.pazar.fenomen;
      if (f && f.bitis >= d.gun) ekstra += (f.ulasim * (1 - (f.sahte ? ay<number>(d, 'pazarlama.fenomen_paketleri.' + f.paket + '.sahte_takipci') : 0))) / Math.max(1, havuz);
    }
    const gor = kc.organik_baslangic * siralama * platform + reklam.gorunurluk + ekstra + d.pazar.marka * m(d, 'marka_gorunurluk_katsayi');
    rap.huni.gosterim += Math.round(reklam.gosterim);
    rap.huni.tiklama += Math.round(reklam.tiklama);
    const lotlar: Lot[] = [];
    const odemeler = odemeDagilimi(d, u, kc);
    const kargoUcretli = kargoluMu(k) && u.fiyat < u.ucretsizKargoEsik;
    const kapsam = kc.tip === 'pazaryeri' ? 1 : odemeler.reduce((s, x) => s + yontemler(d)[x[0]].pay, 0);
    const hc = huniCarpanlari(d, u, c, kc, k, kargoUcretli, kapsam);
    let kayipLambda = 0;
    for (const [gid, g] of grplar) {
      const girdi: SatıcıGirdisi = { fiyat: u.fiyat, gorunurluk: gor, puan: d.magaza.puan, sozGun: u.teslimSozuGun, guven: d.magaza.guven, marka: d.pazar.marka, stok: true };
      const ap = cekicilik(d, girdi, u.kartId, gid, fiyatRef);
      let ar = 0;
      rakipler.forEach((r: Rakip, i) => { ar += cekicilik(d, rakipGirdisi(r, (rakipHavuz * rakipAgirlik[i]) / agToplam), u.kartId, gid, fiyatRef); });
      const ad = cekicilik(d, digerGirdi(gid), u.kartId, gid, fiyatRef);
      const toplamA = ap + ar + ad;
      const pay = toplamA > 0 ? ap / toplamA : 0;
      const talepGrup = talepKanal * g.pay;
      const lam = talepGrup * pay;
      const dok = rap.talep[u.id + ':' + c + ':' + gid] = {
        temel: k.temel_talep, mevsim: pz.mevsim, hafta: pz.hafta, kampanya: pz.kampanya, trend: pz.trend, olay: pz.olay, carpim: pz.carpim,
        pazarTalebi: talepGrup, pay, lambda: lam, siparis: 0, gorunurluk: gor, puanCarpani: 0, teslimCarpani: 0, guven: d.magaza.guven, fiyatOrani: u.fiyat / fiyatRef,
      };
      if (!stok) { kayipLambda += lam; continue; }
      if (lam <= 0) continue;
      const r = rg(d, 'huni', u.id + ':' + c + ':' + gid);
      const goster = r.poisson(lam / taban);
      const tik = r.binom(goster, sinirla(huniAdim.gorunme_tiklama * hc.tik, 0, huniAdim.adim_orani_ust));
      const sepet = r.binom(tik, sinirla(huniAdim.sayfa_sepet * hc.sepet, 0, huniAdim.adim_orani_ust));
      const odeme = r.binom(sepet, sinirla(huniAdim.sepet_odeme * hc.odeme, 0, huniAdim.adim_orani_ust));
      const sip = r.binom(odeme, sinirla(huniAdim.odeme_siparis * hc.siparis, 0, huniAdim.adim_orani_ust));
      rap.huni.sepet += sepet; rap.huni.odeme += odeme; rap.huni.siparis += sip;
      nSag[c] = (nSag[c] ?? 0) + sip;
      // sepet terk nedenleri
      const terk = sepet - odeme;
      if (terk > 0) {
        const nedenler = ay<Record<string, number>>(d, 'huni.sepet_terk_nedenleri');
        const var_: Record<string, boolean> = {
          ek_maliyet: kargoUcretli, zorunlu_uyelik: Boolean(kc.zorunlu_uyelik), guvensizlik: !kc.guvenlik_sertifikasi || d.magaza.guven < m(d, 'guvensizlik_guven_esik'), yavas_teslimat: u.teslimSozuGun > g.hiz_beklentisi_gun,
        };
        const adlar = Object.keys(nedenler).sort();
        const paylar = adlar.map((n) => nedenler[n] * (var_[n] ? 1 : m(d, 'terk_neden_taban')));
        bol(terk, paylar).forEach((x, i) => { rap.huni.sepetTerk[adlar[i]] = (rap.huni.sepetTerk[adlar[i]] ?? 0) + x; });
      }
      if (sip <= 0) continue;
      dok.siparis = sip;
      // ödeme yöntemine böl
      let kalan = sip, kalanPay = 1;
      for (let i = 0; i < odemeler.length; i++) {
        const [yid, pay2] = odemeler[i];
        const n = i === odemeler.length - 1 ? kalan : r.binom(kalan, sinirla(pay2 / kalanPay, 0, 1));
        kalan -= n; kalanPay -= pay2;
        if (n <= 0) continue;
        const birim = n + r.poisson(n * (k.sepet_adedi_ort - 1));
        lotlar.push({ grup: gid, odeme: yid, siparis: n, birim });
      }
    }
    // bakıp çıkanlar (yalnızca raporlama)
    const bo = ay<number>(d, 'talep.bakiyordum_orani');
    rap.huni.bakiyordum += Math.round((talepKanal * bo) / (1 - bo));
    if (!stok && kayipLambda > 0) {
      const kayip = rg(d, 'kayip', u.id + ':' + c).poisson(kayipLambda);
      u.kayipSatis += kayip; rap.kayipSatis += kayip;
      if (kayip > 0) { d.magaza.yorumlar.push({ gun: d.gun, puan: 2, agirlik: kayip * ay<number>(d, 'itibar.stok_bitis_puan_dususu'), urun: u.id, cevap: false }); }
    }
    // tekrar alım (B7): memnun kalan müşteriler havuzdan zamanla geri döner
    if (!tekrarVerildi && stok && odemeler.length) {
      tekrarVerildi = true;
      const pencere = m(d, 'tekrar_pencere_gun');
      for (const [gid] of grplar) {
        const anahtar = u.id + ':' + gid;
        const havuzT = d.magaza.musteriTekrar[anahtar] ?? 0;
        if (havuzT <= 0) continue;
        const n = Math.min(Math.floor(havuzT), rg(d, 'tekrar', anahtar).poisson(havuzT / pencere));
        if (n <= 0) continue;
        d.magaza.musteriTekrar[anahtar] = havuzT - n;
        rap.huni.siparis += n; nSag[c] = (nSag[c] ?? 0) + n;
        lotlar.push({ grup: gid, odeme: odemeler[0][0], siparis: n, birim: n + rg(d, 'tekrar_sepet', anahtar).poisson(n * (k.sepet_adedi_ort - 1)) });
      }
    }
    if (lotlar.length) plan.push({ kanal: c, lotlar, istenenBirim: lotlar.reduce((s, l) => s + l.birim, 0) });
  }
  void nSag;
  return plan;
}

// ---------------------------------------------------------------- sipariş oluşturma

function yeniSiparis(d: Dunya, u: Urun, k: UrunKarti, c: string, lot: Lot, siparis: number, birim: number, maliyet: number, hatali: boolean, varyant = 'tek'): Siparis {
  const hazir = k.tip === 'fiziksel' ? (u.dropship ? ay<number>(d, 'kargo.hazirlama_gun_dropship') : ay<number>(d, 'kargo.hazirlama_gun_varsayilan')) : 0;
  const s: Siparis = {
    no: ++d.sayac.siparis, gun: d.gun, urun: u.id, varyant, kanal: c, segment: lot.grup, odeme: lot.odeme, siparisAdedi: siparis, birim,
    birimFiyat: u.fiyat, musteriKargo: 0, durum: 'hazirlaniyor', sorun: 'yok', hazirGun: d.gun + hazir, teslimGun: -1, maliyet, kdv: k.kdv, gerceklesen: false,
    cayma: false, hataliParti: hatali, sozGun: u.teslimSozuGun, teslimSuresi: 0, iadeAdet: 0, iadeGun: -1, kargoMaliyet: 0, kargoFirma: u.kargoFirma, dropship: u.dropship,
  };
  if (k.tip === 'fiziksel') {
    const kk = kargoHesabi(d, u, k, c, siparis, birim);
    s.kargoMaliyet = kk.maliyet;
    s.musteriKargo = u.fiyat >= u.ucretsizKargoEsik ? 0 : kk.musteri;
  }
  d.siparisler.push(s);
  return s;
}

/** Kargo ücreti: desi tablosu x firma x bölge x anlaşma indirimi x kargo zammı. Toplam (sipariş adedi için). */
export function kargoHesabi(d: Dunya, u: Urun, k: UrunKarti, c: string, siparis: number, birim: number): { maliyet: number; musteri: number } {
  const kg = ayBolum(d, 'kargo');
  const firma = ay<Record<string, KargoFirma>>(d, 'kargo.firmalar')[u.kargoFirma];
  const adetSiparis = birim / Math.max(1, siparis);
  const [bo, en, yu] = k.boyut_cm;
  const desi = Math.max(k.agirlik_kg * adetSiparis, (bo * en * yu * adetSiparis) / ay<number>(d, 'kargo.desi_bolen'), ay<number>(d, 'kargo.minimum_desi'));
  const basamak = ay<number[]>(d, 'kargo.desi_basamaklari'); const fiyatlar = ay<number[]>(d, 'kargo.fiyat_tablosu_kurus');
  let taban: number;
  const i = basamak.findIndex((x) => desi <= x);
  if (i >= 0) taban = fiyatlar[i]; else taban = fiyatlar[fiyatlar.length - 1] + Math.ceil(desi - basamak[basamak.length - 1]) * kg.desi_ustu_ek_kurus;
  const bolge = ay<Record<string, number>>(d, 'musteri.bolge_dagilimi'); const bc = ay<Record<string, number>>(d, 'musteri.vergi_bolge_kargo_carpani');
  const bolgeOrt = Object.keys(bolge).reduce((s, x) => s + bolge[x] * bc[x], 0);
  const kc = kanalCfg(d)[c];
  const indirim = kc && kc.tip === 'pazaryeri' ? 1 - kc.kargo_anlasma_indirimi : 1;
  const zam = d.pazar.kargoZam && d.pazar.kargoZam.bitis >= d.gun ? d.pazar.kargoZam.maliyet : 1;
  if (k.yerel_teslim_kurus) { // kargoyla değil kendi kuryeyle giden ürün (ör. damacana)
    const yerel = Math.round(enflasyonluKurus(d, k.yerel_teslim_kurus) * birim);
    return { maliyet: yerel, musteri: yerel };
  }
  // Pazaryeri baremi: düşük tutarlı siparişte desi tarifesi yerine daha ucuz sabit ücret.
  const tutar = u.fiyat * adetSiparis / enflasyonCarpani(d);
  const barem = kc?.kargo_barem?.find(([ust]) => tutar <= ust);
  if (barem) taban = Math.min(taban, barem[1]);
  const birimUcret = taban * (barem ? 1 : firma.fiyat_carpan) * (1 + kg.yakit_ek_orani) * bolgeOrt * zam * enflasyonCarpani(d);
  const musteri = Math.round(birimUcret * siparis);
  return { maliyet: Math.round(birimUcret * indirim * siparis), musteri };
}
const enflasyonCarpani = (d: Dunya): number => d.pazar.enflasyonIndeks;

function lotuBol(d: Dunya, s: Siparis, parcalar: number[]): Siparis[] {
  // parcalar: sipariş adedi paylari. İlk parça s'in kendisi olur.
  const toplam = parcalar.reduce((x, y) => x + y, 0);
  if (parcalar.length <= 1 || toplam <= 0) return [s];
  const birimler = bol(s.birim, parcalar), maliyetler = bol(s.maliyet, parcalar), kargolar = bol(s.kargoMaliyet, parcalar), musteriler = bol(s.musteriKargo, parcalar);
  const out: Siparis[] = [];
  parcalar.forEach((p, i) => {
    if (p <= 0) return;
    const x: Siparis = i === 0 || out.length === 0 ? s : { ...s, no: ++d.sayac.siparis };
    x.siparisAdedi = p; x.birim = birimler[i]; x.maliyet = maliyetler[i]; x.kargoMaliyet = kargolar[i]; x.musteriKargo = musteriler[i];
    if (x !== s) d.siparisler.push(x);
    out.push(x);
  });
  return out;
}

// ---------------------------------------------------------------- günlük satış adımı

export function satisAdim(d: Dunya, rap: GunRapor): void {
  // fiyat güncelleme gecikmesi
  for (const u of Object.values(d.magaza.urunler)) {
    if (u.bekleyenFiyat && u.bekleyenFiyat.gun <= d.gun) { u.fiyat = u.bekleyenFiyat.fiyat; u.bekleyenFiyat = null; }
    const kk = kart(d, u.kartId);
    u.kapasiteHizmet = kk.tip === 'hizmet' ? hizmetKapasitesi(d, kk) : 0;
  }
  for (const [c] of Object.entries(kanalCfg(d))) { void c; }
  onSiparisAdim(d, rap);
  for (const [, u] of sirali(d.magaza.urunler)) {
    if (!u.aktif) continue;
    const k = kart(d, u.kartId);
    const plan = talepUret(d, u, rap);
    if (!plan.length) continue;
    const r = rg(d, 'tahsis', u.id);
    // kanal sırası: tohumdan türeyen rastgele sıra (adil, tekrarlanabilir)
    const sira = [...plan].map((p) => ({ p, x: r.s() })).sort((x, y) => x.x - y.x).map((x) => x.p);
    const baslangicStok = stokAdet(u);
    const anlik: Record<string, number> = {};
    let hizmetKalan = u.kapasiteHizmet;
    for (const p of sira) {
      const kn = d.magaza.kanallar[p.kanal];
      anlik[p.kanal] = kn.senkron === 'gunluk' ? baslangicStok : -1;
    }
    for (const p of sira) {
      const kn = d.magaza.kanallar[p.kanal];
      for (const lot of p.lotlar) {
        let istenen = lot.birim;
        let gorulen = Infinity; // kanalın gördüğü stok
        if (k.tip === 'fiziksel' && !u.dropship) gorulen = kn.senkron === 'gunluk' ? anlik[p.kanal] : stokAdet(u);
        else if (k.tip === 'hizmet') gorulen = hizmetKalan;
        let kabul = Math.min(istenen, Math.max(0, gorulen));
        if (kn.senkron === 'gunluk' && Number.isFinite(gorulen) && k.tip === 'fiziksel' && !u.dropship) anlik[p.kanal] -= kabul;
        // karşılanamayan
        const karsilanamayan = istenen - kabul;
        if (karsilanamayan > 0) {
          if (u.onSiparis && k.tip === 'fiziksel' && !u.dropship) u.bekleyenOnSiparis += karsilanamayan;
          else { u.kayipSatis += karsilanamayan; rap.kayipSatis += karsilanamayan; }
        }
        if (kabul <= 0) continue;
        // varyant: her beden/renk kendi stokundan satılır; stoku biten varyantın talebi kaybolur
        const vs = k.tip === 'fiziksel' && !u.dropship ? varyantlar(k) : [];
        let parcalar: { v: string; n: number }[] | null = null;
        if (vs.length) {
          const rv = rg(d, 'varyant', `${u.id}:${p.kanal}:${lot.grup}`);
          let tekHavuz = u.partiler.filter((x) => x.varyant === 'tek').reduce((a, x) => a + x.adet, 0);
          let rest = kabul, payKalan = vs.reduce((a, x) => a + x.pay, 0);
          parcalar = [];
          vs.forEach((x, i) => {
            const n = i === vs.length - 1 ? rest : rv.binom(rest, Math.min(1, x.pay / payKalan));
            rest -= n; payKalan -= x.pay;
            const kendi = u.partiler.filter((y) => y.varyant === x.anahtar).reduce((a, y) => a + y.adet, 0);
            const al = Math.min(n, kendi + tekHavuz);
            tekHavuz -= Math.max(0, al - kendi);
            if (al > 0) parcalar!.push({ v: x.anahtar, n: al });
          });
          const yeni = parcalar.reduce((a, x) => a + x.n, 0);
          const kayip = kabul - yeni;
          if (kayip > 0) {
            u.kayipSatis += kayip; rap.kayipSatis += kayip;
            if (Number.isFinite(anlik[p.kanal]) && anlik[p.kanal] >= 0) anlik[p.kanal] += kayip;
            kabul = yeni;
          }
          if (kabul <= 0) continue;
        }
        const oran = kabul / istenen;
        let siparis = Math.max(1, Math.round(lot.siparis * oran));
        siparis = Math.min(siparis, kabul);
        // gerçek stok
        let gercek = kabul, maliyet = 0, hatali = 0;
        const bolumler: { v: string; gercek: number; maliyet: number; hatali: number }[] = [];
        if (k.tip === 'fiziksel' && !u.dropship) {
          if (parcalar) {
            gercek = 0;
            for (const pc of parcalar) { const f = fifoTuket(u, pc.n, pc.v); if (f.alinan > 0) bolumler.push({ v: pc.v, gercek: f.alinan, maliyet: f.maliyet, hatali: f.hatali }); gercek += f.alinan; maliyet += f.maliyet; hatali += f.hatali; }
          } else { const f = fifoTuket(u, kabul); gercek = f.alinan; maliyet = f.maliyet; hatali = f.hatali; }
        }
        else if (k.tip === 'hizmet') { hizmetKalan -= kabul; maliyet = kabul * uretimMaliyeti(d, u, k); }
        else maliyet = kabul * uretimMaliyeti(d, u, k);
        const iptalBirim = kabul - gercek;
        if (iptalBirim > 0) {
          const iptalSip = Math.max(1, Math.round(siparis * (iptalBirim / kabul)));
          rap.fazlaSatisIptal += iptalBirim;
          d.magaza.yorumlar.push({ gun: d.gun, puan: 1, agirlik: iptalSip * ay<number>(d, 'itibar.fazla_satis_iptali_puan_dususu'), urun: u.id, cevap: false });
          d.magaza.guven = Math.max(ay<number>(d, 'talep.guven_alt'), d.magaza.guven - ay<number>(d, 'itibar.guven_olumsuz_dusus') * Math.min(1, iptalSip / m(d, 'olumsuz_olay_olcek')));
          ac(d, 'fazla_satis', `${u.ad}: ${p.kanal} kanalı stoku eski gördüğü için ${iptalBirim} adet satış iptal edildi.`, iptalBirim);
          siparis = Math.max(0, siparis - iptalSip);
        }
        if (gercek <= 0 || siparis <= 0) continue;
        if (bolumler.length) {
          for (const b of bolumler) {
            const sv = Math.max(1, Math.min(b.gercek, Math.round(siparis * b.gercek / gercek)));
            const sp = yeniSiparis(d, u, k, p.kanal, lot, sv, b.gercek, b.maliyet, b.hatali > 0, b.v);
            if (b.hatali > 0) sp.hataliParti = true;
          }
        } else {
          const sp = yeniSiparis(d, u, k, p.kanal, lot, siparis, gercek, maliyet, hatali > 0);
          if (hatali > 0) sp.hataliParti = true;
        }
        // maliyet kaydı
        if (k.tip === 'fiziksel' && !u.dropship) {
          if (maliyet > 0) fis(d, `Satılan mal maliyeti (${u.ad})`, [B('620', maliyet), AL('153', maliyet)]);
        } else if (k.tip !== 'fiziksel') {
          const ucret = gider(d, '620', maliyet, `Hizmet/dijital maliyeti (${u.ad})`, null);
          void ucret;
        }
        rap.siparis += siparis; rap.adet += gercek; rap.maliyet += maliyet;
        u.satilanAdet += gercek; u.sonSatisGunu = d.gun;
        d.istatistik.toplamSiparis += siparis;
      }
    }
  }
  abonelikAdim(d, rap);
}

function onSiparisAdim(d: Dunya, rap: GunRapor): void {
  for (const [, u] of sirali(d.magaza.urunler)) {
    if (!u.onSiparis || u.bekleyenOnSiparis <= 0) continue;
    const k = kart(d, u.kartId); const r = rg(d, 'onsiparis', u.id);
    u.bekleyenOnSiparis -= r.binom(u.bekleyenOnSiparis, ay<number>(d, 'tedarik.on_siparis_vazgecme_gunluk'));
    const kanal = [...u.kanallar].sort().find((c) => !kanalKapali(d, c, u));
    const mevcut = stokAdet(u);
    if (!kanal || mevcut <= 0 || u.bekleyenOnSiparis <= 0) continue;
    const birim = Math.min(mevcut, u.bekleyenOnSiparis);
    const f = fifoTuket(u, birim);
    u.bekleyenOnSiparis -= f.alinan;
    const siparis = Math.max(1, Math.round(f.alinan / k.sepet_adedi_ort));
    const sp = yeniSiparis(d, u, k, kanal, { grup: 'onsiparis', odeme: 'kart', siparis, birim: f.alinan }, siparis, f.alinan, f.maliyet, f.hatali > 0);
    fis(d, `Satılan mal maliyeti (${u.ad})`, [B('620', f.maliyet), AL('153', f.maliyet)]);
    rap.siparis += siparis; rap.adet += f.alinan; rap.maliyet += f.maliyet; u.satilanAdet += f.alinan;
    d.istatistik.toplamSiparis += siparis;
    ac(d, 'on_siparis', `${u.ad}: ön sipariş veren müşterilerin ${f.alinan} adedi stok gelince siparişe döndü.`, f.alinan);
    void sp;
  }
}

function abonelikAdim(d: Dunya, rap: GunRapor): void {
  for (const ab of d.magaza.abonelikler) {
    const u = d.magaza.urunler[ab.urun]; if (!u || !u.aktif) continue;
    const k = kart(d, u.kartId); const a = k.abonelik; if (!a) continue;
    const fark = d.gun - ab.ay0;
    if (fark <= 0 || fark % a.donem_gun !== 0 || ab.adet <= 0) continue;
    const r = rg(d, 'abonelik', u.id + ':' + ab.ay0);
    const aylikAyrilma = r.aralik(a.aylik_ayrilma[0], a.aylik_ayrilma[1]) + (fark < m(d, 'ay_gun') ? a.ilk_ay_ayrilma_ek : 0);
    const donemAyrilma = 1 - us(1 - sinirla(aylikAyrilma, 0, m(d, 'aylik_ayrilma_tavan')), a.donem_gun / m(d, 'ay_gun'));
    ab.adet -= r.binom(ab.adet, sinirla(donemAyrilma, 0, 1));
    const basarisiz = r.binom(ab.adet, a.tekrar_tahsilat_basarisizlik);
    const tahsil = ab.adet - basarisiz;
    if (tahsil <= 0) continue;
    const kanal = [...u.kanallar].sort().find((c) => !kanalKapali(d, c, u)) ?? 'kendi_site';
    const maliyet = tahsil * uretimMaliyeti(d, u, k);
    const sp = yeniSiparis(d, u, k, kanal, { grup: 'abone', odeme: 'kart', siparis: tahsil, birim: tahsil }, tahsil, tahsil, maliyet, false);
    gider(d, '620', maliyet, `Abonelik maliyeti (${u.ad})`, null);
    rap.siparis += tahsil; rap.adet += tahsil; rap.maliyet += maliyet; d.istatistik.toplamSiparis += tahsil;
    void sp;
  }
}

// ---------------------------------------------------------------- sevkiyat

function komisyonHesapla(d: Dunya, s: Siparis, k: UrunKarti, brutMal: number, brutToplam: number): { net: number; kdv: number; stopaj: number } {
  const kc = kanalCfg(d)[s.kanal];
  const kdvOrani = kdvOran(d, 'g20');
  let net = 0;
  if (kc.tip === 'pazaryeri') {
    const oran = ay<Record<string, Record<string, number>>>(d, 'kanallar.pazaryeri_komisyon')[s.kanal]?.[k.kategori] ?? 0;
    net = Math.round(brutMal * (oran + olayToplam(d, 'komisyon_ek', undefined, s.kanal))) + enflasyonluKurus(d, kc.hizmet_bedeli_kurus) * s.siparisAdedi;
  } else {
    const y = yontemler(d)[s.odeme];
    net = Math.round(brutToplam * y.komisyon) + y.sabit_kurus * s.siparisAdedi;
    if (s.odeme === 'kart') {
      const t = ay<Record<string, number>>(d, 'odeme.taksit_ek_komisyon');
      const u = d.magaza.urunler[s.urun];
      if (u?.taksit) net += Math.round(brutToplam * t.t3);
    }
    if (s.odeme === 'kapida') net += enflasyonluKurus(d, ay<number>(d, 'odeme.kapida_odeme_bedeli_kurus')) * s.siparisAdedi;
  }
  const kdv = Math.round(net * kdvOrani);
  const stopajGecerli = ay<string[]>(d, 'vergi.stopaj_gecerli_kanallar').includes(kc.tip);
  const stopaj = stopajGecerli ? Math.round(brutMal * ay<number>(d, 'vergi.eticaret_stopaji')) : 0;
  return { net, kdv, stopaj };
}

function gelirYaz(d: Dunya, s: Siparis, k: UrunKarti, rap: GunRapor): void {
  const kc = kanalCfg(d)[s.kanal];
  const brutMal = s.birimFiyat * s.birim; const brutKargo = s.musteriKargo;
  const mal = netKdv(d, brutMal, s.kdv); const kar = netKdv(d, brutKargo, 'g20');
  const toplam = brutMal + brutKargo;
  fis(d, `Satış #${s.no}`, [B('120', toplam), AL('600', mal.net + kar.net), AL('391', mal.kdv + kar.kdv)]);
  rap.ciro += toplam; rap.netSatis += mal.net + kar.net;
  d.magaza.vergiHazirlik.yilGelir += mal.net + kar.net;
  const kom = komisyonHesapla(d, s, k, brutMal, toplam);
  const r = rg(d, 'vade', String(s.no));
  const y = yontemler(d)[s.odeme];
  let vade: number;
  if (kc.tip === 'pazaryeri') vade = s.teslimGun + r.tam(kc.odeme_vade_gun[0], kc.odeme_vade_gun[1]);
  else if (s.odeme === 'kapida') vade = s.teslimGun + r.tam(y.tahsilat_gun[0], y.tahsilat_gun[1]);
  else vade = d.gun + r.tam(y.tahsilat_gun[0], y.tahsilat_gun[1]);
  const al: Alacak = { gun: vade, kurus: toplam, kanal: s.kanal, aciklama: `Sipariş #${s.no}`, komisyonNet: kom.net, komisyonKdv: kom.kdv, stopaj: kom.stopaj, hesap: '120', siparisNo: s.no };
  d.para.alacaklar.push(al);
  s.gerceklesen = true;
}

export function sevkiyatAdim(d: Dunya, rap: GunRapor): void {
  const firmalar = ay<Record<string, KargoFirma>>(d, 'kargo.firmalar');
  let kapasite = kargoKapasitesi(d);
  for (const s of [...d.siparisler]) {
    if (s.durum !== 'hazirlaniyor' || s.hazirGun > d.gun) continue;
    const u = d.magaza.urunler[s.urun]; if (!u) continue;
    const k = kart(d, u.kartId);
    if (kargoluMu(k)) { if (kapasite <= 0) continue; kapasite--; }
    if (!kargoluMu(k)) { // dijital, hizmet, abonelik: kargo yok
      s.durum = 'kargoda'; s.teslimGun = d.gun; gelirYaz(d, s, k, rap); continue;
    }
    // dropship: maliyet sevkte ödenir
    if (s.dropship) {
      const maliyet = s.birim * uretimMaliyeti(d, u, k);
      s.maliyet = maliyet; rap.maliyet += maliyet;
      gider(d, '620', maliyet, `Dropship tedarik (${u.ad})`, 'g20');
    }
    const f = firmalar[s.kargoFirma];
    const r = rg(d, 'sevk', String(s.no));
    const kz = d.pazar.kargoZam && d.pazar.kargoZam.bitis >= d.gun ? d.pazar.kargoZam.sure : 0;
    const n = s.siparisAdedi;
    const gecikme = r.binom(n, f.gecikme), hasar = r.binom(n - gecikme, f.hasar), kayip = r.binom(n - gecikme - hasar, f.kayip);
    const yanlis = r.binom(n - gecikme - hasar - kayip, ay<number>(d, 'kargo.hasar_yanlis_urun_orani'));
    const kapida = s.odeme === 'kapida' ? r.binom(n - gecikme - hasar - kayip - yanlis, yontemler(d).kapida.teslim_reddi) : 0;
    const yok = n - gecikme - hasar - kayip - yanlis - kapida;
    const sirasi: [Siparis['sorun'], number][] = [['yok', yok], ['gecikme', gecikme], ['hasar', hasar], ['kayip', kayip], ['yanlis', yanlis], ['kapida_red', kapida]];
    const secili = sirasi.filter((x) => x[1] > 0);
    const parcalar = lotuBol(d, s, secili.map((x) => x[1]));
    parcalar.forEach((p, i) => {
      const [sorun] = secili[i];
      p.sorun = sorun; p.durum = 'kargoda';
      const sure = r.tam(f.gun[0], f.gun[1]) + kz;
      p.teslimGun = d.gun + sure;
      if (sorun === 'gecikme') p.teslimGun += r.tam(m(d, 'kargo_gecikme_gun_alt'), m(d, 'kargo_gecikme_gun_ust'));
      if (sorun === 'kayip') p.teslimGun = d.gun + m(d, 'kayip_iade_gun');
      p.teslimSuresi = p.teslimGun - p.gun;
      rap.kargo += gider(d, '760', p.kargoMaliyet, `Kargo (#${p.no})`, 'g20');
      if (sorun !== 'kayip' && sorun !== 'kapida_red') gelirYaz(d, p, k, rap);
    });
  }
}

// ---------------------------------------------------------------- teslimat, yorum

function yorumOrtalamasi(d: Dunya, s: Siparis, u: Urun, k: UrunKarti): number {
  const it = ayBolum(d, 'itibar');
  let ort = it.baslangic_memnuniyet;
  const gec = Math.max(0, s.teslimSuresi - s.sozGun);
  ort -= it.gecikme_puan_dusus_gun * gec;
  ort -= it.fiyat_deger_etkisi * ln(u.fiyat / fiyatReferansi(d, k));
  if (s.hataliParti) ort = Math.min(ort, it.kalite_sorunu_puani);
  if (s.sorun === 'hasar') ort = Math.min(ort, it.hasarli_urun_puani);
  if (s.sorun === 'yanlis') ort = Math.min(ort, m(d, 'yanlis_urun_puani'));
  if (s.sorun === 'kayip') ort = m(d, 'kayip_urun_puani');
  return ort;
}

function sorunluMu(s: Siparis): boolean { return s.sorun !== 'yok' && s.sorun !== 'kapida_red'; }

export function teslimatAdim(d: Dunya, rap: GunRapor): void {
  const it = ayBolum(d, 'itibar');
  const iadeGunAraligi: [number, number] = [m(d, 'iade_gun_alt'), m(d, 'iade_gun_ust')];
  const istisnalar = ay<string[]>(d, 'vergi.cayma_istisnalari');
  for (const s of d.siparisler) {
    if (s.durum !== 'kargoda' || s.teslimGun > d.gun) continue;
    const u = d.magaza.urunler[s.urun]; if (!u) { s.durum = 'kapandi'; continue; }
    const k = kart(d, u.kartId);
    const r = rg(d, 'teslim', String(s.no));
    const n = s.siparisAdedi;
    const geciken = s.teslimSuresi > s.sozGun || s.sorun === 'gecikme';
    // pazaryeri performansı
    const perf = (d.magaza.performans[s.kanal] ??= { gecikme: 0, toplam: 0 });
    perf.toplam += n; if (geciken || sorunluMu(s)) perf.gecikme += n;
    if (s.sorun === 'kapida_red') {
      s.durum = 'iptal';
      // mal stoğa döner, kargo gidiş-dönüş ödenir
      if (!s.dropship && k.tip === 'fiziksel' && s.maliyet > 0) {
        u.partiler.push({ adet: s.birim, maliyet: Math.round(s.maliyet / Math.max(1, s.birim)), geldiGun: d.gun, sonKullanma: null, hatali: false, varyant: s.varyant });
        fis(d, `Kapıda ret: mal stoğa döndü (#${s.no})`, [B('153', s.maliyet), AL('620', s.maliyet)]);
      }
      rap.kargo += gider(d, '760', Math.round(s.kargoMaliyet * ay<number>(d, 'kargo.iade_kargo_carpani')), `Kapıda ret dönüş kargosu (#${s.no})`, 'g20');
      continue;
    }
    if (s.sorun === 'kayip') {
      s.durum = 'kayip';
      d.magaza.yorumlar.push({ gun: d.gun, puan: m(d, 'kayip_urun_puani'), agirlik: Math.max(1, n * ((it.yorum_olasiligi_alt + it.yorum_olasiligi_ust) / 2 + m(d, 'kayip_sikayet_ek'))), urun: s.urun, cevap: false });
      d.magaza.guven = Math.max(ay<number>(d, 'talep.guven_alt'), d.magaza.guven - it.guven_olumsuz_dusus * sinirla(n / m(d, 'olumsuz_olay_olcek'), 0, 1));
      d.magaza.kargoNot.kayip += n; d.magaza.kargoNot.sevkiyat += n;
      continue;
    }
    s.durum = 'teslim'; rap.teslim += n; if (geciken) rap.gecikenTeslim += n;
    if (!geciken && s.sorun === 'yok' && !s.hataliParti) {
      const g = grupCfg(d)[s.segment];
      if (g) { const ak = s.urun + ':' + s.segment; d.magaza.musteriTekrar[ak] = (d.magaza.musteriTekrar[ak] ?? 0) + n * g.tekrar_alim * (k.tekrar_carpani ?? 1); }
    }
    d.magaza.kargoNot.sevkiyat += n;
    if (s.sorun === 'gecikme') d.magaza.kargoNot.gecikme += n;
    if (s.sorun === 'hasar') d.magaza.kargoNot.hasar += n;
    // iade planı
    const istisna = k.cayma_istisnasi !== null && istisnalar.includes(k.cayma_istisnasi);
    s.cayma = !istisna;
    let iadeOran = r.aralik(k.iade_orani[0], k.iade_orani[1]);
    if (istisna) iadeOran *= m(d, 'cayma_istisna_iade_carpani');
    iadeOran *= olayCarpan(d, 'iade_carpan', d.magaza.urunler[s.urun]?.kartId);
    if (k.varyantlar && s.varyant !== 'tek') iadeOran *= k.varyantlar.beden_iade_carpani;
    if (s.hataliParti) iadeOran = Math.max(iadeOran, ay<number>(d, 'tedarik.hatali_parti_iade_orani'));
    if (k.tip === 'hizmet' && k.hizmet) iadeOran = k.hizmet.iptal_orani;
    let iadeSiparis = r.binom(n, sinirla(iadeOran, 0, 1));
    if (s.sorun === 'hasar' || s.sorun === 'yanlis') iadeSiparis = r.binom(n, m(d, 'hasar_iade_orani'));
    if (iadeSiparis > 0) {
      s.iadeAdet = Math.max(1, Math.round((s.birim * iadeSiparis) / n));
      s.iadeGun = d.gun + r.tam(iadeGunAraligi[0], iadeGunAraligi[1]);
    }
    // yorumlar
    const ort = yorumOrtalamasi(d, s, u, k);
    const mutsuz = sinirla((it.baslangic_memnuniyet - ort) / (it.baslangic_memnuniyet - 1), 0, 1);
    const p = it.yorum_olasiligi_alt + (it.yorum_olasiligi_ust - it.yorum_olasiligi_alt) * mutsuz;
    const yorumN = r.binom(n, p);
    if (yorumN > 0) {
      const puan = sinirla(ort + r.normal(0, it.yorum_sapma) / Math.sqrt(yorumN), 1, 5);
      d.magaza.yorumlar.push({ gun: d.gun, puan, agirlik: yorumN, urun: s.urun, cevap: false });
      u.yorumSayisi += yorumN; u.puanToplami += puan * yorumN;
      d.magaza.guven = Math.min(ay<number>(d, 'talep.guven_ust'), d.magaza.guven + it.guven_yorum_basina * Math.min(yorumN, m(d, 'guven_yorum_tavan')));
    }
    d.magaza.guven = Math.min(ay<number>(d, 'talep.guven_ust'), d.magaza.guven + it.guven_siparis_basina * Math.min(n, m(d, 'guven_siparis_tavan')));
    if (sorunluMu(s) || s.hataliParti) d.magaza.guven = Math.max(ay<number>(d, 'talep.guven_alt'), d.magaza.guven - it.guven_olumsuz_dusus * sinirla(n / m(d, 'olumsuz_olay_olcek'), 0, 1));
  }
}

// ---------------------------------------------------------------- iade

export function iadeAdim(d: Dunya, rap: GunRapor): void {
  for (const s of d.siparisler) {
    if (s.durum !== 'teslim') continue;
    const u = d.magaza.urunler[s.urun];
    if (s.iadeAdet > 0 && s.iadeGun <= d.gun && u) iadeIsle(d, s, u, rap);
    if (s.iadeAdet === 0 && d.gun - Math.max(s.teslimGun, s.iadeGun) > m(d, 'siparis_kapanis_gun')) s.durum = 'kapandi';
  }
  // eski kapanmış siparişleri temizle (durum yoğunluğunu sınırlar)
  const sakla = m(d, 'siparis_saklama_gun');
  if (d.gun % m(d, 'temizlik_periyot_gun') === 0) d.siparisler = d.siparisler.filter((s) => !((s.durum === 'kapandi' || s.durum === 'iptal' || s.durum === 'kayip') && d.gun - s.gun > sakla));
}

function iadeIsle(d: Dunya, s: Siparis, u: Urun, rap: GunRapor): void {
  const k = kart(d, u.kartId);
  const adet = Math.min(s.iadeAdet, s.birim);
  const brut = Math.round(s.birimFiyat * adet);
  const { net, kdv } = netKdv(d, brut, s.kdv);
  const al = d.para.alacaklar.find((x) => x.siparisNo === s.no);
  const kanalTip = kanalCfg(d)[s.kanal].tip;
  const komGeri = kanalTip === 'pazaryeri' ? 1 : yontemler(d)[s.odeme].iade_komisyon_geri;
  if (al) {
    const oncekiKurus = al.kurus;
    const f = oncekiKurus > 0 ? Math.min(1, brut / oncekiKurus) : 1;
    fis(d, `İade (#${s.no})`, [B('610', net), B('391', kdv), AL('120', brut)]);
    al.kurus -= brut; al.komisyonNet = Math.round(al.komisyonNet * (1 - f)); al.komisyonKdv = Math.round(al.komisyonKdv * (1 - f)); al.stopaj = Math.round(al.stopaj * (1 - f));
    if (al.kurus <= 0) d.para.alacaklar.splice(d.para.alacaklar.indexOf(al), 1);
  } else {
    const toplam = s.birimFiyat * s.birim + s.musteriKargo;
    const kom = komisyonHesapla(d, s, k, brut, toplam);
    const geriNet = Math.round(kom.net * komGeri * (brut / Math.max(1, s.birimFiyat * s.birim))), geriKdv = Math.round(kom.kdv * komGeri * (brut / Math.max(1, s.birimFiyat * s.birim)));
    fis(d, `İade, ödeme sonrası (#${s.no})`, [B('610', net), B('391', kdv), AL('102', brut - geriNet - geriKdv), ...(geriNet ? [AL('760', geriNet)] : []), ...(geriKdv ? [AL('191', geriKdv)] : [])]);
    bankaDegis(d, -(brut - geriNet - geriKdv));
  }
  rap.iadeAdet += adet; rap.iadeTutar += brut; d.istatistik.toplamIade += adet;
  d.magaza.vergiHazirlik.yilGelir -= net;
  if (k.tip === 'fiziksel') {
    const iadeKargo = Math.round((s.kargoMaliyet * adet / Math.max(1, s.birim)) * ay<number>(d, 'kargo.iade_kargo_carpani'));
    if (s.sorun !== 'kayip') rap.kargo += gider(d, '760', iadeKargo, `İade kargosu (#${s.no})`, 'g20');
    const satilabilir = s.sorun === 'yanlis' ? 1 : s.sorun === 'hasar' || s.dropship ? 0 : k.yeniden_satilabilir;
    const birimMaliyet = s.birim > 0 ? Math.round(s.maliyet / s.birim) : 0;
    const geri = Math.round(adet * satilabilir);
    if (geri > 0 && birimMaliyet > 0) {
      u.partiler.push({ adet: geri, maliyet: birimMaliyet, geldiGun: d.gun, sonKullanma: null, hatali: false, varyant: s.varyant });
      fis(d, `İade mal stoğa döndü (#${s.no})`, [B('153', geri * birimMaliyet), AL('620', geri * birimMaliyet)]);
    }
  }
  ac(d, 'iade', `${u.ad}: #${s.no} siparişinden ${adet} adet iade edildi (${s.sorun === 'yok' ? 'müşteri vazgeçti' : 'sorun: ' + s.sorun}).`, adet);
  s.iadeAdet = 0; s.iadeGun = -1;
}

// ---------------------------------------------------------------- itibar günlük adımı

export function itibarAdim(d: Dunya, rap: GunRapor): void {
  const it = ayBolum(d, 'itibar');
  // puan: pencere + yarı ömür ağırlığı
  const pencere = it.puan_penceresi_gun, yo = it.yeni_yorum_agirlik_yari_omur_gun;
  d.magaza.yorumlar = d.magaza.yorumlar.filter((y) => d.gun - y.gun <= pencere);
  let toplamAg = 0, toplamP = 0;
  for (const y of d.magaza.yorumlar) {
    const w = y.agirlik * (y.cevap && y.puan < m(d, 'olumsuz_yorum_esik') ? 1 - it.cevap_olumsuz_etki_azalma : 1) * us(0.5, (d.gun - y.gun) / yo);
    toplamAg += w; toplamP += w * y.puan;
  }
  const n0 = m(d, 'yorum_onsel_agirlik'), onsel = m(d, 'puansiz_puan');
  d.magaza.puan = (n0 * onsel + toplamP) / (n0 + toplamAg);
  // güven: yavaş yükselir, hızlı düşer
  const siparisVar = rap.siparis > 0;
  const ust = ay<number>(d, 'talep.guven_ust'), alt = ay<number>(d, 'talep.guven_alt');
  d.magaza.guven = sinirla(d.magaza.guven + (siparisVar ? it.guven_artis_gunluk : -it.guven_zayiflama_gunluk), alt, ust);
  if (siparisVar) d.pazar.marka = Math.min(ay<number>(d, 'pazarlama.marka.tavan'), d.pazar.marka + it.marka_birikim_gunluk);
  // pazaryeri performans cezası
  const kcfg = kanalCfg(d);
  for (const [c, kc] of sirali(kcfg)) {
    if (kc.tip !== 'pazaryeri') continue;
    const perf = d.magaza.performans[c]; if (!perf) continue;
    perf.gecikme *= m(d, 'performans_unutma'); perf.toplam *= m(d, 'performans_unutma');
    const cezaAnahtar = 'ceza:' + c;
    if ((d.kesinti[cezaAnahtar] ?? -1) >= d.gun) d.pazar.platformCarpan[c] = ay<number>(d, 'kanallar.pazaryeri_ceza_gorunurluk_carpani');
    else delete d.pazar.platformCarpan[c];
    if (perf.toplam >= m(d, 'performans_min_siparis') && (d.magaza.puan < kc.puan_esik || perf.gecikme / perf.toplam > kc.gecikme_esik) && !((d.kesinti[cezaAnahtar] ?? -1) >= d.gun)) {
      d.kesinti[cezaAnahtar] = d.gun + ay<number>(d, 'kanallar.pazaryeri_ceza_gun');
      d.pazar.platformCarpan[c] = ay<number>(d, 'kanallar.pazaryeri_ceza_gorunurluk_carpani');
      mesajEkle(d, 'platform', `${kc.ad}: performans uyarısı`, `Mağaza puanın veya teslimat başarın platformun eşiğinin altında kaldı. Ürünlerin ${ay<number>(d, 'kanallar.pazaryeri_ceza_gun')} gün boyunca daha az görünecek.`);
    }
  }
  rap.puan = d.magaza.puan; rap.guven = d.magaza.guven;
  void exp;
}
