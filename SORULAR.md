# Sorular ve kararlar

## Açık sorular (sahibine)
1. **Lisans seçilecek.** Karar verilmedi, LICENSE dosyası açılmadı.
2. Hedef kitle düzeyi: iki seviye (basit/uzman) istendi. Dil ayrımı henüz yazılmadı.
3. TÜBİTAK 2204-A kategorisi seçildi. README henüz başvuru diline göre yazılmadı.
4. `config/model.json` içindeki tüm sayılar motorun kendi tahminidir (`kontrol_et: true`, güven düşük). Gerçek verilerle değiştirilmeli.
5. PDF'te 12 çarpan sayılıyor ama 13 çarpan listeleniyor. Hangisi esas?
6. Ürün çarpanı sınırı [0.2, 5] hangi çarpanlara uygulanacak (şu an yalnızca ürüne özgü olanlara).

## Alınan tasarım kararları
- Sabit ücretler KDV hariç. Tüm alacaklar 120 hesabında. Vergi gideri yıl kapanışında 691 ile.
- Rakipler tüm kanallarda görünür. Reklam görünürlüğü tıklamadan türetilir. Fiyat ve puan yalnızca logit payında.
- Cayma istisnaları azaltılmış iade çarpanıyla. Ön sipariş birim sayacı. Zarar devri yok.
- Yol/lojistik: gecikme, kayıp, hasar siparişte çekilir (belirlenimci). Yabancı tedarikçi ×0.7 fiyat, navlun ve gümrük ekler. Sigorta ödemeyebilir.
- Dava: kanıt yalnızca `ilgili` alanı dava numarasına eşit belgelerden gelir. Eksik belge kanıtı düşürür.
- Kalıcı kurallar insan zaman bütçesini ve yazım hatası modelini atlar (kendi ücret ve hata payları var).
- Olay seçimlerinin çoğu yalnızca kaydedilir. Yalnızca yatırımcı teklifi, satın alma teklifi ve vergi denetiminin mekanik sonucu var.
- PDF raporu tarayıcı yazdırma ile. Belirlenimcilik yalnızca Chromium'da doğrulandı; başka tarayıcılarda doğrulanmadı.

## Bilinen boşluklar (dürüst liste)
Varyant (beden/renk), tekrar alım ve sadakat, sepet büyütme, e-posta pazarlama, fenomen komutu, yoruma cevap komutu, etik olmayan seçenekler, A/B testi, toptan satış, çok ülkeli satış, kendi üretim, haciz/iflas, sözleşme yazma, beceri kazanma, hedef/bütçe, `config/yasak.json`, performans ölçümü, Web Worker, IndexedDB, PWA.

## Ekonomi dengesi (2026-12-18)
- `organik_baslangic` değerleri 8 ila 24 kat yükseltildi (kendi site 0,012; pazaryeri A 0,05; B 0,035; sosyal 0,015). PDF'te bu sayılar yok, tahminimdir. Gerçek pazaryeri verisiyle doğrulanmalı. Ayrıntı: `docs/denge.md`.
- Bağ-Kur primi 7.200 TL/ay tahmini yıllık gideri ağırlaştırıyor. Gerçek tutar kontrol edilmeli.
- `temizlik` hizmet ürünü bot stratejisinde sipariş almıyor, hizmet modeli ayrıca incelenmeli.

## Ekonomi dengesi, ikinci geçiş (hepsi tahmin, doğrulanmalı)
- `organik_baslangic`: pazaryeri_a 0,3, pazaryeri_b 0,2, kendi_site 0,08, sosyal 0,07. Gerçek pazar payı verisi yok.
- Şahıs SGK primi aylık 3.500 TL. Güncel gerçek tutar kontrol edilmeli.
- Güven artış hızları (`itibar.json`): günlük 0,004, sipariş başına 0,002, yorum başına 0,003.
- `kurs.temel_talep` 18.
- Kriz sonrası güven toparlanması (`kriz_toparlanma_gun`) PDF'te var, motorda yok.
- Tedarikçi borcu gecikme faizi hangi oranı kullanmalı?

## Kişisel veri kurulu şikâyeti (2026-12-19)
- PDF yalnızca "yılda 0,1, ceza, düzeltmek/savunma" der; tetikleyici koşul yazmaz. Oyuncu kimsenin verisini toplamadığı hâlde ceza yiyordu.
- Karar (kendi tasarımım, kontrol_et): olay yalnızca açık bir kendi site kanalında ürün satılıyorsa gelir (müşteri verisi o zaman tutulur). Pazaryerinde veriyi pazaryeri tutar.
- Finans sekmesinden "KVKK aydınlatma metni" belgesi eklenirse ceza `kvkk_belge_ceza_carpan` (0,2) ile çarpılır. Çarpan tahmindir.
- Sorulacak: PDF'in amaçladığı koşul bu mu, yoksa tüm mağazalara mı uygulanmalı?

## Eksi hesap borcu tavanı (2026-12-19)
- Sorun: batık mağazada eksi hesap faizi (yıllık %75) bileşik işleyip borcu 10.000 günde yüz trilyonlarca TL'ye çıkarıyordu.
- Çözüm: faiz yalnızca `ekonomi.eksi_hesap_faiz_tavani_kurus` (50 milyon TL, **benim tahminim**, `kontrol_et`) kadar borca işler; üstü faizsizdir.
- Açık: PDF "haciz, bloke, konkordato, iflas ve tasfiye" der ama kural/sayı vermez. Gerçek iflas/tasfiye akışı (etmen P4) yapılmadı, "kısmi" işaretli. Oyun kendiliğinden bitmemeli (test 2) kuralıyla nasıl uzlaşacağı sorusu açık.

## Etik olmayan seçenekler ve yasak içerik (engine/yasak.ts)
- Sahte yorum: `puan_artis` 0.4 değerinin anlamı PDF'te belli değil. Şimdilik 1 adet 5 puanlık yorum ekliyorum (kontrol_et). Doğru yorumlama sorulmalı.
- Sahte takipçi: `gorunurluk_artis` 0.1 değerini `d.pazar.sosyal` göstergesine ekliyorum (kontrol_et).
- Faturasız satış, yanıltıcı indirim, müşteri verisi satışı henüz yok.
- `config/yasak.json` anahtar sözcük listesi PDF örneklerinden genişletildi (kontrol_et). Özel ürün komutu (`ozelUrun`) eklendi ve `yasakIcerikMi()` ona bağlı. Yalnız ürün adı denetleniyor; serbest açıklama alanı yok.
- Fenomen paketinin takipçilerinin sahte çıkma olasılığı `1 - guvenilirlik` olarak çekiliyor (yorum benim).

## Tekrar alım (B7)
- PDF "tekrar alım sıklığı ürüne göre" der (su sık, mobilya nadir) ama ürün başına sayı vermez. Grup başına `tekrar_alim` oranı config'te var; geri dönüş süresi için tek ortak `model.tekrar_pencere_gun` = 60 (kontrol_et, benim tahminim). Ürün kartına özel süre eklenmesi gerekir.
- Müşteri yalnızca zamanında, sorunsuz, hatasız teslimden sonra havuza girer; geç ya da hasarlı teslim havuz biriktirmez.

## Varyant (S1)
- Elbise gibi kartlarda beden × renk kombinasyonu ayrı stok tutar. Gelen genel sipariş, kartın beden ve renk paylarına göre bölünür; istenirse `tedarikSiparis` komutuna `varyant: "M/siyah"` verilir.
- Stoku biten varyantın talebi kaybolur (satış kaybı); başka varyanta kaymaz. Bu bir tasarım kararı, PDF'te yok.
- Beden bazında farklı iade oranı için PDF sayı vermiyor. Şimdilik `beden_iade_carpani` (=1, `kontrol_et`) tüm varyantlara aynı uygulanıyor. Gerçek değer sorulacak.

## Veri sızıntısı cezası (tahmin, 2026-12-20)
PDF olay için yalnızca "yılda 0,2 sıklık, ceza, güven kaybı, dava" yazıyor, tutar vermiyor. Önceki 15.000-200.000 TL aralığı benim tahminimdi ve mağaza büyüklüğüne bakmıyordu (6. tohumda 50.000 TL sermayeli mağazaya 165.721 TL).
Yapılan değişiklikler (hepsi `kontrol_et`):
- Olay yalnızca müşteri verisi tutan mağazada çıkar (`kosul: musteri_verisi`: kendi site açık ve üründe kanal olarak seçili).
- Aydınlatma metni belgesi varsa ceza `kvkk_belge_ceza_carpan` (0,2) ile azalır; artık KVKK şikâyeti gibi sızıntıya da uygulanır.
- Ceza son 365 gün net satışın `ceza_tavan_ciro_orani` (0,1) katını geçemez, tabanı `ceza_taban_kurus` (5.000 TL).
Soru: 0,1 ve 5.000 TL sizce makul mü? Gerçek KVKK ceza aralıkları PDF'te yok.

## Meslek sihirbazı (tasarım kararı + açık soru, 2026-12-20)
Oyuncu mesleğin ya da sattığı şeyin adını yazıyor, sihirbaz bir tür (mal, hizmet, dijital, abonelik) tahmin edip onaylatıyor, sonra maliyet ve fiyatı soruyor.
- Yapay zeka modeli kullanmadım: oyun çevrimdışı, belirlenimli ve veri toplamayan bir PWA. Dış servis ya da tarayıcı içi büyük model bu kuralları bozar. Yerine `content/meslekler.ts` içinde yaklaşık 200 anahtar sözcüklük bir sözlük var. Bilmediği mesleği tahmin etmez, oyuncuya sorar.
- Talep, kargo, iade ve mevsim değerleri seçilen türün en yakın hazır kartından kopyalanır (mal: kılıf/kahve/elbise/elektronik, hizmet: temizlik, dijital: kurs, abonelik: yemek kutusu). Yani "yazılımcı" bir kursun talebini alır. Bunlar mesleğe özel gerçek veri değil: `kontrol_et`.
- Soru: Her meslek için ayrı talep/marj verisi gerekirse kaynağı (TÜİK, sektör raporu) siz vermelisiniz. Uydurmak istemedim.
- Soru: Hizmet satan biri çalışan almadan günde en fazla kart değeri kadar (temizlik: 3) iş yapabiliyor. Bu doğru mu?

## Premium ev hizmeti (yüksek gelirli hanelere temizlik, yemek, ev yönetimi)
Kaynak: `reports/Premium ev hizmetleri yüksek gelirli haneler.md`. Bu başlıktaki bütün sayılar `kontrol_et: true`, güven düşük.
- Fiyat (6.000 TL/ziyaret): NTV (27.02.2026) ve isinolsa.com (Haziran 2026) villa/dubleks ev temizliği yazıları. Resmi tarife yok.
- Ziyaret maliyeti (3.000 TL): kaynağı yok, tahmin.
- Kapasite (kişi başı günde 1 ev, 8 saat): gündelikçi vardiyasından çıkarım, Türkiye'ye özel veri yok.
- Talep (`temel_talep` 6) ve `gelir_ilgisi` (düşük 0,05 / orta 0,4 / yüksek 4): tahmin. TÜİK SES 2023 oranları var ama hanelerin hizmet satın alma oranı yok.
- `tekrar_carpani` (1,5): güven ve uzun dönem sözleşme etkisi için tahmin; tekrar/ayrılma oranı kaynağı bulunamadı.
- Bulunamayanlar: ev yöneticisi, özel aşçı, şoför, bahçıvan ücretleri; ajans komisyonu; zengin hanelerde fiyat esnekliği; hırsızlık/kırma/gelmeme sıklığı; personel devri.
- Açık tasarım sorusu: haneyle doğrudan çalışan işçi (SGK ek m.9) ile şirket/platform modeli iki ayrı maliyet rejimi mi olsun?
- Denge: reklamsız bir yıllık denemede premium kart yalnızca yaklaşık 10 ziyaret aldı ve sabit giderleri (770: 56 bin TL) karşılamadı. Ayarlanmadı; hangi oyun stratejisinin kâr getirmesi gerektiğine karar verilmeli.

## Gerçek değerlerle eşleştirme (2026-12-27)
Yukarıdaki eski Bağ-Kur (3.500 / 7.200 TL) ve veri cezası (5.000 TL taban) notları geçersizdir; güncel tablo `docs/gercek-degerler.md`.
- "En az olan eşleştir" isteği şöyle yorumlandı: gerçekle fark en az olsun; yasal aralık varsa alt sınır alınsın.
- Görev metnindeki olay sıklıkları (`siklik_pdf` alanında saklı) mikro işletme için abartılı bulundu ve düşürüldü. Resmi veri yalnızca denetim, KVKK, veri ihlali, hakem başvurusu ve asgari ücrette var; yangın, dava, hesap askıya alma gibi olayların sıklığı tahmin.
- Bulunamayanlar: toptan alış fiyatları, yeni mağazanın ilk ay siparişi, küçük depo kirası, kahvenin KDV oranı için açık kaynak, 2027 gelir vergisi tebliği, mali müşavir tarifesinin resmi satırı (ikincil kaynak kullanıldı).
