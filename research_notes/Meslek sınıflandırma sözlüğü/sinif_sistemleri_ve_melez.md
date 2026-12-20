# Meslek sınıflandırma sistemleri, yeniden kullanım ve melez (hibrit) meslekler

Not: Araştırma tarihi 2026-12-20. Doğrulanamayan her şey "Gaps" altında belirtilmiştir. Çıkarımlar (Inferences) kaynak değil, benim yorumumdur.

## 1. Sistemlerin yapısı ve lisans/indirilebilirlik (ISCO-08, TÜİK, NACE, İŞKUR/TMS, MYK, O*NET)

### Takeaway
Yalnızca O*NET açıkça CC BY 4.0 ile lisanslı, makine-okunur (CSV/XLSX/JSON/SQL) ve lay-title (halk adı) içeren bir veri sunuyor; ISCO-08 yapısı/indeksi indirilebilir ama bulabildiğim sayfalarda açık lisans yok (ILO yeniden üretim için izin istiyor). TÜİK/İŞKUR/MYK için lisans ve makine-okunur indirme doğrulanamadı.

### Cited Findings
**ISCO-08 (ILO)**
- ISCO-08 dört düzeyli hiyerarşi: 10 ana grup (1 hane), 43 alt ana grup (2), 130 küçük grup (3), 436 birim grup (4). — [UN Statistics Division, ISCO-08 Classification Detail](https://unstats.un.org/unsd/classifications/Family/Detail/1067/)
- (ILO kendi tarihçe sayfasında 131 küçük grup diyor; kaynaklar arasında 130/131 farkı var.) — [ILO ISCO tarihçe](https://isco.ilo.org/en/archive/) (arama özetinden; sayfa tam okunmadı)
- UNSD sayfası ISCO-08 için kodlama indeksini PDF, TXT ve Excel olarak, ISCO-08↔ISCO-88 eşleme tablosunu PDF olarak sunuyor; sayfada ISCO-08 için ayrı lisans belirtilmiyor, yalnızca "© 2026 United Nations" altbilgisi var. — [UNSD](https://unstats.un.org/unsd/classifications/Family/Detail/1067/)
- ILO'nun "ISCO-08 structure" kaynak sayfası tek bir 29 KB PDF sunuyor ve sayfada lisans/kullanım şartı yok. — [ILO ISCO-08 structure](https://www.ilo.org/resource/isco-08-structure)
- ISCO-08 Cilt I'in bir kopyasındaki telif notu: çoğaltma/çeviri hakları için ILO Publications (Rights and Permissions) birimine başvurulmalı; yeniden üretim hakları kuruluşlarına (IFRRO) kayıtlı kurumlar kendi lisansları dahilinde kopyalayabilir. (Resmî ILO sayfası değil, üçüncü taraf barındırma.) — [Statistics Greenland kopyası, ISCO-08 Vol. I](https://stat.gl/publ/da/OF/201401/metoder/ILO%20ISCO08%20Volume%20I%202012.pdf)
- ISCO'da "iş (job)": bir kişi tarafından, işveren için ya da kendi hesabına yapılan görev ve sorumluluklar kümesi; gruplama beceri düzeyi ve beceri uzmanlaşmasına göre, yani yapılan işe göre (sektöre/ürüne göre değil). — [ILOSTAT/ILO ISCO özeti](https://ilostat.ilo.org/methods/concepts-and-definitions/classification-occupation%20) (arama özeti; sayfa 403 verdi, doğrudan okunamadı)
- ISCO-08 grup tanımları ilgili tanımlı bir ILO dosyasında (yapı + tanım + görevler + örnek meslekler) var: https://www.ilo.org/media/42041/download — bunu indirip okudum. Örnek birim grupları: Cooks 5120 ("hotels, restaurants and other eating places… plan, organize, prepare and cook meals"), Street food salespersons 5212 ("prepare and sell… hot or cold foods"), Bakers, pastry-cooks and confectionery makers 7512, Tailors, dressmakers, furriers and hatters 7531 ("fabricate, fit, alter and repair… made-to-measure clothing"), Photographers 3431, Pharmacists 2262, Dispensing opticians 3254 ("design, fit and dispense optical lenses"), Motor vehicle mechanics and repairers 7231, Hairdressers 5141, Shop salespersons 522. — [ILO ISCO-08 grup tanımları](https://www.ilo.org/media/42041/download)

**NACE Rev.2 / TÜİK faaliyet sınıflaması**
- Türkiye'nin sürümü uluslararası NACE üzerine TÜİK koordinasyonunda 6 haneli ulusal alt kırılımla yürütülüyor; TÜİK Sınıflama Sunucusu'nda güncel sürüm "NACE Rev.2.1-Altılı, 2026 [Ulusal Sınıflama]" olarak anılıyor (23 bölüm, 87 bölüm-division, 287 grup, 651 sınıf, 2.142 alt sınıf); GİB vergi kaydında 6 haneli kodu kullanıyor; 5429 sayılı Kanun kurumların TÜİK sınıflamalarını kullanmasını şart koşuyor. Bu kaynak ikincil bir blog/haber sitesi; TÜİK'in kendisi doğrulanmadı. — [alomaliye.com](https://www.alomaliye.com/2026/04/21/turkiyede-nace-faaliyet-siniflamalari/)
- TESK belgesi: NACE Rev.2 sınıf kodlarına 2 hane eklenerek 6 haneli alt kategoriler tanımlanmış. — [TESK](https://www.tesk.org.tr/resimler/nace.docx) (arama özeti)
- Eurostat içerik yeniden kullanımı Komisyon Kararı 2011/833/EU'ya tabi; kaynak belirtilirse yeniden kullanım serbest. NACE/RAMON'a özgü açık lisans metnini bulamadım. — [Eurostat copyright/licence policy](https://ec.europa.eu/eurostat/statistics-explained/index.php/Copyright/licence_policy); [EUR-Lex 2011/833/EU](https://eur-lex.europa.eu/eli/dec/2011/833/oj)

**İŞKUR / Türk Meslekler Sözlüğü (TMS) / TMSS**
- TMS ilk 1983'te yayımlanmış, 7.357 meslek içerdiği belirtiliyor (bir akademik çalışma bilişim alanından 160'ını inceliyor). — [Özkan & Mete, Sakarya Üniv.](https://ceko.sakarya.edu.tr/sites/ceko.sakarya.edu.tr/file/2_Bilisim_Sektorunde_Mesleki_Siniflama_Turk_Meslekler_Sozlugu_Bilisim_Meslekleri_Incelemesi_____Yilmaz_OZKAN__Hakan_METE2.pdf)
- Türkiye'de bugüne dek ISCO kullanılmış; TÜİK ve İŞKUR (TMS çerçevesiyle) ayrı çalışmış, ortak terminoloji sorunu çıkınca işbirliği protokolüyle "Türkiye Meslek Sınıflama Sistemi (TMSS)" çalışması başlatılmış; kitapçık "taslak" işaretli. — [TMSS Kitapçığı (immib.org.tr)](https://immib.org.tr/download/9fbcedd957fd4c408b0dd4a000887da2/TMSS%20K%C4%B0TAP%C3%87IK.pdf) (arama özeti; dosya 10 MB üstü olduğu için tam okunamadı)
- TÜİK'in TMS'nin ISCO-08 karşılıklarını İŞKUR uzmanlarıyla toplantılar ve internet taramasıyla belirlediğini anlatan bir SESRIC metaverisi var. — [SESRIC metadata](https://sesricdiag.blob.core.windows.net/sesric-site-blob/files/METADATA_Social_Classifications_EN.pdf) (arama özeti)
- İŞKUR genel kurul kararı: uluslararası standartlarla uyumlu ulusal meslek sınıflamasına geçiş ve TMS tanımlarının buna aktarılması. — [İŞKUR Euroguidance](https://euroguidance.iskur.gov.tr/medya/mbbgjwz4/10-genel-kurul-kararlari.pdf) (arama özeti)
- KOSGEB Ek-3 belgesi, Türkçe adlarla ISCO-08 tabanlı noktalı kodlar kullanıyor (örn. 1213.25 Proje Yöneticisi) — yani TMS/İŞKUR tarzı "4 hane + 2 hane" kodlaması fiilen kamu belgelerinde dolaşıyor. — [KOSGEB Ek-3](https://webdosya.kosgeb.gov.tr/Content/Upload/Dosya/Duyurular/2023/Ek_3-_Meslek_Kodlar%C4%B1.pdf)

**MYK Ulusal Meslek Standartları (UMS)**
- UMS'ler MYK Yönetim Kurulu onayıyla ve Resmi Gazete yayımıyla yürürlüğe giriyor; standartlarda ISCO-08 kodu yer alıyor (ör. bir ÖSYM belgesinde ISCO 08: 2351). — [MYK UMS hazırlama ve onaylama](https://myk.gov.tr/images/articles/editor/Ulusal_Meslek_Standartlari/pdf/ums_hazirlama_onaylama.pdf); [ÖSYM belgesi](https://dokuman.osym.gov.tr/pdfdokuman/2024/GENEL/ek1_umsd27022024.pdf) (arama özeti)
- MYK'nin UMS ana sayfası arama sonuçlarında geçen URL (`/ulusal-meslek-standard-ana/182`) 404 verdi; toplu/makine-okunur liste doğrulanamadı.

**O*NET**
- O*NET veritabanı CC BY 4.0 lisanslı (yalnızca veritabanı/indirilebilir dosyalar; Career Exploration Tools ayrı lisans, CC BY-ND 4.0 / geliştirici lisansı; web servisi verisi ayrı lisans). Atıf: sürüm numarasıyla "O*NET xx.x Database", USDOL/ETA, lisans bağlantısı; değiştirdiysen değişiklik belirtilmeli ve USDOL/ETA onayı ima edilmemeli. "O*NET" ticari markadır. — [O*NET Database Content License](https://www.onetcenter.org/license_db.html)
- 31.1 sürümü: Occupation Data 1.016 satır, Alternate Titles 54.295 satır, Sample of Reported Titles 8.189 satır, Task Statements 18.838 satır; biçimler XLSX, CSV, JSON; SQL (MySQL/SQL Server/Oracle); RDF. — [O*NET Database 31.1](https://www.onetcenter.org/database.html)
- Arama sonuçlarında 30.2/30.3 sürümleri de görünüyor; en güncel sürümü teyit için indirme sayfasına bakın. — [O*NET Database](https://onetcenter.org//database.html)

### Inferences
- Anahtar kelime sözlüğü için en temiz yasal kaynak O*NET Alternate Titles (CC BY 4.0), ancak İngilizce ve ABD odaklı; Türkçe için çeviri/uyarlama "türev eser" olur ve atıf+değişiklik notu gerekir.
- ISCO-08 grup başlıkları/tanımlarını "olgusal" kullanmak (kod numaraları, kendi yazdığınız anahtar kelime) düşük risklidir; ILO metnini kelimesi kelimesine çoğaltmak ILO izni gerektirebilir. Eğitim/araştırma projesi için bile en güvenli yol: kendi anahtar kelimelerinizi yazmak, ISCO kodunu yalnızca referans etiketi olarak tutmak ve ILO'ya atıf yapmak.
- TÜİK/İŞKUR/MYK listeleri kamu kurumu belgeleri olsa da açık lisansları doğrulanmadığı için toplu kopyalama yerine "ilham + kendi sözlüğünüz" yaklaşımı ve gerekirse kuruma yazılı izin/e-posta önerilir.

### Gaps
- TÜİK'in kendi sitesinde (tuik.gov.tr / Sınıflama Sunucusu) ISCO-08 Türkiye uyarlaması veya NACE listesi için lisans/yeniden kullanım şartı ve CSV/XLS indirme: doğrulanamadı (erişilen sonuçlar ikincil kaynaklar).
- İŞKUR meslek listesinin güncel makine-okunur indirilebilirliği ve TMS lisansı: doğrulanamadı; TMSS'nin nihai/yürürlük durumu doğrulanamadı.
- MYK UMS toplu listesi (CSV/Excel) ve kullanım şartları: doğrulanamadı.
- ILO'nun ISCO-08 dosyaları için resmi telif/lisans bildirimi: resmi sayfada bulunamadı (yalnızca üçüncü taraf kopyadaki telif notu).
- NACE Rev.2 için RAMON/Eurostat tarafında sınıflamaya özgü lisans metni: bulunamadı (genel Eurostat reuse politikası var).
- ISO/ISCO-08'in "130 mu 131 mi küçük grup" tutarsızlığı çözülmedi.

## 2. ISCO ve NACE notları mal-hizmet ayrımını nasıl yapıyor (ana faaliyet kuralı)

### Takeaway
NACE birim (işletme) bazında çalışır ve "ana faaliyet" = katma değere en çok katkı yapan faaliyettir (%50'yi aşması gerekmez); ISCO ise kişinin yaptığı işe (görev/becerilere) göre sınıflar, sektöre/ürüne göre değil. Perakende (G) için ayrı bir uyarlama var.

### Cited Findings
- NACE: bir birimin ana faaliyeti, birimin toplam katma değerine en çok katkı yapan faaliyettir; yukarıdan-aşağıya (top-down) yöntemle belirlenir ve %50 veya üstü olması gerekmez. İkincil faaliyet: çıktısı üçüncü kişilere sunulabilen diğer faaliyetler, katma değeri ana faaliyetten küçüktür. — [NACE Rev.2 Introductory Guidelines, §49-50 (Statistik Austria barındırıyor)](https://www.statistik.at/kdb/downloads/pdf/prod/NACE%20Rev.%202%20Introductory%20guidelines%20-%20EN.pdf)
- Yardımcı (ancillary) faaliyet yalnızca birimin kendi ana/ikincil faaliyetlerini desteklemek için vardır; çıktısı birimin nihai ürününün parçası değildir. — aynı belge, §51-52
- İki NACE kategorisi varsa >%50 olan ana faaliyettir; ikiden fazla olup hiçbiri %50 değilse top-down yöntem (önce bölüm, sonra division, grup, sınıf) uygulanır. Örnek karma faaliyet: "manufacture of bakery products combined with chocolate confectionery". — aynı belge, §67-69
- Ciro (turnover) katma değer yerine vekil olarak kullanılabilir ama ticarette ciro katma değerin zayıf göstergesidir (ticaret marjı düşük). — aynı belge, §61-64
- Bölüm G (toptan/perakende) için ayrı bir top-down uyarlaması var; perakende sınıfı, satılan mal sınıflarının sayısına (≤4 sınıf: uzmanlaşmış, ≥5: uzmanlaşmamış 47.1) göre belirlenir ve kural birimin perakende faaliyetine dayanır. — aynı belge, §73, §93-99
- NACE hem mal hem hizmet çıktısı veren tüm ekonomik faaliyetleri kapsar ve mal/hizmet ürün düzeyinde CPA/CPC ile ayrıca sınıflanır. — aynı belge, §18; [KSH TEÁOR metodolojisi](https://www.ksh.hu/docs/osztalyozasok/teaor/teaor_methodology.pdf) (arama özeti)
- ISCO-08'de meslek: kişinin yaptığı görevler kümesi, ister işveren için ister kendi hesabına; ILO tanım tablosu, örneğin Aşçı (5120) restoran vb. yerlerde yemek hazırlar, Terzi (7531) ısmarlama giysi üretir ve onarır; Sokak yemeği satıcısı (5212) yemeği hazırlayıp satar; Kuaför (5141), Mağaza satış elemanı (522: mal satar), Optisyen (3254) gözlük camını tasarlar/uyarlar/verir. — [ILO tanımlar](https://www.ilo.org/media/42041/download); [ILOSTAT](https://ilostat.ilo.org/methods/concepts-and-definitions/classification-occupation%20)

### Inferences
- ISCO, bir kişinin "restoran sahibi" gibi etiketini ayrı bir meslek yapmaz; ağırlıklı yapılan göreve (aşçı, garson, yönetici) gider. Bu, "ana gelir kuralı"nın ISCO'daki karşılığı olarak "baskın görev kuralı"dır; NACE ise "baskın katma değer" kuralıdır. Oyun için ikisinin ortak fikri: **tek bir baskın etken seç, geri kalanı ikincil say**.
- NACE'in "ciro katma değerin zayıf vekilidir (ticarette)" uyarısı, oyunda "satış geliri" yerine "brüt kâr/katma değer payı" ile karar verilebileceğini düşündürür; ancak anahtar kelimeli sınıflandırıcıda bu veriye erişilemeyeceği için pratik değildir.

### Gaps
- ISCO-08 Cilt I giriş metnindeki "sahibi/işveren hangi gruba girer, karma işler nasıl atanır" kuralının tam metni: tam Cilt I giriş bölümünü okuyamadım (yalnızca tanım tablosunu). Karma işlerde ISCO'nun "en çok zaman harcanan görev / beceri düzeyi ağırlığı" sıralaması doğrulanamadı.
- Çiçekçi için ISCO-08 birim grubu: tanım tablosunda "florist" araması sonuç vermedi; kod doğrulanamadı.
- Türkiye uyarlamasında (TÜİK NACE 6 hane) restoran+fırın gibi karma birimler için ek ulusal not: bulunamadı.

## 3. Melez meslekler ve anahtar kelime sınıflandırıcı için öneri (fiziksel mal / hizmet / dijital ürün / abonelik)

### Takeaway
Sınıflandırıcı için kural: önce açık anahtar kelimelerle eşle; birden fazla sınıf eşleşirse "ana gelir" varsayılanını uygula (sektör sözlüğüne göre önceden tanımlı), güven düşükse tek bir kısa netleştirme sorusu sor. Aşağıdaki liste ve varsayılanlar benim önerimdir; kaynaklar yalnızca dayanak noktalarını verir.

### Cited Findings
Dayanak (kaynaklı) örnekler:
- Restoran/kafe: ISCO'da yemek hazırlama (Cooks 5120, restoranlar dahil) ayrı, garson/servis ayrı; NACE'de yiyecek-içecek hizmetleri ayrı bölüm. — [ILO tanımlar](https://www.ilo.org/media/42041/download)
- Fırın: ISCO 7512 Bakers = ekmek, pasta vb. üretir; NACE tarafında "bakery products + chocolate confectionery" örneği karma faaliyet kuralıyla ele alınır. — [ILO tanımlar](https://www.ilo.org/media/42041/download); [NACE Guidelines §67](https://www.statistik.at/kdb/downloads/pdf/prod/NACE%20Rev.%202%20Introductory%20guidelines%20-%20EN.pdf)
- Terzi: ISCO 7531 hem imal hem onarım ("fabricate, fit, alter and repair"). — [ILO tanımlar](https://www.ilo.org/media/42041/download)
- Fotoğrafçı (3431), eczacı (2262), optisyen (3254, "design, fit and dispense optical lenses"), tamirci (7231 motorlu araç tamircisi), kuaför (5141) ISCO'da ayrı birim gruplar. — [ILO tanımlar](https://www.ilo.org/media/42041/download)
- Perakende satışta ayrı ISCO grubu (Shop salespersons 522) ve NACE G bölümü mal satışını imalattan ayırır. — [ILO tanımlar](https://www.ilo.org/media/42041/download); [NACE Guidelines §93-99](https://www.statistik.at/kdb/downloads/pdf/prod/NACE%20Rev.%202%20Introductory%20guidelines%20-%20EN.pdf)
- Girdi sahibi olan imalatçı (hammaddeye sahip ve çıktıya sahip) NACE'de imalat sayılır; taşeron/yalnızca dönüşümün bir kısmını yaptıran ise imalat sayılır, diğer durumlarda katma değer ilkesi uygulanır. — [NACE Guidelines (outsourcing paragrafı, §83 civarı)](https://www.statistik.at/kdb/downloads/pdf/prod/NACE%20Rev.%202%20Introductory%20guidelines%20-%20EN.pdf)

### Inferences
Önerilen melez tablo (varsayılan = önerim; "soru" = sorulacak netleştirme):

| Meslek (yazılan) | Çakışan türler | Önerilen varsayılan | Neden / ana gelir ipucu | Netleştirme sorusu |
|---|---|---|---|---|
| Restoran / kafe | fiziksel mal (yiyecek) + hizmet (servis) | **Hizmet** (yiyecek-içecek hizmeti) | NACE/ISCO yemek hazırlama+servis ayrı; gelir kalemi menü satışı | "Ağırlıklı geliriniz yerinde servis mi, paket/ürün satışı mı?" (paket ağırlıklıysa fiziksel mal) |
| Fırın / pastane | fiziksel mal + hizmet (kafe kısmı) | **Fiziksel mal** | ISCO 7512 üretici | "Gelirin çoğu ürün satışı mı, oturma/servis mi?" |
| Berber/kuaför (ürün satan) | hizmet + fiziksel mal (şampuan vb.) | **Hizmet** | ürün satışı ikincil | "Gelirin çoğu saç kesimi mi ürün satışı mı?" |
| Terzi | hizmet (tadilat) + fiziksel mal (ısmarlama) | **Hizmet** (tadilat ağırlıklı varsayımı); "dikim/imalat" geçerse fiziksel mal | ISCO 7531 ikisini birden içerir | "Çoğunlukla tadilat mı, sıfırdan dikim mi?" |
| Fotoğrafçı | hizmet + dijital ürün (dosya satışı) + fiziksel (baskı) | **Hizmet** | çekim ücreti ağırlıklıysa | "Gelir çekim ücreti mi, dijital dosya/stok satışı mı?" |
| Çiçekçi | fiziksel mal (perakende) + hizmet (aranjman/teslimat) | **Fiziksel mal** | perakende ağırlık | "Perakende satış mı, etkinlik/süsleme hizmeti mi?" |
| Tamirci (parça satan) | hizmet + fiziksel mal | **Hizmet** | NACE'de onarım ayrı faaliyet | "Gelirin çoğu işçilik mi, parça satışı mı?" |
| Eczacı | fiziksel mal (ilaç perakende) + hizmet (danışmanlık) | **Fiziksel mal** | gelir ilaç/ürün satışı ağırlıklı (varsayım) | (genelde gerek yok) |
| Optisyen | fiziksel mal (gözlük) + hizmet | **Fiziksel mal** | gelir gözlük/cam satışı (varsayım; ISCO tanımı da ürünü uyarlayıp verme) | (genelde gerek yok) |
| Üretici-satıcı (el yapımı, kendi ürününü satan) | fiziksel mal (+ dijital kanal) | **Fiziksel mal** | NACE: hammadde sahibi üretici = imalat | "Ürünü kendiniz mi üretiyorsunuz, yoksa alıp satıyor musunuz?" (alıp satıyorsa yine fiziksel mal/perakende) |
| Online öğretmen | hizmet (canlı ders) / dijital ürün (kayıtlı kurs) / abonelik (üyelik) | **Hizmet** (canlı ders); "kurs/video/ders kaydı" → dijital ürün; "üyelik/aylık" → abonelik | ISCO ayrı öğretmen grupları (ör. 233 ortaöğretim) hizmet/öğretme görevi | "Canlı ders mi, kayıtlı kurs mu, aylık üyelik mi?" |

Sınıflandırıcı kuralları (öneri):
1. **Önce işletme modeli kelimeleri**: "abonelik, üyelik, aylık, premium" → abonelik; "kurs, e-kitap, şablon, yazılım, uygulama, dijital, indir" → dijital ürün; "tamir, kesim, ders, danışman, temizlik" → hizmet; "üretim, atölye, imalat, mağaza, bayi" → fiziksel mal.
2. **Çakışırsa ana gelir kuralı** (NACE katma değer ilkesinin basitleştirilmişi): her meslek için sözlükte bir `varsayilan_tur` ve `ikincil_tur` tut; kullanıcı gelir payı vermezse varsayılanı kullan.
3. **Belirsizse veya eşleşme yoksa**: varsayılan olarak **hizmet** (en az varsayım, stok/üretim maliyeti simülasyonunu bozmaz); fakat "satış/mağaza/ürün" kelimesi geçiyorsa fiziksel mal.
4. **Tek bir kısa soru** (yukarıdaki tablodaki gibi), yalnızca skor farkı düşükse; oyun "kullanıcıya karışmaz" ilkesine göre ipucu/uyarı değil, kurulum ekranında bir seçim olarak sunulmalı (proje kuralı: CLAUDE.md).
5. Sözlüğü **kendi yazdığınız anahtar kelimelerle** kurun; O*NET Alternate Titles CC BY 4.0 ile kaynak olarak kullanılabilir (atıf zorunlu). Sözlük kayıtlarına `kaynak`, `güven`, `kontrol_et` alanları ekleyin (CLAUDE.md kuralı).

### Gaps
- Tablodaki "varsayılan" türler ve ağırlıklı gelir varsayımları (eczacı, optisyen, çiçekçi vb.) kaynaklı değil, benim çıkarımımdır; Türkiye'de gerçek gelir paylarını gösteren bir kaynak (ör. TÜİK/TESK meslek bazlı gelir kompozisyonu) bulamadım. Eczacı için ilaç satış gelirinin ağırlığı doğrulanamadı.
- Çiçekçi, online öğretmen (ISCO'da internet üzerinden öğretim için ayrı bir not) için ISCO/NACE notları doğrulanamadı.
- Hizmet sektörü ayrıntıları (öncelikli ilgi alanı) bu araştırmada yalnızca ISCO/NACE düzeyinde ele alındı; sektör bazlı Türkçe anahtar kelime listesi (ör. KOSGEB/TESK meslek listeleri) derinlemesine incelenmedi.
