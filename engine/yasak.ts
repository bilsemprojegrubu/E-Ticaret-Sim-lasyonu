// Fenomen anlaşması, yorumlara cevap, etik olmayan seçenekler ve yasak içerik denetimi.
import yasakCfg from '../config/yasak.json';
import onayar from '../config/onayarlar.json';
import pazarlama from '../config/pazarlama.json';
import type { Dunya } from './tipler';
import type { KomutSonuc } from './dunya';
import { ac, gider, m, rg } from './yardim';

const hata = (mesaj: string): KomutSonuc => ({ ok: false, mesaj });
const tamam = (mesaj: string): KomutSonuc => ({ ok: true, mesaj });

/** Metin yasak listesindeki bir sözcüğü içeriyor mu? */
export function yasakIcerikMi(metin: string): boolean {
  const t = metin.toLocaleLowerCase('tr');
  return yasakCfg.anahtar_sozcukler.deger.some((s) => t.includes(s));
}
export const yasakMesaji = (): string => yasakCfg.mesaj.deger;

interface Paket { ad: string; maliyet_kurus: number; ulasim: number; guvenilirlik: number; sahte_takipci: number; sure_gun: number }
const paketler = (): Record<string, Paket> => pazarlama.fenomen_paketleri.deger as Record<string, Paket>;

export function fenomenAnlasma(d: Dunya, paketId: string): KomutSonuc {
  const p = paketler()[paketId];
  if (!p) return hata('Böyle bir fenomen paketi yok.');
  if (d.pazar.fenomen && d.pazar.fenomen.bitis >= d.gun) return hata('Zaten sürmekte olan bir fenomen anlaşman var.');
  gider(d, '760', p.maliyet_kurus, `Fenomen anlaşması: ${p.ad}`);
  // Fenomenin takipçileri sahte çıkabilir (sonucu zar belirler, oyuncu önceden bilmez).
  const sahte = !rg(d, 'fenomen', paketId).olasilik(p.guvenilirlik);
  d.pazar.fenomen = { paket: paketId, bitis: d.gun + p.sure_gun, sahte, ulasim: p.ulasim };
  return tamam(`${p.ad} ile anlaşıldı (${p.sure_gun} gün).`);
}

export function yorumaCevap(d: Dunya, urun: string, adet: number): KomutSonuc {
  if (!d.magaza.urunler[urun]) return hata('Ürün yok.');
  const esik = m(d, 'olumsuz_yorum_esik');
  let n = 0;
  for (const y of d.magaza.yorumlar) {
    if (n >= adet) break;
    if (y.urun === urun && !y.cevap && y.puan < esik) { y.cevap = true; n++; }
  }
  return n ? tamam(`${n} olumsuz yoruma cevap yazıldı.`) : hata('Cevaplanacak olumsuz yorum yok.');
}

interface Secenek { ad: string; maliyet_kurus?: number; yakalanma_yillik: number; ceza_kurus?: number; ceza_carpani?: number }
const secenekler = (): Record<string, Secenek> => onayar.yasak_secenekler.deger as Record<string, Secenek>;
/** Bu sürümde çalışan etik olmayan seçenekler. Diğerleri etmen kaydında "yok". */
const CALISAN = ['sahte_yorum', 'sahte_takipci'];

export function yasakSecenek(d: Dunya, id: string, urun?: string): KomutSonuc {
  const s = secenekler()[id];
  if (!s) return hata('Böyle bir seçenek yok.');
  if (!CALISAN.includes(id)) return hata('Bu seçenek bu sürümde yok.');
  if (id === 'sahte_yorum') {
    if (!urun || !d.magaza.urunler[urun]) return hata('Ürün seç.');
    gider(d, '760', s.maliyet_kurus ?? 0, s.ad);
    d.magaza.yorumlar.push({ gun: d.gun, puan: 5, agirlik: 1, urun, cevap: false });
  } else {
    gider(d, '760', s.maliyet_kurus ?? 0, s.ad);
    d.pazar.sosyal += onayar.yasak_secenekler.deger.sahte_takipci.gorunurluk_artis;
  }
  d.magaza.yasakKullanimi[id] = d.gun;
  return tamam(`${s.ad}: yapıldı.`);
}

/** Günlük: kullanılmış seçenekler yakalanabilir. Yakalanırsa ceza kesilir (kullanıcıya ayrıca uyarı çıkmaz, gelen kutusuna düşer). */
export function yasakAdim(d: Dunya): void {
  for (const id of Object.keys(d.magaza.yasakKullanimi)) {
    const s = secenekler()[id]; if (!s) continue;
    const p = s.yakalanma_yillik / m(d, 'yil_gun');
    if (!rg(d, 'yakalanma', id).olasilik(p)) continue;
    if (s.ceza_kurus) gider(d, '689', s.ceza_kurus, `${s.ad}: yakalandı, idari para cezası`, null);
    d.magaza.yakalandi.push(id); delete d.magaza.yasakKullanimi[id];
    ac(d, 'S13', `${s.ad}: yakalandın.`);
  }
}
