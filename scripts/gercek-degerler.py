"""Gerçek (Türkiye, 2026 sonu / 2027 başı) değerleri config dosyalarına yazar ve docs/gercek-degerler.md üretir.
Çalıştır: python3 scripts/gercek-degerler.py
Dereceler: R = resmi kaynak (kontrol_et false), H = resmi veriden hesap, I = ikincil kaynak, T = tahmin (kaynak yok)."""
import json, collections, subprocess
TABAN='8dce3d8'  # karşılaştırma ve başlangıç noktası: gerçek değerlerden önceki sürüm
T='2026-12-27'
cfg={}
def yukle(f):
    if f not in cfg: cfg[f]=json.loads(subprocess.check_output(['git','show',f'{TABAN}:config/{f}.json']))
    return cfg[f]
tablo=[]
GUV={'R':('yüksek',False),'H':('orta',True),'I':('orta',True),'T':('düşük',True)}
def oku(o,p):
    for x in p: o=o[x]
    return o
def yaz(yol,deger,der,kaynak,not_=''):
    """yol: 'dosya.yaprak' ya da 'dosya.yaprak:ic.yol'"""
    ana,_,ic=yol.partition(':'); f,y=ana.split('.',1); leaf=yukle(f)[y]
    if ic:
        p=ic.split('.'); p=[int(x) if x.isdigit() else x for x in p]; o=oku(leaf['deger'],p[:-1]); eski=o.get(p[-1]) if isinstance(o,dict) else o[p[-1]]; o[p[-1]]=deger
        leaf.setdefault('_k',[]).append((ic,der,kaynak))
    else:
        eski=leaf['deger']; leaf['deger']=deger; leaf.setdefault('_k',[]).append(('',der,kaynak))
    leaf['tarih']=T
    tablo.append((yol,eski,deger,der,kaynak,not_))

AU='Asgari Ücret Tespit Komisyonu kararı 2026/1, Resmî Gazete 25.12.2026/33471 (bloomberght.com/2027-asgari-ucret-karari-resmi-gazete-de-3798796)'
TCMBK='TCMB azami kart/KMH faiz tablosu, 1/1/2027 satırı (tcmb.gov.tr)'
TCMBP='TCMB üye işyeri azami komisyon tablosu, Ocak 2027 (tcmb.gov.tr)'
ANK='TCMB Piyasa Katılımcıları Anketi, Aralık 2026 (forbes.com.tr)'
ETB="Ticaret Bakanlığı, Türkiye'de E-Ticaretin Görünümü Raporu 2025 (ticaret.gov.tr)"
KVK='VUK Genel Tebliği 599, KVKK 2027 ceza tablosu (cottgroup.com)'
BK='uzmanpara.milliyet.com.tr, 2027 indirimli Bağ-Kur primi'
EZV='Pazaryeri kargo ve hizmet bedeli tarifeleri, Ekim-Kasım 2026 (ezv.com.tr/kargo-ucretleri)'
CEA='Pazaryeri komisyon karşılaştırması 2026 (cea.net.tr/pazaryeri-komisyon-oranlari)'
TAH='Kaynak bulunamadı; tahmin'

# --- vergi, prim, ücret
yaz('vergi.asgari_ucret_net_aylik_kurus',3652110,'R',AU,'2027 net 36.521,10 TL; brüt 42.966 TL')
yaz('vergi.isveren_sgk_orani',0.2175,'R','ÇSGB asgari ücret 2027 (csgb.gov.tr): işveren primi %19,75 (2 puan indirimli) + işsizlik %2','Artık brüt ücrete uygulanır')
yaz('vergi.isci_kesinti_orani',0.15,'R','ÇSGB asgari ücret 2027: SGK %14 + işsizlik %1','Netten brüte dönüşte kullanılır')
yaz('vergi.sahis_sgk_aylik_kurus',1320375,'R',BK,'Düzenli ödeyene 5 puan indirimli en düşük prim')
yaz('vergi.gelir_vergisi_dilimleri',[{'ust':24000000,'oran':.15},{'ust':51000000,'oran':.2},{'ust':127000000,'oran':.27},{'ust':670000000,'oran':.35},{'ust':None,'oran':.4}],'H','2026 ücret dışı tarife (190 bin/400 bin/1 milyon/5,3 milyon) x yeniden değerleme %27,83; 2027 tebliği bulunamadı','Eski dilim ücretlilerindi; esnafa ücret dışı tarife uygulanır')
yaz('vergi.gecikme_faizi_aylik',0.032,'R','Cumhurbaşkanı Kararı 12028, Resmî Gazete 27.11.2026 (6183 s.K. m.51)')
yaz('vergi.vergi_ceza_carpani',1,'I','VUK m.344: vergi ziyaı cezası kaybın bir katı')
yaz('vergi.kurulus_sahis_kurus',950000,'I','mukellef.co, faturaport.com: 2026 şahıs kuruluşu yaklaşık 9.500-13.500 TL','Aralığın en düşüğü')
yaz('vergi.kurulus_limited_kurus',2400000,'I','faturaport.com: 2026 limited kuruluşu 24.000-32.000 TL','Aralığın en düşüğü')
yaz('vergi.muhasebeci_aylik_kurus',850000,'H','maliajanda.com (TÜRMOB 2026 tarifesi): limited 7.985 TL KDV dahil; %27,83 artış, KDV hariç')
v=yukle('vergi'); v['muhasebeci_sahis_aylik_kurus']={'deger':0,'birim':'kuruş/ay','aciklama':'Şahıs işletmesi aylık mali müşavir ücreti (KDV hariç).','kaynak':'','tarih':T,'guven':'düşük','kontrol_et':True}
yaz('vergi.muhasebeci_sahis_aylik_kurus',383000,'H','maliajanda.com (TÜRMOB 2026 tarifesi): şahıs 3.593 TL KDV dahil; %27,83 artış, KDV hariç','Eskiden şahıs işletmesi muhasebeci ödemiyordu')

# --- ekonomi
yaz('ekonomi.enflasyon_yillik',0.2411,'R',ANK,'12 ay sonrası TÜFE beklentisi')
yaz('ekonomi.kur_baslangic_usd_try',5168,'R',ANK,'2026 yıl sonu beklentisi 51,68')
yaz('ekonomi.kur_yillik_artis',0.1975,'H',ANK,'51,68 → 61,89')
yaz('ekonomi.eksi_hesap_faizi_yillik',0.514,'H',TCMBK,'Aylık %4,08 x 12, %5 BSMV eklenmiş')
yaz('ekonomi.mevduat_faizi_yillik',0,'T','Vadesiz ticari hesap faiz getirmez varsayımı','Eskiden kasadaki paraya yılda %35 faiz kendiliğinden işliyordu')

# --- ödeme
yaz('odeme.yontemler:kart.pay',.625,'R',ETB+', Grafik 32'); yaz('odeme.yontemler:havale.pay',.292,'R',ETB+', Grafik 32')
yaz('odeme.yontemler:kapida.pay',.035,'R',ETB+', Grafik 32'); yaz('odeme.yontemler:diger.pay',.048,'R',ETB+', Grafik 32')
yaz('odeme.yontemler:kart.komisyon',.0299,'I','ikas.com POS rehberi 2026: tek çekim %1,49-2,99; yasal tavan %3,39 ('+TCMBP+')','Yeni ve küçük işletme aralığın üst ucunu öder')
yaz('odeme.komisyon_ust',.0339,'R',TCMBP)

# --- pazaryeri
A={'giyim':.2136,'elektronik':.11,'aksesuar':.2,'gida':.1444,'kozmetik':.1678,'ev':.1766,'kitap':.1856,'dijital':.2,'hizmet':.18,'abonelik':.1444}
B={'giyim':.18,'elektronik':.1113,'aksesuar':.18,'gida':.17,'kozmetik':.17,'ev':.18,'kitap':.18,'dijital':.18,'hizmet':.16,'abonelik':.17}
yaz('kanallar.pazaryeri_komisyon',{'pazaryeri_a':A,'pazaryeri_b':B},'I',CEA+'; dijital ve hizmet oranları tahmin')
for p,b,vade,barem in (('pazaryeri_a',1099,[14,14],[[19999,3874],[34999,7041]]),('pazaryeri_b',1099,[21,21],[[19999,4399],[39999,7599]])):
    yaz(f'kanallar.kanallar:{p}.hizmet_bedeli_kurus',b,'I',EZV); yaz(f'kanallar.kanallar:{p}.odeme_vade_gun',vade,'I',CEA)
    yaz(f'kanallar.kanallar:{p}.kargo_barem',barem,'I',EZV,'[sipariş tutarı üst sınırı, kargo ücreti], KDV hariç')
    yaz(f'kanallar.kanallar:{p}.kargo_anlasma_indirimi',0,'I',EZV,'Tablo zaten anlaşmalı fiyat')
yaz('kanallar.kanallar:pazaryeri_a.aylik_bakim_kurus',0,'I',CEA,'Aylık mağaza aidatı yok')
yaz('kanallar.kanallar:kendi_site.aylik_bakim_kurus',332900,'I','ikas.com/tr/fiyatlar: 39.948 TL/yıl + KDV, 12 aya bölündü','Hazır altyapıların alt paketi')
yaz('kanallar.kanallar:kendi_site.alan_adi_yillik_kurus',89900,'I','ikas.com: alan adı 899 TL')

# --- kargo
yaz('kargo.fiyat_tablosu_kurus',[8195,8195,10000,11061,16418,20203,25209,34860],'I',EZV,'0-1, 2, 3, 5, 10, 15, 20, 30 desi; KDV hariç')
yaz('kargo.desi_ustu_ek_kurus',965,'H',EZV,'20 ile 30 desi farkından')
yaz('kargo.yakit_ek_orani',0,'I',EZV,'Tarife yakıt dahil')
yaz('kargo.firmalar:hizli.fiyat_carpan',1.12,'H',EZV,'Tablodaki en ucuz ile diğer firma farkı')
yaz('kargo.firmalar:eko.fiyat_carpan',1,'I',EZV); yaz('kargo.firmalar:bolge.fiyat_carpan',1.05,'T',TAH)
yaz('kargo.firmalar:eko.gun',[2,3],'H',ETB+': ortalama teslim 42,2 saat'); yaz('kargo.firmalar:bolge.gun',[1,3],'H',ETB+': ortalama teslim 42,2 saat')
yaz('musteri.vergi_bolge_kargo_carpani',{'yakin':1,'orta':1,'uzak':1},'I',EZV,'Anlaşmalı e-ticaret tarifesi mesafeye göre değişmiyor')

# --- huni, reklam
yaz('huni.sayfa_sepet',.075,'H','braverytechnology.com 2026: Türkiye dönüşümü %1,8-2,5'); yaz('huni.sepet_odeme',.42,'H','Türkiye sepet terk oranı yaklaşık %72 (braverytechnology.com)')
yaz('huni.odeme_siparis',.67,'H','Türkiye sepet terk oranı yaklaşık %72: 0,42 x 0,67 = 0,28')
yaz('pazarlama.reklam:tbm_taban_kurus',420,'I','bozbayajans.com: 2026 ilk çeyrek e-ticaret ortalama TBM 4,20 TL','Diğer ajanslar 2-20 TL veriyor')

# --- kredi
K='onayarlar.kredi_tipleri:'
yaz(K+'esnaf.ad','Banka ticari kredisi','I','TCMB PPK özeti 2026-55'); yaz(K+'esnaf.faiz_yillik',.503,'H','TCMB PPK özeti 2026-55: ticari kredi %47,9, %5 BSMV eklenmiş')
yaz(K+'kgf.faiz_yillik',.36,'I','firmaplatformu.com: destekli KOBİ kredisi 24 aya kadar yıllık %36'); yaz(K+'tuketici_kk.faiz_yillik',.605,'H',TCMBK+': aylık %3,88 x 12, %30 BSMV+KKDF')

# --- hukuk
yaz('hukuk.avukat_tipleri:genc.ucret_kurus',3000000,'R','Avukatlık Asgari Ücret Tarifesi, Resmî Gazete 3.11.2026/33419: tüketici mahkemesi 30.000 TL')
yaz('hukuk.avukat_tipleri:deneyimli.ucret_kurus',6200000,'R','Aynı tarife: asliye mahkemesi 62.000 TL')
yaz('hukuk.giderler_kurus:harc',93600,'H','2026 başvurma harcı 732 TL x %27,83 (hukukcularevi.com)')
yaz('hukuk.dava_turleri:tuketici_hakem.tutar_kurus',[20000,2700000],'H','Ticaret Bakanlığı 2025: 907.515 başvuru, 12,4 milyar TL (ortalama yaklaşık 13.600 TL)','Yasal üst sınır 2027: 237.000 TL')
yaz('hukuk.dava_tur_dagilimi',{'tuketici':0.02,'ticari':.4,'is':.18,'marka':.2,'vergi':.2},'T','237.000 TL altı tüketici uyuşmazlığı mahkemeye değil hakem heyetine gider (Resmî Gazete 25.12.2026/33471); kalan paylar tahmin')

# --- cezalar
Y='onayarlar.yasak_secenekler:'
yaz(Y+'sahte_yorum.ceza_kurus',30100000,'H','Reklam Kurulu 12.11.2026: 119 dosya, 35,87 milyon TL (dosya başı yaklaşık 301.000 TL)')
yaz(Y+'yanıltıcı_indirim.ceza_kurus',29600000,'H','Reklam Kurulu 2026: indirim reklamı 159 dosya, 47 milyon TL (ntv.com.tr)')
yaz(Y+'kisisel_veri_satisi.ceza_kurus',32770100,'R',KVK+': veri güvenliği alt sınırı')
yaz('model.ceza_taban_kurus',218487000,'R',KVK+': aydınlatma yükümlülüğü üst sınırı','Yasada ciroya bağlı tavan yok; eski 5.000 TL tavan kalktı')
yukle('model')['tedarik_zam_yetisme_gunluk']={'deger':0,'birim':'oran/gün','aciklama':'Tedarikçi zammının enflasyona göre fazlasının her gün eriyen payı (pazar fiyatı yetişir).','kaynak':'','tarih':T,'guven':'düşük','kontrol_et':True}
yaz('model.tedarik_zam_yetisme_gunluk',.01,'T',TAH,'Yaklaşık 70 günde yarıya iner; eskiden zamlar enflasyonun üstüne kalıcı biniyordu')

yaz('insan.temel_hata_olasiligi',.0029,'H','Garza ve ark. sistematik derleme: elle tek girişte alan başına hata %0,29 (ncbi.nlm.nih.gov/pmc/articles/PMC10775420)','Eski %2 tahminimdi; klinik veri girişinden uyarlandı')

# --- olaylar: sıklık (görev metnindeki sıklık siklik_pdf alanında saklanır)
kat={o['id']:o for o in yukle('olaylar')['katalog']['deger']}
def olay(i,s,der,kay,not_='',**etki):
    o=kat[i]; o.setdefault('siklik_pdf',o['siklik']); e=o['siklik']; o['siklik']=s
    for k,x in etki.items(): o['etki'][k]=x
    tablo.append((f'olaylar.katalog:{i}.siklik',e,s,der,kay,not_+(' etki: '+json.dumps(etki,ensure_ascii=False) if etki else '')))
olay('vergi_denetimi',.0672,'R','VDK 2025: 4,24 milyon mükellefin %6,72si denetlendi (turkiyegazetesi.com.tr)')
olay('veri_sizintisi',.0005,'H','KVKK 2025: 328 ihlal bildirimi / 634.611 e-ticaret işletmesi','Bildirilmeyen sızıntı sayılmaz.',ceza_kurus=[32770100,65000000])
olay('kvkk_sikayeti',.0014,'H','KVKK 2025: 876 veri sorumlusuna ceza / 634.611 işletme','Ceza alt sınırı yasal tutar.',ceza_kurus=[10921400,40200000])
olay('tuketici_sikayet',.000024,'H','2025: 907.515 hakem başvurusunun %5,19u mesafeli satış / 1,94 milyar perakende işlem')
olay('asgari_ucret',1,'R',AU,'2026: %27, 2027: %30,1.',ucret_artis=[.2,.31])
for i,s in (('dava_acilmasi',.05),('depo_yangin',.01),('hesap_askiya',.05),('viral',.1),('olumsuz_haber',.1),('sahte_yorum_saldiri',.1),('taklit_urun',.2),('tedarikci_iflas',.05),('navlun_patlamasi',.3),('kur_soku',.3),('urun_geri_cagirma',.01),('yatirimci_teklifi',.02),('satin_alma_teklifi',.02),('banka_bloke',.02),('site_cokme',.3)):
    olay(i,s,'T',TAH,'Görev metnindeki sıklık mikro işletme için abartılıydı.')
l=yukle('olaylar')['katalog']; l['tarih']=T; l['kaynak']='Görev metni; sıklıklar gerçek veriye çekildi, ayrıntı docs/gercek-degerler.md'

# --- depo
yaz('tedarik.depo_kira_aylik_kurus',2000000,'T',TAH,'Küçük depo; bölgeye göre çok değişir')

# --- ürünler
U='urunler.urunler:'
def u(i,**k):
    for a,(x,der,kay) in k.items(): yaz(f'{U}{i}.{a}',x,der,kay)
G1='5189 s. Cumhurbaşkanı Kararı: temel gıda ve su KDV %1 (turkiyegazetesi.com.tr)'
u('su',kdv=('g1','I',G1),fiyat_pazar_kurus=(17000,'I','Belediye iştiraki 19 L iadeli damacana, Eylül 2026: 170 TL (hisse.net)'),maliyet_kurus=(9000,'T','Fabrika çıkışı 45-55 TL (halktv.com.tr); nakliye ve bayi payı tahmin'),yerel_teslim_kurus=(3000,'T','Damacana kargoyla değil kendi kuryenle gider; adet başı tahmin'))
u('elbise',fiyat_pazar_kurus=(79900,'I','Pazaryeri yazlık elbise ilanları 750-800 TL'),maliyet_kurus=(32000,'T',TAH),iade_orani=([.19,.24],'R',ETB+', Grafik 13: giyim %21,6'))
u('kilif',fiyat_pazar_kurus=(29900,'I','Pazaryeri ilanları 300-350 TL (n11, 2026)'),maliyet_kurus=(7000,'T',TAH),iade_orani=([.08,.12],'H',ETB+', Grafik 13: elektronik %12,0'))
u('elektronik',fiyat_pazar_kurus=(95000,'I','Pazaryeri markasız TWS 950 TL (n11, 2026)'),maliyet_kurus=(56000,'T',TAH),iade_orani=([.1,.14],'R',ETB+', Grafik 13: elektronik %12,0'))
u('kahve',kdv=('g1','T','Gıda sayıldı (%1); kahve için açık kaynak bulunamadı'),fiyat_pazar_kurus=(79500,'I','1 kg çekirdek kahve en ucuz 794,90 TL, 4.12.2026 (akakce.com)'),maliyet_kurus=(52000,'T',TAH))
u('temizlik',fiyat_pazar_kurus=(350000,'I','Gündelik ev temizliği 6.000 TLye kadar (ntv.com.tr, 27.02.2026); alt-orta düzey alındı'),maliyet_kurus=(40000,'T','Malzeme ve yol; kendi emeğin hariç'),hizmet=({'kapasite_gun_kisi':1,'saat_kisi_hizmet':8,'iptal_orani':.06,'gelmeme_orani':.03},'T','Gündelik iş bir tam gündür'))
u('yemek_kutusu',fiyat_pazar_kurus=(110000,'T',TAH),maliyet_kurus=(65000,'T',TAH))

# --- yaprak kaynakları
sira='TIHR'
for f,dd in cfg.items():
    for k,l in dd.items():
        if isinstance(l,dict) and '_k' in l:
            ks=l.pop('_k'); en=min((x[1] for x in ks),key=sira.index); g,ke=GUV[en]
            kismi=any(x[0] for x in ks)
            l['guven']=g if not kismi else ('orta' if en!='T' else 'düşük'); l['kontrol_et']=ke or kismi
            uniq=list(dict.fromkeys(x[2] for x in ks)); l['kaynak']=uniq[0] if len(uniq)==1 else 'Karma, alan alan: docs/gercek-degerler.md'
    json.dump(dd,open(f'config/{f}.json','w',encoding='utf-8'),ensure_ascii=False,indent=2); open(f'config/{f}.json','a').write('\n')
ad={'R':'Resmi','H':'Resmi veriden hesap','I':'İkincil kaynak','T':'Tahmin'}
say=collections.Counter(x[3] for x in tablo)
with open('docs/gercek-degerler.md','w',encoding='utf-8') as o:
    o.write('# Gerçek değerlerle eşleştirme (27 Aralık 2026)\n\nBu dosyayı `scripts/gercek-degerler.py` üretir. Oyun 1 Ocak 2027\'de başladığı için bulunabildiğinde 2027 tutarları kullanıldı.\n\n')
    o.write('Dayanak türleri: '+', '.join(f'**{ad[k]}** {say[k]}' for k in 'RHIT')+'. "Tahmin" yazan satırların kaynağı yoktur; gerçek veri diye sunulmamalıdır. Para değerleri kuruştur.\n\n| Ayar | Eski | Yeni | Dayanak | Kaynak | Not |\n|---|---|---|---|---|---|\n')
    s=lambda x:json.dumps(x,ensure_ascii=False).replace('|','/')
    for y,e,n,der,kay,no in tablo: o.write(f'| `{y}` | {s(e)[:120]} | {s(n)[:200]} | {ad[der]} | {kay} | {no} |\n')
print(say)
