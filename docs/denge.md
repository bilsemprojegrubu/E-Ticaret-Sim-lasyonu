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
