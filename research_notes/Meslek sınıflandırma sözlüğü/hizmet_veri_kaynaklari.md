# Türkiye hizmet sektörü sayısal veri kaynakları (kaynak haritası)

Not: Doğrulama düzeyi üç etiketle işaretlidir: **[AÇILDI]** sayfa gerçekten açılıp okundu; **[ARAMA]** URL yalnızca arama sonucunda görüldü, açılmadı; **[ERİŞİLEMEDİ]** açma denemesi başarısız. TÜİK'in yeni portalı (veriportali.tuik.gov.tr) WebFetch ile boş döndü (muhtemelen JavaScript ile yükleniyor), bu yüzden TÜİK tablolarının doğrudan URL'leri doğrulanamadı.

## 1. TÜİK: Hizmet Üretim Endeksi, Yapısal İş İstatistikleri, Hanehalkı Tüketim Harcaması, TÜFE, Kazanç, İşgücü

### Takeaway
TÜİK, hizmet sektörünün girişim sayısı, istihdam ve ciro paylarını "Yıllık Sanayi ve Hizmet İstatistikleri" bülteninde, harcama paylarını "Hanehalkı Tüketim Harcaması" bülteninde yayımlar. Resmî TÜİK sayfaları bu oturumda açılamadı; aşağıdaki bilgiler haber aktarımlarından (alomaliye.com) gelir ve birincil bültenle teyit edilmelidir. İşletme başına ciro/kâr marjı/fiyat serisi için doğrudan doğrulanmış tablo bulunamadı.

### Cited Findings
- TÜİK'in eski adresi data.tuik.gov.tr, yeni portal veriportali.tuik.gov.tr'ye 302 ile yönleniyor. Yönlendirme sonrası sayfa boş döndü. **[ERİŞİLEMEDİ]** — [data.tuik.gov.tr kategori sayfası (yönlendirme)](https://data.tuik.gov.tr/Kategori/GetKategori?p=sanayi-114&dil=1)
- Yıllık Sanayi ve Hizmet İstatistikleri 2024 (geçici): hizmet sektörü faal girişimlerin %44,4'ü, istihdamın %39,2'si, cironun %16,9'u; ticaret cironun %45,8'i, sanayi %30,2'si. Bülten girişim/istihdam/ciro paylarını, büyüklük sınıfına göre ciro paylarını, toplam ciroyu, üretim değeri, katma değer, mal ve hizmet alımlarını ve çalışan sayısını raporluyor. Hizmet grubu: ulaştırma-depolama, konaklama-yiyecek, bilgi-iletişim, gayrimenkul, mesleki/bilimsel/teknik, idari-destek, eğitim, sağlık-sosyal hizmet, sanat-eğlence-dinlenme, diğer hizmetler. **[AÇILDI, ikincil kaynak]** — [Alomaliye, YSHİ 2024](https://www.alomaliye.com/2025/08/27/yillik-sanayi-ve-hizmet-istatistikleri-2024/)
- 2023 (geçici): toplam faal girişim 3.723.681; hizmet %44,1, ticaret %36,0; istihdamda hizmet %38,6; cirodaki hizmet payı %15,7. 2009-2023 serisi AB 2019/2152 sayılı yönetmeliğe göre revize edildi, kesin sonuçların Aralık 2025'te yayımlanması planlanmıştı (arama özeti; revize rakamlar kontrol edilmedi). **[ARAMA]** — [Alomaliye, YSHİ 2023](https://www.alomaliye.com/2024/08/27/yillik-sanayi-ve-hizmet-istatistikleri-2023/)
- Hanehalkı tüketim harcaması 2024: eğitim hizmetleri toplam harcamanın %1,6'sı; sağlık ve eğlence-spor-kültür %2,3 (haber aktarımı; COICOP tabloları, kişisel bakım ve lokanta-otel payı bu sayfada yok). **[AÇILDI, ikincil kaynak]** — [Alomaliye, HTH 2024](https://www.alomaliye.com/2025/06/02/hanehalki-tuketim-harcamasi-2024/)
- Bölgesel (TR1 vb.) Hanehalkı Tüketim Harcaması ayrıca yayımlanıyor; 2024 bölgesel sürüm var. **[ARAMA]** — [Alomaliye, bölgesel 2024](https://www.alomaliye.com/?p=172781)
- Hizmet Üretici Fiyat Endeksi (H-ÜFE) hizmet üretim endeksinden ayrı bir TÜİK serisidir (fiyat). **[ARAMA]** — [CNN Türk, H-ÜFE haberi](https://www.cnnturk.com/ekonomi/hizmet-uretici-fiyat-endeksi-haziranda-yillik-yuzde-31-84-artti-3448300)
- Hizmet Üretim Endeksi (hacim): Ocak 2026 yıllık -%0,4, aylık -%0,2; bilgi-iletişim +%7,5, konaklama-yiyecek +%5,9 (haber aktarımı). **[ARAMA]** — [Halk TV](https://halktv.com.tr/ekonomi/hizmet-sektoru-ocak-ayinda-vites-dusurdu-1014882h)

### Inferences
- Hacim: Hizmet Üretim Endeksi (aylık, NACE bölüm düzeyi). Fiyat: H-ÜFE ve TÜFE hizmet kalemleri. Girişim başına ciro ve çalışan: YSHİ (hesaplanabilir: ciro/girişim, çalışan/girişim). Marj: YSHİ'de üretim değeri/katma değer/alımlar var ama kâr marjı doğrudan yok; marj için TCMB Sektör Bilançoları daha uygun.
- Hizmetin ciro payı (%16-17) istihdam payından (%39) çok düşük: hizmet girişimleri küçük ve emek yoğun. Simülasyonda küçük işletme ölçeği için tutarlı bir ipucu (kesin parametre değil).

### Gaps
- TÜİK resmî bülten/tablo URL'leri ve indirme biçimi/lisansı doğrulanamadı (portal JS ile yükleniyor). Kişisel bakım/tamir/lokanta-otel COICOP payları, TÜFE hizmet alt kalemi serileri, Kazanç Yapısı ve İşgücü İstatistikleri için hiçbir TÜİK sayfası açılamadı: bulunamadı/doğrulanamadı.
- Yıllık Sanayi ve Hizmet İstatistikleri için NACE 2 hane (ör. 96.02 kuaförlük) kırılımının var olup olmadığı doğrulanamadı.

## 2. TCMB EVDS: fiyat endeksleri, Sektör Bilançoları

### Takeaway
Sektör Bilançoları (TCMB+TÜİK, 1990'dan beri, kurumlar vergisi mükellefi reel sektör firmalarının yıllık finansal tabloları) EVDS'de zaman serisi olarak yayımlanır; marj/kaldıraç için en uygun resmî kaynak. EVDS'ye üyeliksiz erişilir, API anahtarı için üyelik gerekir.

### Cited Findings
- Sektör Bilançoları 1990'dan beri yayımlanıyor, TCMB-TÜİK ortak çalışması, veriler EVDS'de zaman serisi; sayfada Metaveri, Uygulama Değişiklikleri, Yapılacak Revizyonlar, Uluslararası Sektör Bilançoları, Arşiv bağlantıları var; NACE kırılımı bu sayfada belirtilmemiş; lisans yok, "Tüm hakları saklıdır" ve Kullanım Şartları bağlantısı var. **[AÇILDI]** — [TCMB Sektör Bilançoları](https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB+TR/Main+Menu/Istatistikler/Reel+Sektor+Istatistikleri/Sektor+Bilancolari)
- Reel Sektör İstatistikleri alt başlıkları: Sektör Bilançoları, Konut Fiyat Endeksi, İmalat Sanayi Kapasite Kullanım Oranı, Ticari Gayrimenkul Fiyat Endeksi (hizmet için kapasite kullanım oranı yok; imalat sanayi). **[AÇILDI]** — [TCMB Reel Sektör İstatistikleri](https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB+TR/Main+Menu/Istatistikler/Reel+Sektor+Istatistikleri)
- EVDS giriş adresi: https://evds3.tcmb.gov.tr/ (Sektör Bilançoları sayfasındaki bağlantı). **[AÇILDI, bağlantı olarak]** — [TCMB Sektör Bilançoları](https://www.tcmb.gov.tr/wps/wcm/connect/TR/TCMB+TR/Main+Menu/Istatistikler/Reel+Sektor+Istatistikleri/Sektor+Bilancolari)
- EVDS: üyeliksiz veri erişimi mümkün, API anahtarı kişisel ve üyelik gerektirir; EVDS 3 Ocak 2026'da beta; EVDS-MCP 26 Ekim 2026'da duyuruldu; kullanım şartları ve web servisi kılavuzu mevcut. **[ARAMA]** — [EVDS Web Service Usage Guide](https://evds2.tcmb.gov.tr/help/videos/EVDS_Web_Service_Usage_Guide.pdf); [Alomaliye, EVDS yenileme duyurusu](https://www.alomaliye.com/2026/01/26/tcmb-elektronik-veri-dagitim-sisteminin-yenilenmesine-iliskin-basin-duyurusu/)
- Sektör Bilançoları iletişim: sektor@tcmb.gov.tr; son baskılar idari kayıtlara dayalı, finans/kamu yönetimi/savunma/zorunlu sosyal güvenlik dışındaki tüm sektörleri kapsıyor; 2025 için "diğer hizmet faaliyetleri" kaldıraç %66,69, "idari ve destek hizmet" %65,95 (haber aktarımı, kontrol edilmeli). **[ARAMA]** — [TCMB blog, Finansal İstikrar Penceresinden Reel Sektör](https://tcmb.gov.tr/wps/wcm/connect/blog/tr/main+menu/analizler/finansal+istikrar+penceresinden+reel+sektor)

### Inferences
- Sektör Bilançoları kurumlar vergisi mükelleflerini kapsar; esnaf/şahıs işletmeleri (gelir vergisi) kapsam dışıdır. Kuaför/tamirci gibi tek kişilik işletmelerin marjı bu kaynaktan gelmez.

### Gaps
- Sektör Bilançoları'nın NACE hangi düzeyde (bölüm/2 hane) yayımlandığı ve hangi oranların (faaliyet kâr marjı vb.) bulunduğu Metaveri PDF'i açılmadığı için doğrulanamadı.
- EVDS'deki TÜFE hizmet alt kalemi seri kodları ve EVDS verisinin yeniden kullanım lisansı doğrulanamadı.

## 3. Esnaf / küçük işletme verisi: TESK, TOBB, KOSGEB, GİB, SGK

### Takeaway
TESK aylık esnaf sayısı raporları (meslek kolu, il, cinsiyet) ve KOSGEB aylık kurulan/kapanan işyeri raporları bulundu. GİB basit usul/esnaf muaflığı hadleri için birincil sayfa açılamadı; SGK Bağ-Kur prim tutarı sayfası bulunamadı.

### Cited Findings
- TESK Mart 2026: 2.263.674 esnaf ve sanatkâr, 2.553.165 işyeri; kadın %19,27; en kalabalık meslek kolu bakkallık-bayilik-büfecilik (193.717). Veriler ESBİS ve Ticaret Bakanlığı kaynaklı (arama özeti). Aylık PDF'ler: 2026001-2026004. **[ARAMA]** — [TESK 2026003.pdf](https://tesk.org.tr/resimler/soneko/2026003.pdf); [2026004.pdf](https://www.tesk.org.tr/resimler/soneko/2026004.pdf); [Alomaliye haber](https://www.alomaliye.com/2025/12/23/turkiyede-2-27-milyon-esnaf-var-kadin-esnaf-orani-yuzde-19-23e-yukseldi/)
- KOSGEB aylık "Kurulan Kapanan İş Yeri İstatistikleri" PDF'leri (ör. Ocak 2026, Haziran 2025). **[ARAMA]** — [KOSGEB Ocak 2026](https://webdosya.kosgeb.gov.tr/Content/Upload/Dosya/Kurumsal/2026/Kurulan_Kapanan_%C4%B0%C5%9F_Yeri_%C4%B0statistikleri_Ocak_2026.pdf)
- 2026 hadleri 588 Sıra No'lu VUK Genel Tebliği ile; basit usul kira sınırı bir kaynakta 99.000 TL; büyükşehirlerde basit usul muafiyeti 1 Ocak 2026'dan itibaren kaldırılmış; blog kaynaklar tutarsız, birincil metin kontrol edilmeli. **[ARAMA]** — [Alomaliye, GVK Tebliği 332](https://www.alomaliye.com/2025/12/31/gelir-vergisi-genel-tebligi-seri-no-332-gvk-332/); [Forbes TR](https://www.forbes.com.tr/ekonomi/vergide-basit-usul-2026-da-kalkiyor-yeni-duzenlemeyle-ne-degisecek)
- SGK ana sayfasında İstatistik bölümü bağlantısı var (/istatistik/index/6863b1e8-c384-4f46-90c6-511dac2376d2/); Bağ-Kur prim tutarı sayfası ana sayfadan bulunamadı. **[AÇILDI]** — [SGK](https://www.sgk.gov.tr/)

### Inferences
- TESK/KOSGEB verisi işletme sayısı ve açılış-kapanış dinamiği (rekabet yoğunluğu, çıkış oranı) için kullanılabilir; ciro/fiyat içermez.

### Gaps
- GİB sayfası zaman aşımı (**[ERİŞİLEMEDİ]**); TOBB istatistikleri, belediye tarifeleri, oda tarifeleri, Bağ-Kur prim tutarları, asgari ücret sayfası: bulunamadı/aranmadı (arama bütçesi).
- TESK/KOSGEB PDF'leri açılmadı, yalnızca arama özetine dayanıyor.

## 4. Kapasite normları (randevu/gün, iş/çalışan/gün)

### Takeaway
MYK Ulusal Meslek Standartları (kuaför, güzellik uzmanı, makyaj vb.) var, ancak bunların bir işin süresi/günlük kapasite verdiği doğrulanamadı; bulunamadı.

### Cited Findings
- MYK, kuaför için Kadın (10UMS0093-4) ve Erkek (10UMS0094-4) seviye 4 meslek standartlarını ve seviye 3 erkek kuaförü belgesini yayımlıyor; TESK hazırlık yapmış; güzellik uzmanı seviye 4 ve makyaj uzmanı seviye 5 PDF'leri var. **[ARAMA]** — [Kadın kuaförü 4](https://www.myk.gov.tr/images/articles/editor/kadin_kuaforu4.pdf); [Erkek kuaförü 3](https://www.myk.gov.tr/images/articles/editor/Erkek_kuafr_3_.pdf); [Güzellik uzmanı 4](https://www.myk.gov.tr/images/articles/editor/guzellik_uzmani_seviye4.pdf); [Yeterlilik TR00102854](https://tyc.gov.tr/yeterlilik/kuafor-seviye-4-myk-mesleki-yeterlilik-belgesi-TR00102854.html)

### Inferences
- Meslek standartları görev/bilgi/beceri tanımlar; süre içeren tablolar varsa bunlar PDF'lerin içindedir (açılmadı).

### Gaps
- Sağlık Bakanlığı muayene süreleri, tamir süreleri (ör. servis flat-rate), randevu/gün normları için resmî kaynak bulunamadı; açılmadı.

## 5. Mevsimsellik / talep (resmî aylık kaynaklar)

### Takeaway
Aylık hizmet talebi için aday resmî seri: TÜİK Hizmet Üretim Endeksi (takvim/mevsim etkisinden arındırılmış ve ham). Bu oturumda URL doğrulanamadı.

### Cited Findings
- Hizmet Üretim Endeksi aylık yayımlanıyor (haber aktarımı). **[ARAMA]** — [Halk TV](https://halktv.com.tr/ekonomi/hizmet-sektoru-ocak-ayinda-vites-dusurdu-1014882h)

### Inferences
- Kişisel hizmetler için aylık talep yerine TÜFE hizmet kalemleri ve konaklama/ulaştırma istatistikleri (Kültür ve Turizm Bakanlığı, DHMİ) aranmalı; aranmadı.

### Gaps
- Aylık kişisel bakım/tamir talebi için resmî seri bulunamadı.

## 6. Uluslararası yedek: Eurostat, ILOSTAT, O*NET

### Takeaway
Eurostat SBS, NACE S95-S96 (kişisel ve ev eşyası tamiri, diğer kişisel hizmetler) dahil iş ekonomisini kapsar ve Türkiye'yi de içerebilir (doğrulanmadı). O*NET meslek/sektör verisi CC BY 4.0 ile indirilebilir.

### Cited Findings
- Eurostat SBS: NACE Rev.2 bölüm B-N, P-R ve S95-S96 kapsamı; sanayi, inşaat, ticaret, hizmetler; veritabanı ve "Copyright notice and free re-use of data" bağlantıları var. **[AÇILDI]** — [Eurostat SBS](https://ec.europa.eu/eurostat/web/structural-business-statistics)
- O*NET "Other Services" sektör sayfası: sayfa CC BY 4.0 lisanslı, tablo XLSX/CSV indirilebilir; kuaför ABD'de sektörde %45 çalışıyor; ücret rakamı sayfada yok, BLS'e yönlendiriyor. ABD verisi, Türkiye'ye doğrudan uygulanamaz. **[AÇILDI]** — [O*NET Online](https://www.onetonline.org/find/industry?i=81)

### Inferences
- Türkiye yerel verisi eksikse (ör. işletme başına çalışan oranı) Eurostat SBS yapısı ve ILOSTAT yedek olabilir; ancak AB ülkeleri fiyat/ücret düzeyi farklıdır, oran/yapı için kullanılmalı.

### Gaps
- ILOSTAT (ilostat.ilo.org/data) 403 Forbidden döndü **[ERİŞİLEMEDİ]**; lisans (CC BY olduğu varsayılmamalı) ve API doğrulanamadı.
- OECD kaynakları aranmadı. Eurostat'ta Türkiye kapsamı ve veritabanı kod listesi (ör. sbs_na_* tabloları) doğrulanmadı.
