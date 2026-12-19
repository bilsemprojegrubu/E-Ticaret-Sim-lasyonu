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

import { gelirTablosuSatirlari } from '../engine/muhasebe';
describe('gelir tablosu', () => {
  it('maliyet, reklam ve ceza dahil tüm 6xx/7xx hesapları satır olur; toplam neti verir', () => {
    const { d } = kurulu(8, 9500, 20000);
    gunleriIlerle(d, 120);
    const s = gelirTablosuSatirlari(d);
    const kodlar = s.map((x) => x.hesap);
    expect(kodlar).toContain('600'); expect(kodlar).toContain('620'); expect(kodlar).toContain('760');
    const net = s.reduce((t, x) => t + x.tutar, 0);
    expect(net).toBe(-Object.entries(d.muhasebe.bakiye).filter(([k]) => k[0] === '6' || k[0] === '7').reduce((t, [, v]) => t + v, 0));
  });
});
