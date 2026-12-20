// Dış ticaret ve lojistik (grup O): yol, navlun, sigorta, gümrük, belge, ardiye, el koyma.
import { AL, B, fis } from './muhasebe';
import { bankaDegis, gider, m, mesajEkle, rg, ay, enflasyonluKurus } from './yardim';
import { kart } from './talep';
import { varyantBol } from './stok';
import type { Dunya, GunRapor, Sevkiyat } from './tipler';

type Sonuc = { ok: boolean; mesaj: string };
interface Yol { ad: string; gecikme: number; gecikme_gun: [number, number]; agir_ariza: number; kayip: number; hasar: number; sure_gun: [number, number]; birim_navlun_kurus_kg: number }
interface Ulke { ad?: string; bekleme_gun: [number, number]; ek_vergi: number; belge_eksik: number; el_koyma: number }
const lj = <T>(d: Dunya, k: string): T => ay<T>(d, 'lojistik.' + k);
const para = (x: number): string => (x / 100).toLocaleString('tr-TR') + ' sanal TL';

export function ithalatVer(d: Dunya, urunId: string, adet: number, yol: string, ulke: string, sigorta: boolean, belgeTamam: boolean): Sonuc {
  const u = d.magaza.urunler[urunId]; if (!u) return { ok: false, mesaj: 'Ürün yok.' };
  const y = lj<Record<string, Yol>>(d, 'yollar')[yol]; const ul = lj<Record<string, Ulke>>(d, 'gumruk.ulkeler')[ulke];
  if (!y || !ul) return { ok: false, mesaj: 'Yol ya da ülke bilinmiyor.' };
  if (!Number.isInteger(adet) || adet <= 0) return { ok: false, mesaj: 'Adet pozitif tam sayı olmalı.' };
  const k = kart(d, u.kartId);
  if (k.tip !== 'fiziksel') return { ok: false, mesaj: 'Yalnız fiziksel ürün ithal edilebilir.' };
  const birim = Math.round(enflasyonluKurus(d, k.maliyet_kurus) * m(d, 'ithalat_fiyat_carpan'));
  const mal = birim * adet;
  if (mal < lj<number>(d, 'ithalat_min_sevkiyat_kurus')) return { ok: false, mesaj: `En düşük sevkiyat tutarı ${para(lj<number>(d, 'ithalat_min_sevkiyat_kurus'))}.` };
  const id = ++d.sayac.sevkiyat; const r = rg(d, 'ithalat', String(id));
  const navlun = Math.round(adet * k.agirlik_kg * y.birim_navlun_kurus_kg);
  const [pl, ph] = lj<[number, number]>(d, 'sigorta_prim_orani');
  const prim = sigorta ? Math.round(mal * r.aralik(pl, ph)) : 0;
  const musavir = lj<number>(d, 'musavir_gumruk_kurus');
  const sure = r.tam(y.sure_gun[0], y.sure_gun[1]);
  const gec = r.olasilik(y.gecikme) ? r.tam(y.gecikme_gun[0], y.gecikme_gun[1]) : 0;
  const kayip = r.olasilik(y.kayip); const ariza = r.olasilik(y.agir_ariza); const hasar = r.olasilik(y.hasar);
  const toplam = mal + navlun + prim + musavir;
  fis(d, `İthalat bedeli ve navlun (#${id})`, [B('153', toplam), AL('102', toplam)]); bankaDegis(d, -toplam);
  const s: Sevkiyat = {
    id, urun: urunId, adet, yol, ulke, baslangic: d.gun, varis: d.gun + sure + gec, maliyet: navlun + prim + musavir, sigorta,
    durum: 'yolda', gecikme: gec, belgeEksik: !belgeTamam && r.olasilik(ul.belge_eksik), tutar: mal, hasar: hasar ? 1 : 0,
    kayipAdet: kayip ? adet : ariza ? Math.round(adet * m(d, 'ithalat_ariza_kayip_orani')) : 0, gumrukBitis: -1, kayitliDeger: toplam,
  };
  d.sevkiyatlar.push(s);
  return { ok: true, mesaj: `Sevkiyat #${id} yola çıktı. Tahmini varış belli değil; ${y.ad} ile ${sure}-${y.sure_gun[1]} gün sürebilir. Ödenen: ${para(toplam)}.` };
}

function zararYaz(d: Dunya, s: Sevkiyat, adet: number, neden: string): void {
  if (adet <= 0) return;
  const deger = Math.round(s.kayitliDeger * adet / s.adet);
  fis(d, `İthalat zararı: ${neden} (#${s.id})`, [B('689', deger), AL('153', deger)]);
  if (s.sigorta && !rg(d, 'sigorta_odeme', String(s.id)).olasilik(lj<number>(d, 'sigorta_odememe_olasiligi'))) {
    const tazminat = Math.round(s.tutar * adet / s.adet);
    fis(d, `Sigorta tazminatı (#${s.id})`, [B('102', tazminat), AL('689', tazminat)]); bankaDegis(d, tazminat);
    mesajEkle(d, 'lojistik', `Sigorta ödemesi (#${s.id})`, `${neden}: ${para(tazminat)} tazminat ödendi.`);
  } else if (s.sigorta) mesajEkle(d, 'lojistik', `Sigorta ödemeyi reddetti (#${s.id})`, `${neden}: sigorta şirketi kapsam dışı sayarak ödemedi.`);
}

export function lojistikAdim(d: Dunya, rap: GunRapor): void {
  void rap;
  const ulkeler = lj<Record<string, Ulke>>(d, 'gumruk.ulkeler');
  for (const s of d.sevkiyatlar) {
    const r = rg(d, 'lojistik_gun', s.id + ':' + d.gun);
    if (s.durum === 'yolda' && d.gun >= s.varis) {
      if (s.kayipAdet >= s.adet) { s.durum = 'kayip'; zararYaz(d, s, s.adet, 'yolda kayboldu'); mesajEkle(d, 'lojistik', `Sevkiyat #${s.id} kayboldu`, 'Mal yolda kayboldu.'); continue; }
      const ul = ulkeler[s.ulke];
      s.durum = 'gumruk';
      const bekle = r.tam(ul.bekleme_gun[0], ul.bekleme_gun[1]);
      const ek = s.belgeEksik ? lj<number>(d, 'ithalat_belge_tamamlama_gun') * m(d, 'ithalat_belge_eksik_ek_gun_carpan') : 0;
      s.gumrukBitis = d.gun + bekle + ek;
      if (r.olasilik(ul.el_koyma)) { s.durum = 'alikonuldu'; zararYaz(d, s, s.adet, 'gümrükte el konuldu'); mesajEkle(d, 'lojistik', `Sevkiyat #${s.id} gümrükte el konuldu`, 'Mal gümrükte alıkonuldu ve teslim edilmedi.'); continue; }
      mesajEkle(d, 'lojistik', `Sevkiyat #${s.id} gümrüğe geldi`, s.belgeEksik ? 'Belge eksikliği nedeniyle işlem uzayabilir.' : 'Gümrük işlemi bekleniyor.');
    }
    if (s.durum === 'gumruk') {
      if (s.belgeEksik && d.gun < s.gumrukBitis) gider(d, '689', lj<number>(d, 'ardiye_gunluk_kurus'), `Ardiye ücreti (#${s.id})`, null);
      if (d.gun < s.gumrukBitis) continue;
      const u = d.magaza.urunler[s.urun]; const ul = ulkeler[s.ulke];
      const adet = s.adet - s.kayipAdet; const zarar = s.hasar ? Math.round(adet * m(d, 'ithalat_hasar_orani')) : 0;
      zararYaz(d, s, s.kayipAdet, 'ağır arıza'); zararYaz(d, s, zarar, 'hasar');
      const vergi = Math.round(s.tutar * ul.ek_vergi);
      const k = u ? kart(d, u.kartId) : null;
      const kdv = k ? Math.round((s.tutar + s.maliyet + vergi) * ay<Record<string, number>>(d, 'vergi.kdv')[k.kdv]) : 0;
      if (vergi + kdv > 0) { fis(d, `Gümrük vergisi (#${s.id})`, [B('153', vergi), B('191', kdv), AL('102', vergi + kdv)]); bankaDegis(d, -(vergi + kdv)); }
      const kalan = adet - zarar; s.durum = 'teslim';
      if (u && kalan > 0) {
        const deger = Math.round(s.kayitliDeger * kalan / s.adet) + vergi;
        for (const b of k ? varyantBol(k, kalan, 'tek') : [{ varyant: 'tek', adet: kalan }]) u.partiler.push({ adet: b.adet, maliyet: Math.round(deger / kalan), geldiGun: d.gun, sonKullanma: k && k.fire.raf_omru_gun ? d.gun + k.fire.raf_omru_gun : null, hatali: false, varyant: b.varyant });
      }
      mesajEkle(d, 'lojistik', `Sevkiyat #${s.id} teslim edildi`, `${kalan} adet depoya girdi. Gümrük vergisi ve KDV: ${para(vergi + kdv)}.`);
    }
  }
}
