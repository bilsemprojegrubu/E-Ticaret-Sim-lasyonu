// Ek ekranlar: kanallar, siparişler, müşteriler, rakipler, personel, hukuk, sevkiyat, takvim, rapor, sözlük, kredi.
// Hepsi motor komutlarını çağırır; kural ya da sayı burada yazılmaz.
import { useState } from 'react';
import { tlYaz } from '../engine/para';
import { a } from '../engine/ayar';
import { SOZLUK } from '../content/sozluk';
import type { Dunya, Komut } from '../engine/tipler';

const TL = (k: number) => tlYaz(k);
type Kmt = (k: Komut) => void;
type Sev = 'basit' | 'uzman';
interface Kanal { ad: string; tip: string; komisyon: number; kurulum_kurus: number; aylik_bakim_kurus: number }

export function Kanallar({ d, kmt }: { d: Dunya; kmt: Kmt }) {
  const tanim = a<Record<string, Kanal>>('kanallar.kanallar');
  return (
    <>
      {Object.entries(tanim).map(([id, t]) => {
        const k = d.magaza.kanallar[id];
        const acik = !!k?.acik;
        return (
          <div className="kart" key={id}><h2>{t.ad} <span className="soluk">({t.tip})</span></h2>
            <div className="soluk">Komisyon %{Math.round(t.komisyon * 1000) / 10} · Kurulum {TL(t.kurulum_kurus)} · Aylık bakım {TL(t.aylik_bakim_kurus)}</div>
            <div className="satir">
              <button className={acik ? 'secili' : ''} onClick={() => kmt({ t: 'kanalAc', kanal: id, acik: !acik })}>{acik ? 'Kapat' : 'Aç'}</button>
              {acik && <>
                <button onClick={() => kmt({ t: 'senkron', kanal: id, mod: 'gunluk' })} className={k?.senkron === 'gunluk' ? 'secili' : ''}>Stok eşitleme: günlük</button>
                <button onClick={() => kmt({ t: 'senkron', kanal: id, mod: 'anlik' })} className={k?.senkron === 'anlik' ? 'secili' : ''}>Stok eşitleme: anlık</button>
              </>}
            </div>
            {k && k.askida > d.gun && <div className="kotu">Askıda: gün {k.askida} gününe kadar.</div>}
          </div>
        );
      })}
      <div className="soluk">Bir kanalı açınca ürünün o kanalda satılması için Ürünler ekranından kanal seçimini de yapman gerekir.</div>
    </>
  );
}

export function Siparisler({ d, kmt }: { d: Dunya; kmt: Kmt }) {
  const son = [...d.siparisler].slice(-30).reverse();
  return (
    <>
      <div className="kart"><h2>Teslimat ve ödeme ayarı</h2>
        {Object.values(d.magaza.urunler).map((u) => (
          <div key={u.id} className="satir"><b>{u.ad}</b>
            <button onClick={() => kmt({ t: 'onSiparis', urun: u.id, acik: true })}>Ön sipariş aç</button>
            <button onClick={() => kmt({ t: 'onSiparis', urun: u.id, acik: false })}>Ön sipariş kapat</button>
            <button onClick={() => kmt({ t: 'odemeAyar', urun: u.id, yontemler: ['kart', 'havale'], taksit: true })}>Kart+havale+taksit</button>
            <button onClick={() => kmt({ t: 'odemeAyar', urun: u.id, yontemler: ['kart'], taksit: false })}>Yalnız kart</button>
          </div>
        ))}
        {Object.keys(d.magaza.urunler).length === 0 && <div className="soluk">Önce bir ürün ekle.</div>}
      </div>
      <div className="kart"><h2>Son siparişler</h2>
        {son.length === 0 ? <div className="soluk">Henüz sipariş yok.</div> :
          <table><thead><tr><th>No</th><th>Gün</th><th>Ürün</th><th>Adet</th><th>Durum</th><th>Sorun</th></tr></thead>
            <tbody>{son.map((s) => <tr key={s.no}><td>{s.no}</td><td>{s.gun}</td><td>{d.magaza.urunler[s.urun]?.ad ?? s.urun}</td><td>{s.siparisAdedi}</td><td>{s.durum}</td><td>{s.sorun === 'yok' ? '—' : s.sorun}</td></tr>)}</tbody></table>}
      </div>
    </>
  );
}

export function Musteriler({ d, kmt }: { d: Dunya; kmt: Kmt }) {
  const m = d.magaza;
  const yorumlar = [...m.yorumlar].slice(-20).reverse();
  const tekrar = Object.entries(m.musteriTekrar ?? {});
  return (
    <>
      <div className="izgara">
        <div className="kart"><div className="soluk">Mağaza puanı</div><div className="sayi">{m.puan ? m.puan.toFixed(2) : '—'}</div></div>
        <div className="kart"><div className="soluk">Güven</div><div className="sayi">{m.guven ? m.guven.toFixed(2) : '—'}</div></div>
        <div className="kart"><div className="soluk">Yorum sayısı</div><div className="sayi">{m.yorumlar.length}</div></div>
      </div>
      {tekrar.length > 0 && <div className="kart"><h2>Tekrar alıma hazır müşteri</h2>
        <table><tbody>{tekrar.map(([u, n]) => <tr key={u}><td>{m.urunler[u]?.ad ?? u}</td><td>{Math.round(n as number)}</td></tr>)}</tbody></table></div>}
      <div className="kart"><h2>Son yorumlar</h2>
        {yorumlar.length === 0 ? <div className="soluk">Henüz yorum yok.</div> :
          <table><thead><tr><th>Gün</th><th>Ürün</th><th>Puan</th><th>Cevap</th></tr></thead>
            <tbody>{yorumlar.map((y, i) => <tr key={i}><td>{y.gun}</td><td>{m.urunler[y.urun]?.ad ?? y.urun}</td><td>{y.puan}/5</td><td>{y.cevap ? 'verildi' : '—'}</td></tr>)}</tbody></table>}
        {Object.values(m.urunler).map((u) => <div className="satir" key={u.id}><button onClick={() => kmt({ t: 'yorumaCevap', urun: u.id, adet: 5 })}>{u.ad}: 5 yoruma cevap yaz</button></div>)}
      </div>
    </>
  );
}

export function Rakipler({ d }: { d: Dunya }) {
  const r = d.pazar.rakipler.filter((x) => x.aktif);
  return (
    <>
      <div className="kart"><h2>Rakipler</h2>
        {r.length === 0 ? <div className="soluk">Aktif rakip yok.</div> :
          <table><thead><tr><th>Ad</th><th>Ürün</th><th>Fiyat</th><th>Puan</th><th>Marka</th><th>Stokta?</th></tr></thead>
            <tbody>{r.map((x) => <tr key={x.id}><td>{x.ad}</td><td>{x.urun}</td><td>{TL(x.fiyat)}</td><td>{x.puan.toFixed(1)}</td><td>{x.marka.toFixed(2)}</td><td>{x.stoksuzGun > 0 ? 'hayır' : 'evet'}</td></tr>)}</tbody></table>}
      </div>
      <div className="kart"><h2>Pazar eğilimi</h2>
        <table><tbody>{Object.entries(d.pazar.trend).map(([k, v]) => <tr key={k}><td>{k}</td><td>{v.toFixed(2)}</td></tr>)}</tbody></table>
        <div className="soluk">Enflasyon endeksi {d.pazar.enflasyonIndeks.toFixed(3)} · Kur {d.pazar.kur.toFixed(2)} · Faiz %{(d.pazar.faiz * 100).toFixed(1)}</div>
      </div>
    </>
  );
}

export function Personel({ d, kmt }: { d: Dunya; kmt: Kmt }) {
  const tipler = a<Record<string, { ad: string }>>('insan.calisan_tipleri');
  const aktif = d.calisanlar.filter((c) => c.aktif);
  return (
    <>
      <div className="kart"><h2>Çalışan al</h2>
        <div className="satir">{Object.entries(tipler).map(([id, t]) => <button key={id} onClick={() => kmt({ t: 'personelAl', tip: id })}>{t.ad}</button>)}</div>
        <div className="soluk">Maaş, SGK ve işe alım maliyeti gider olarak yazılır. Çalışan çıkarırsan tazminat çıkabilir.</div>
      </div>
      <div className="kart"><h2>Çalışanlar</h2>
        {aktif.length === 0 ? <div className="soluk">Tek başınasın.</div> :
          <table><thead><tr><th>Ad</th><th>Görev</th><th>Maaş</th><th>Moral</th><th>Mesai</th><th /></tr></thead>
            <tbody>{aktif.map((c) => <tr key={c.id}><td>{c.ad}</td><td>{tipler[c.tip]?.ad ?? c.tip}</td><td>{TL(c.maas)}</td><td>{Math.round(c.moral)}</td><td>{c.mesaiSaat} sa</td>
              <td><button onClick={() => kmt({ t: 'mesai', id: c.id, saat: c.mesaiSaat > 0 ? 0 : 2 })}>{c.mesaiSaat > 0 ? 'Mesaiyi kaldır' : 'Mesai ver'}</button> <button onClick={() => kmt({ t: 'personelCikar', id: c.id })}>Çıkar</button></td></tr>)}</tbody></table>}
      </div>
    </>
  );
}

export function Hukuk({ d, kmt }: { d: Dunya; kmt: Kmt }) {
  const avukatlar = a<Record<string, { ad: string }>>('hukuk.avukat_tipleri');
  return (
    <>
      {d.davalar.length === 0 && <div className="kart">Açık ya da kapanmış dava yok.</div>}
      {[...d.davalar].reverse().map((v) => (
        <div className="kart" key={v.id}><h2>Dava #{v.id} · {v.konu}</h2>
          <div className="soluk">{v.tur} · durum: <b>{v.durum}</b> · tutar {TL(v.tutar)} · duruşma/karar günü {v.bitisGun} · avukat: {avukatlar[v.avukat]?.ad ?? v.avukat}</div>
          {v.durum === 'acik' && <div className="satir">
            {!v.savunmaVerildi && <button onClick={() => kmt({ t: 'savunma', dava: v.id })}>Savunma ver (son gün {v.sonSavunmaGun})</button>}
            <button onClick={() => kmt({ t: 'uzlas', dava: v.id })}>Uzlaş</button>
            {Object.entries(avukatlar).filter(([id]) => id !== v.avukat).map(([id, t]) => <button key={id} onClick={() => kmt({ t: 'avukatTut', dava: v.id, avukat: id })}>{t.ad} tut</button>)}
          </div>}
          {v.durum !== 'acik' && <div>Sonuç tutarı: {TL(v.sonucTutar)} · dava gideri {TL(v.gider)}</div>}
        </div>
      ))}
      <div className="soluk">Savunma süresini kaçırırsan dava gıyabında karara bağlanır. Belgelerin Finans ekranındaki arşivde durur.</div>
    </>
  );
}

export function Sevkiyat({ d, kmt }: { d: Dunya; kmt: Kmt }) {
  const yollar = a<Record<string, { ad: string }>>('lojistik.yollar');
  const ulkeler = a<Record<string, { ad: string }>>('lojistik.gumruk.ulkeler');
  const fiziksel = Object.values(d.magaza.urunler);
  const [urun, setUrun] = useState('');
  const [adet, setAdet] = useState('500');
  const [yol, setYol] = useState('deniz');
  const [ulke, setUlke] = useState(Object.keys(ulkeler)[0]);
  const [sigorta, setSigorta] = useState(true);
  const [belge, setBelge] = useState(true);
  const secili = urun || fiziksel[0]?.id || '';
  return (
    <>
      <div className="kart"><h2>İthalat siparişi</h2>
        {fiziksel.length === 0 ? <div className="soluk">Önce bir fiziksel ürün ekle.</div> : <>
          <div className="satir">
            <select value={secili} onChange={(e) => setUrun(e.target.value)}>{fiziksel.map((u) => <option key={u.id} value={u.id}>{u.ad}</option>)}</select>
            <input type="number" min="1" value={adet} onChange={(e) => setAdet(e.target.value)} />
            <select value={yol} onChange={(e) => setYol(e.target.value)}>{Object.entries(yollar).map(([i, y]) => <option key={i} value={i}>{y.ad}</option>)}</select>
            <select value={ulke} onChange={(e) => setUlke(e.target.value)}>{Object.entries(ulkeler).map(([i, y]) => <option key={i} value={i}>{y.ad}</option>)}</select>
          </div>
          <div className="satir">
            <label><input type="checkbox" checked={sigorta} onChange={(e) => setSigorta(e.target.checked)} /> Sigorta</label>
            <label><input type="checkbox" checked={belge} onChange={(e) => setBelge(e.target.checked)} /> Belgeler tamam</label>
            <button className="ana" onClick={() => kmt({ t: 'ithalat', urun: secili, adet: Math.max(1, Math.floor(Number(adet))), yol, ulke, sigorta, belgeTamam: belge })}>Siparişi ver</button>
          </div>
        </>}
      </div>
      <div className="kart"><h2>Yoldaki mallar</h2>
        {d.sevkiyatlar.length === 0 ? <div className="soluk">Sevkiyat yok.</div> :
          <table><thead><tr><th>No</th><th>Ürün</th><th>Adet</th><th>Yol</th><th>Varış günü</th><th>Durum</th></tr></thead>
            <tbody>{[...d.sevkiyatlar].reverse().map((s) => <tr key={s.id}><td>{s.id}</td><td>{d.magaza.urunler[s.urun]?.ad ?? s.urun}</td><td>{s.adet}</td><td>{yollar[s.yol]?.ad ?? s.yol}</td><td>{s.varis}</td><td>{s.durum}</td></tr>)}</tbody></table>}
      </div>
    </>
  );
}

export function Takvim({ d, kmt }: { d: Dunya; kmt: Kmt }) {
  const i = d.insan;
  const [dg, setDg] = useState(i.dagilim);
  const toplam = Object.values(dg).reduce((s, x) => s + x, 0);
  const saat = a<number>('insan.gunluk_saat_toplam');
  return (
    <>
      <div className="izgara">
        <div className="kart"><div className="soluk">Enerji</div><div className="sayi">{Math.round(i.enerji)}</div></div>
        <div className="kart"><div className="soluk">Uyku borcu (saat)</div><div className="sayi">{i.uykuBorcu.toFixed(1)}</div></div>
        <div className="kart"><div className="soluk">Hasta mı?</div><div className="sayi">{i.hasta > d.gun ? `Gün ${i.hasta}'a kadar` : 'Hayır'}</div></div>
      </div>
      <div className="kart"><h2>Günlük zaman dağılımı</h2>
        {(Object.keys(dg) as (keyof typeof dg)[]).map((k) => (
          <div className="satir" key={k}><span style={{ width: 90 }}>{k}</span>
            <input type="number" min="0" max={saat} step="0.5" value={dg[k]} onChange={(e) => setDg({ ...dg, [k]: Number(e.target.value) })} /> saat</div>
        ))}
        <div className={toplam !== saat ? 'kotu' : 'soluk'}>Toplam {toplam} saat (olması gereken {saat}).</div>
        <button className="ana" disabled={toplam !== saat} onClick={() => kmt({ t: 'saatDagilimi', dagilim: dg })}>Dağılımı kaydet</button>
      </div>
    </>
  );
}

export function Rapor({ d }: { d: Dunya }) {
  const sat = d.aciklama.slice(-3).reverse().flatMap((x) => x.satirlar.map((l) => ({ ...l, gun: x.gun })));
  const g = d.gunluk.slice(-30);
  const top = (f: (x: Dunya['gunluk'][number]) => number) => g.reduce((s, x) => s + f(x), 0);
  return (
    <>
      <div className="kart"><h2>Son {g.length} gün özeti</h2>
        {g.length === 0 ? <div className="soluk">Henüz gün geçmedi.</div> :
          <table><tbody>
            <tr><td>Ciro</td><td>{TL(top((x) => x.ciro))}</td></tr>
            <tr><td>Satılan malın maliyeti</td><td>{TL(top((x) => x.maliyet))}</td></tr>
            <tr><td>Reklam</td><td>{TL(top((x) => x.reklam))}</td></tr>
            <tr><td>Komisyon</td><td>{TL(top((x) => x.komisyon))}</td></tr>
            <tr><td>Kargo</td><td>{TL(top((x) => x.kargo))}</td></tr>
            <tr><td>İade tutarı</td><td>{TL(top((x) => x.iadeTutar))}</td></tr>
            <tr><td>Sabit gider + personel</td><td>{TL(top((x) => x.sabitGider + x.personel))}</td></tr>
          </tbody></table>}
      </div>
      <div className="kart"><h2>Neden böyle oldu?</h2>
        {sat.length === 0 ? <div className="soluk">Açıklama yok. Önce gün ilerlet.</div> :
          <ul>{sat.map((x, i) => <li key={i}><span className="soluk">Gün {x.gun} · {x.etmen}:</span> {x.metin}</li>)}</ul>}
      </div>
    </>
  );
}

export function Sozluk({ sev }: { sev: Sev }) {
  const [q, setQ] = useState('');
  const liste = Object.entries(SOZLUK).filter(([k, t]) => (t.ad[sev] + ' ' + k).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="kart"><input placeholder="Terim ara" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {liste.map(([k, t]) => <div className="kart" key={k}><h2>{t.ad[sev]}</h2><div>{t[sev]}</div></div>)}
      <div className="kart"><h2>Modelin sınırları</h2>
        <div className="soluk">Bu bir öğrenme simülasyonudur. Sayıların çoğu tahmindir ve gerçek bir işletmeyi birebir yansıtmaz. Hukuk, vergi ya da sağlık tavsiyesi değildir.</div></div>
    </>
  );
}

export function Kredi({ d, kmt }: { d: Dunya; kmt: Kmt }) {
  const tipler = a<Record<string, { ad: string; faiz_yillik: number; vade_ay: number; maks_kurus: number }>>('onayarlar.kredi_tipleri');
  const [tutar, setTutar] = useState('50000');
  return (
    <div className="kart"><h2>Kredi ve sermaye</h2>
      <div className="satir"><input type="number" min="0" value={tutar} onChange={(e) => setTutar(e.target.value)} /> TL</div>
      {Object.entries(tipler).map(([id, t]) => (
        <div className="satir" key={id}><button onClick={() => kmt({ t: 'kredi', tip: id, tutar: Math.round(Number(tutar) * 100) })}>{t.ad}</button>
          <span className="soluk">yıllık %{Math.round(t.faiz_yillik * 1000) / 10} · {t.vade_ay} ay · en çok {TL(t.maks_kurus)}</span></div>
      ))}
      {d.para.krediler.length > 0 && <table><thead><tr><th>Tür</th><th>Kalan</th><th>Kalan taksit</th><th /></tr></thead>
        <tbody>{d.para.krediler.map((k) => <tr key={k.id}><td>{tipler[k.tip]?.ad ?? k.tip}</td><td>{TL(k.kalan)}</td><td>{k.kalanTaksit}</td>
          <td><button onClick={() => kmt({ t: 'krediOde', id: k.id, tutar: k.kalan })}>Hepsini öde</button></td></tr>)}</tbody></table>}
    </div>
  );
}
