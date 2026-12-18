import { describe, expect, it } from 'vitest';
import { gunleriIlerle } from '../engine/gun';
import { komutUygula } from '../engine/dunya';
import { mizanDengeli } from '../engine/muhasebe';
import { kurulu } from './yardim';

describe('olay motoru', () => {
  it('gerçekçi ön ayarda bir yılda olay olur, defter dengeli kalır', () => {
    const { d } = kurulu(7);
    const raps = gunleriIlerle(d, 730);
    const olay = raps.reduce((s, r) => s + r.olaylar.length, 0);
    expect(olay).toBeGreaterThan(0);
    expect(mizanDengeli(d)).toBe(true);
  });
  it('olaysız ön ayarda hiç rastgele olay olmaz', () => {
    const { d } = kurulu(7);
    komutUygula(d, { t: 'olayAyar', onayar: 'olaysiz' });
    const raps = gunleriIlerle(d, 730);
    expect(raps.reduce((s, r) => s + r.olaylar.length, 0)).toBe(0);
    expect(d.gelenKutusu.filter((x) => x.tur === 'olay').length).toBe(0);
  });
  it('özel ayarda kapatılan olay hiç olmaz', () => {
    const { d } = kurulu(11);
    komutUygula(d, { t: 'olayAyar', olay: 'viral', ayar: { acik: false } });
    gunleriIlerle(d, 730);
    expect(d.gelenKutusu.some((x) => x.eylem === 'viral')).toBe(false);
  });
});
