// Hukuk ve dava etmenleri (grup K, P): davalar, savunma, kanıt, avukat, uzlaşma, gıyabında karar.
import { AL, B, fis } from './muhasebe';
import { bankaDegis, gider, m, mesajEkle, rg, ay } from './yardim';
import type { Dava, Dunya, GunRapor } from './tipler';

type Sonuc = { ok: boolean; mesaj: string };
const h = <T>(d: Dunya, k: string): T => ay<T>(d, 'hukuk.' + k);
const para = (x: number): string => (x / 100).toLocaleString('tr-TR') + ' sanal TL';

/** Kanıt düzeyi: davaya iliştirilen belgelerin ağırlıkları toplamı. Belge yoksa kullanıcının aleyhine işler. */
export function kanitDuzeyi(d: Dunya, davaNo: number): number {
  const w = h<Record<string, number>>(d, 'kanit_kaynaklari');
  const var_ = new Set(d.belgeler.filter((b) => b.ilgili === String(davaNo)).map((b) => b.tur));
  let t = m(d, 'dava_kanit_baslangic');
  for (const k of var_) t += w[k] ?? 0;
  return Math.min(m(d, 'dava_kanit_azami'), t);
}

function sureCek(d: Dunya, tur: string, key: string): number {
  const t = h<Record<string, { mahkeme: string }>>(d, 'dava_turleri')[tur];
  const [lo, hi] = h<Record<string, [number, number]>>(d, 'surecler_gun')[t.mahkeme];
  return rg(d, 'dava_sure', key).tam(lo, hi);
}

function davaGiderleri(d: Dunya, tur: string): number {
  const g = h<Record<string, number>>(d, 'giderler_kurus');
  const t = h<Record<string, { mahkeme: string }>>(d, 'dava_turleri')[tur];
  if (t.mahkeme === 'tuketici_hakem') return g.hakem_basvuru;
  return g.harc + g.bilirkisi + g.tebligat;
}

/** Kullanıcı aleyhine yeni dava gelir. */
function davaGelir(d: Dunya, hakem: boolean): void {
  const r = rg(d, 'dava_gelen', String(d.sayac.dava));
  const dag = h<Record<string, number>>(d, 'dava_tur_dagilimi');
  const tur = hakem ? 'tuketici_hakem' : r.agirlikli(Object.keys(dag), (x) => dag[x]);
  const dt = h<Record<string, { ad: string; tutar_kurus: [number, number] }>>(d, 'dava_turleri')[tur];
  const hk = Math.min(m(d, 'dava_haklilik_ust'), Math.max(m(d, 'dava_haklilik_alt'), r.normal(m(d, 'dava_otomatik_avukat_yok_haklilik'), m(d, 'dava_haklilik_sapma'))));
  const id = ++d.sayac.dava;
  const sonSav = d.gun + h<number>(d, 'savunma_suresi_gun');
  const x: Dava = {
    id, tur, acilisGun: d.gun, bitisGun: d.gun + sureCek(d, tur, 'g' + id), durum: 'acik', taraf: 'davali',
    tutar: r.tam(dt.tutar_kurus[0], dt.tutar_kurus[1]), avukat: 'yok', kanit: 0, haklilik: hk, savunmaVerildi: false, sonSavunmaGun: sonSav, gider: 0, sonucTutar: 0,
    konu: `${dt.ad}: müşteri/üçüncü kişi talebi`,
  };
  d.davalar.push(x);
  mesajEkle(d, 'dava', `${dt.ad} açıldı (#${id})`, `Talep tutarı ${para(x.tutar)}. Savunma için son gün: ${sonSav}. Savunma vermezsen gıyabında karar çıkabilir. Belgelerini Belge arşivi'nden bu davaya iliştirebilirsin.`, { sonGun: sonSav, eylem: 'dava:' + id });
}

function bul(d: Dunya, no: number): Dava | undefined { return d.davalar.find((x) => x.id === no); }

export function davaAc(d: Dunya, tur: string, konu: string, tutar: number, avukat: string): Sonuc {
  const dt = h<Record<string, { ad: string; tutar_kurus: [number, number] }>>(d, 'dava_turleri')[tur];
  if (!dt) return { ok: false, mesaj: 'Bilinmeyen dava türü.' };
  if (!(tutar > 0)) return { ok: false, mesaj: 'Dava tutarı pozitif olmalı.' };
  const av = h<Record<string, { ucret_kurus: number; tecrube: number }>>(d, 'avukat_tipleri')[avukat];
  if (!av) return { ok: false, mesaj: 'Bilinmeyen avukat türü.' };
  const id = ++d.sayac.dava;
  const r = rg(d, 'dava_acma', String(id));
  gider(d, '770', av.ucret_kurus, `Avukat ücreti (dava #${id})`, null);
  const gd = davaGiderleri(d, tur); gider(d, '689', gd, `Dava harç ve giderleri (#${id})`, null);
  d.davalar.push({
    id, tur, acilisGun: d.gun, bitisGun: d.gun + sureCek(d, tur, 'g' + id), durum: 'acik', taraf: 'davaci', tutar, avukat,
    kanit: 0, haklilik: Math.min(m(d, 'dava_haklilik_ust'), Math.max(m(d, 'dava_haklilik_alt'), r.normal(m(d, 'dava_acma_haklilik'), m(d, 'dava_haklilik_sapma')))),
    savunmaVerildi: true, sonSavunmaGun: -1, gider: av.ucret_kurus + gd, sonucTutar: 0, konu,
  });
  return { ok: true, mesaj: `Dava açıldı (#${id}). Karar günü belli değil; mahkeme süreci aylar sürebilir.` };
}

export function avukatTut(d: Dunya, no: number, avukat: string): Sonuc {
  const x = bul(d, no); if (!x || x.durum !== 'acik') return { ok: false, mesaj: 'Açık dava yok.' };
  const av = h<Record<string, { ucret_kurus: number }>>(d, 'avukat_tipleri')[avukat];
  if (!av) return { ok: false, mesaj: 'Bilinmeyen avukat türü.' };
  if (x.avukat !== 'yok') return { ok: false, mesaj: 'Bu davada zaten avukat var.' };
  gider(d, '770', av.ucret_kurus, `Avukat ücreti (dava #${no})`, null);
  x.avukat = avukat; x.gider += av.ucret_kurus;
  return { ok: true, mesaj: 'Avukat tutuldu.' };
}

export function savunmaVer(d: Dunya, no: number): Sonuc {
  const x = bul(d, no); if (!x || x.durum !== 'acik') return { ok: false, mesaj: 'Açık dava yok.' };
  if (x.savunmaVerildi) return { ok: false, mesaj: 'Savunma zaten verildi.' };
  if (d.gun > x.sonSavunmaGun) return { ok: false, mesaj: 'Savunma süresi geçti.' };
  x.savunmaVerildi = true; return { ok: true, mesaj: 'Savunma verildi.' };
}

/** Uzlaşma: talep tutarının uzlaşma oranı kadarı ödenir (davalıysa) ya da tahsil edilir (davacıysa). */
export function uzlas(d: Dunya, no: number): Sonuc {
  const x = bul(d, no); if (!x || x.durum !== 'acik') return { ok: false, mesaj: 'Açık dava yok.' };
  const r = rg(d, 'dava_uzlas', String(no) + ':' + d.gun);
  if (!r.olasilik(h<number>(d, 'uzlasma_orani'))) return { ok: false, mesaj: 'Karşı taraf uzlaşmayı kabul etmedi.' };
  const tut = Math.round(x.tutar * h<number>(d, 'uzlasma_orani'));
  x.durum = 'uzlasma'; x.sonucTutar = tut;
  if (x.taraf === 'davali') gider(d, '689', tut, `Dava uzlaşması (#${no})`, null);
  else { fis(d, `Dava uzlaşması (#${no})`, [B('102', tut), AL('642', tut)]); bankaDegis(d, tut); }
  return { ok: true, mesaj: `Uzlaşıldı: ${para(tut)}.` };
}

function karar(d: Dunya, x: Dava, gıyab: boolean): void {
  const w = h<Record<string, number>>(d, 'kazanma_agirliklari');
  const tec = (h<Record<string, { tecrube: number }>>(d, 'avukat_tipleri')[x.avukat] ?? { tecrube: 0 }).tecrube;
  x.kanit = kanitDuzeyi(d, x.id);
  const hk = gıyab ? x.haklilik * (1 - h<number>(d, 'gibabinda_karar_haklilik_dusus')) : x.haklilik;
  const sans = rg(d, 'dava_sans', String(x.id)).s();
  const p = w.kanit * x.kanit + w.avukat * tec + w.haklilik * hk + w.sans * sans;
  const kullaniciKazanir = rg(d, 'dava_karar', String(x.id)).olasilik(Math.min(1, Math.max(0, p)));
  const gd = davaGiderleri(d, x.tur);
  if (x.taraf === 'davali') {
    if (kullaniciKazanir) { x.durum = 'kazandi'; mesajEkle(d, 'dava', `Dava #${x.id} lehine sonuçlandı`, 'Talep reddedildi.'); return; }
    x.durum = gıyab ? 'gıyabinda' : 'kaybetti';
    const karsi = Math.round(gd * h<number>(d, 'kaybedince_karsi_gider_orani'));
    x.sonucTutar = x.tutar + karsi; x.gider += x.sonucTutar;
    gider(d, '689', x.sonucTutar, `Dava kararı (#${x.id})`, null);
    mesajEkle(d, 'dava', `Dava #${x.id} aleyhine sonuçlandı${gıyab ? ' (gıyabında)' : ''}`, `${para(x.sonucTutar)} ödendi.`);
  } else {
    if (kullaniciKazanir) {
      x.durum = 'kazandi'; x.sonucTutar = x.tutar;
      fis(d, `Dava kazanımı (#${x.id})`, [B('102', x.tutar), AL('642', x.tutar)]); bankaDegis(d, x.tutar);
      mesajEkle(d, 'dava', `Dava #${x.id} lehine sonuçlandı`, `${para(x.tutar)} tahsil edildi.`); return;
    }
    x.durum = 'kaybetti'; const karsi = Math.round(gd * h<number>(d, 'kaybedince_karsi_gider_orani'));
    x.sonucTutar = karsi; x.gider += karsi; gider(d, '689', karsi, `Karşı taraf yargılama gideri (#${x.id})`, null);
    mesajEkle(d, 'dava', `Dava #${x.id} aleyhine sonuçlandı`, `Karşı tarafın giderleri: ${para(karsi)}.`);
  }
}

export function davaAdim(d: Dunya, rap: GunRapor): void {
  void rap;
  if ((d.kesinti['dava_tetik'] ?? -1) === d.gun) davaGelir(d, (d.kesinti['dava_hakem'] ?? -1) === d.gun);
  for (const x of d.davalar) {
    if (x.durum !== 'acik') continue;
    if (x.taraf === 'davali' && !x.savunmaVerildi && d.gun > x.sonSavunmaGun) { karar(d, x, true); continue; }
    if (d.gun >= x.bitisGun) karar(d, x, false);
  }
}

export function hukukOzeti(d: Dunya): { acik: number; kazanilan: number; kaybedilen: number } {
  return { acik: d.davalar.filter((x) => x.durum === 'acik').length, kazanilan: d.davalar.filter((x) => x.durum === 'kazandi').length, kaybedilen: d.davalar.filter((x) => x.durum === 'kaybetti' || x.durum === 'gıyabinda').length };
}
