# İlerleme

Son güncelleme: 2026-12-18. Testler: 45/45 geçiyor (`npm test`).

## Aşamalar (PDF bölüm 8)
| # | Aşama | Durum |
|---|-------|-------|
| 1 | İskelet ve dikey dilim | Bitti. Motor, ayarlar, günlük döngü, kayıt dosyası, ilk açılan site yayında. |
| 2 | Talep ve rakip modeli | Bitti (varyant ve tekrar alım yok). |
| 3 | Stok, tedarik, lojistik | Bitti (demiryolu, ihracat, akreditif, yoldaki malda karar yok). |
| 4 | Para, muhasebe, vergi | Bitti (nakit akış tablosu, hedef/bütçe yok). |
| 5 | İnsan, hukuk, dava | Bitti (haciz, iflas, sözleşme yazma, beceri kazanma yok). |
| 6 | Olaylar ve gelen kutusu | Motor bitti, olay seçimlerinin çoğu yalnızca kaydediliyor. Arayüzde olay ayarı ekranı yok. |
| 7 | İşletme şablonları, ürün kartları | Kısmen: ürün kartları ve şablon ayarları var, şablon seçim ekranı yok. |
| 8 | Modlar ve eğitim özellikleri | Başlamadı (sözlük, "neden böyle oldu", "eğer yapsaydım" arayüzü, ders paneli yok). |
| 9 | Denge testleri (bot × yüzlerce tohum) | Başlamadı. İlk gözlem: reklamsız satış çok düşük, 60 günde ciro düşük. |
| 10 | Cila (erişilebilirlik, çevrimdışı, performans) | Başlamadı. |
| 11 | Bağımsız denetim | Başlamadı. PDF bunun yeni bir oturumda yapılmasını ister. |

## Arayüz
Yayında 7 sekme: ana panel, ürünler, stok, pazarlama, gelen kutusu, finans, ayarlar. PDF'teki 26 ekranın çoğu yok. Basit/uzman görünüm anahtarı, "bu ne demek?" düğmeleri, PWA ve Web Worker yok. Kayıt geçici olarak `localStorage`'da (IndexedDB yok).

## Testler
- Motor, olaylar, insan, hukuk, lojistik, kayıt, zincir testleri, 14 davranış testi.
- Davranış testlerinin hepsi var ve geçiyor (bölüm 13).
- Performans testi (1 gün < 100 ms, 1 yıl < 10 s) yazılmadı.

## Bilinen eksikler
Bkz. `SORULAR.md` ve `engine/etmenler.ts` (durum: yok / kısmi).

## Güncelleme: basit/uzman görünüm (kısmi)
- Başlıkta basit/uzman anahtarı var, seçim tarayıcıda saklanıyor.
- Ana paneldeki 6 sayı kartında "?" ile "Bu ne demek?" açıklaması var (`content/sozluk.ts`).
- Eksik: diğer sekmeler henüz bu sözlüğü kullanmıyor, tam sözlük sayfası yok.

## Güncelleme: kayıt boyutu ve 1 milyar denemesi
- Uzun oyunların kaydı 7 MB'a çıkıp `localStorage` kotasını aşıyordu. Günlük raporun eski günlerdeki talep dökümü artık kayda yazılmıyor (son 30 gün kalıyor); kayıt ~2 MB. Kaydet düğmesi kota hatasında çökmeden mesaj veriyor.
- Gelir tablosu etiketi düzeltildi: yalnızca içinde bulunulan yılı gösterir, önceki yıllar 570 hesabındadır.
- `docs/kanit/`: 1 milyar nominal TL denemesi (enflasyondan arındırılmış ≈ 1 milyon TL).

## Güncelleme: fenomen, yoruma cevap, yasak seçenekler
- `fenomen`, `yorumaCevap`, `yasakSecenek` komutları çalışıyor (`engine/yasak.ts`), günlük yakalanma kontrolü `gunIlerle` içinde. `config/yasak.json` eklendi. Testler: `tests/yasak.test.ts` (55/55).
- Hâlâ eksik: özel ürün komutu (yasak içerik denetimi buna bağlanacak), 3 yasak seçenek, varyant, tekrar alım.

## Güncelleme: özel ürün
- `ozelUrun` komutu: ad, birim maliyet, fiyat ve "benzer ürün" kartı verilir; diğer alanlar kartından kopyalanır. Ad yasak listesine takılırsa "Bu içeriği oyuna alamam." denir. Ürünler sekmesinde form var. Kayıt/yükle turu testli (58/58).
- Sınır: özel ürün yalnız fiziksel kartlardan türetilen alanlarla çalışır; serbest satış türü/izin alanları yok.

## Güncelleme: tekrar alım
- Memnun teslimat havuz doldurur, havuz `tekrar_pencere_gun` boyunca siparişe döner (`engine/satis.ts`). Test: `tests/tekrar.test.ts` (60/60). Ekonomi dengesi bu değişiklikten sonra yeniden ölçülmedi.

## Güncelleme: varyant (S1, kısmi)
- Beden/renk ayrı stok, ayrı sipariş, iade aynı varyanta geri döner. Testler: `tests/varyant.test.ts`.
- Eksik: beden bazında farklı iade oranı (PDF sayı vermiyor), arayüzde varyant seçerek sipariş verme.

## Güncelleme: PWA (kısmi)
- `manifest.webmanifest`, simge, `sw.js` (çevrimdışı çalışma, her yayında yeni önbellek sürümü), "Güncelle" düğmesi (elle, otomatik yenileme yok).
- Chromium'da denendi: ilk açılıştan sonra çevrimdışı yeniden yükleme çalışıyor.
- Eksik: IndexedDB kaydı ve `persist()`, JSON dışa/içe aktarma, Web Worker. Kayıt hâlâ `localStorage`.

## Güncelleme: veri sızıntısı cezası
- Olay yalnızca müşteri verisi tutan mağazada çıkıyor, belge indirimi var, ceza ciroya bağlı tavanla sınırlı.
- 6. tohum (kahve, 365 gün): 689 hesabı 247k TL → 57k TL, faiz gideri 45k → 4k TL.
- tests/ceza.test.ts eklendi (68 test).

## Güncelleme: hizmet ürünü hatası
- Hizmet ürünlerinin günlük kapasitesi (`kapasiteHizmet`) hiç ayarlanmıyordu, bu yüzden hiç sipariş almıyordu. Artık (sahip + aktif çalışan) × kişi başı günlük hizmet sayısı.
- Ev temizliği, 365 gün: 0 sipariş → 595 sipariş. tests/hizmet.test.ts eklendi (69 test).

## Güncelleme: meslek sihirbazı
- Ürünler sekmesinde "Mesleğini ya da sattığın şeyi yaz": yazılan ada göre tür tahmini, oyuncu onaylar, maliyet ve fiyat girilir.
- Hizmet ve dijital ürünlerde maliyet 0 olabilir, fiziksel üründe olamaz.
- tests/meslek.test.ts eklendi (72 test).

- [x] Premium ev hizmeti: kart `premium_ev`, `gelir_ilgisi` (gelir dağılımı artık talepte kullanılıyor, alanı olmayan kartlar etkilenmez), `tekrar_carpani`, meslek sihirbazı anahtar sözcükleri, test. Denge ayarlanmadı (SORULAR.md).

## Ekranlar (genişletme)
- Yeni sekmeler: Kanallar, Siparişler, Müşteriler, Rakipler, Personel, Hukuk, Sevkiyat, Takvim ve enerji, Rapor, Sözlük; Finans'ta kredi.
- Ayarlar: mod, tema (sistem/açık/koyu), kayıt dosyası dışa/içe aktarma (doğrulamalı), olay ayarı. Başlangıç ekranında mod ve olay seçimi.
- Tarayıcı taraması: 5 tohum × 15 sekme, 279 tıklama, hata ve NaN yok (Chromium, 390 px).
- Eksik: IndexedDB + persist, Web Worker, Eğer yapsaydım, Ders paneli, olay/sürgü ayarı ekranı, modül seçici, tedarikçi karşılaştırma ekranı, belge arşivinde eksik belge göstergesi.

## IndexedDB kaydı (bu tur)
- `ui/depo.ts`: kayıt IndexedDB'de (`eticaret-sim` / `kayit`), her kayıtta `navigator.storage.persist()` istenir. IndexedDB yoksa `localStorage`'a düşer; eski `localStorage` kaydı yüklemede okunur.
- Tarayıcıda doğrulandı: Kaydet → IndexedDB'de 2.827 bayt, `localStorage` boş, sayfa yenilenince "Kaydı yükle" çalıştı, konsol hatası yok.
- Henüz yok: kayıt sürümü için ayrı bir tarayıcı testi (yalnızca Node'da `kayitdosya` testleri var), Web Worker.

## Gerçek değerlerle eşleştirme (2026-12-27)
- Yaklaşık 100 değer kaynaklandı ya da "tahmin" diye işaretlendi: `docs/gercek-degerler.md`. Başlangıç ekranına sermaye ve "başka işte sigortalıyım" seçeneği eklendi. Test 79/79.
- Eksik: eksi hesap limiti ve iflas akışı; talep tarafı için gerçek veri.
