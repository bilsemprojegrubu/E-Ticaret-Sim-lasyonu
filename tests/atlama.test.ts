import { describe, it, expect } from 'vitest';
import { gunIlerle, gunleriIlerle } from '../engine/gun';
import { kayitYaz } from '../engine/kayitdosya';
import { kurulu } from './yardim';

describe('gün atlama', () => {
  it('günü atlamak, günleri tek tek ilerletmekle birebir aynı sonucu verir', () => {
    const a = kurulu(77).d, b = kurulu(77).d;
    for (let i = 0; i < 40; i++) gunIlerle(a);
    for (let i = 0; i < 40; i++) gunleriIlerle(b, 1);
    const c = kurulu(77).d;
    gunleriIlerle(c, 40);
    expect(kayitYaz(b)).toBe(kayitYaz(a));
    expect(kayitYaz(c)).toBe(kayitYaz(a));
  });
});
