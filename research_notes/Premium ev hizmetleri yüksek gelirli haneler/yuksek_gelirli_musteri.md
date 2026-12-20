# Yüksek gelirli hanelerin hizmet satın alma davranışı (Türkiye odaklı)

Genel not: Aşağıdaki Türkiye rakamlarının çoğu TÜİK bültenlerinin alomaliye.com gibi bir derleme sitesindeki kopyasından/haber özetlerinden alındı (ikincil). TÜİK'in kendi tabloları doğrudan okunmadı. Etiketler: [ikincil] = haber/derleme, [birincil-özet] = birincil yayının özeti üzerinden, [çıkarım] = benim çıkarımım.

## 1. TÜİK Hanehalkı Bütçe Araştırması: gelir beşte birliklerine göre hizmet harcaması

### Takeaway
Gelir grubuna göre kalem bazında (kişisel bakım, ev hizmetleri, eğlence) pay ancak kısmen bulundu; net bulgu: en üst %20 lokantaya/konaklamaya %6,9 ayırıyor (2023), ulaştırma ve konut ağırlığı alt gruptan çok farklı. Kalem bazlı tam tablo için TÜİK tablolarına bakılmalı.

### Cited Findings
- 2023: en yüksek gelirli %20'lik grubun tüketim harcamasında "lokanta ve konaklama hizmetleri" payı %6,9; sayfada en düşük grup için bu kalem verilmemiş. Tüm hanelerde eğlence-spor-kültür payı %1,9; aylık ortalama tüketim harcaması hane başı 24.383 TL, eşdeğer fert başı 12.521 TL [ikincil, TÜİK bülteni 11 Haziran 2024 kopyası] — [Alo Maliye 2023](https://www.alomaliye.com/2024/06/11/hanehalki-tuketim-harcamasi-2023/)
- 2024: en yüksek %20'de ulaştırma %26,6, konut ve kira %22,1, gıda %12,8; en düşük %20'de konut ve kira %33,2, gıda %30,4, ulaştırma %10,1. Tüm hanelerde konut %26,0, ulaştırma %21,6, gıda %18,1 [ikincil, TÜİK 2 Haziran 2025 bülteni kopyası] — [Alo Maliye 2024](https://www.alomaliye.com/2025/06/02/hanehalki-tuketim-harcamasi-2024/)
- 2022: en üst %20 lokanta ve otel payı %6,8 [ikincil, arama özeti; sayfa ayrıca okunmadı] — [Alo Maliye 2022](https://www.alomaliye.com/2023/06/09/hanehalki-tuketim-harcamasi-2022/)
- Gelir dağılımı: eşdeğer hane kullanılabilir fert gelirinde en üst %20'nin payı 2023 referanslı yayında %49,8 (haber), 2025 yayınında (2024 geliri) %48 olarak haberleştirildi; sonuncuda yıllık ortalama eşdeğer fert geliri 332.882 TL [ikincil, haber; iki rakamın serisi tutarsız görünüyor, doğrulanmadı] — [Sözcü](https://www.sozcu.com.tr/en-zengin-yuzde-20-nin-toplam-gelirdeki-payi-yuzde-49-8-e-cikti-p18727), [NTV](https://www.ntv.com.tr/ntvpara/turkiyenin-en-yoksul-sehirleri-en-zengin-yuzde-20nin-payi-yuzde-48-oldu-1704813)

### Inferences
- [çıkarım] Üst grupta konut+gıda payı düşük, ulaştırma ve lokanta payı yüksek; yani üst gelir, zorunlu olmayan hizmetlere pay kaydırıyor (Engel yasasıyla uyumlu), ama ev hizmetine özel pay bulunamadı.
- [çıkarım] Simülasyonda kalem payı yerine "gelir grubu × hizmet talebi çarpanı" kullanılacaksa `kontrol_et: true` işaretlenmeli.

### Gaps
- Kişisel bakım, ev eşyası/ev hizmetleri ("ev bakımı") ve eğlencenin gelir grubuna göre paylarının tam rakamları: bulunamadı (resmi tablo okunamadı).
- Bir arama özeti 2023'te eğlence-spor-kültür harcamasının %51,9'unun en üst %20'ye, %2,8'inin en alt %20'ye ait olduğunu söyledi; kaynak sayfa doğrulanamadığından rakamı kullanma, bulunamadı sayılmalı.
- En alt grup için lokanta payı: bulunamadı.

## 2. Fiyat esnekliği, kalite beklentisi, "zaman satın alma" ve rahatlık tüketimi

### Takeaway
Zaman satın almanın mutluluğu artırdığı gösterildi ve etki gelir düzeyinden bağımsız çıktı; yüksek hizmet sunan firmaların müşterileri kalite beklentisi yüzünden rakip gelince ilk ayrılanlar. Afflüent müşteri için doğrudan fiyat esnekliği sayısı bulunamadı.

### Cited Findings
- Whillans, Dunn, Smeets, Bekkers, Norton (PNAS 2017, "Buying time promotes happiness"): ABD, Kanada, Danimarka, Hollanda'da n=6.271; zaman kazandıran hizmete harcayanlar daha yüksek yaşam doyumu bildirdi; ilişki gelir/servetle anlamlı biçimde değişmedi, alt gelirde daha güçlü ilişki raporlandı [birincil-özet] — [ADS özeti](https://ui.adsabs.harvard.edu/abs/2017PNAS..114.8523W), [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5559044)
- Aynı çalışmada 60 çalışan yetişkinle saha deneyi: bir hafta sonu 40 $ zaman kazandıran, bir hafta sonu maddi alışveriş; zaman alımı olumlu duygu artırdı. Kanada'da 98 kişiye 40 $ ek para sorulunca yalnızca %2'si zaman hizmetine yönlendireceğini söyledi, yani talep olduğundan az kullanılıyor [ikincil özet] — [UBC](https://psych.ubc.ca/news/new-research-using-money-to-buy-time-linked-to-increased-happiness/), [ScienceDaily](https://www.sciencedaily.com/releases/2017/07/170724161258.htm)
- 2025 JPSP (Whillans, Pow, Gladstone): zaman kazandıran hizmetler (temizlik, yemek servisi) satın alan çiftlerde ilişki memnuniyeti daha yüksek [ikincil haber özeti] — [HBS Working Knowledge](https://www.library.hbs.edu/working-knowledge/why-outsourcing-chores-is-good-for-your-relationship)
- Buell, Campbell, Frei (HBS; ABD bankası, 644 pazar, 2002-2006): en yüksek hizmet düzeyindeki firmaların müşterileri, rakip gelince en önce ayrılıyor; hizmet duyarlılığı artan beklentiyle yükseliyor. Sayısal esneklik verilmemiş [ikincil, HBS özeti] — [HBS](https://www.library.hbs.edu/working-knowledge/what-loyalty-high-end-customers-are-first-to-flee)

### Inferences
- [çıkarım] Yüksek gelirli müşteri için kalite/zaman duyarlılığı yüksek, fiyat duyarlılığı görece düşük varsayımı makul ama bu kaynaklar doğrudan ölçmedi; simülasyonda güven düşük işaretlenmeli.
- [çıkarım] Zaman alımının faydası gelir-bağımsız ise, düşük gelirli hanelerde engel esas olarak bütçe, tercih değil.

### Gaps
- Afflüent vs. diğer gelir grupları için fiyat esnekliği katsayısı: bulunamadı.
- Türkiye'de ev işi dış kaynak kullanımı nedenlerine dair veri: bulunamadı.
- Tam metin PNAS makalesi okunmadı; özetlerden alındı. Hollandalı milyonerlerle ilgili alt örneklem rakamları kaynaklarda tutarsız, kullanılmadı.

## 3. Güvene dayalı hizmetlerde sadakat, tekrar satın alma, değiştirme

### Takeaway
Sektör kaynakları afflüent sadakatinin ana sürücüsünün güven olduğunu söylüyor; puan/ödül programları etkisini kaybediyor. Ev hizmeti için özel veri bulunamadı.

### Cited Findings
- J.D. Power: zengin müşteri sadakatinde temel sürücü güven; varlık yönetiminde işlem ötesi güven inşa ediliyor [ikincil, sektör] — [J.D. Power](https://www.jdpower.com/business/resources/what-drives-affluent-client-loyalty-preferences)
- Financial Services Forum: "mass affluent" sadakatinde güven ve hizmet kalitesi önde; basit puan ödülleri eskisi kadar bağlamıyor [ikincil, sektör] — [FS Forum](https://thefsforum.co.uk/knowledge-hub/strategies/loyalty-from-the-affluent-middle/)
- Collinson: 10 ülkede en üst %10-15 gelir diliminde sadakat programı üyeliği 2014'ten beri %20 düşmüş [ikincil, sektör] — [Collinson](https://www.collinsongroup.com:443/insights/increasing-the-loyalty-of-the-global-mass-affluent-consumer)
- J. Acad. Mark. Sci. 2017 (havayolu verisi): davranışsal sadakat arttıkça fiyat duyarlılığı artıyor; duygusal bağlılık (hizmetle kurulan) fiyat duyarlılığını azaltıyor [ikincil, özet] — [IDEAS/RePEc](https://ideas.repec.org/a/spr/joamsc/v45y2017i6d10.1007_s11747-016-0491-8.html)

### Inferences
- [çıkarım] Ev hizmetinde (kapıya giren kişi) güven kritik; ilk iyi deneyim sonrası tekrar satın alma yüksek, ama kalite düşünce hızlı ayrılma (Buell vd.) simüle edilebilir.

### Gaps
- Ev hizmetleri/kişisel bakım için afflüent müşterilerin yenileme ve ayrılma oranları: bulunamadı. Finans ve havayolu bağlamları genellenemeyebilir.

## 4. Segmentasyon şemaları

### Takeaway
TÜİK'in 2023 Sosyoekonomik Seviye (SES) sınıflaması 7 düzeyli, idari kayıtlara dayalı ve doğrudan segment olarak kullanılabilir; Ipsos/KMG ABC1 benzeri sosyal statü gelire doğrudan karşılık gelmiyor.

### Cited Findings
- TÜİK Sosyoekonomik Seviye 2023 (18 Ağustos 2025): 26 milyondan fazla hanenin tamamı; gelir düzeyi, ortalama eğitim yılı ve meslek bilgisinden idari kayıtlarla hesaplanıyor; dağılım: en üst (A+) %1,1, üst (A) %11,0, üst altı %16,4, üst orta %19,7, alt orta %16,5, alt %18,6, en alt %16,7 (kodlar sayfada değil, sıradan çıkarıldı) [ikincil kopya] — [Alo Maliye SES 2023](https://www.alomaliye.com/2025/08/18/sosyoekonomik-seviye-2023/)
- Ipsos KMG: sosyal statü grupları aile bireylerinin ve bir kuşak öncesinin eğitim/iş durumuna göre kurulur, doğrudan gelir gruplarını yansıtmaz; AB grubunun %43'ü en üst gelir grubunda, DE'nin %22'si (tarih 2009 olabilir, eski) [birincil, Ipsos sayfası] — [Ipsos](https://www.ipsos.com/tr-tr/node/224456)
- TÜİK gelir beşte birlikleri (eşdeğer hane kullanılabilir fert geliri) ve %10'luk gruplar Gelir ve Yaşam Koşulları Araştırması'nda yayımlanıyor — [Alo Maliye gelir dağılımı 2023](https://www.alomaliye.com/2024/01/29/gelir-dagilimi-istatistikleri-2023/)

### Inferences
- [çıkarım] Simülasyon için 3-5 segment önerisi: A+/A birleşik "yüksek" (~%12), B+/B "üst orta" (~%36), C+/C/D "orta-alt" (~%52); oranlar TÜİK SES 2023'ten.
- [çıkarım] ABC1 tanımı için Türkiye'de açık yüzde bulunamadı; TÜİK SES A+/A en yakın vekil.

### Gaps
- Ipsos KMG güncel SEG (A, B, C1, C2, D, E) yüzdeleri: bulunamadı.
- TÜİK SES düzeylerinin gelir eşikleri (TL): bulunamadı.

## 5. Türkiye'de yüksek gelirli hane sayısı/payı

### Takeaway
Resmi bir "yüksek gelirli hane" tanımı bulunamadı; en yakın veri TÜİK SES 2023: A+ %1,1, A %11,0.

### Cited Findings
- 26 milyondan fazla hane üzerinden A+ %1,1, A %11,0 [ikincil kopya] — [Alo Maliye SES 2023](https://www.alomaliye.com/2025/08/18/sosyoekonomik-seviye-2023/)
- En üst gelir beşte birlikleri toplam gelirin yaklaşık %48-49,8'ini alıyor (bkz. Bölüm 1).

### Inferences
- [çıkarım] %1,1 ≈ 290 bin hane (26 milyon × %1,1); %12,1 ≈ 3,1 milyon hane. Mutlak sayı kaynakta verilmedi.
- SES yalnız gelire değil eğitim ve mesleğe de dayanıyor; "yüksek gelir" ile aynı değil.

### Gaps
- Belirli TL eşiğin üzerindeki hane sayısı: bulunamadı. Mutlak A+/A hane sayısı: bulunamadı (yalnızca yüzde).
