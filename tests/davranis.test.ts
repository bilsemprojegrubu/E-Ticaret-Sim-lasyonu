// PDF bölüm 13: 14 davranış testi.
import { describe, it, expect } from 'vitest';
import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kayitYaz, kayitOku } from '../engine/kayitdosya';
import { mizanDengeli } from '../engine/muhasebe';
import { kanitDuzeyi } from '../engine/hukuk';
import { parmakIzi } from '../engine/rng';
import { ETMENLER, EKRANLAR } from '../engine/etmenler';
import { existsSync } from 'node:fs';
import { kurulu } from './yardim';
import type { Dunya } from '../engine/tipler';

const gunler = (d: Dunya, n: number) => { for (let i = 0; i < n; i++) gunIlerle(d); };
const iz = (d: Dunya) => parmakIzi(JSON.stringify(d));

describe('davranış testleri (bölüm 13)', () => {
  it('1. Hiçbir şey yapmadan 30 gün: çökmez, muhasebe dengeli, sayılar sonlu', () => {
    const d = yeniDunya(7); gunler(d, 30);
    expect(d.gun).toBe(30); expect(mizanDengeli(d)).toBe(true);
    expect(Number.isFinite(d.para.banka)).toBe(true);
  });
  it('2. Oyun kendi kendine bitmez: banka eksiye düşse de gün ilerler', () => {
    const { d } = kurulu(8, 17000, 500000); gunler(d, 120);
    expect(d.para.banka).toBeLessThan(0);
    gunler(d, 30); expect(d.gun).toBe(150);
    expect(Object.keys(d)).not.toContain('bitti');
  });
  it('3. Açılışta ipucu, uyarı, puan, başarım yok', () => {
    const d = yeniDunya(9);
    expect(d.ayar.ipuclari).toBe(false); expect(d.ayar.basarimlar).toBe(false);
    expect(d.ayar.nedenPaneli).toBe(false); expect(d.ayar.egerYapsaydim).toBe(false);
    const { d: e } = kurulu(9); gunler(e, 20);
    expect(e.gelenKutusu.every((m) => m.tur !== 'ipucu' && m.tur !== 'uyari')).toBe(true);
  });
  it('4. Aynı tohum + aynı kararlar = aynı sonuç; farklı tohum farklı', () => {
    const a = kurulu(10).d, b = kurulu(10).d, c = kurulu(11).d;
    gunler(a, 60); gunler(b, 60); gunler(c, 60);
    expect(iz(a)).toBe(iz(b)); expect(iz(a)).not.toBe(iz(c));
  });
  it('5. Fiyat uçları: 1 kuruş ve çok yüksek fiyat sayı bozmaz', () => {
    for (const f of [1, 100, 100000000]) {
      const { d, id } = kurulu(12, 17000, 20000);
      komutUygula(d, { t: 'fiyat', urun: id, fiyat: f }); gunler(d, 40);
      expect(Number.isFinite(d.para.banka)).toBe(true);
      expect(d.gunluk.every((r) => Number.isFinite(r.ciro) && r.siparis >= 0)).toBe(true);
      expect(mizanDengeli(d)).toBe(true);
    }
  });
  it('6. Stok biter: satış durur, kaçan satış sayılır, fazla satış iptal edilir', () => {
    const { d, id } = kurulu(13, 17000, 80000);
    for (let i = 0; i < 20 && d.tedarik.some((t) => t.durum === 'yolda'); i++) gunIlerle(d);
    d.magaza.urunler[id].partiler.forEach((p) => { p.adet = Math.min(p.adet, 3); });
    gunler(d, 30);
    const top = d.gunluk.reduce((s, r) => s + r.kayipSatis + r.fazlaSatisIptal, 0);
    expect(top).toBeGreaterThan(0);
    expect(d.magaza.urunler[id].partiler.reduce((s, p) => s + p.adet, 0)).toBeGreaterThanOrEqual(0);
  });
  it('7. İade para kaybettirir', () => {
    const d = yeniDunya(14); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
    komutUygula(d, { t: 'kanalAc', kanal: 'pazaryeri_a', acik: true });
    komutUygula(d, { t: 'urunEkle', kartId: 'elbise', fiyat: 65000, kanallar: ['pazaryeri_a'], tedarikci: 'dengeli' });
    const urun = Object.keys(d.magaza.urunler)[0];
    komutUygula(d, { t: 'tedarikSiparis', urun, adet: 300 }); gunler(d, 150);
    const iade = d.gunluk.reduce((s, r) => s + r.iadeAdet, 0), tutar = d.gunluk.reduce((s, r) => s + r.iadeTutar, 0);
    expect(iade).toBeGreaterThan(0); expect(tutar).toBeGreaterThan(0);
  });
  it('8. Kargo sorunları gerçekleşir (gecikme, hasar, kayıp)', () => {
    const { d } = kurulu(15, 17000, 200000); gunler(d, 200);
    const n = d.magaza.kargoNot;
    expect(n.sevkiyat).toBeGreaterThan(20);
    expect(n.hasar + n.gecikme + n.kayip).toBeGreaterThan(0);
  });
  it('9. Dava: eksik belge kanıtı düşük bırakır, belge eklemek yükseltir', () => {
    const { d } = kurulu(16);
    komutUygula(d, { t: 'davaAc', tur: 'ticari', konu: 'alacak', tutar: 100000, avukat: 'deneyimli' });
    const no = d.davalar[0]?.id ?? 1;
    const once = kanitDuzeyi(d, no);
    komutUygula(d, { t: 'belgeEkle', tur: 'sozlesme', ad: 'imzalı sözleşme', ilgili: String(no) });
    expect(kanitDuzeyi(d, no)).toBeGreaterThan(once);
  });
  it('10. Gelen kutusu bildirim göndermez: okunmamış mesaj oyunu durdurmaz', () => {
    const { d } = kurulu(17); gunler(d, 90);
    expect(d.gelenKutusu.length).toBeGreaterThan(0);
    expect(d.gelenKutusu.some((m) => !m.okundu)).toBe(true);
    expect(d.gun).toBe(90);
  });
  it('11. Olaylar kapalıyken rastgele olay gelmez', () => {
    const { d } = kurulu(18); komutUygula(d, { t: 'olayAyar', onayar: 'olaysiz' });
    gunler(d, 365);
    expect(d.pazar.aktifOlaylar.length).toBe(0);
    expect(d.gelenKutusu.filter((m) => m.tur === 'olay').length).toBe(0);
  });
  it('12. Dışa/içe aktarma gidiş-dönüşü aynı durumu verir ve devam edince aynı sonuç', () => {
    const { d } = kurulu(19); gunler(d, 40);
    const r = kayitOku(kayitYaz(d)); expect(r.ok).toBe(true);
    if (!r.ok) return;
    // Kayıt, günlük raporun eski günlerdeki tanı amaçlı talep dökümünü atar (kayitdosya.ts); geri kalan her şey birebir aynı olmalı.
    const talepsiz = (x: typeof d) => iz({ ...x, gunluk: x.gunluk.map((g) => ({ ...g, talep: {} })) });
    expect(talepsiz(r.d)).toBe(talepsiz(d)); gunler(d, 20); gunler(r.d, 20); expect(talepsiz(r.d)).toBe(talepsiz(d));
  });
  it('13. Bozuk kayıt anlaşılır hata verir, çökmez', () => {
    const { d } = kurulu(20); gunler(d, 5); const m = kayitYaz(d);
    for (const bozuk of ['{', '[]', '{"bicim":"x"}', m.replace('"banka":', '"banka":9')]) {
      const r = kayitOku(bozuk); expect(r.ok).toBe(false);
      if (!r.ok) expect(r.hata.length).toBeGreaterThan(5);
    }
  });
  it('14. Ekransız etmen yok: her etmenin ekranı var, "tam/kısmi" etmenin modülü ve testi dosya olarak var', () => {
    const ids = new Set<string>();
    for (const e of ETMENLER) {
      expect(ids.has(e.id)).toBe(false); ids.add(e.id);
      expect(EKRANLAR).toContain(e.ekran);
      expect(existsSync(e.modul)).toBe(true);
      if (e.durum !== 'yok') expect(existsSync(e.test)).toBe(true);
    }
  });
});
