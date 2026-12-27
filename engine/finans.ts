// Para hareketleri: tahsilat, borç ödeme, sabit giderler, kredi, faiz, vergiler ve yıl sonu kapanışı.
// Bölüm 10.3. Hesap bakiyesi eksiye düşerse oyun hiçbir şey yapmaz; yalnızca banka faiz keser ve ödemeler başarısız olur.
import { AL, B, bakiye, fis } from './muhasebe';
import { tarihD } from './tarih';
import { stokDegeri } from './stok';
import { ac, ay, bankaDegis, enflasyonluKurus, gider, m, mesajEkle, yillikKurus } from './yardim';
import type { Borc, Dunya, GunRapor } from './tipler';
import type { Kurus } from './para';

const HESAP_BORC: Record<Borc['tur'], string> = { tedarik: '320', vergi: '360', diger: '335' };

function satir(hesap: string, tutar: Kurus, borcTarafi: boolean) {
  return borcTarafi ? B(hesap, tutar) : AL(hesap, tutar);
}

/** Vadesi gelen tahsilatlar: pazaryeri komisyonu, hizmet bedeli ve stopaj düşülerek bankaya yatar. */
function tahsilatlar(d: Dunya, rap: GunRapor): void {
  if (d.para.bloke && d.para.bloke.bitis > d.gun) return; // ödeme bloke (olay ya da dava)
  const kalan: typeof d.para.alacaklar = [];
  for (const al of d.para.alacaklar) {
    if (al.gun > d.gun) { kalan.push(al); continue; }
    const kesinti = al.komisyonNet + al.komisyonKdv + al.stopaj;
    const net = al.kurus - kesinti;
    const satirlar = [
      ...(al.komisyonNet ? [B('760', al.komisyonNet)] : []),
      ...(al.komisyonKdv ? [B('191', al.komisyonKdv)] : []),
      ...(al.stopaj ? [B('193', al.stopaj)] : []),
      satir('102', Math.abs(net), net > 0),
      AL(al.hesap, al.kurus),
    ];
    fis(d, `Tahsilat (${al.kanal}, sipariş #${al.siparisNo})`, satirlar);
    bankaDegis(d, net);
    rap.komisyon += al.komisyonNet;
  }
  d.para.alacaklar = kalan;
}

/** Vadesi gelen borçlar. Para yetmezse ödenmez, günlük gecikme faizi işler. */
function borclar(d: Dunya, rap: GunRapor): void {
  const oran = ay<number>(d, 'vergi.gecikme_faizi_aylik') / m(d, 'ay_gun');
  const kalan: Borc[] = [];
  for (const b of d.para.borclar) {
    if (b.gun > d.gun) { kalan.push(b); continue; }
    if (d.para.banka >= b.kurus) {
      fis(d, `Borç ödemesi: ${b.aciklama}`, [B(HESAP_BORC[b.tur], b.kurus), AL('102', b.kurus)]);
      bankaDegis(d, -b.kurus);
      if (b.tur === 'vergi') rap.vergiOdeme += b.kurus;
      continue;
    }
    const faiz = Math.round(b.kurus * oran);
    if (faiz > 0) {
      fis(d, `Gecikme faizi: ${b.aciklama}`, [B('780', faiz), AL(HESAP_BORC[b.tur], faiz)]);
      b.kurus += faiz;
      rap.faiz += faiz;
    }
    kalan.push(b);
  }
  d.para.borclar = kalan;
}

function borcEkle(d: Dunya, kurus: Kurus, gun: number, kime: string, aciklama: string, tur: Borc['tur']): void {
  if (kurus > 0) d.para.borclar.push({ gun, kurus, kime, aciklama, tur });
}

/** Ayın ilk günü: kira, kanal bakımı, yazılım, muhasebeci, SGK, maaşlar. */
function aylikSabit(d: Dunya, rap: GunRapor): void {
  let net = 0;
  if (d.magaza.depoKiralik) net += gider(d, '770', enflasyonluKurus(d, ay<number>(d, 'tedarik.depo_kira_aylik_kurus')), 'Depo kirası');
  const kanallar = ay<Record<string, { tip: string; aylik_bakim_kurus: number }>>(d, 'kanallar.kanallar');
  for (const [id, kn] of Object.entries(d.magaza.kanallar)) {
    if (!kn.acik || kn.askida > d.gun) continue;
    const c = kanallar[id];
    if (c.aylik_bakim_kurus) net += gider(d, '760', enflasyonluKurus(d, c.aylik_bakim_kurus), `Kanal aylık bakım: ${id}`);
  }
  if (d.magaza.kuruldu || Object.values(d.magaza.kanallar).some((k) => k.acik)) {
    net += gider(d, '770', enflasyonluKurus(d, ay<number>(d, 'kanallar.yazilim_abonelik_kurus')), 'Mağaza yazılımı');
  }
  if (d.magaza.kuruldu) {
    const ucret = d.magaza.yapi === 'limited' ? ay<number>(d, 'vergi.muhasebeci_aylik_kurus') : ay<number>(d, 'vergi.muhasebeci_sahis_aylik_kurus');
    net += gider(d, '770', yillikKurus(d, ucret), 'Mali müşavir ücreti');
  }
  if (d.magaza.kuruldu) net += gider(d, '770', yillikKurus(d, ay<number>(d, 'vergi.sahis_sgk_aylik_kurus')), 'SGK (Bağ-Kur) primi', null);
  rap.sabitGider += net;
  // Maaşlar: tahakkuk bugün, ödeme birkaç gün sonra.
  for (const c of d.calisanlar) {
    if (!c.aktif) continue;
    // Maaş net yazılır; işverenin maliyeti brüt ücret + işveren payıdır.
    const brut = Math.round(c.maas / (1 - ay<number>(d, 'vergi.isci_kesinti_orani')));
    const ucret = brut + Math.round(brut * ay<number>(d, 'vergi.isveren_sgk_orani')) + Math.round((c.maas * c.mesaiSaat * ay<number>(d, 'insan.fazla_mesai_ucret_carpan')) / (m(d, 'ay_gun') * ay<number>(d, 'insan.calisan_is_saati')));
    fis(d, `Maaş tahakkuku: ${c.ad}`, [B('770', ucret), AL('335', ucret)]);
    borcEkle(d, ucret, d.gun + m(d, 'maas_odeme_gun'), c.ad, `Maaş: ${c.ad}`, 'diger');
    rap.personel += ucret;
  }
}

/** Her gün: stok taşıma ve sigorta, alan adı yenileme. */
function gunlukGider(d: Dunya, rap: GunRapor): void {
  const deger = stokDegeri(d);
  if (deger > 0) {
    const tasima = Math.round(deger * ay<number>(d, 'tedarik.stok_tasima_gunluk_orani'));
    const sigorta = Math.round((deger * ay<number>(d, 'tedarik.stok_sigorta_oran_yillik')) / m(d, 'yil_gun'));
    rap.sabitGider += gider(d, '770', tasima, 'Stok taşıma maliyeti', null) + gider(d, '770', sigorta, 'Stok sigortası', null);
  }
  const kanallar = ay<Record<string, { alan_adi_yillik_kurus: number }>>(d, 'kanallar.kanallar');
  for (const [id, kn] of Object.entries(d.magaza.kanallar)) {
    if (!kn.acik || kn.acilisGun < 0) continue;
    const gecen = d.gun - kn.acilisGun;
    if (gecen > 0 && gecen % m(d, 'yil_gun') === 0 && kanallar[id].alan_adi_yillik_kurus) {
      rap.sabitGider += gider(d, '770', enflasyonluKurus(d, kanallar[id].alan_adi_yillik_kurus), `Alan adı yenileme: ${id}`);
    }
  }
}

/** Kredi taksitleri: eşit anapara, kalan üzerinden faiz. */
function krediler(d: Dunya, rap: GunRapor): void {
  const kalanlar = [];
  for (const k of d.para.krediler) {
    if (k.sonrakiGun > d.gun || k.kalanTaksit <= 0) { kalanlar.push(k); continue; }
    const anapara = k.kalanTaksit === 1 ? k.kalan : Math.min(k.kalan, Math.round(k.anapara / k.taksitSayisi));
    const faiz = Math.round((k.kalan * k.faizYillik * k.taksitGun) / m(d, 'yil_gun'));
    fis(d, `Kredi taksiti (${k.id})`, [B('300', anapara), B('780', faiz), AL('102', anapara + faiz)]);
    bankaDegis(d, -(anapara + faiz));
    rap.faiz += faiz;
    k.kalan -= anapara; k.kalanTaksit -= 1; k.sonrakiGun = d.gun + k.taksitGun;
    if (k.kalan > 0 && k.kalanTaksit > 0) kalanlar.push(k);
  }
  d.para.krediler = kalanlar;
}

/** Eksi hesap faizi (bankaya borç) ve mevduat faizi. */
function bankaFaizi(d: Dunya, rap: GunRapor): void {
  const yil = m(d, 'yil_gun');
  if (d.para.banka < 0) {
    const faizliBorc = Math.min(-d.para.banka, ay<number>(d, 'ekonomi.eksi_hesap_faiz_tavani_kurus'));
    const f = Math.round((faizliBorc * ay<number>(d, 'ekonomi.eksi_hesap_faizi_yillik')) / yil);
    if (f > 0) { fis(d, 'Eksi hesap faizi', [B('780', f), AL('102', f)]); bankaDegis(d, -f); rap.faiz += f; }
  } else if (d.para.banka > 0) {
    const f = Math.round((d.para.banka * ay<number>(d, 'ekonomi.mevduat_faizi_yillik')) / yil);
    if (f > 0) { fis(d, 'Mevduat faizi', [B('102', f), AL('642', f)]); bankaDegis(d, f); }
  }
}

/** Yıl içi kâr tahmini: gelir (6xx alacak) - gider (6xx borç + 7xx). 691 hariç. */
function yilIciKar(d: Dunya): Kurus {
  let kar = 0;
  for (const [k, v] of Object.entries(d.muhasebe.bakiye)) {
    if (k === '691') continue;
    if (k[0] === '6' || k[0] === '7') kar += -v;
  }
  return kar;
}

function gelirVergisi(d: Dunya, kar: Kurus): Kurus {
  if (kar <= 0) return 0;
  if (d.magaza.yapi === 'limited') return Math.round(kar * ay<number>(d, 'vergi.kurumlar_vergisi'));
  const dilimler = ay<{ ust: number | null; oran: number }[]>(d, 'vergi.gelir_vergisi_dilimleri');
  let alt = 0, vergi = 0;
  for (const dl of dilimler) {
    const ust = dl.ust === null ? Number.POSITIVE_INFINITY : yillikKurus(d, dl.ust);
    if (kar > alt) vergi += (Math.min(kar, ust) - alt) * dl.oran;
    alt = ust;
  }
  return Math.round(vergi);
}

function kdvBeyan(d: Dunya, rap: GunRapor): void {
  const hesaplanan = -bakiye(d, '391');
  const indirilecek = bakiye(d, '191');
  const net = hesaplanan - indirilecek;
  if (hesaplanan === 0 && indirilecek === 0) return;
  if (net > 0) {
    const ay0 = tarihD(d);
    fis(d, `KDV beyannamesi (${ay0.yil}-${ay0.ay})`, [B('391', hesaplanan), AL('191', indirilecek), AL('360', net)]);
    borcEkle(d, net, d.gun + m(d, 'vergi_odeme_gun'), 'Vergi dairesi', 'KDV ödemesi', 'vergi');
    mesajEkle(d, 'vergi', 'KDV beyannamesi verildi', 'Bu ayın ödenecek KDV tutarı borçlara yazıldı.');
  } else if (net < 0) {
    // Devreden KDV: indirilecek KDV bakiyede kalır, hesaplanan sıfırlanır.
    fis(d, 'KDV devri', [B('391', hesaplanan), AL('191', hesaplanan)]);
  }
  void rap;
}

function geciciVergi(d: Dunya): void {
  const t = tarihD(d);
  const donem = ay<number>(d, 'vergi.gecici_vergi_donem_ay');
  if (t.gun !== m(d, 'gecici_vergi_gun') || t.ay < m(d, 'gecici_vergi_ilk_ay') || (t.ay - m(d, 'gecici_vergi_ilk_ay')) % donem !== 0) return;
  const kar = yilIciKar(d);
  const toplam = gelirVergisi(d, kar);
  const onceki = d.magaza.vergiHazirlik.geciciOdenen;
  const tutar = Math.max(0, toplam - onceki);
  if (tutar <= 0) return;
  fis(d, 'Geçici vergi tahakkuku', [B('193', tutar), AL('360', tutar)]);
  borcEkle(d, tutar, d.gun + m(d, 'vergi_odeme_gun'), 'Vergi dairesi', 'Geçici vergi', 'vergi');
  d.magaza.vergiHazirlik.geciciOdenen += tutar;
  mesajEkle(d, 'vergi', 'Geçici vergi', 'Dönem kârı üzerinden geçici vergi borçlara yazıldı.');
}

/** 1 Ocak: önceki yıl kâr/zarar kapanır, vergi tahakkuk eder. */
function yilSonu(d: Dunya): void {
  const t = tarihD(d);
  if (t.ay !== 1 || t.gun !== 1 || d.gun === 0) return;
  const kar = yilIciKar(d);
  const vergi = gelirVergisi(d, kar);
  const pesin = d.magaza.vergiHazirlik.geciciOdenen;
  if (vergi > 0) {
    fis(d, 'Yıllık vergi gideri', [B('691', vergi), AL('360', vergi)]);
    const fark = vergi - pesin;
    if (fark > 0) {
      fis(d, 'Ödenen geçici vergi mahsubu', [B('360', pesin), AL('193', pesin)]);
      borcEkle(d, fark, d.gun + m(d, 'kapanis_vergi_gun'), 'Vergi dairesi', 'Yıllık gelir/kurumlar vergisi', 'vergi');
    } else {
      fis(d, 'Ödenen geçici vergi mahsubu', [B('360', vergi), AL('193', vergi)]);
    }
  }
  // 6xx, 7xx ve 691 hesapları 570 (geçmiş yıl kârları) hesabına kapanır.
  const satirlar = [];
  let net = 0;
  for (const [k, v] of Object.entries(d.muhasebe.bakiye)) {
    if ((k[0] === '6' || k[0] === '7') && v !== 0) { satirlar.push(v > 0 ? AL(k, v) : B(k, -v)); net += v; }
  }
  if (satirlar.length) {
    satirlar.push(net > 0 ? B('570', net) : AL('570', -net));
    fis(d, 'Yıl sonu kapanışı', satirlar);
  }
  d.pazar.yilIndeks = d.pazar.enflasyonIndeks; // yeni yılın yasal tutarları
  d.muhasebe.yilBasiKar = -net;
  d.magaza.vergiHazirlik = { ...d.magaza.vergiHazirlik, yilGelir: 0, yilGider: 0, geciciOdenen: 0 };
  ac(d, 'vergi', 'Yıl kapandı; vergi tahakkuk etti.', vergi);
}

export function finansAdim(d: Dunya, rap: GunRapor): void {
  const t = tarihD(d);
  tahsilatlar(d, rap);
  borclar(d, rap);
  krediler(d, rap);
  if (t.gun === 1) aylikSabit(d, rap);
  gunlukGider(d, rap);
  bankaFaizi(d, rap);
  if (t.gun === m(d, 'kdv_beyan_gun')) kdvBeyan(d, rap);
  geciciVergi(d);
  yilSonu(d);
}

/** Günün sonunda rapor alanlarını doldurur. */
export function raporDoldur(d: Dunya, rap: GunRapor): void {
  rap.banka = d.para.banka;
  rap.stokDegeri = stokDegeri(d);
  rap.alacak = d.para.alacaklar.reduce((s, x) => s + x.kurus, 0);
  rap.borc = d.para.borclar.reduce((s, x) => s + x.kurus, 0) + d.para.krediler.reduce((s, x) => s + x.kalan, 0);
  rap.puan = d.magaza.puan;
  rap.guven = d.magaza.guven;
  rap.enerji = d.insan.enerji;
}
