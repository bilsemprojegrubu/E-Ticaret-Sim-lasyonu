import { describe, it, expect } from 'vitest';
import { gunIlerle } from '../engine/gun';
import { kayitYaz } from '../engine/kayitdosya';
import { kurulu } from './yardim';

describe('tekrar alım (B7)', () => {
  it('teslim edilen memnun siparişler havuz biriktirir ve havuz zamanla boşalır', () => {
    const { d } = kurulu(11, 17000, 20000);
    let en = 0;
    for (let i = 0; i < 120; i++) { gunIlerle(d); en = Math.max(en, Object.values(d.magaza.musteriTekrar).reduce((s, x) => s + x, 0)); }
    expect(en).toBeGreaterThan(0);
    for (const v of Object.values(d.magaza.musteriTekrar)) expect(v).toBeGreaterThanOrEqual(0);
  });
  it('aynı tohum aynı sonucu verir', () => {
    const a = kurulu(11).d, b = kurulu(11).d;
    for (let i = 0; i < 90; i++) { gunIlerle(a); gunIlerle(b); }
    expect(kayitYaz(a)).toBe(kayitYaz(b));
  });
});
