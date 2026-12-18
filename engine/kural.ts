// Kalıcı kurallar: kullanıcının yazdığı otomasyonlar. Her çalıştırma ücretlidir ve küçük bir hata payı vardır (bölüm 1, 4-M).
import { komutUygula } from './dunya';
import { stokAdet } from './stok';
import { ac, ay, gider, m, mesajEkle, rg } from './yardim';
import type { Dunya, KaliciKural, Komut } from './tipler';

function alanDegeri(d: Dunya, k: KaliciKural['kosul']): number | null {
  const u = k.urun ? d.magaza.urunler[k.urun] : undefined;
  switch (k.alan) {
    case 'banka': return d.para.banka;
    case 'puan': return d.magaza.puan;
    case 'guven': return d.magaza.guven;
    case 'stok': return u ? stokAdet(u) : null;
    case 'fiyat': return u ? u.fiyat : null;
    case 'rakip_fiyat': {
      if (!u) return null;
      let en: number | null = null;
      for (const r of d.pazar.rakipler) if (r.aktif && r.urun === u.kartId && (en === null || r.fiyat < en)) en = r.fiyat;
      return en;
    }
    default: return null;
  }
}

function karsilastir(x: number, op: KaliciKural['kosul']['op'], y: number): boolean {
  return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y;
}

function eylemKomutu(d: Dunya, kr: KaliciKural, hata: boolean, yon: number): Komut | null {
  const e = kr.eylem;
  const u = e.urun ? d.magaza.urunler[e.urun] : undefined;
  const hataCarpan = hata ? (yon > 0 ? m(d, 'kural_hata_carpan') : 1 / m(d, 'kural_hata_carpan')) : 1;
  if (!u || e.deger === undefined) return null;
  switch (e.tur) {
    case 'fiyat': return { t: 'fiyat', urun: u.id, fiyat: Math.max(1, Math.round(e.deger * hataCarpan)) };
    case 'fiyatOran': return { t: 'fiyat', urun: u.id, fiyat: Math.max(1, Math.round(u.fiyat * e.deger * hataCarpan)) };
    case 'rakipAlti': {
      const r = alanDegeri(d, { alan: 'rakip_fiyat', op: '<', deger: 0, urun: u.id });
      return r === null ? null : { t: 'fiyat', urun: u.id, fiyat: Math.max(1, Math.round(r * e.deger * hataCarpan)) };
    }
    case 'tedarik': return { t: 'tedarikSiparis', urun: u.id, adet: Math.max(1, Math.round(e.deger * hataCarpan)) };
    default: return null;
  }
}

export function kurallariCalistir(d: Dunya): void {
  const ucret = ay<number>(d, 'onayarlar.kalici_kural_ucret_kurus');
  const hataOrani = ay<number>(d, 'onayarlar.kalici_kural_hata_orani');
  for (const kr of d.kurallar) {
    if (!kr.acik || kr.son + m(d, 'kural_bekleme_gun') > d.gun) continue;
    const x = alanDegeri(d, kr.kosul);
    if (x === null || !karsilastir(x, kr.kosul.op, kr.kosul.deger)) continue;
    const r = rg(d, 'kural', String(kr.id));
    const hata = r.olasilik(hataOrani);
    const yon = r.olasilik(m(d, 'yari')) ? 1 : -1;
    kr.son = d.gun;
    gider(d, '770', ucret, `Kalıcı kural ücreti: ${kr.ad}`, null);
    const kmt = eylemKomutu(d, kr, hata, yon);
    if (!kmt) continue;
    const s = komutUygula(d, kmt, false, false);
    ac(d, 'kural', `Kural çalıştı: ${kr.ad}${hata ? ' (hata payı devreye girdi)' : ''}`, hata ? 1 : 0);
    if (!s.ok) mesajEkle(d, 'kural', `Kural başarısız: ${kr.ad}`, s.mesaj);
  }
}
