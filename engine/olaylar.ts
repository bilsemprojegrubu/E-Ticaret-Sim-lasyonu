// Olay motoru (bölüm 11 kataloğu: config/olaylar.json). Etmen R, L, K, P, Q, M ve diğer gruplardaki olaylar.
// Kural: oyun kullanıcı yerine karar vermez. Olay olur, gelen kutusuna yazılır; seçenekler yalnızca kullanıcı cevap verirse işler.
// Seçeneklerin çoğu (örneğin "Fiyat artırmak") normal ekranlardan yapılır; burada yalnızca mekanik sonucu olanlar işler.
import { a } from './ayar';
import { rakipUret } from './dunya';
import { tarihD } from './tarih';
import { AL, B, fis } from './muhasebe';
import { ac, ay, bankaDegis, gider, m, mesajEkle, rg, yillikKurus } from './yardim';
import { stokDegeri } from './stok';
import type { Rng } from './rng';
import type { Dunya, GunRapor, Mesaj } from './tipler';

type Aralik = [number, number];
export interface OlayTanim {
  id: string; ad: string; grup: string; birim: string; siklik: number;
  etki: Record<string, number | Aralik | string>; secenekler: string[]; kosul?: string; sabit_ay?: number;
}
export interface OlayAyarDegeri { acik: boolean; sik: number; sid: number }

export const olayKatalogu = (d: Dunya): OlayTanim[] => a<OlayTanim[]>('olaylar.katalog', d.ayar.yama);

/** Bir olayın etkin ayarı: ön ayar (gerçekçi/olaysız/özel) ile olay başına ayar birleşir. */
export function olayAyari(d: Dunya, id: string): OlayAyarDegeri {
  const on = a<Record<string, { hepsi_acik: boolean; siklik_carpan: number; siddet_carpan: number }>>('olaylar.onayarlar', d.ayar.yama)[d.ayar.olayOnayar];
  if (d.ayar.olayOnayar === 'ozel') {
    const o = d.ayar.olaylar[id] ?? { acik: true, siklikCarpan: 1, siddetCarpan: 1 };
    return { acik: o.acik, sik: o.siklikCarpan * on.siklik_carpan, sid: o.siddetCarpan * on.siddet_carpan };
  }
  return { acik: on.hepsi_acik, sik: on.siklik_carpan, sid: on.siddet_carpan };
}

const BIRIMLER_DIGER = new Set(['sevkiyat', 'siparis', 'siparis_tedarik', 'iade', 'takvim', 'kosullu']);
/** Bu olayları başka bir etmen kendi modelinde üretir (kaynak: ilgili modül). Burada çift sayılmaz. */
export const BASKA_ETMENDE: Record<string, string> = {
  gemi_gecikme: 'lojistik.ts: ithalatVer (lojistik.json yol oranları)',
  gumruk_elkoyma: 'lojistik.ts: lojistikAdim (ülke el koyma oranı)',
  kargo_hasar_kayip: 'satis.ts: kargoHesabi (kargo.json oranları)',
  tedarikci_gecikme: 'dunya.ts: tedarikSiparisVer (tedarikçi güvenilirliği)',
  tedarikci_hatali_parti: 'dunya.ts: tedarikSiparisVer (tedarikçi hatalı parti oranı)',
  kampanya_gunu: 'talep.ts: takvim çarpanı',
  fazla_satis_iptali: 'satis.ts: stok eşzamanlama (anlık/günlük)',
  pazaryeri_ceza: 'satis.ts: pazaryeri performans cezası',
  kapida_red: 'satis.ts: kapıda ödeme reddi',
  beden_iade_dalgasi: 'satis.ts: iade planı (iade_carpan olayı burada üretilir)',
  makro_degisim: 'dis.ts: enflasyon ve kur yürüyüşü',
  kullanici_hastalik: 'insan.ts: enerji ve uyku borcu',
};

function kvkkBelgeVar(d: Dunya): boolean { return d.belgeler.some((b) => b.tur === 'kvkk_aydinlatma'); }

/** Kişisel veri cezası: belge varsa indirim, her durumda son 365 günlük net satışa bağlı tavan. */
function kisiselVeriCezasi(d: Dunya, id: string, x: number): number {
  if (id !== 'kvkk_sikayeti' && id !== 'veri_sizintisi') return x;
  if (id === 'kvkk_sikayeti' && kvkkBelgeVar(d)) return 0; // aydınlatma yükümlülüğü yerine getirilmiş: ihlal yok
  const ind = kvkkBelgeVar(d) ? x * m(d, 'kvkk_belge_ceza_carpan') : x;
  const yillik = d.gunluk.slice(-365).reduce((s, g) => s + g.netSatis, 0);
  const tavan = Math.max(yillikKurus(d, m(d, 'ceza_taban_kurus')), yillik * m(d, 'ceza_tavan_ciro_orani'));
  return Math.round(Math.min(ind, tavan));
}

function kosulTamam(d: Dunya, t: OlayTanim): boolean {
  switch (t.kosul) {
    case undefined: return true;
    case 'fenomen_anlasmasi': return Boolean(d.pazar.fenomen && d.pazar.fenomen.bitis >= d.gun);
    case 'musteri_verisi': return Boolean(d.magaza.kanallar['kendi_site']?.acik) && Object.values(d.magaza.urunler).some((u) => u.kanallar.includes('kendi_site'));
    case 'ortak_var': return d.magaza.ortakVar;
    case 'buyuk_magaza': return d.istatistik.toplamCiro >= m(d, 'buyuk_magaza_esik_kurus');
    default: return false;
  }
}

/** Etki değerlerini çek. Şiddet çarpanı: *_carpan değerleri 1 çevresinde, para ve oran değerleri doğrusal ölçeklenir; süre ölçeklenmez. */
function etkiCek(r: Rng, t: OlayTanim, sid: number): Record<string, number> {
  const e: Record<string, number> = {};
  for (const [k, v] of Object.entries(t.etki)) {
    if (typeof v === 'string') continue;
    let x = Array.isArray(v) ? r.aralik(v[0], v[1]) : v;
    if (k.endsWith('_carpan')) x = 1 + (x - 1) * sid;
    else if (k.endsWith('_gun') || k.endsWith('_olasiligi') || k === 'hisse' || k === 'ucret_artis') x = k.endsWith('_gun') ? Math.max(1, Math.round(x)) : x;
    else x *= sid;
    e[k] = x;
  }
  return e;
}

function etkiMetni(e: Record<string, number>): string {
  const p: string[] = [];
  for (const [k, x] of Object.entries(e)) {
    if (k === 'sure_gun') continue;
    if (k.endsWith('_carpan')) p.push(`${k.replace(/_/g, ' ')}: ×${x.toFixed(2)}`);
    else if (k.endsWith('_kurus')) p.push(`${k.replace(/_kurus$/, '').replace(/_/g, ' ')}: ${(Math.round(x) / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} sanal TL`);
    else p.push(`${k.replace(/_/g, ' ')}: ${Number.isInteger(x) ? x : x.toFixed(2)}`);
  }
  if (e.sure_gun) p.push(`süre: ${e.sure_gun} gün`);
  return p.join('; ');
}

const oyuncuUrunleri = (d: Dunya) => Object.values(d.magaza.urunler).filter((u) => u.aktif).sort((x, y) => (x.id < y.id ? -1 : 1));
const acikKanallar = (d: Dunya, tip?: string) => Object.values(d.magaza.kanallar).filter((k) => k.acik && (!tip || ay<Record<string, { tip: string }>>(d, 'kanallar.kanallar')[k.id].tip === tip)).sort((x, y) => (x.id < y.id ? -1 : 1));

interface Baglam { calisanId?: number }

/** Çekilmiş bir olayı dünyaya işler. Etkiyi uygular, gelen kutusuna yazar, açıklama günlüğüne ekler. */
export function olayUygula(d: Dunya, t: OlayTanim, e: Record<string, number>, r: Rng, bag: Baglam = {}): boolean {
  const sure = e.sure_gun ?? 0; const bitis = d.gun + Math.max(sure, 0);
  const aktifEtki: Record<string, number> = {};
  let urunKart: string | undefined; let kanal: string | undefined; let yazi = '';
  const urunler = oyuncuUrunleri(d);
  const kartlar = [...new Set(urunler.map((u) => u.kartId))];
  const UR = ['viral', 'taklit_urun', 'buyuk_oyuncu_baski', 'urun_geri_cagirma', 'rakip_fiyat_kirar', 'yeni_rakip'];
  if (UR.includes(t.id)) {
    if (!kartlar.length) return false; // oyuncunun ürünü yoksa etkilenecek bir şey yok
    urunKart = kartlar[r.tam(0, kartlar.length - 1)];
  }
  const zararAl = (tutar: number, aciklama: string) => { if (tutar > 0) gider(d, '689', Math.round(tutar), aciklama, null); };
  for (const [k, x] of Object.entries(e)) {
    switch (k) {
      case 'sure_gun': break;
      case 'talep_carpan':
        if (t.id === 'viral' && urunKart) d.pazar.viral[urunKart] = { bitis, carpan: x };
        else aktifEtki[k] = x;
        break;
      case 'tbm_carpan': case 'iade_carpan': case 'fiyat_tavan_carpan': case 'komisyon_ek': aktifEtki[k] = x; break;
      case 'guven_dusus': d.magaza.guven = Math.max(ay<number>(d, 'talep.guven_alt'), d.magaza.guven - x); break;
      case 'marka_zarar': d.pazar.marka = Math.max(0, d.pazar.marka - x); break;
      case 'puan_dusus': {
        const n = Math.max(1, Math.round(x * m(d, 'sahte_yorum_olcek')));
        for (let i = 0; i < n; i++) d.magaza.yorumlar.push({ gun: d.gun, puan: 1, agirlik: 1, urun: urunler[0]?.id ?? '', cevap: false });
        break;
      }
      case 'navlun_carpan': d.pazar.navlun = { bitis, carpan: x }; break;
      case 'kargo_maliyet_carpan': d.pazar.kargoZam = { bitis, maliyet: x, sure: e.kargo_sure_ek_gun ?? 0 }; break;
      case 'kargo_sure_ek_gun': break;
      case 'seo_carpan': d.pazar.seo = Math.max(0, d.pazar.seo * x); break;
      case 'satis_durur_gun': {
        const gun = Math.max(1, Math.ceil(x));
        let hedef: string[];
        if (t.id === 'hesap_askiya') { const ks = acikKanallar(d, 'pazaryeri'); if (!ks.length) return false; hedef = [ks[r.tam(0, ks.length - 1)].id]; kanal = hedef[0]; const kn = d.magaza.kanallar[kanal]; kn.askida = Math.max(kn.askida, d.gun + gun); }
        else if (t.id === 'site_cokme') hedef = acikKanallar(d, 'kendi').map((c) => c.id);
        else hedef = acikKanallar(d).map((c) => c.id);
        for (const c of hedef) d.yokSatisBitis[c] = Math.max(d.yokSatisBitis[c] ?? -1, d.gun + gun - 1);
        break;
      }
      case 'kart_tahsilat_durur_gun': for (const c of acikKanallar(d, 'kendi')) d.yokSatisBitis[c.id] = Math.max(d.yokSatisBitis[c.id] ?? -1, d.gun + Math.max(1, Math.ceil(x)) - 1); break;
      case 'bekleyen_kaybolma': break; // kart ödemesi anında alındığı için bekleyen işlem tutulmaz; SORULAR.md
      case 'rakip_fiyat_carpan':
        for (const rk of d.pazar.rakipler) if (rk.aktif && rk.urun === urunKart) rk.fiyat = Math.round(rk.fiyat * x);
        break;
      case 'yeni_rakip': rakipUret(d, urunKart as string, 1); break;
      case 'stok_kaybi_orani': {
        let kayip = 0;
        for (const u of urunler) for (const p of u.partiler) { const n = Math.floor(p.adet * x); p.adet -= n; kayip += n * p.maliyet; }
        for (const u of urunler) u.partiler = u.partiler.filter((p) => p.adet > 0);
        if (kayip > 0) { fis(d, `Depo yangını stok kaybı (${t.ad})`, [B('689', kayip), AL('153', kayip)]); }
        yazi += ` Yanan stok değeri: ${(kayip / 100).toLocaleString('tr-TR')} sanal TL.`;
        break;
      }
      case 'kapanma_gun': for (const c of acikKanallar(d)) d.yokSatisBitis[c.id] = Math.max(d.yokSatisBitis[c.id] ?? -1, d.gun + Math.ceil(x) - 1); break;
      case 'tedarik_durur_gun': {
        const ids = Object.keys(ay<Record<string, unknown>>(d, 'tedarik.profiller')).sort();
        const tid = ids[r.tam(0, ids.length - 1)];
        d.kesinti['tedarik:' + tid] = d.gun + Math.ceil(x) - 1;
        yazi += ` Etkilenen tedarikçi: ${tid}.`;
        break;
      }
      case 'tedarik_gecikme_gun': for (const s of d.tedarik) if (s.durum === 'yolda') s.gelisGun += Math.round(x); break;
      case 'gecikme_gun': break; // sevkiyat olayları lojistik.ts'te işlenir
      case 'maliyet_carpan': d.pazar.tedarikZam *= x; break;
      case 'kur_degisim': d.pazar.kurSoku = { bitis, hedef: d.pazar.kur * (1 + x) }; break;
      case 'bloke_gun': d.para.bloke = { bitis: d.gun + Math.ceil(x) }; break;
      case 'limit_dusus': break; // kredi limiti sabit tutulur; SORULAR.md
      case 'ceza_kurus': zararAl(kisiselVeriCezasi(d, t.id, yillikKurus(d, x)), `${t.ad}: idari para cezası`); break;
      case 'dava_olasiligi': if (r.olasilik(x)) d.kesinti['dava_tetik'] = d.gun; break;
      case 'ucret_artis': for (const c of d.calisanlar) if (c.aktif) c.maas = Math.round(c.maas * (1 + x)); break;
      case 'yok_gun': {
        const c = d.calisanlar.find((z) => z.id === bag.calisanId); if (!c) return false;
        c.yokBitis = d.gun + Math.ceil(x) - 1;
        if (r.olasilik(e.istifa_olasiligi ?? 0)) { c.aktif = false; yazi += ` ${c.ad} işten ayrıldı.`; }
        break;
      }
      case 'istifa_olasiligi': break;
      case 'zarar_kurus': zararAl(x, `${t.ad}: çalışan kaynaklı zarar`); break;
      case 'kapasite_dusus': d.insan.enerji = Math.max(0, d.insan.enerji * (1 - x)); d.insan.hasta = bitis; break;
      case 'karar_kilit_gun': aktifEtki['karar_kilit'] = 1; break;
      case 'maliyet_birim_carpan': break; // geri çağırmada imha seçeneği işler
      case 'sermaye_kurus': case 'hisse': case 'deger_katsayi_aylik_ciro': case 'denetim': case 'gelen_kutusu': case 'zarar': case 'para_geri': case 'alikonma': case 'mal_kaybi': case 'hatali': case 'hasar': case 'veri_kaybi':
      case 'kdv_degisim_olasiligi': case 'makro': case 'dava_turu': break;
      default: break;
    }
  }
  if (Object.keys(aktifEtki).length) d.pazar.aktifOlaylar.push({ id: t.id, ad: t.ad, baslangic: d.gun, bitis, etki: aktifEtki, urun: urunKart, kanal });
  const sonGun = d.gun + (e.sure_gun && t.id !== 'viral' ? Math.round(e.sure_gun) : m(d, 'olay_mesaj_sure_gun'));
  mesajEkle(d, 'olay', t.ad, `${t.ad}. ${etkiMetni(e)}.${yazi}`, { sonGun, eylem: t.id, veri: { secenekler: t.secenekler, etki: e, cevaplandi: false, kart: urunKart ?? null } });
  ac(d, 'olay', `${t.ad} oldu. ${etkiMetni(e)}`);
  return true;
}

/** Gün başı: süresi biten olayları temizle, yıllık/aylık/çalışan başına olayları çek, süresi dolan mesajları kapat. */
export function olaylarBasla(d: Dunya, rap: GunRapor): void {
  d.pazar.aktifOlaylar = d.pazar.aktifOlaylar.filter((o) => o.bitis >= d.gun);
  mesajSurePuan(d);
  const tarih = tarihD(d);
  const yil = m(d, 'yil_gun'); const ayG = m(d, 'ay_gun');
  for (const t of olayKatalogu(d)) {
    if (BIRIMLER_DIGER.has(t.birim)) continue;
    const ayr = olayAyari(d, t.id);
    if (!ayr.acik || ayr.sik <= 0 || !kosulTamam(d, t)) continue;
    const r = rg(d, 'olay', t.id);
    const dene = (p: number, bag: Baglam = {}): void => {
      if (!r.olasilik(Math.min(p, 1))) return;
      const e = etkiCek(rg(d, 'olay_etki', t.id + (bag.calisanId ?? '')), t, ayr.sid);
      if (olayUygula(d, t, e, rg(d, 'olay_hedef', t.id + (bag.calisanId ?? '')), bag)) rap.olaylar.push(t.ad);
    };
    if (t.sabit_ay !== undefined) { if (tarih.ay === t.sabit_ay && tarih.gun === 1) dene(t.siklik * ayr.sik); continue; }
    if (t.birim === 'calisan_yillik') { for (const c of d.calisanlar.filter((z) => z.aktif && z.yokBitis < d.gun).sort((x, y) => x.id - y.id)) dene((t.siklik * ayr.sik) / yil, { calisanId: c.id }); continue; }
    dene((t.siklik * ayr.sik) / (t.birim === 'aylik' ? ayG : yil));
  }
}

/** Gün sonu: sipariş ve iade başına olaylar (dolandırıcılık, chargeback, iade dolandırıcılığı, tüketici şikayeti). */
export function olaylarSonra(d: Dunya, rap: GunRapor): void {
  const yeniSiparis = rap.siparis; const iade = rap.iadeAdet;
  if (yeniSiparis <= 0 && iade <= 0) return;
  for (const t of olayKatalogu(d)) {
    if (t.birim !== 'siparis' && t.birim !== 'iade') continue;
    if (BASKA_ETMENDE[t.id]) continue;
    const ayr = olayAyari(d, t.id);
    if (!ayr.acik || ayr.sik <= 0) continue;
    const n = t.birim === 'siparis' ? yeniSiparis : iade;
    const r = rg(d, 'olay', t.id);
    const k = r.binom(n, Math.min(1, t.siklik * ayr.sik));
    if (k <= 0) continue;
    const ortSiparis = yeniSiparis > 0 ? rap.ciro / yeniSiparis : 0;
    switch (t.id) {
      case 'dolandiricilik': case 'chargeback': case 'iade_dolandiriciligi': {
        const tutar = Math.round(k * (t.birim === 'iade' ? rap.iadeTutar / Math.max(1, iade) : ortSiparis) * ayr.sid);
        if (tutar > 0) gider(d, '689', tutar, `${t.ad} (${k} adet)`, null);
        mesajEkle(d, 'olay', t.ad, `${k} işlemde ${t.ad.toLowerCase()} oldu. Zarar: ${(tutar / 100).toLocaleString('tr-TR')} sanal TL.`, { eylem: t.id, sonGun: d.gun + m(d, 'olay_mesaj_sure_gun'), veri: { secenekler: t.secenekler, cevaplandi: false } });
        break;
      }
      case 'tuketici_sikayet': d.kesinti['dava_tetik'] = d.gun; d.kesinti['dava_hakem'] = d.gun; mesajEkle(d, 'olay', t.ad, `${k} müşteri tüketici hakem heyetine başvurdu.`, { eylem: t.id, sonGun: d.gun + m(d, 'olay_mesaj_sure_gun'), veri: { secenekler: t.secenekler, cevaplandi: false } }); break;
      default: break;
    }
    ac(d, 'olay', `${t.ad}: ${k} adet.`, k);
    rap.olaylar.push(t.ad);
  }
}

/** Başka modüllerin (lojistik) birim başına olay çekmesi için: olay kapalıysa veya gelmediyse null. */
export function olayCek(d: Dunya, id: string, anahtar: string): Record<string, number> | null {
  const t = olayKatalogu(d).find((x) => x.id === id); if (!t) return null;
  const ayr = olayAyari(d, id);
  if (!ayr.acik || ayr.sik <= 0) return null;
  const r = rg(d, 'olay_birim', id + ':' + anahtar);
  if (!r.olasilik(Math.min(1, t.siklik * ayr.sik))) return null;
  return etkiCek(rg(d, 'olay_birim_etki', id + ':' + anahtar), t, ayr.sid);
}

/** Süresi geçen cevaplanmamış mesajları kapatır; vergi dairesi yazısına cevapsızlık ceza getirir. */
function mesajSurePuan(d: Dunya): void {
  for (const ms of d.gelenKutusu) {
    const v = ms.veri as { cevaplandi?: boolean; sureDoldu?: boolean } | undefined;
    if (!ms.eylem || !v || v.cevaplandi || v.sureDoldu || ms.sonGun === null || ms.sonGun >= d.gun) continue;
    v.sureDoldu = true;
    if (ms.eylem === 'vergi_dairesi_yazisi') {
      gider(d, '689', m(d, 'yazi_gec_cevap_ceza_kurus'), 'Vergi dairesi yazısına cevap verilmedi: idari ceza', null);
      mesajEkle(d, 'olay', 'Yazıya cevap verilmedi', 'Vergi dairesi yazısına süresinde cevap verilmedi; idari ceza kesildi.', {});
    }
  }
}

/** Gelen kutusu cevabı (komut: mesajCevap). Kullanıcı seçmedikçe hiçbir şey olmaz. */
export function olayCevap(d: Dunya, ms: Mesaj, secim: string): { ok: boolean; mesaj: string } {
  const v = ms.veri as { secenekler?: string[]; etki?: Record<string, number>; cevaplandi?: boolean; sureDoldu?: boolean; kart?: string | null } | undefined;
  if (!ms.eylem || !v || !v.secenekler) return { ok: false, mesaj: 'Bu mesaj cevap beklemiyor.' };
  if (v.cevaplandi) return { ok: false, mesaj: 'Bu mesaja zaten cevap verdin.' };
  if (v.sureDoldu) return { ok: false, mesaj: 'Cevap süresi geçti.' };
  if (!v.secenekler.includes(secim)) return { ok: false, mesaj: 'Böyle bir seçenek yok.' };
  v.cevaplandi = true; ms.okundu = true;
  const e = v.etki ?? {};
  const r = rg(d, 'olay_cevap', String(ms.no));
  let sonuc = `Seçimin kaydedildi: ${secim}. Bunun etkisini ilgili ekranlardan (fiyat, tedarik, reklam) sen uygularsın.`;
  const teklifAl = (deger: number, ad: string, kabul: boolean): void => {
    if (!kabul) return;
    fis(d, ad, [B('102', deger), AL('500', deger)]); bankaDegis(d, deger);
  };
  switch (ms.eylem) {
    case 'yatirimci_teklifi': {
      let deger = e.sermaye_kurus ?? 0;
      if (secim === 'Pazarlık') { if (r.olasilik(m(d, 'pazarlik_basari'))) { deger = Math.round(deger * (1 + m(d, 'pazarlik_ek'))); sonuc = 'Pazarlık işe yaradı.'; } else { sonuc = 'Pazarlık tutmadı, yatırımcı çekildi.'; break; } }
      if (secim === 'Ret') { sonuc = 'Teklifi reddettin.'; break; }
      teklifAl(deger, 'Yatırımcı sermayesi', true); d.magaza.ortakVar = true;
      sonuc = `${(deger / 100).toLocaleString('tr-TR')} sanal TL sermaye bankaya girdi; yatırımcı ortak oldu (hisse ${(100 * (e.hisse ?? 0)).toFixed(0)}%).`;
      break;
    }
    case 'satin_alma_teklifi': {
      let deger = Math.round((e.deger_katsayi_aylik_ciro ?? 0) * (d.gunluk.slice(-30).reduce((s, g) => s + g.netSatis, 0)));
      if (secim === 'Ret') { sonuc = 'Teklifi reddettin.'; break; }
      if (secim === 'Pazarlık') { if (r.olasilik(m(d, 'pazarlik_basari'))) deger = Math.round(deger * (1 + m(d, 'pazarlik_ek'))); else { sonuc = 'Pazarlık tutmadı, alıcı çekildi.'; break; } }
      const stok = stokDegeri(d);
      for (const u of Object.values(d.magaza.urunler)) { u.partiler = []; u.aktif = false; }
      for (const c of Object.values(d.magaza.kanallar)) c.acik = false;
      if (stok > 0) fis(d, 'Satış devrinde stok çıkışı', [B('689', stok), AL('153', stok)]);
      fis(d, 'İşletme satışı geliri', [B('102', deger), AL('570', deger)]); bankaDegis(d, deger);
      sonuc = `İşletmeyi sattın: ${(deger / 100).toLocaleString('tr-TR')} sanal TL bankaya girdi. Ürünler ve kanallar kapandı; oyun devam eder, yeniden ürün ekleyebilirsin.`;
      break;
    }
    case 'vergi_denetimi': {
      const ceza = Math.round(d.magaza.vergiHazirlik.yilGelir * m(d, 'denetim_ceza_oran'));
      const c = secim === 'Belgeleri sunmak' ? Math.round(ceza * m(d, 'denetim_belge_carpan')) : (r.olasilik(m(d, 'pazarlik_basari')) ? 0 : Math.round(ceza * (1 + m(d, 'pazarlik_ek'))));
      if (c > 0) gider(d, '689', c, 'Vergi denetimi cezası', null);
      sonuc = c > 0 ? `Denetim sonucu ${(c / 100).toLocaleString('tr-TR')} sanal TL ceza çıktı.` : 'İtirazın kabul edildi, ceza çıkmadı.';
      break;
    }
    case 'urun_geri_cagirma':
      if (secim === 'Geri çağırmak' || secim.toLowerCase().includes('imha')) { /* kullanıcı imhayı stok ekranından yapar */ }
      break;
    default: break;
  }
  mesajEkle(d, 'olay', `${ms.baslik}: cevap`, sonuc, {});
  return { ok: true, mesaj: sonuc };
}

/** Koşula bağlı olayı başka bir etmen tetikler (örnek: uyku borcu → kullanıcı hastalığı). Ön ayardan etkilenmez: sonuçtur, rastgele olay değildir. */
export function olayTetikle(d: Dunya, id: string, rap?: GunRapor): void {
  const t = olayKatalogu(d).find((x) => x.id === id); if (!t) return;
  const e = etkiCek(rg(d, 'olay_etki', t.id + ':tetik'), t, 1);
  if (olayUygula(d, t, e, rg(d, 'olay_hedef', t.id + ':tetik')) && rap) rap.olaylar.push(t.ad);
}
