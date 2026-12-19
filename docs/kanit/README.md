# 1 milyar sanal TL denemesi

Oyun olduğu gibi (talep ve ekonomi ayarlarına dokunulmadan) bir botla oynatıldı: `scripts/kanit.ts`
(tohum 2). Strateji: şahıs işletmesi, 4 kanal açık, tek ürün olan dijital `kurs`, fiyatı her 30 günde
enflasyon endeksine göre güncelleme. Ekran görüntüleri bu kayıtların gerçek arayüzde yüklenmesiyle alındı.

| Gün | Banka (sanal TL) |
|---|---|
| 0 | 50.000 → 43.820 (kuruluş) |
| 365 | 333.815 |
| 1.000 | 1.004.791 |
| 5.000 | 51.908.641 |
| 9.606 | **1.000.190.311** |

**Dürüst notlar**
- Bu rakam **nominal**dir. Oyundaki enflasyon yılda yaklaşık %30'dur; 9.606. günde endeks ≈ 994 olduğundan
  **enflasyondan arındırılmış değer yaklaşık 1,0 milyon TL**'dir.
- Gelirin büyük kısmı **faiz geliri** (hesap 642) ve çok az sayıda yüksek fiyatlı satıştır.
- Yalnızca dijital ürün kâr ediyor; fiziksel ürünlerin hepsi hâlâ zarar ediyor (bkz. `docs/denge.md`, `PROGRESS.md`).
- Yaklaşık 26 simüle yıl sürer. Başka bir tohum (4) 10.548. günde ulaştı.
- Üretmek için: `KLASOR=. TOHUM=2 npx tsx scripts/kanit.ts`
