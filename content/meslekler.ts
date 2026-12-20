// Meslek sihirbazı: oyuncu mesleğin adını yazar, sihirbaz ne sattığını sorar ve en yakın hazır karta bağlar.
// Çevrimdışı, belirlenimli ve kural tabanlı: dış servis, hesap, veri toplama yok. Sayı içermez; sayılar benzer kartın alanlarıdır.

export type Tur = 'mal' | 'hizmet' | 'dijital' | 'abonelik';
export type MalCinsi = 'bozulur' | 'giyim' | 'elektronik' | 'diger';

export const TUR_ADI: Record<Tur, string> = {
  mal: 'Elle tutulur bir ürün satıyorum (stok tutarım, yenilerim)',
  hizmet: 'Emeğimi, zamanımı satıyorum (iş başına, randevu ile)',
  dijital: 'Dosya, kurs, yazılım gibi dijital şey satıyorum',
  abonelik: 'Düzenli yenilenen bir paket satıyorum (aylık üyelik, kutu)',
};

export const MAL_CINSI_ADI: Record<MalCinsi, string> = {
  bozulur: 'Gıda gibi, bozulur ya da son kullanma tarihi var',
  giyim: 'Giyim, beden ve renk seçenekli',
  elektronik: 'Elektronik, pahalı ve garantili',
  diger: 'Küçük, dayanıklı bir ürün',
};

/** Seçime göre taban alınan hazır ürün kartı. */
export const TABAN_KART: Record<Tur, string> = { mal: 'kilif', hizmet: 'temizlik', dijital: 'kurs', abonelik: 'yemek_kutusu' };
export const MAL_KART: Record<MalCinsi, string> = { bozulur: 'kahve', giyim: 'elbise', elektronik: 'elektronik', diger: 'kilif' };

/** Yüksek gelirli hanelere ev hizmeti satan meslekler: hizmet türünde "premium ev hizmeti" kartı taban alınır. */
const PREMIUM_EV: string[] = ['ev yönetici', 'ev yönetim', 'villa görevlisi', 'butler', 'konsiyerj', 'özel aşçı', 'evde şef', 'özel şoför', 'ev işleri yönet'];
export function premiumEvMi(ad: string): boolean { const s = ad.toLocaleLowerCase('tr'); return PREMIUM_EV.some((a) => s.includes(a)); }

export function tabanKart(tur: Tur, cins: MalCinsi, ad = ''): string {
  if (tur === 'hizmet' && premiumEvMi(ad)) return 'premium_ev';
  return tur === 'mal' ? MAL_KART[cins] : TABAN_KART[tur];
}

export const BIRIM_ETIKETI: Record<Tur, string> = {
  mal: 'Bir ürünün sana maliyeti (TL)',
  hizmet: 'Bir iş için harcadığın malzeme, yol vb. (TL)',
  dijital: 'Bir satışta sana kalan gider (TL, yoksa 0)',
  abonelik: 'Bir aylık paketin maliyeti (TL)',
};

// Anahtar sözcük (küçük harf, Türkçe) → tür. Sözlükte yoksa sihirbaz tahmin yapmaz, oyuncuya sorar.
const SOZLUK_MESLEK: [Tur, string[]][] = [
  ['dijital', ['yazılım', 'yazilim', 'programcı', 'kodlama', 'oyun geliştir', 'uygulama', 'web sitesi', 'e-kitap', 'ebook', 'kurs', 'online ders', 'eğitim videosu', 'şablon', 'font', 'müzik prodüksiyon', 'beat', 'stok fotoğraf', 'podcast', 'youtuber', 'içerik üret', 'siber güvenlik', 'veri bilim']],
  ['hizmet', ['ev yönetici', 'ev yönetim', 'villa görevlisi', 'butler', 'konsiyerj', 'özel aşçı', 'evde şef', 'özel şoför', 'ev işleri yönet', 'berber', 'kuaför', 'güzellik', 'manikür', 'masaj', 'temizlik', 'tamir', 'tamirci', 'tesisat', 'elektrikçi', 'boyacı', 'nakliyat', 'taşıma', 'kurye', 'şoför', 'taksi', 'avukat', 'muhasebeci', 'mali müşavir', 'danışman', 'koç', 'öğretmen', 'özel ders', 'hoca', 'doktor', 'diş', 'veteriner', 'psikolog', 'diyetisyen', 'fizyoterapist', 'antrenör', 'fotoğrafçı', 'video çekim', 'düğün', 'organizasyon', 'grafik tasarım', 'çevirmen', 'tercüman', 'mimar', 'mühendis', 'tasarımcı', 'ressam', 'terzi', 'bahçıvan', 'peyzaj', 'güvenlik görevlisi', 'bakıcı', 'pet kuaför', 'araç yıkama', 'oto servis', 'sigortacı', 'emlakçı', 'gayrimenkul', 'serbest çalış', 'freelance']],
  ['abonelik', ['abonelik', 'üyelik', 'kutu', 'aylık paket', 'spor salonu', 'gym', 'yayın platformu', 'dergi', 'bülten', 'kahve aboneliği', 'yemek paketi', 'bakım paketi']],
  ['mal', ['market', 'bakkal', 'manav', 'kasap', 'fırın', 'pastane', 'kafe', 'restoran', 'yemek', 'kahve', 'çay', 'giyim', 'butik', 'ayakkabı', 'çanta', 'takı', 'aksesuar', 'kırtasiye', 'kitap', 'oyuncak', 'mobilya', 'dekor', 'elektronik', 'telefon', 'bilgisayar', 'kozmetik', 'parfüm', 'çiçek', 'hediyelik', 'el yapımı', 'sabun', 'mum', 'seramik', 'reçel', 'bal', 'zeytinyağı', 'organik', 'toptancı', 'bayi', 'mağaza', 'dükkan', 'satıcı', 'üretici', 'atölye', 'imalat']],
];

export function meslegiTahminEt(ad: string): Tur | null {
  const s = ad.toLocaleLowerCase('tr').trim();
  if (!s) return null;
  for (const [tur, anahtarlar] of SOZLUK_MESLEK) if (anahtarlar.some((a) => s.includes(a))) return tur;
  return null;
}
