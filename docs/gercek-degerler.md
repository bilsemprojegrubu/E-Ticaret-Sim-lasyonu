# Gerçek değerlerle eşleştirme (27 Aralık 2026)

Bu dosyayı `scripts/gercek-degerler.py` üretir. Oyun 1 Ocak 2027'de başladığı için bulunabildiğinde 2027 tutarları kullanıldı.

Dayanak türleri: **Resmi** 20, **Resmi veriden hesap** 23, **İkincil kaynak** 30, **Tahmin** 31. "Tahmin" yazan satırların kaynağı yoktur; gerçek veri diye sunulmamalıdır. Para değerleri kuruştur.

| Ayar | Eski | Yeni | Dayanak | Kaynak | Not |
|---|---|---|---|---|---|
| `vergi.asgari_ucret_net_aylik_kurus` | 2807550 | 3652110 | Resmi | Asgari Ücret Tespit Komisyonu kararı 2026/1, Resmî Gazete 25.12.2026/33471 (bloomberght.com/2027-asgari-ucret-karari-resmi-gazete-de-3798796) | 2027 net 36.521,10 TL; brüt 42.966 TL |
| `vergi.isveren_sgk_orani` | 0.2175 | 0.2175 | Resmi | ÇSGB asgari ücret 2027 (csgb.gov.tr): işveren primi %19,75 (2 puan indirimli) + işsizlik %2 | Artık brüt ücrete uygulanır |
| `vergi.isci_kesinti_orani` | 0.15 | 0.15 | Resmi | ÇSGB asgari ücret 2027: SGK %14 + işsizlik %1 | Netten brüte dönüşte kullanılır |
| `vergi.sahis_sgk_aylik_kurus` | 350000 | 1320375 | Resmi | uzmanpara.milliyet.com.tr, 2027 indirimli Bağ-Kur primi | Düzenli ödeyene 5 puan indirimli en düşük prim |
| `vergi.gelir_vergisi_dilimleri` | [{"ust": 19000000, "oran": 0.15}, {"ust": 40000000, "oran": 0.2}, {"ust": 150000000, "oran": 0.27}, {"ust": 530000000, " | [{"ust": 24000000, "oran": 0.15}, {"ust": 51000000, "oran": 0.2}, {"ust": 127000000, "oran": 0.27}, {"ust": 670000000, "oran": 0.35}, {"ust": null, "oran": 0.4}] | Resmi veriden hesap | 2026 ücret dışı tarife (190 bin/400 bin/1 milyon/5,3 milyon) x yeniden değerleme %27,83; 2027 tebliği bulunamadı | Eski dilim ücretlilerindi; esnafa ücret dışı tarife uygulanır |
| `vergi.gecikme_faizi_aylik` | 0.045 | 0.032 | Resmi | Cumhurbaşkanı Kararı 12028, Resmî Gazete 27.11.2026 (6183 s.K. m.51) |  |
| `vergi.vergi_ceza_carpani` | 0.5 | 1 | İkincil kaynak | VUK m.344: vergi ziyaı cezası kaybın bir katı |  |
| `vergi.kurulus_sahis_kurus` | 150000 | 950000 | İkincil kaynak | mukellef.co, faturaport.com: 2026 şahıs kuruluşu yaklaşık 9.500-13.500 TL | Aralığın en düşüğü |
| `vergi.kurulus_limited_kurus` | 1400000 | 2400000 | İkincil kaynak | faturaport.com: 2026 limited kuruluşu 24.000-32.000 TL | Aralığın en düşüğü |
| `vergi.muhasebeci_aylik_kurus` | 180000 | 850000 | Resmi veriden hesap | maliajanda.com (TÜRMOB 2026 tarifesi): limited 7.985 TL KDV dahil; %27,83 artış, KDV hariç |  |
| `vergi.muhasebeci_sahis_aylik_kurus` | 0 | 383000 | Resmi veriden hesap | maliajanda.com (TÜRMOB 2026 tarifesi): şahıs 3.593 TL KDV dahil; %27,83 artış, KDV hariç | Eskiden şahıs işletmesi muhasebeci ödemiyordu |
| `ekonomi.enflasyon_yillik` | 0.3 | 0.2411 | Resmi | TCMB Piyasa Katılımcıları Anketi, Aralık 2026 (forbes.com.tr) | 12 ay sonrası TÜFE beklentisi |
| `ekonomi.kur_baslangic_usd_try` | 4500 | 5168 | Resmi | TCMB Piyasa Katılımcıları Anketi, Aralık 2026 (forbes.com.tr) | 2026 yıl sonu beklentisi 51,68 |
| `ekonomi.kur_yillik_artis` | 0.32 | 0.1975 | Resmi veriden hesap | TCMB Piyasa Katılımcıları Anketi, Aralık 2026 (forbes.com.tr) | 51,68 → 61,89 |
| `ekonomi.eksi_hesap_faizi_yillik` | 0.75 | 0.514 | Resmi veriden hesap | TCMB azami kart/KMH faiz tablosu, 1/1/2027 satırı (tcmb.gov.tr) | Aylık %4,08 x 12, %5 BSMV eklenmiş |
| `ekonomi.mevduat_faizi_yillik` | 0.35 | 0 | Tahmin | Vadesiz ticari hesap faiz getirmez varsayımı | Eskiden kasadaki paraya yılda %35 faiz kendiliğinden işliyordu |
| `odeme.yontemler:kart.pay` | 0.66 | 0.625 | Resmi | Ticaret Bakanlığı, Türkiye'de E-Ticaretin Görünümü Raporu 2025 (ticaret.gov.tr), Grafik 32 |  |
| `odeme.yontemler:havale.pay` | 0.26 | 0.292 | Resmi | Ticaret Bakanlığı, Türkiye'de E-Ticaretin Görünümü Raporu 2025 (ticaret.gov.tr), Grafik 32 |  |
| `odeme.yontemler:kapida.pay` | 0.03 | 0.035 | Resmi | Ticaret Bakanlığı, Türkiye'de E-Ticaretin Görünümü Raporu 2025 (ticaret.gov.tr), Grafik 32 |  |
| `odeme.yontemler:diger.pay` | 0.05 | 0.048 | Resmi | Ticaret Bakanlığı, Türkiye'de E-Ticaretin Görünümü Raporu 2025 (ticaret.gov.tr), Grafik 32 |  |
| `odeme.yontemler:kart.komisyon` | 0.027 | 0.0299 | İkincil kaynak | ikas.com POS rehberi 2026: tek çekim %1,49-2,99; yasal tavan %3,39 (TCMB üye işyeri azami komisyon tablosu, Ocak 2027 (tcmb.gov.tr)) | Yeni ve küçük işletme aralığın üst ucunu öder |
| `odeme.komisyon_ust` | 0.035 | 0.0339 | Resmi | TCMB üye işyeri azami komisyon tablosu, Ocak 2027 (tcmb.gov.tr) |  |
| `kanallar.pazaryeri_komisyon` | {"pazaryeri_a": {"giyim": 0.19, "elektronik": 0.09, "aksesuar": 0.14, "gida": 0.11, "kozmetik": 0.16, "ev": 0.15, "kitap | {"pazaryeri_a": {"giyim": 0.2136, "elektronik": 0.11, "aksesuar": 0.2, "gida": 0.1444, "kozmetik": 0.1678, "ev": 0.1766, "kitap": 0.1856, "dijital": 0.2, "hizmet": 0.18, "abonelik": 0.1444}, "pazaryer | İkincil kaynak | Pazaryeri komisyon karşılaştırması 2026 (cea.net.tr/pazaryeri-komisyon-oranlari); dijital ve hizmet oranları tahmin |  |
| `kanallar.kanallar:pazaryeri_a.hizmet_bedeli_kurus` | 850 | 1099 | İkincil kaynak | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) |  |
| `kanallar.kanallar:pazaryeri_a.odeme_vade_gun` | [14, 30] | [14, 14] | İkincil kaynak | Pazaryeri komisyon karşılaştırması 2026 (cea.net.tr/pazaryeri-komisyon-oranlari) |  |
| `kanallar.kanallar:pazaryeri_a.kargo_barem` | null | [[19999, 3874], [34999, 7041]] | İkincil kaynak | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) | [sipariş tutarı üst sınırı, kargo ücreti], KDV hariç |
| `kanallar.kanallar:pazaryeri_a.kargo_anlasma_indirimi` | 0.3 | 0 | İkincil kaynak | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) | Tablo zaten anlaşmalı fiyat |
| `kanallar.kanallar:pazaryeri_b.hizmet_bedeli_kurus` | 500 | 1099 | İkincil kaynak | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) |  |
| `kanallar.kanallar:pazaryeri_b.odeme_vade_gun` | [7, 21] | [21, 21] | İkincil kaynak | Pazaryeri komisyon karşılaştırması 2026 (cea.net.tr/pazaryeri-komisyon-oranlari) |  |
| `kanallar.kanallar:pazaryeri_b.kargo_barem` | null | [[19999, 4399], [39999, 7599]] | İkincil kaynak | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) | [sipariş tutarı üst sınırı, kargo ücreti], KDV hariç |
| `kanallar.kanallar:pazaryeri_b.kargo_anlasma_indirimi` | 0.15 | 0 | İkincil kaynak | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) | Tablo zaten anlaşmalı fiyat |
| `kanallar.kanallar:pazaryeri_a.aylik_bakim_kurus` | 15000 | 0 | İkincil kaynak | Pazaryeri komisyon karşılaştırması 2026 (cea.net.tr/pazaryeri-komisyon-oranlari) | Aylık mağaza aidatı yok |
| `kanallar.kanallar:kendi_site.aylik_bakim_kurus` | 45000 | 332900 | İkincil kaynak | ikas.com/tr/fiyatlar: 39.948 TL/yıl + KDV, 12 aya bölündü | Hazır altyapıların alt paketi |
| `kanallar.kanallar:kendi_site.alan_adi_yillik_kurus` | 40000 | 89900 | İkincil kaynak | ikas.com: alan adı 899 TL |  |
| `kargo.fiyat_tablosu_kurus` | [6200, 6800, 7400, 8500, 11500, 14500, 17500, 24000] | [8195, 8195, 10000, 11061, 16418, 20203, 25209, 34860] | İkincil kaynak | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) | 0-1, 2, 3, 5, 10, 15, 20, 30 desi; KDV hariç |
| `kargo.desi_ustu_ek_kurus` | 800 | 965 | Resmi veriden hesap | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) | 20 ile 30 desi farkından |
| `kargo.yakit_ek_orani` | 0.04 | 0 | İkincil kaynak | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) | Tarife yakıt dahil |
| `kargo.firmalar:hizli.fiyat_carpan` | 1 | 1.12 | Resmi veriden hesap | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) | Tablodaki en ucuz ile diğer firma farkı |
| `kargo.firmalar:eko.fiyat_carpan` | 0.78 | 1 | İkincil kaynak | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) |  |
| `kargo.firmalar:bolge.fiyat_carpan` | 0.9 | 1.05 | Tahmin | Kaynak bulunamadı; tahmin |  |
| `kargo.firmalar:eko.gun` | [3, 5] | [2, 3] | Resmi veriden hesap | Ticaret Bakanlığı, Türkiye'de E-Ticaretin Görünümü Raporu 2025 (ticaret.gov.tr): ortalama teslim 42,2 saat |  |
| `kargo.firmalar:bolge.gun` | [2, 4] | [1, 3] | Resmi veriden hesap | Ticaret Bakanlığı, Türkiye'de E-Ticaretin Görünümü Raporu 2025 (ticaret.gov.tr): ortalama teslim 42,2 saat |  |
| `musteri.vergi_bolge_kargo_carpani` | {"yakin": 1, "orta": 1.25, "uzak": 1.55} | {"yakin": 1, "orta": 1, "uzak": 1} | İkincil kaynak | Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri) | Anlaşmalı e-ticaret tarifesi mesafeye göre değişmiyor |
| `huni.sayfa_sepet` | 0.08 | 0.075 | Resmi veriden hesap | braverytechnology.com 2026: Türkiye dönüşümü %1,8-2,5 |  |
| `huni.sepet_odeme` | 0.45 | 0.42 | Resmi veriden hesap | Türkiye sepet terk oranı yaklaşık %72 (braverytechnology.com) |  |
| `huni.odeme_siparis` | 0.8 | 0.67 | Resmi veriden hesap | Türkiye sepet terk oranı yaklaşık %72: 0,42 x 0,67 = 0,28 |  |
| `pazarlama.reklam:tbm_taban_kurus` | 320 | 420 | İkincil kaynak | bozbayajans.com: 2026 ilk çeyrek e-ticaret ortalama TBM 4,20 TL | Diğer ajanslar 2-20 TL veriyor |
| `onayarlar.kredi_tipleri:esnaf.ad` | "Esnaf kredisi" | "Banka ticari kredisi" | İkincil kaynak | TCMB PPK özeti 2026-55 |  |
| `onayarlar.kredi_tipleri:esnaf.faiz_yillik` | 0.42 | 0.503 | Resmi veriden hesap | TCMB PPK özeti 2026-55: ticari kredi %47,9, %5 BSMV eklenmiş |  |
| `onayarlar.kredi_tipleri:kgf.faiz_yillik` | 0.35 | 0.36 | İkincil kaynak | firmaplatformu.com: destekli KOBİ kredisi 24 aya kadar yıllık %36 |  |
| `onayarlar.kredi_tipleri:tuketici_kk.faiz_yillik` | 0.95 | 0.605 | Resmi veriden hesap | TCMB azami kart/KMH faiz tablosu, 1/1/2027 satırı (tcmb.gov.tr): aylık %3,88 x 12, %30 BSMV+KKDF |  |
| `hukuk.avukat_tipleri:genc.ucret_kurus` | 600000 | 3000000 | Resmi | Avukatlık Asgari Ücret Tarifesi, Resmî Gazete 3.11.2026/33419: tüketici mahkemesi 30.000 TL |  |
| `hukuk.avukat_tipleri:deneyimli.ucret_kurus` | 2500000 | 6200000 | Resmi | Aynı tarife: asliye mahkemesi 62.000 TL |  |
| `hukuk.giderler_kurus:harc` | 90000 | 93600 | Resmi veriden hesap | 2026 başvurma harcı 732 TL x %27,83 (hukukcularevi.com) |  |
| `hukuk.dava_turleri:tuketici_hakem.tutar_kurus` | [20000, 1500000] | [20000, 2700000] | Resmi veriden hesap | Ticaret Bakanlığı 2025: 907.515 başvuru, 12,4 milyar TL (ortalama yaklaşık 13.600 TL) | Yasal üst sınır 2027: 237.000 TL |
| `hukuk.dava_tur_dagilimi` | {"tuketici": 0.5, "ticari": 0.2, "is": 0.1, "marka": 0.1, "vergi": 0.1} | {"tuketici": 0.02, "ticari": 0.4, "is": 0.18, "marka": 0.2, "vergi": 0.2} | Tahmin | 237.000 TL altı tüketici uyuşmazlığı mahkemeye değil hakem heyetine gider (Resmî Gazete 25.12.2026/33471); kalan paylar tahmin |  |
| `onayarlar.yasak_secenekler:sahte_yorum.ceza_kurus` | 2500000 | 30100000 | Resmi veriden hesap | Reklam Kurulu 12.11.2026: 119 dosya, 35,87 milyon TL (dosya başı yaklaşık 301.000 TL) |  |
| `onayarlar.yasak_secenekler:yanıltıcı_indirim.ceza_kurus` | 3000000 | 29600000 | Resmi veriden hesap | Reklam Kurulu 2026: indirim reklamı 159 dosya, 47 milyon TL (ntv.com.tr) |  |
| `onayarlar.yasak_secenekler:kisisel_veri_satisi.ceza_kurus` | 15000000 | 32770100 | Resmi | VUK Genel Tebliği 599, KVKK 2027 ceza tablosu (cottgroup.com): veri güvenliği alt sınırı |  |
| `model.ceza_taban_kurus` | 500000 | 218487000 | Resmi | VUK Genel Tebliği 599, KVKK 2027 ceza tablosu (cottgroup.com): aydınlatma yükümlülüğü üst sınırı | Yasada ciroya bağlı tavan yok; eski 5.000 TL tavan kalktı |
| `model.tedarik_zam_yetisme_gunluk` | 0 | 0.01 | Tahmin | Kaynak bulunamadı; tahmin | Yaklaşık 70 günde yarıya iner; eskiden zamlar enflasyonun üstüne kalıcı biniyordu |
| `insan.temel_hata_olasiligi` | 0.02 | 0.0029 | Resmi veriden hesap | Garza ve ark. sistematik derleme: elle tek girişte alan başına hata %0,29 (ncbi.nlm.nih.gov/pmc/articles/PMC10775420) | Eski %2 tahminimdi; klinik veri girişinden uyarlandı |
| `olaylar.katalog:vergi_denetimi.siklik` | 0.1 | 0.0672 | Resmi | VDK 2025: 4,24 milyon mükellefin %6,72si denetlendi (turkiyegazetesi.com.tr) |  |
| `olaylar.katalog:veri_sizintisi.siklik` | 0.2 | 0.0005 | Resmi veriden hesap | KVKK 2025: 328 ihlal bildirimi / 634.611 e-ticaret işletmesi | Bildirilmeyen sızıntı sayılmaz. etki: {"ceza_kurus": [32770100, 65000000]} |
| `olaylar.katalog:kvkk_sikayeti.siklik` | 0.1 | 0.0014 | Resmi veriden hesap | KVKK 2025: 876 veri sorumlusuna ceza / 634.611 işletme | Ceza alt sınırı yasal tutar. etki: {"ceza_kurus": [10921400, 40200000]} |
| `olaylar.katalog:tuketici_sikayet.siklik` | 0.002 | 2.4e-05 | Resmi veriden hesap | 2025: 907.515 hakem başvurusunun %5,19u mesafeli satış / 1,94 milyar perakende işlem |  |
| `olaylar.katalog:asgari_ucret.siklik` | 1 | 1 | Resmi | Asgari Ücret Tespit Komisyonu kararı 2026/1, Resmî Gazete 25.12.2026/33471 (bloomberght.com/2027-asgari-ucret-karari-resmi-gazete-de-3798796) | 2026: %27, 2027: %30,1. etki: {"ucret_artis": [0.2, 0.31]} |
| `olaylar.katalog:dava_acilmasi.siklik` | 0.75 | 0.05 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:depo_yangin.siklik` | 0.3 | 0.01 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:hesap_askiya.siklik` | 0.2 | 0.05 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:viral.siklik` | 1.5 | 0.1 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:olumsuz_haber.siklik` | 1 | 0.1 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:sahte_yorum_saldiri.siklik` | 1 | 0.1 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:taklit_urun.siklik` | 1 | 0.2 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:tedarikci_iflas.siklik` | 0.2 | 0.05 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:navlun_patlamasi.siklik` | 1.5 | 0.3 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:kur_soku.siklik` | 1 | 0.3 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:urun_geri_cagirma.siklik` | 0.1 | 0.01 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:yatirimci_teklifi.siklik` | 0.3 | 0.02 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:satin_alma_teklifi.siklik` | 0.2 | 0.02 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:banka_bloke.siklik` | 0.1 | 0.02 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `olaylar.katalog:site_cokme.siklik` | 0.5 | 0.3 | Tahmin | Kaynak bulunamadı; tahmin | Görev metnindeki sıklık mikro işletme için abartılıydı. |
| `tedarik.depo_kira_aylik_kurus` | 250000 | 2000000 | Tahmin | Kaynak bulunamadı; tahmin | Küçük depo; bölgeye göre çok değişir |
| `urunler.urunler:su.kdv` | "g10" | "g1" | İkincil kaynak | 5189 s. Cumhurbaşkanı Kararı: temel gıda ve su KDV %1 (turkiyegazetesi.com.tr) |  |
| `urunler.urunler:su.fiyat_pazar_kurus` | 9500 | 17000 | İkincil kaynak | Belediye iştiraki 19 L iadeli damacana, Eylül 2026: 170 TL (hisse.net) |  |
| `urunler.urunler:su.maliyet_kurus` | 4800 | 9000 | Tahmin | Fabrika çıkışı 45-55 TL (halktv.com.tr); nakliye ve bayi payı tahmin |  |
| `urunler.urunler:su.yerel_teslim_kurus` | null | 3000 | Tahmin | Damacana kargoyla değil kendi kuryenle gider; adet başı tahmin |  |
| `urunler.urunler:elbise.fiyat_pazar_kurus` | 65000 | 79900 | İkincil kaynak | Pazaryeri yazlık elbise ilanları 750-800 TL |  |
| `urunler.urunler:elbise.maliyet_kurus` | 26000 | 32000 | Tahmin | Kaynak bulunamadı; tahmin |  |
| `urunler.urunler:elbise.iade_orani` | [0.2, 0.3] | [0.19, 0.24] | Resmi | Ticaret Bakanlığı, Türkiye'de E-Ticaretin Görünümü Raporu 2025 (ticaret.gov.tr), Grafik 13: giyim %21,6 |  |
| `urunler.urunler:kilif.fiyat_pazar_kurus` | 18000 | 29900 | İkincil kaynak | Pazaryeri ilanları 300-350 TL (n11, 2026) |  |
| `urunler.urunler:kilif.maliyet_kurus` | 3800 | 7000 | Tahmin | Kaynak bulunamadı; tahmin |  |
| `urunler.urunler:kilif.iade_orani` | [0.03, 0.06] | [0.08, 0.12] | Resmi veriden hesap | Ticaret Bakanlığı, Türkiye'de E-Ticaretin Görünümü Raporu 2025 (ticaret.gov.tr), Grafik 13: elektronik %12,0 |  |
| `urunler.urunler:elektronik.fiyat_pazar_kurus` | 85000 | 95000 | İkincil kaynak | Pazaryeri markasız TWS 950 TL (n11, 2026) |  |
| `urunler.urunler:elektronik.maliyet_kurus` | 52000 | 56000 | Tahmin | Kaynak bulunamadı; tahmin |  |
| `urunler.urunler:elektronik.iade_orani` | [0.08, 0.1] | [0.1, 0.14] | Resmi | Ticaret Bakanlığı, Türkiye'de E-Ticaretin Görünümü Raporu 2025 (ticaret.gov.tr), Grafik 13: elektronik %12,0 |  |
| `urunler.urunler:kahve.kdv` | "g10" | "g1" | Tahmin | Gıda sayıldı (%1); kahve için açık kaynak bulunamadı |  |
| `urunler.urunler:kahve.fiyat_pazar_kurus` | 62000 | 79500 | İkincil kaynak | 1 kg çekirdek kahve en ucuz 794,90 TL, 4.12.2026 (akakce.com) |  |
| `urunler.urunler:kahve.maliyet_kurus` | 34000 | 52000 | Tahmin | Kaynak bulunamadı; tahmin |  |
| `urunler.urunler:temizlik.fiyat_pazar_kurus` | 110000 | 350000 | İkincil kaynak | Gündelik ev temizliği 6.000 TLye kadar (ntv.com.tr, 27.02.2026); alt-orta düzey alındı |  |
| `urunler.urunler:temizlik.maliyet_kurus` | 52000 | 40000 | Tahmin | Malzeme ve yol; kendi emeğin hariç |  |
| `urunler.urunler:temizlik.hizmet` | {"kapasite_gun_kisi": 3, "saat_kisi_hizmet": 3, "iptal_orani": 0.06, "gelmeme_orani": 0.03} | {"kapasite_gun_kisi": 1, "saat_kisi_hizmet": 8, "iptal_orani": 0.06, "gelmeme_orani": 0.03} | Tahmin | Gündelik iş bir tam gündür |  |
| `urunler.urunler:yemek_kutusu.fiyat_pazar_kurus` | 75000 | 110000 | Tahmin | Kaynak bulunamadı; tahmin |  |
| `urunler.urunler:yemek_kutusu.maliyet_kurus` | 42000 | 65000 | Tahmin | Kaynak bulunamadı; tahmin |  |
