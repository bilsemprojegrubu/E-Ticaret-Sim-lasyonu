// Motorun bütün türleri. Durum (Dunya) düz JSON'dur: kaydedilir, geri yüklenir, aynı tohumla yeniden oynatılır.
import type { Kurus } from './para';
import type { Yama } from './ayar';

export const KAYIT_SURUMU = 1;

export type Mod = 'serbest' | 'ogrenme' | 'ders';
export type Gorunum = 'basit' | 'uzman';
export type Yapi = 'sahis' | 'limited';
export type UrunTipi = 'fiziksel' | 'hizmet' | 'abonelik' | 'dijital';
export type SiparisDurumu = 'hazirlaniyor' | 'kargoda' | 'teslim' | 'iptal' | 'kayip' | 'kapandi';

export interface Tarih { yil: number; ay: number; gun: number; haftaGunu: number; yilGunu: number }

export interface OlayAyari { acik: boolean; siklikCarpan: number; siddetCarpan: number }
export interface Ayarlar {
  mod: Mod;
  gorunum: Gorunum;
  olayOnayar: 'gercekci' | 'olaysiz' | 'ozel';
  olaylar: Record<string, OlayAyari>;
  insanEtmeni: boolean;
  // Öğrenme/ders özellikleri; varsayılan hepsi kapalı
  sozluk: boolean; nedenPaneli: boolean; egerYapsaydim: boolean; ipuclari: boolean; basarimlar: boolean;
  yama: Yama;
}

export interface Parti { adet: number; maliyet: Kurus; geldiGun: number; sonKullanma: number | null; hatali: boolean; varyant: string }
export interface Urun {
  id: string; kartId: string; ad: string;
  fiyat: Kurus; bekleyenFiyat: { gun: number; fiyat: Kurus } | null; // fiyat güncelleme gecikmesi
  kanallar: string[]; tedarikci: string; dropship: boolean;
  partiler: Parti[]; onSiparis: boolean; bekleyenOnSiparis: number;
  icerikKalitesi: number; // 0..1
  teslimSozuGun: number; ucretsizKargoEsik: Kurus; kargoFirma: string;
  odemeYontemleri: string[]; taksit: boolean;
  reklamButce: Record<string, number>; // kanal -> günlük bütçe (kuruş)
  reklamYorgunluk: number; // 0..1
  kapasiteHizmet: number; // hizmet tipi için günlük kapasite
  aktif: boolean;
  satilanAdet: number; yorumSayisi: number; puanToplami: number;
  kayipSatis: number; sonSatisGunu: number;
}

export interface Kanal { id: string; acik: boolean; acilisGun: number; askida: number; cezaBitis: number; senkron: 'gunluk' | 'anlik' }

export interface Rakip {
  id: string; ad: string; urun: string; tip: string;
  fiyat: Kurus; puan: number; marka: number; reklam: number;
  stoksuzGun: number; aktif: boolean; sonFiyatGun: number;
}

export interface Siparis {
  no: number; gun: number; urun: string; varyant: string; kanal: string; segment: string;
  odeme: string; siparisAdedi: number; birim: number; birimFiyat: Kurus; // KDV dahil
  musteriKargo: Kurus; durum: SiparisDurumu; sorun: 'yok' | 'gecikme' | 'hasar' | 'kayip' | 'yanlis' | 'kapida_red';
  hazirGun: number; teslimGun: number; maliyet: Kurus; // toplam parti maliyeti
  kdv: 'g1' | 'g10' | 'g20'; gerceklesen: boolean; // gelir yazıldı mı
  cayma: boolean; hataliParti: boolean; sozGun: number; teslimSuresi: number;
  iadeAdet: number; iadeGun: number; // beklenen iade (adet) ve günü; iadeGun -1 = yok
  kargoMaliyet: Kurus; kargoFirma: string; dropship: boolean;
}

export interface Alacak { gun: number; kurus: Kurus; kanal: string; aciklama: string; komisyonNet: Kurus; komisyonKdv: Kurus; stopaj: Kurus; hesap: '121' | '120'; siparisNo: number }
export interface Borc { gun: number; kurus: Kurus; kime: string; aciklama: string; tur: 'tedarik' | 'vergi' | 'diger' }
export interface Kredi { id: string; tip: string; anapara: Kurus; kalan: Kurus; faizYillik: number; taksitGun: number; sonrakiGun: number; taksitSayisi: number; kalanTaksit: number }

export interface Para { banka: Kurus; alacaklar: Alacak[]; borclar: Borc[]; krediler: Kredi[]; bloke: { bitis: number } | null; eksiFaiziBiriken: Kurus }

export interface FisSatiri { hesap: string; borc: Kurus; alacak: Kurus }
export interface Fis { gun: number; aciklama: string; satirlar: FisSatiri[] }
export interface Muhasebe { bakiye: Record<string, number>; yevmiye: Fis[]; yilBasiKar: number; fisSayisi: number }

export interface TedarikSiparis {
  id: number; urun: string; varyant: string; adet: number; birim: Kurus; tedarikci: string;
  verilisGun: number; beklenenGun: number; gelisGun: number; durum: 'yolda' | 'geldi' | 'iptal';
  gecikmeli: boolean; hatali: boolean; odeme: 'pesin' | 'vade30'; odendi: boolean;
}

export interface TedarikGecmisi { siparis: number; zamaninda: number; hatali: number; ortGecikme: number }

export interface Mesaj { no: number; gun: number; tur: string; baslik: string; metin: string; okundu: boolean; sonGun: number | null; eylem?: string; veri?: Record<string, unknown> }
export interface Belge { id: number; gun: number; tur: string; ad: string; ilgili?: string }

export interface Dava {
  id: number; tur: string; acilisGun: number; bitisGun: number; durum: 'acik' | 'kazandi' | 'kaybetti' | 'uzlasma' | 'gıyabinda';
  taraf: 'davali' | 'davaci'; tutar: Kurus; avukat: string; kanit: number; haklilik: number; savunmaVerildi: boolean; sonSavunmaGun: number; gider: Kurus; sonucTutar: Kurus; konu: string;
}

export interface Calisan { id: number; ad: string; tip: string; maas: Kurus; moral: number; enerji: number; yokBitis: number; mesaiSaat: number; basGun: number; aktif: boolean }
export interface Insan {
  enerji: number; uykuBorcu: number; hasta: number; // hasta bitiş günü
  dagilim: { uyku: number; isletme: number; yemek: number; dinlenme: number; aile: number; kisisel: number };
  bugunKalanIslem: number; tukenmis: number;
}

export interface KaliciKural { id: number; ad: string; kosul: { alan: string; op: '<' | '>' | '<=' | '>='; deger: number; urun?: string }; eylem: { tur: string; urun?: string; deger?: number }; son: number; acik: boolean }

export type Komut =
  | { t: 'fiyat'; urun: string; fiyat: Kurus }
  | { t: 'urunEkle'; kartId: string; fiyat: Kurus; kanallar: string[]; tedarikci: string; dropship?: boolean }
  | { t: 'urunKapat'; urun: string; aktif: boolean }
  | { t: 'kanalSec'; urun: string; kanallar: string[] }
  | { t: 'tedarikSiparis'; urun: string; varyant?: string; adet: number; tedarikci?: string }
  | { t: 'ithalat'; urun: string; adet: number; yol: string; ulke: string; sigorta: boolean; belgeTamam: boolean }
  | { t: 'reklam'; urun: string; kanal: string; butce: Kurus }
  | { t: 'reklamYenile'; urun: string }
  | { t: 'seoIcerik'; acik: boolean }
  | { t: 'markaButce'; gunluk: Kurus }
  | { t: 'ozelUrun'; ad: string; benzer: string; birimMaliyet: Kurus; fiyat: Kurus; kanallar: string[]; tedarikci: string; dropship?: boolean }
  | { t: 'fenomen'; paket: string }
  | { t: 'icerikIyilestir'; urun: string }
  | { t: 'teslimAyar'; urun: string; sozGun?: number; ucretsizKargoEsik?: Kurus; kargoFirma?: string }
  | { t: 'odemeAyar'; urun: string; yontemler: string[]; taksit: boolean }
  | { t: 'onSiparis'; urun: string; acik: boolean }
  | { t: 'kanalAc'; kanal: string; acik: boolean }
  | { t: 'senkron'; kanal: string; mod: 'gunluk' | 'anlik' }
  | { t: 'yorumaCevap'; urun: string; adet: number }
  | { t: 'personelAl'; tip: string }
  | { t: 'personelCikar'; id: number }
  | { t: 'mesai'; id: number; saat: number }
  | { t: 'saatDagilimi'; dagilim: Insan['dagilim'] }
  | { t: 'olayAyar'; onayar?: Ayarlar['olayOnayar']; olay?: string; ayar?: Partial<OlayAyari> }
  | { t: 'ayarDegistir'; yol: string; deger: unknown }
  | { t: 'kredi'; tip: string; tutar: Kurus }
  | { t: 'krediOde'; id: string; tutar: Kurus }
  | { t: 'davaAc'; tur: string; konu: string; tutar: Kurus; avukat: string }
  | { t: 'avukatTut'; dava: number; avukat: string }
  | { t: 'savunma'; dava: number }
  | { t: 'uzlas'; dava: number }
  | { t: 'belgeEkle'; tur: string; ad: string; ilgili?: string }
  | { t: 'kuralEkle'; kural: Omit<KaliciKural, 'id' | 'son'> }
  | { t: 'kuralSil'; id: number }
  | { t: 'mesajOku'; no: number }
  | { t: 'mesajCevap'; no: number; secim: string }
  | { t: 'yasakSecenek'; id: string; urun?: string }
  | { t: 'moda'; mod: Mod; gorunum?: Gorunum }
  | { t: 'ogrenme'; ayar: Partial<Pick<Ayarlar, 'sozluk' | 'nedenPaneli' | 'egerYapsaydim' | 'ipuclari' | 'basarimlar'>> }
  | { t: 'yapiSec'; yapi: Yapi }
  | { t: 'depoKirala'; acik: boolean }
  | { t: 'tedarikciDegistir'; urun: string; tedarikci: string }
  | { t: 'bilinmeyen'; metin: string };

export interface KararKaydi { gun: number; komut: Komut }

export interface HuniSayaci { gosterim: number; tiklama: number; sepet: number; odeme: number; siparis: number; bakiyordum: number; sepetTerk: Record<string, number> }

export interface GunRapor {
  gun: number; tarih: string;
  siparis: number; adet: number; ciro: Kurus; netSatis: Kurus; maliyet: Kurus;
  iadeAdet: number; iadeTutar: Kurus; komisyon: Kurus; kargo: Kurus; reklam: Kurus; sabitGider: Kurus; personel: Kurus; vergiOdeme: Kurus; faiz: Kurus;
  banka: Kurus; stokDegeri: Kurus; alacak: Kurus; borc: Kurus; puan: number; guven: number; enerji: number;
  huni: HuniSayaci; kayipSatis: number; fazlaSatisIptal: number;
  teslim: number; gecikenTeslim: number;
  talep: Record<string, TalepDokumu>;
  olaylar: string[];
}

export interface TalepDokumu {
  temel: number; mevsim: number; hafta: number; kampanya: number; trend: number; olay: number; carpim: number; pazarTalebi: number;
  pay: number; lambda: number; siparis: number; gorunurluk: number; puanCarpani: number; teslimCarpani: number; guven: number; fiyatOrani: number;
}

export interface AciklamaSatiri { etmen: string; metin: string; deger?: number }

export interface Pazar {
  trend: Record<string, number>; viral: Record<string, { bitis: number; carpan: number }>;
  rakipler: Rakip[];
  /** 1 Ocak'ta sabitlenen fiyat endeksi; eski kayıtlarda yoktur (1 sayılır). */
  yilIndeks?: number;
  enflasyonIndeks: number; kur: number; kurSoku: { bitis: number; hedef: number } | null; faiz: number;
  aktifOlaylar: AktifOlay[];
  seo: number; marka: number; sosyal: number; eposta: number;
  fenomen: { paket: string; bitis: number; sahte: boolean; ulasim: number } | null; seoAcik: boolean; markaButce: Kurus;
  platformCarpan: Record<string, number>; // kanal -> görünürlük çarpanı (ceza, algoritma)
  kargoZam: { bitis: number; maliyet: number; sure: number } | null;
  navlun: { bitis: number; carpan: number } | null;
  guvenZaman: number; tedarikZam: number;
  enflasyonGecmis: number[];
}

export interface AktifOlay { id: string; ad: string; baslangic: number; bitis: number; etki: Record<string, number>; urun?: string; kanal?: string; gizli?: boolean }

export interface Sevkiyat { id: number; urun: string; adet: number; yol: string; ulke: string; baslangic: number; varis: number; maliyet: Kurus; sigorta: boolean; durum: 'yolda' | 'gumruk' | 'teslim' | 'kayip' | 'alikonuldu'; gecikme: number; belgeEksik: boolean; tutar: Kurus; hasar: number; kayipAdet: number; gumrukBitis: number; kayitliDeger: Kurus }

export interface Magaza {
  ad: string; yapi: Yapi; acilisGun: number; sermaye: Kurus;
  urunler: Record<string, Urun>; kanallar: Record<string, Kanal>;
  puan: number; guven: number; yorumlar: { gun: number; puan: number; agirlik: number; urun: string; cevap: boolean }[];
  kuruldu: boolean; depoKiralik: boolean; ortakVar: boolean; tedarikGecmisi: Record<string, TedarikGecmisi>;
  kargoNot: { sevkiyat: number; hasar: number; gecikme: number; kayip: number };
  performans: Record<string, { gecikme: number; toplam: number }>;
  musteriTekrar: Record<string, number>;
  eposta: number; sosyalIcerikAcik: boolean;
  abonelikler: { urun: string; adet: number; ay0: number }[];
  vergiHazirlik: { yilGelir: Kurus; yilGider: Kurus; geciciOdenen: Kurus; stopajPesin: Kurus; kdvDevreden: Kurus; kdvSnap: { k391: Kurus; b191: Kurus }; yilKapanisGun: number };
  yasakKullanimi: Record<string, number>; yakalandi: string[];
}

export interface Dunya {
  surum: number; tohum: number; gun: number;
  ayar: Ayarlar; magaza: Magaza; pazar: Pazar; para: Para; muhasebe: Muhasebe;
  siparisler: Siparis[]; tedarik: TedarikSiparis[]; sevkiyatlar: Sevkiyat[];
  gelenKutusu: Mesaj[]; belgeler: Belge[]; davalar: Dava[]; calisanlar: Calisan[]; insan: Insan; kurallar: KaliciKural[];
  kayit: KararKaydi[]; gunluk: GunRapor[]; aciklama: { gun: number; satirlar: AciklamaSatiri[] }[];
  sayac: { siparis: number; tedarik: number; mesaj: number; belge: number; dava: number; calisan: number; kural: number; sevkiyat: number; kredi: number; rakip: number };
  kesinti: Record<string, number>; // kanal veya "kart" -> kesinti bitiş günü
  yokSatisBitis: Record<string, number>; // kanal -> satış durur bitiş günü
  istatistik: { toplamSiparis: number; toplamCiro: Kurus; toplamIade: number };
}

export function gunRaporuBos(gun: number, tarih: string): GunRapor {
  return {
    gun, tarih, siparis: 0, adet: 0, ciro: 0, netSatis: 0, maliyet: 0, iadeAdet: 0, iadeTutar: 0, komisyon: 0, kargo: 0, reklam: 0, sabitGider: 0, personel: 0, vergiOdeme: 0, faiz: 0,
    banka: 0, stokDegeri: 0, alacak: 0, borc: 0, puan: 0, guven: 0, enerji: 0,
    huni: { gosterim: 0, tiklama: 0, sepet: 0, odeme: 0, siparis: 0, bakiyordum: 0, sepetTerk: {} },
    kayipSatis: 0, fazlaSatisIptal: 0, teslim: 0, gecikenTeslim: 0, talep: {}, olaylar: [],
  };
}
