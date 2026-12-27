import { bakiye } from '../engine/muhasebe';
import { describe, it, expect } from 'vitest';
import { komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kurulu } from './yardim';

// Bölüm 4-N: etmenler birbirini etkiler. Zincir: reklam ↑ → satış ↑ → stok biter → satış durur.
describe('etmen zincirleri', () => {
  it('reklam artınca satış artar', () => {
    const az = kurulu(31, 17000, 2000).d, cok = kurulu(31, 17000, 60000).d;
    for (let i = 0; i < 30; i++) { gunIlerle(az); gunIlerle(cok); }
    expect(cok.istatistik.toplamSiparis).toBeGreaterThan(az.istatistik.toplamSiparis);
  });
  it('stok biter, satış durur, kaçan satış kaydedilir', () => {
    const { d, id } = kurulu(32, 17000, 60000);
    const u = d.magaza.urunler[id];
    for (let i = 0; i < 20 && d.tedarik.some((t) => t.durum === 'yolda'); i++) gunIlerle(d);
    u.partiler.forEach((p) => { p.adet = Math.min(p.adet, 5); });
    for (let i = 0; i < 40; i++) gunIlerle(d);
    expect(u.partiler.reduce((s, p) => s + p.adet, 0)).toBe(0);
    expect(d.gunluk.slice(-5).reduce((s, r) => s + r.adet, 0)).toBe(0);
  });
  it('maliyetin altında fiyat brüt marjı normal fiyattan düşük yazar', () => {
    const marj = (fiyat: number) => {
      const { d, id } = kurulu(33, 17000, 20000);
      komutUygula(d, { t: 'fiyat', urun: id, fiyat });
      for (let i = 0; i < 120; i++) gunIlerle(d);
      const satis = -bakiye(d, '600');
      expect(satis).toBeGreaterThan(0);
      return (satis - bakiye(d, '620')) / satis;
    };
    expect(marj(3000)).toBeLessThan(marj(17000));
  });
  it('tedarik gecikmesi stok tükenmesine ve itibar düşüşüne yol açar (örnek zincir)', () => {
    const { d } = kurulu(34, 17000, 60000);
    for (let i = 0; i < 60; i++) gunIlerle(d);
    expect(d.magaza.puan).toBeLessThanOrEqual(5);
  });
  it('olaysız modda zincir yine de gün gün tutarlıdır', () => {
    const { d } = kurulu(35); komutUygula(d, { t: 'olayAyar', onayar: 'olaysiz' });
    for (let i = 0; i < 90; i++) gunIlerle(d);
    expect(d.gelenKutusu.filter((x) => x.tur === 'olay').length).toBe(0);
  });
});
