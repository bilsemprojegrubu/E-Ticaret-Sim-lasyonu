# Ekonomi dengesi (ikinci geçiş)

**Durum: dengelendi denemez.** Bu bir ayar turudur. Aşağıdaki sayıların hepsi bizim tahminimizdir (PDF'te yok), `kontrol_et: true` işaretlidir ve gerçek veriyle doğrulanmadı.

## Ölçüt
Kâr = 1 yıl sonunda banka − 50.000 TL başlangıç sermayesi. 8 tohum, 6 ürün, bot stratejileri (`scripts/denge3.ts`). Medyan değerler.

## Değiştirilen ayarlar
| Ayar | İlk | Şimdi | Neden |
|---|---|---|---|
| kanallar.organik_baslangic pazaryeri_a | 0,05 | 0,3 | Oyuncunun pazar payı %0,5 civarıydı |
| pazaryeri_b | 0,035 | 0,2 | aynı |
| kendi_site | 0,012 | 0,08 | aynı |
| sosyal | 0,015 | 0,07 | aynı |
| vergi.sahis_sgk_aylik | 7.200 TL | 3.500 TL | Sabit gider kârı tamamen eziyordu |
| itibar.guven_artis_gunluk | 0,0012 | 0,004 | Güven 90 günde ancak 0,04 artıyordu |
| itibar.guven_siparis_basina | 0,0004 | 0,002 | aynı |
| itibar.guven_yorum_basina | 0,0008 | 0,003 | aynı |
| urunler.kurs.temel_talep | 45 | 18 | Dijital kurs beceri istemeden +373 bin TL kazandırıyordu |

## Sonuçlar (kâr, bin TL, medyan)
| strateji | su | elbise | kılıf | elektronik | kahve | yemek kutusu | pozitif |
|---|---|---|---|---|---|---|---|
| iyi pazaryeri | −25 | −48 | +154 | −69 | −28 | −82 | 9/48 |
| iyi + reklam 30 | −44 | −54 | +77 | −74 | −43 | −82 | 7/48 |
| kendi site + reklam 50 | −120 | −72 | −35 | −88 | −74 | −110 | 1/48 |
| fiyat ×1,5 | −28 | −43 | −19 | −43 | −6 | −66 | 8/48 |
| aşırı reklam | −291 | −265 | −113 | −267 | −259 | −293 | 2/48 |
| stok yenilemez | −51 | −44 | −32 | −52 | −48 | −67 | 0/48 |
| zararına fiyat ×0,8 | −47 | −68 | +86 | −78 | −50 | −164 | 8/48 |

Dijital kurs: iyi pazaryeri +78 bin (7/8), kendi site + reklam −52 bin, aşırı reklam −29 bin.

## Fiyat taraması (pazaryeri A)
Kahve: 0,9× −61k, 1,0× −28k, 1,1× −4k, **1,2× +48k**, 1,3× −30k. Su 1,2× +18k. Elbise ve elektronik her fiyatta zarar.

## Ne söyleyebiliriz
- Kötü kararlar (aşırı reklam, stok yenilememe, kendi sitede reklam) cezalandırılıyor.
- İyi fiyat seçimi bazı ürünlerde kâr getiriyor.
- Çoğu fiziksel ürün saf botla hâlâ zarar ediyor: birim marjı ince (kahvede katkı payı satışın yaklaşık %15'i), kargo ve komisyon büyük pay alıyor.

## Bilinen sorunlar
- `kılıf` ve `kurs` fazla kârlı, `elbise` ve `elektronik` her fiyatta zararda. Ürünler arası denge yok.
- `temizlik` (hizmet) botla hiç sipariş almıyor.
- Güven krizden sonra alt sınırda takılıyor. `kriz_toparlanma_gun` motorda uygulanmadı.
- Tedarikçi borcunun gecikme faizi vergi gecikme oranını (aylık %4,5) kullanıyor, sert.
- Reklamla müşteri edinme maliyeti yaklaşık 220 TL. Düşük marjlı ürünlerde reklam yapısal olarak kârsız.

---

# Üçüncü geçiş: ölçüm (ayar değişmedi)

Bu turda hiçbir sayı değiştirilmedi. Amaç, oyunun "kâr edilebilir mi, ve fazla kolay mı" sorusunu ölçmekti. Betikler: `scripts/portfoy.ts` (çoklu ürün, 6 tohum), `scripts/roas.ts` (reklam getirisi). Başlangıç sermayesi 50.000 TL. Bot stok yeniler, isteğe bağlı olarak (`FIYAT=1`) fiyatı enflasyona göre 30 günde bir günceller.

## 1 yıl
| Portföy | Sonuç (banka + stok, bin TL) | Kârda |
|---|---|---|
| 8 ürünün hepsi, reklamsız | 114 – 231 | 6/6 |
| kılıf + kahve + kurs + temizlik, reklam 30 TL/gün | 2 – 162 | 5/6 |
| su + kılıf + kahve + elbise (yalnızca fiziksel) | −8 – 22 | 0/6 |

Küçük ve yalnızca fiziksel portföy zararda. Sebep: yıllık sabit gider yaklaşık 52 bin TL (içinde Bağ-Kur tahmini var, `kontrol_et`) ve satışlar 40–140 bin TL.

## 3 yıl, 8 ürün
- Fiyat güncellenmezse maliyet enflasyonla artar, marj erir, 6 tohumdan 5'i sermayenin altına düşer.
- Fiyat enflasyonla güncellenirse sonuç 108 – 689 bin TL, 6/6 kârda. Sayılar patlamıyor.

## Reklam
120 gün, sınırsız stok ve sermaye ile ölçüldü (kılıf, kahve, temizlik):
- Günde 3 TL kadar küçük bütçe sipariş sayısını yaklaşık %5 artırıyor, kâra küçük pozitif katkı veriyor.
- 100 TL/gün ve üstü getirisi düşük: 500 TL/gün'de sipariş +%17 ile +%75, kâr ise düşüyor. 2.000 TL/gün'de zarar.
- Bunun nedeni `tbm_taban_kurus` (3,20 TL) ve doygunluk üssü (0,6). Dönüşüm oranı %2 civarında kalınca bir müşteri 150 TL'nin üstüne mal oluyor, kılıfın marjı bunu karşılamıyor. Ayar değiştirilmedi, bunun gerçekçi olduğuna karar verdik.

## Gözlemler
- **Bozulan stok:** Bot bozulabilir ürünlerden fazla alınca "Son kullanma tarihi geçti" kaydı 92–114 bin TL'ye çıkıyor (hesap 689). Ceza değil, stok zararı.
- **Tohum farkı:** Aynı strateji için tohumlar arası fark 3 kata kadar çıkıyor (örnek: kılıf, 520 ile 1.529 sipariş).
- **Yıl kapanışı:** Yıl sonunda gelir hesapları kapatıldığı için çok yıllı ölçümlerde yalnızca son yılın satışı görünüyor. Betik buna göre okunmalı.

## Açık sorular
- Bağ-Kur primi (3.500 TL/ay) PDF'te yok. Küçük portföyün zarar etmesi büyük ölçüde buna bağlı. Gerçek değer sorusu `SORULAR.md`'de.
- Reklam doygunluğu ve tıklama başı maliyet tahmin. Gerçek veri bulunursa ayarlanmalı.

# Dördüncü ölçüm: gerçek değerlerle eşleştirme (2026-12-27)

Değerlerin listesi ve kaynakları: `docs/gercek-degerler.md` (`scripts/gercek-degerler.py` üretir). Ölçüm: `scripts/hayatta-kalma.ts`, 12 tohum.

## Düzeltme: önceki ölçümler hatalıydı
`portfoy.ts`, `tara.ts` ve `urun-taramasi.ts` satış hızını yanlış anahtarla okuyordu (`talep` anahtarı `ürün:kanal:grup` biçimindedir). Bot satışını 0 sanıp stoku doğru yenilemiyordu. Yukarıdaki üçüncü ölçümün kâr rakamları bu yüzden güvenilir değildir. Betikler düzeltildi.

## Bu ölçümde bulunan motor hataları
- **Alış zammı iki kez sayılıyordu:** Tedarikçi zamları enflasyonun üstüne kalıcı biniyordu (12. tohumda 3 yılda ek 4,8 kat). Artık zam, pazar fiyatı yetiştikçe erir.
- **Yanlış fiyat girişi fazla sıktı:** %2 yerine %0,29.
- **Eksik giderler:** Şahıs işletmesi mali müşavir ödemiyordu, çalışan maliyeti net ücretten hesaplanıyordu, kasadaki paraya kendiliğinden faiz işliyordu.

## Sonuç (artıda = banka + stok + alacak − borç sıfırın üstünde)
| Başlangıç | 1. yıl artıda | 2. yıl artıda |
|---|---|---|
| 50 bin TL, Bağ-Kurlu, tek ürün (kılıf) | 0/12 | 0/12 |
| 50 bin TL, başka işte sigortalı, tek ürün (kılıf) | 12/12 | 11/12 |
| 50 bin TL, başka işte sigortalı, 3 ürün | 12/12 | 12/12 |
| 300 bin TL, Bağ-Kurlu, 4 ürün | 9/12 | 4/12 |
| 50 bin TL, Bağ-Kurlu, dijital kurs | 11/12 | 11/12 |
| 50 bin TL, Bağ-Kurlu, ev temizliği | 12/12 | 12/12 |
| 100 bin TL, Bağ-Kurlu, damacana su | 11/12 | 9/12 |
| 50 bin TL, Bağ-Kurlu, yemek kutusu | 1/12 | 0/12 |
| Toplam | 68/96 (%71) | 59/96 (%61) |

TÜİK 2025 iş demografisinde girişimlerin 1 yıl hayatta kalma oranı %74,2, 2 yıl %59,7. Sayılar yakın ama **bu bir doğrulama değildir**: senaryo karışımını biz seçtik, "artıda olmak" ile "kapanmamış olmak" aynı şey değildir ve talep değerleri tahmindir.

## Hâlâ gerçek hayattan ayrılan noktalar
- Yeni mağazanın ilk aylardaki sipariş sayısı ve organik görünürlüğü için veri bulunamadı; talep muhtemelen iyimser.
- Eksi hesabın limiti yok; gerçekte banka bir noktada ödemeyi keser. Haciz ve iflas akışı da eksik.
- Toptan alış maliyetlerinin çoğu tahmindir.
- 2027 gelir vergisi dilimleri yayımlanmadığı için 2026 tarifesi yeniden değerleme oranıyla büyütüldü.
