# Ekonomi dengesi

Yöntem: `scripts/denge2.ts` her ürün kartı × kanal × reklam (0 / 50 TL gün) için 8 tohumla 1 yıl oynar,
yıl sonu banka bakiyesinin ortancasını yazar. Başlangıç sermayesi 50.000 TL, şahıs işletmesi.

## Bulgu (ilk ölçüm)
Organik görünürlük çok düşüktü (kendi site 0,0005; pazaryeri A 0,006). Rakip havuzu 0,62 ve "diğer" 0,3 olduğundan
oyuncunun payı yaklaşık %0,5 çıkıyordu. Hiçbir ürün/kanal birleşimi kâr etmiyordu (en iyisi yaklaşık −62 bin TL).

## Değişiklik (`config/kanallar.json`, `organik_baslangic`, hepsi `kontrol_et: true` tahmin)
| Kanal | Önce | Sonra |
|---|---|---|
| kendi_site | 0,0005 | 0,012 |
| pazaryeri_a | 0,006 | 0,05 |
| pazaryeri_b | 0,004 | 0,035 |
| sosyal | 0,0008 | 0,015 |

## Sonuç
- Pazaryeri A'da kahve ve elektronik kâr edebiliyor (kahve +20 ila +48 bin TL, elektronik +3 ila +16 bin TL).
- Düşük marjlı ürünler (su, kılıf, yemek kutusu) ve kendi site hâlâ zarar ediyor. Kendi site için reklam ve SEO gerekir.
- Kötü kararlar (yanlış kanal, aşırı reklam) hâlâ cezalandırılıyor.
- Sabit giderin büyük kısmı Bağ-Kur primi (7.200 TL/ay tahmin). Bu değer de `kontrol_et`.
- `temizlik` (hizmet) 0 sipariş veriyor: hizmet kapasitesi/stok modeli bu betikte kurulmadı, ayrıca bakılacak.
- Dengeleme bitmedi. Bu bir ilk geçiş.
