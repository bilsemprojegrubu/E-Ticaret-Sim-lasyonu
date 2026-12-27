import { depoYaz, depoOku } from './depo';
import { useRef, useState } from 'react';
import { guncelle } from './pwa';
import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunleriIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
import { kayitYaz, kayitOku } from '../engine/kayitdosya';
import { tlYaz } from '../engine/para';
import { gelirTablosuSatirlari, mizan } from '../engine/muhasebe';
import { a } from '../engine/ayar';
import { SOZLUK } from '../content/sozluk';
import { meslegiTahminEt, tabanKart, TUR_ADI, MAL_CINSI_ADI, BIRIM_ETIKETI, type Tur, type MalCinsi } from '../content/meslekler';
import type { Dunya, Komut, GunRapor, Mesaj } from '../engine/tipler';
import { Kanallar, Siparisler, Musteriler, Rakipler, Personel, Hukuk, Sevkiyat, Takvim, Rapor, Sozluk, Kredi } from './ekranlar';

type Seviye = 'basit' | 'uzman';
const SEV_ANAHTAR = 'eticaret-sim-seviye';
interface Atlama { rapor: GunRapor[]; mesaj: Mesaj[]; bankaOnce: number }

const UYARI = a<string>('onayarlar.uyari_metni');
type Sekme = 'panel' | 'urunler' | 'stok' | 'pazarlama' | 'kanallar' | 'siparis' | 'musteri' | 'rakip' | 'personel' | 'hukuk' | 'sevkiyat' | 'takvim' | 'gelen' | 'atlama' | 'rapor' | 'finans' | 'sozluk' | 'ayar';
const SEKMELER: [Sekme, string][] = [['panel', 'Ana panel'], ['urunler', 'Ürünler'], ['stok', 'Stok'], ['pazarlama', 'Pazarlama'], ['kanallar', 'Kanallar'], ['siparis', 'Siparişler'], ['musteri', 'Müşteriler'], ['rakip', 'Rakipler'], ['personel', 'Personel'], ['hukuk', 'Hukuk'], ['sevkiyat', 'Sevkiyat'], ['takvim', 'Takvim ve enerji'], ['gelen', 'Gelen kutusu'], ['atlama', 'Atlama özeti'], ['rapor', 'Rapor'], ['finans', 'Finans'], ['sozluk', 'Sözlük'], ['ayar', 'Ayarlar']];
const TL = (k: number) => tlYaz(k);

export function App() {
  const dRef = useRef<Dunya | null>(null);
  const [, yenile] = useState(0);
  const [sekme, setSekme] = useState<Sekme>('panel');
  const [ileti, setIleti] = useState('');
  const [tohum, setTohum] = useState('42');
  const [sermayeTL, setSermayeTL] = useState(String(a<number>('onayarlar.baslangic_sermaye_kurus') / 100));
  const [sigortali, setSigortali] = useState(false);
  const [seviye, setSeviyeDurum] = useState<Seviye>(() => (localStorage.getItem(SEV_ANAHTAR) === 'uzman' ? 'uzman' : 'basit'));
  const setSeviye = (x: Seviye) => { localStorage.setItem(SEV_ANAHTAR, x); setSeviyeDurum(x); };
  const [atlama, setAtlama] = useState<Atlama | null>(null);
  const [mod, setMod] = useState<'serbest' | 'ogrenme' | 'ders'>('serbest');
  const [olay, setOlay] = useState<'gercekci' | 'olaysiz'>('gercekci');
  const d = dRef.current;
  const tazele = () => yenile((x) => x + 1);

  const kmt = (k: Komut) => { if (!d) return; const s = komutUygula(d, k); setIleti(s.mesaj); tazele(); };
  const ilerle = (n: number) => {
    if (!d) return;
    const bankaOnce = d.para.banka;
    const rapor = gunleriIlerle(d, n);
    const ilk = rapor[0]?.gun ?? 0;
    setAtlama({ rapor, mesaj: d.gelenKutusu.filter((m) => m.gun >= ilk), bankaOnce });
    setIleti(''); tazele();
  };
  const kaydet = () => {
    if (!d) return;
    depoYaz(kayitYaz(d)).then((y) => setIleti(y === 'indexeddb' ? 'Kaydedildi (bu tarayıcıda).' : 'Kaydedildi (yedek depo).'))
      .catch(() => setIleti('Kaydedilemedi: tarayıcının saklama alanı dolu.'));
  };
  const yukle = () => {
    depoOku().then((m) => {
      if (!m) { setIleti('Kayıt bulunamadı.'); return; }
      const s = kayitOku(m); if (!s.ok) { setIleti(s.hata); return; }
      dRef.current = s.d; setIleti('Kayıt yüklendi.'); tazele();
    });
  };
  const basla = () => {
    const sermaye = Math.round(Number(sermayeTL) * 100);
    if (!(sermaye >= 0 && sermaye <= 100_000_000_00)) { setIleti('Sermaye 0 ile 100.000.000 sanal TL arasında olmalı.'); return; }
    const nd = yeniDunya(Number(tohum) || 42, { sermaye, yama: sigortali ? { 'vergi.sahis_sgk_aylik_kurus': 0 } : {} });
    komutUygula(nd, { t: 'yapiSec', yapi: 'sahis' });
    komutUygula(nd, { t: 'moda', mod });
    komutUygula(nd, { t: 'olayAyar', onayar: olay });
    dRef.current = nd; tazele();
  };

  if (!d) return (
    <main>
      <div className="kart">
        <h1>E-Ticaret Simülatörü</h1>
        <p><b>{UYARI}</b></p>
        <p className="soluk">Sanal TL ile kendi mağazanı kur, gün gün yönet. Oyun sana karışmaz: ipucu, uyarı ve puan yok. Kaybetmek ücretsiz. Hesap ve veri toplama yok.</p>
        <div className="satir">
          <label>Tohum (aynı sayı = aynı dünya): <input value={tohum} onChange={(e) => setTohum(e.target.value)} size={8} /></label>
          <label>Mod: <select value={mod} onChange={(e) => setMod(e.target.value as typeof mod)}><option value="serbest">Serbest</option><option value="ogrenme">Öğrenme</option><option value="ders">Ders</option></select></label>
          <label>Olaylar: <select value={olay} onChange={(e) => setOlay(e.target.value as typeof olay)}><option value="gercekci">Gerçekçi</option><option value="olaysiz">Olaysız</option></select></label>
          <label>Başlangıç sermayesi (sanal TL): <input type="number" min="0" value={sermayeTL} onChange={(e) => setSermayeTL(e.target.value)} size={10} /></label>
          <label><input type="checkbox" checked={sigortali} onChange={(e) => setSigortali(e.target.checked)} /> Başka bir işte sigortalı çalışıyorum (Bağ-Kur primi ödenmez)</label>
          <button className="ana" onClick={basla}>Mağaza kur</button>
          <button onClick={yukle}>Kaydı yükle</button>
        </div>
        {ileti && <div className="ileti">{ileti}</div>}
      </div>
      <div className="uyari">{UYARI}</div>
    </main>
  );

  return (
    <>
      <header>
        <h1>E-Ticaret Simülatörü</h1>
        <span>Gün {d.gun} · Banka {TL(d.para.banka)} · <button className={'secili-' + seviye} onClick={() => setSeviye(seviye === 'basit' ? 'uzman' : 'basit')} aria-label="Basit ve uzman görünüm arasında geç">{seviye === 'basit' ? 'Basit görünüm' : 'Uzman görünüm'}</button></span>
      </header>
      <main>
        <div className="satir">
          <button className="ana" onClick={() => ilerle(1)}>Günü atla</button>
          <button className="ana" onClick={() => ilerle(7)}>1 hafta</button>
          <button className="ana" onClick={() => ilerle(30)}>1 ay</button>
          <button onClick={kaydet}>Kaydet</button>
          <button onClick={() => { void guncelle().then(setIleti); }}>Güncelle</button>
        </div>
        {ileti && <div className="ileti">{ileti}</div>}
        <nav>{SEKMELER.map(([k, ad]) => <button key={k} className={k === sekme ? 'secili' : ''} onClick={() => setSekme(k)}>{ad}{k === 'gelen' && d.gelenKutusu.some((x) => !x.okundu) ? ' •' : ''}</button>)}</nav>
        {sekme === 'panel' && <Panel d={d} sev={seviye} />}
        {sekme === 'urunler' && <Urunler d={d} kmt={kmt} />}
        {sekme === 'stok' && <Stok d={d} kmt={kmt} />}
        {sekme === 'pazarlama' && <Pazarlama d={d} kmt={kmt} />}
        {sekme === 'kanallar' && <Kanallar d={d} kmt={kmt} />}
        {sekme === 'siparis' && <Siparisler d={d} kmt={kmt} />}
        {sekme === 'musteri' && <Musteriler d={d} kmt={kmt} />}
        {sekme === 'rakip' && <Rakipler d={d} />}
        {sekme === 'personel' && <Personel d={d} kmt={kmt} />}
        {sekme === 'hukuk' && <Hukuk d={d} kmt={kmt} />}
        {sekme === 'sevkiyat' && <Sevkiyat d={d} kmt={kmt} />}
        {sekme === 'takvim' && <Takvim d={d} kmt={kmt} />}
        {sekme === 'rapor' && <Rapor d={d} />}
        {sekme === 'sozluk' && <Sozluk sev={seviye} />}
        {sekme === 'gelen' && <Gelen d={d} kmt={kmt} />}
        {sekme === 'atlama' && <AtlamaOzeti d={d} at={atlama} />}
        {sekme === 'finans' && <Finans d={d} kmt={kmt} />}
        {sekme === 'ayar' && <Ayar d={d} kmt={kmt} yukleMetin={(m) => { const r = kayitOku(m); if (!r.ok) { setIleti(r.hata); return; } dRef.current = r.d; setIleti('Dosyadan yüklendi.'); tazele(); }} sifirla={() => { dRef.current = null; tazele(); }} />}
      </main>
      <div className="uyari">{UYARI}</div>
    </>
  );
}

function Sayi({ ad, t, sev, deger, renk }: { ad?: string; t?: string; sev?: Seviye; deger: string; renk?: string }) {
  const [ac, setAc] = useState(false);
  const terim = t ? SOZLUK[t] : undefined;
  const baslik = terim && sev ? terim.ad[sev] : ad ?? '';
  return (
    <div className="kart">
      <div className="soluk">{baslik}{terim && sev && <button className="soru" aria-expanded={ac} aria-label={`${baslik} ne demek?`} onClick={() => setAc(!ac)}>?</button>}</div>
      <div className={'sayi ' + (renk ?? '')}>{deger}</div>
      {ac && terim && sev && <div className="soluk aciklama">{terim[sev]}</div>}
    </div>
  );
}

function Cizgi({ veri }: { veri: number[] }) {
  if (veri.length < 2) return <div className="soluk">Grafik için en az 2 gün ilerle.</div>;
  const mn = Math.min(...veri), mx = Math.max(...veri), r = mx - mn || 1;
  const p = veri.map((v, i) => `${(i / (veri.length - 1)) * 300},${60 - ((v - mn) / r) * 56 - 2}`).join(' ');
  return <svg viewBox="0 0 300 60" width="100%" height="80" role="img" aria-label="Banka bakiyesi grafiği"><polyline points={p} fill="none" stroke="var(--vurgu)" strokeWidth="2" /></svg>;
}

function Panel({ d, sev }: { d: Dunya; sev: Seviye }) {
  const son = d.gunluk[d.gunluk.length - 1];
  const son30 = d.gunluk.slice(-30);
  const ciro = son30.reduce((s, r) => s + r.ciro, 0);
  const sip = son30.reduce((s, r) => s + r.siparis, 0);
  return (
    <>
      <div className="izgara">
        <Sayi t="banka" sev={sev} deger={TL(d.para.banka)} renk={d.para.banka < 0 ? 'kotu' : ''} />
        <Sayi t="ciro" sev={sev} deger={TL(ciro)} />
        <Sayi t="siparis" sev={sev} deger={String(sip)} />
        <Sayi t="puan" sev={sev} deger={d.magaza.puan ? d.magaza.puan.toFixed(2) : '—'} />
        <Sayi t="guven" sev={sev} deger={d.magaza.guven ? d.magaza.guven.toFixed(2) : '—'} />
        <Sayi t="enerji" sev={sev} deger={son ? String(Math.round(son.enerji)) : '—'} />
      </div>
      <div className="kart"><h2>Banka bakiyesi</h2><Cizgi veri={d.gunluk.map((r) => r.banka)} /></div>
      {son && <div className="kart"><h2>Dün ne oldu? (gün {son.gun})</h2>
        <div className="soluk">Sipariş {son.siparis} · Ciro {TL(son.ciro)} · İade {son.iadeAdet} · Kaçan satış {son.kayipSatis} · Reklam {TL(son.reklam)}</div>
        {son.olaylar.length > 0 && <ul>{son.olaylar.map((o, i) => <li key={i}>{o}</li>)}</ul>}
      </div>}
      {!son && <div className="kart">Henüz gün geçmedi. Önce <b>Ürünler</b> sekmesinden ürün ekle, <b>Stok</b>'tan mal sipariş et, <b>Pazarlama</b>'dan reklam ver, sonra günü ilerlet.</div>}
    </>
  );
}

function Urunler({ d, kmt }: { d: Dunya; kmt: (k: Komut) => void }) {
  const kl = kartlar(d);
  const [kartId, setKartId] = useState(Object.keys(kl)[0]);
  const [tedarikci, setTedarikci] = useState('dengeli');
  const [fiyat, setFiyat] = useState<Record<string, string>>({});
  const [oAd, setOAd] = useState('');
  const [oMaliyet, setOMaliyet] = useState('');
  const [oFiyat, setOFiyat] = useState('');
  const [tur, setTur] = useState<Tur | null>(null);
  const [cins, setCins] = useState<MalCinsi>('diger');
  return (
    <>
      <div className="kart"><h2>Mesleğini ya da sattığın şeyi yaz</h2>
        <div className="satir">
          <input placeholder="Örn: yazılımcı, berber, el yapımı sabun" value={oAd} onChange={(e) => { setOAd(e.target.value); setTur(meslegiTahminEt(e.target.value)); }} />
        </div>
        {oAd.trim() && <>
          <div className="soluk">{tur ? 'Tahminim aşağıda işaretli, yanlışsa değiştir.' : 'Bunu tanıyamadım, sen seç.'}</div>
          <div>{(Object.keys(TUR_ADI) as Tur[]).map((t) => <label key={t} style={{ display: 'block', margin: '4px 0' }}><input type="radio" name="tur" checked={tur === t} onChange={() => setTur(t)} /> {TUR_ADI[t]}</label>)}</div>
          {tur === 'mal' && <div className="satir"><select value={cins} onChange={(e) => setCins(e.target.value as MalCinsi)}>{(Object.keys(MAL_CINSI_ADI) as MalCinsi[]).map((c) => <option key={c} value={c}>{MAL_CINSI_ADI[c]}</option>)}</select></div>}
          {tur && <div className="satir">
            <input type="number" min="0" step="0.5" placeholder={BIRIM_ETIKETI[tur]} value={oMaliyet} onChange={(e) => setOMaliyet(e.target.value)} />
            <input type="number" min="0" step="0.5" placeholder="Satış fiyatı (TL)" value={oFiyat} onChange={(e) => setOFiyat(e.target.value)} />
            <button className="ana" onClick={() => { kmt({ t: 'kanalAc', kanal: 'kendi_site', acik: true }); kmt({ t: 'ozelUrun', ad: oAd, benzer: tabanKart(tur, cins, oAd), birimMaliyet: Math.round(Number(oMaliyet || 0) * 100), fiyat: Math.round(Number(oFiyat) * 100), kanallar: ['kendi_site'], tedarikci }); }}>Ekle</button>
          </div>}
        </>}
        <div className="soluk">Talep, kargo, iade ve mevsim gibi özellikler, seçtiğin türe en yakın hazır üründen gelir. Gerçek bir veri değildir.</div>
      </div>
      <div className="kart"><h2>Ürün ekle</h2>
        <div className="satir">
          <select value={kartId} onChange={(e) => setKartId(e.target.value)}>{Object.entries(kl).map(([id, k]) => <option key={id} value={id}>{k.ad}</option>)}</select>
          <select value={tedarikci} onChange={(e) => setTedarikci(e.target.value)}><option value="ekonomik">Ekonomik tedarikçi</option><option value="dengeli">Dengeli tedarikçi</option><option value="premium">Premium tedarikçi</option></select>
          <button className="ana" onClick={() => { kmt({ t: 'kanalAc', kanal: 'kendi_site', acik: true }); kmt({ t: 'urunEkle', kartId, fiyat: kl[kartId].fiyat_pazar_kurus, kanallar: ['kendi_site'], tedarikci }); }}>Kendi sitemde sat</button>
        </div>
        <div className="soluk">Başlangıç fiyatı piyasa fiyatıdır. Sonra istediğin gibi değiştir.</div>
      </div>
      {Object.values(d.magaza.urunler).map((u) => (
        <div className="kart" key={u.id}><h2>{u.ad}</h2>
          <div className="satir">Fiyat: <b>{TL(u.fiyat)}</b>
            <input type="number" min="0" step="0.5" placeholder="Yeni fiyat (TL)" value={fiyat[u.id] ?? ''} onChange={(e) => setFiyat({ ...fiyat, [u.id]: e.target.value })} />
            <button onClick={() => { const v = Number(fiyat[u.id]); if (v > 0) kmt({ t: 'fiyat', urun: u.id, fiyat: Math.round(v * 100) }); }}>Fiyatı değiştir</button></div>
          {u.bekleyenFiyat && <div className="soluk">Yeni fiyat {u.bekleyenFiyat.gun}. günde yansıyacak.</div>}
          <div className="soluk">Stokta: {u.partiler.reduce((s, p) => s + p.adet, 0)} adet</div>
          {u.partiler.some((p) => p.varyant !== 'tek') && <div className="soluk">Beden/renk: {Object.entries(u.partiler.reduce<Record<string, number>>((a, p) => { a[p.varyant] = (a[p.varyant] ?? 0) + p.adet; return a; }, {})).sort().map(([v, n]) => `${v} ${n}`).join(' · ')}</div>}
        </div>
      ))}
    </>
  );
}

function Stok({ d, kmt }: { d: Dunya; kmt: (k: Komut) => void }) {
  const [adet, setAdet] = useState('100');
  return (
    <>
      {Object.values(d.magaza.urunler).map((u) => (
        <div className="kart" key={u.id}><h2>{u.ad}</h2>
          <div>Elde: <b>{u.partiler.reduce((s, p) => s + p.adet, 0)}</b> adet · Yolda: {d.tedarik.filter((t) => t.urun === u.id && t.durum === 'yolda').reduce((s, t) => s + t.adet, 0)} adet</div>
          <div className="satir"><input type="number" min="1" value={adet} onChange={(e) => setAdet(e.target.value)} />
            <button className="ana" onClick={() => kmt({ t: 'tedarikSiparis', urun: u.id, adet: Math.max(1, Math.floor(Number(adet))) })}>Tedarikçiden sipariş ver</button></div>
          <div className="soluk">Geliş süresi ve gecikme tedarikçiye göre değişir. Yeniden sipariş noktasını sen belirlersin.</div>
        </div>
      ))}
      {Object.keys(d.magaza.urunler).length === 0 && <div className="kart">Önce bir ürün ekle.</div>}
    </>
  );
}

function Pazarlama({ d, kmt }: { d: Dunya; kmt: (k: Komut) => void }) {
  const [b, setB] = useState('200');
  return (
    <>
      {Object.values(d.magaza.urunler).map((u) => (
        <div className="kart" key={u.id}><h2>{u.ad}</h2>
          <div>Günlük reklam bütçesi (kendi site): <b>{TL(u.reklamButce['kendi_site'] ?? 0)}</b></div>
          <div className="satir"><input type="number" min="0" value={b} onChange={(e) => setB(e.target.value)} />
            <button className="ana" onClick={() => kmt({ t: 'reklam', urun: u.id, kanal: 'kendi_site', butce: Math.round(Number(b) * 100) })}>Bütçeyi ayarla (TL/gün)</button></div>
        </div>
      ))}
      {Object.keys(d.magaza.urunler).length === 0 && <div className="kart">Önce bir ürün ekle.</div>}
      <div className="soluk">Reklamsız satış çok düşük olur. Reklam yorgunluğu ve tıklama sahtekârlığı gerçektir; sonucu rapordan izle.</div>
    </>
  );
}

function Gelen({ d, kmt }: { d: Dunya; kmt: (k: Komut) => void }) {
  const ms = [...d.gelenKutusu].reverse();
  return (
    <>
      {ms.length === 0 && <div className="kart">Gelen kutusu boş. Bildirim yoktur; zaman zaman buraya bakmak sana kalmış.</div>}
      {ms.map((m) => (
        <div className="kart" key={m.no} style={{ opacity: m.okundu ? 0.7 : 1 }}>
          <b>{m.baslik}</b> <span className="soluk">gün {m.gun} · {m.tur}</span>
          <div>{m.metin}</div>
          {!m.okundu && <button onClick={() => kmt({ t: 'mesajOku', no: m.no })}>Okundu</button>}
        </div>
      ))}
    </>
  );
}

function Finans({ d, kmt }: { d: Dunya; kmt: (k: Komut) => void }) {
  const satirlar = gelirTablosuSatirlari(d);
  const net = satirlar.reduce((t, x) => t + x.tutar, 0);
  const mz = mizan(d);
  return (
    <>
      <div className="kart"><h2>Gelir tablosu (içinde bulunulan yıl; önceki yıllar 570 hesabında)</h2>
        <table><tbody>
          {satirlar.map((x) => <tr key={x.hesap}><td>{x.hesap} {x.ad}</td><td className={x.tutar < 0 ? 'kotu' : ''}>{TL(x.tutar)}</td></tr>)}
          <tr><td><b>Net kâr / zarar</b></td><td className={net < 0 ? 'kotu' : ''}><b>{TL(net)}</b></td></tr>
        </tbody></table>
        <div className="soluk">Gelirler artı, giderler eksi gösterilir. Satılan malın maliyeti ve reklam giderleri de dahildir. Banka bakiyesi kâr değildir: stok ve borçlar ayrıca hesaplanır.</div>
      </div>
      <Kredi d={d} kmt={kmt} />
      <div className="kart"><h2>Belge arşivi</h2>
        <table><tbody>{d.belgeler.map((b) => <tr key={b.id}><td>Gün {b.gun}</td><td>{b.ad}</td></tr>)}</tbody></table>
        {!d.belgeler.some((b) => b.tur === 'kvkk_aydinlatma') && (
          <button onClick={() => kmt({ t: 'belgeEkle', tur: 'kvkk_aydinlatma', ad: 'KVKK aydınlatma metni' })}>KVKK aydınlatma metni ekle</button>
        )}
      </div>
      <div className="kart"><h2>Tüm hesap bakiyeleri (mizan)</h2>
        <table><tbody>{mz.map((x) => <tr key={x.hesap}><td>{x.hesap} {x.ad}</td><td>{TL(x.borcBakiye - x.alacakBakiye)}</td></tr>)}</tbody></table>
        <div className="soluk">Artı: borç bakiyesi, eksi: alacak bakiyesi. Yevmiye fişi sayısı: {d.muhasebe.fisSayisi}.</div>
      </div>
    </>
  );
}

function Ayar({ d, kmt, sifirla, yukleMetin }: { d: Dunya; kmt: (k: Komut) => void; sifirla: () => void; yukleMetin: (m: string) => void }) {
  const [tema, setTema] = useState(() => localStorage.getItem('eticaret-sim-tema') ?? 'sistem');
  const temaSec = (t: string) => { localStorage.setItem('eticaret-sim-tema', t); setTema(t); if (t === 'sistem') document.documentElement.removeAttribute('data-tema'); else document.documentElement.setAttribute('data-tema', t); };
  const disaAktar = () => {
    const blob = new Blob([kayitYaz(d)], { type: 'application/json' });
    const u = URL.createObjectURL(blob); const el = document.createElement('a');
    el.href = u; el.download = `eticaret-sim-gun${d.gun}.json`; el.click(); URL.revokeObjectURL(u);
  };
  return (
    <>
      <div className="kart"><h2>Olay ayarı</h2>
        <div className="satir">
          {(['gercekci', 'olaysiz'] as const).map((o) => <button key={o} className={d.ayar.olayOnayar === o ? 'secili' : ''} onClick={() => kmt({ t: 'olayAyar', onayar: o })}>{o === 'gercekci' ? 'Gerçekçi' : 'Olaysız'}</button>)}
        </div>
        <div className="soluk">Tohum: {d.tohum}. Aynı tohum ve aynı kararlar aynı sonucu verir.</div>
      </div>
      <div className="kart"><h2>Mod</h2>
        <div className="satir">{(['serbest', 'ogrenme', 'ders'] as const).map((m) => <button key={m} className={d.ayar.mod === m ? 'secili' : ''} onClick={() => kmt({ t: 'moda', mod: m })}>{m === 'serbest' ? 'Serbest' : m === 'ogrenme' ? 'Öğrenme' : 'Ders'}</button>)}</div>
        <div className="soluk">Öğrenme modunda sözlük ve açıklama panelleri açılır. Varsayılan Serbest: oyun sana karışmaz.</div>
      </div>
      <div className="kart"><h2>Tema</h2>
        <div className="satir">{['sistem', 'acik', 'koyu'].map((t) => <button key={t} className={tema === t ? 'secili' : ''} onClick={() => temaSec(t)}>{t === 'sistem' ? 'Sistem' : t === 'acik' ? 'Açık' : 'Koyu'}</button>)}</div>
      </div>
      <div className="kart"><h2>Kayıt dosyası</h2>
        <div className="satir"><button onClick={disaAktar}>Kaydı dosyaya aktar (JSON)</button>
          <label>İçe aktar: <input type="file" accept="application/json,.json" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; if (f.size > 20_000_000) { alert('Dosya çok büyük.'); return; } void f.text().then(yukleMetin); }} /></label></div>
        <div className="soluk">Dosya içe aktarılırken doğrulanır. Bozuk ya da sana ait olmayan dosya oyunu bozmaz, reddedilir.</div>
      </div>
      <div className="kart"><div className="satir"><button onClick={sifirla}>Yeni oyun (kaydedilmemiş ilerleme gider)</button></div></div>
    </>
  );
}

function AtlamaOzeti({ d, at }: { d: Dunya; at: Atlama | null }) {
  if (!at || at.rapor.length === 0) return <div className="kart">Henüz gün atlamadın. <b>Günü atla</b> (ya da 1 hafta / 1 ay) düğmesine basınca, o aralıkta ne olduğu burada görünür.</div>;
  const r = at.rapor;
  const topla = (f: (x: GunRapor) => number) => r.reduce((t, x) => t + f(x), 0);
  const fark = d.para.banka - at.bankaOnce;
  return (
    <>
      <div className="kart">
        <h2>Atlanan aralık: gün {r[0].gun}{r.length > 1 ? ` – ${r[r.length - 1].gun}` : ''}</h2>
        <div className="izgara">
          <Sayi ad="Sipariş" deger={String(topla((x) => x.siparis))} />
          <Sayi ad="Ciro" deger={TL(topla((x) => x.ciro))} />
          <Sayi ad="İade (adet)" deger={String(topla((x) => x.iadeAdet))} />
          <Sayi ad="Kaçan satış" deger={String(topla((x) => x.kayipSatis))} />
          <Sayi ad="Reklam" deger={TL(topla((x) => x.reklam))} />
          <Sayi ad="Bankadaki değişim" deger={TL(fark)} renk={fark < 0 ? 'kotu' : ''} />
        </div>
      </div>
      <div className="kart"><h2>Gün gün</h2>
        <table><thead><tr><th>Gün</th><th>Sipariş</th><th>Ciro</th><th>İade</th><th>Banka</th></tr></thead>
          <tbody>{r.map((x) => <tr key={x.gun}><td>{x.gun}</td><td>{x.siparis}</td><td>{TL(x.ciro)}</td><td>{x.iadeAdet}</td><td>{TL(x.banka)}</td></tr>)}</tbody></table>
      </div>
      {r.some((x) => x.olaylar.length > 0) && <div className="kart"><h2>Olaylar</h2>
        <ul>{r.flatMap((x) => x.olaylar.map((o, i) => <li key={x.gun + '-' + i}>Gün {x.gun}: {o}</li>))}</ul></div>}
      {at.mesaj.length > 0 && <div className="kart"><h2>Gelen kutusuna düşenler</h2>
        <ul>{at.mesaj.map((m) => <li key={m.no}>Gün {m.gun}: {m.baslik}</li>)}</ul></div>}
    </>
  );
}
