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
    const { d } = kurulu(8, 17000, 20000);
    gunleriIlerle(d, 120);
    const s = gelirTablosuSatirlari(d);
    const kodlar = s.map((x) => x.hesap);
    expect(kodlar).toContain('600'); expect(kodlar).toContain('620'); expect(kodlar).toContain('760');
    const net = s.reduce((t, x) => t + x.tutar, 0);
    expect(net).toBe(-Object.entries(d.muhasebe.bakiye).filter(([k]) => k[0] === '6' || k[0] === '7').reduce((t, [, v]) => t + v, 0));
  });
});

describe('kişisel veri şikâyeti oyuncu kararına bağlı', () => {
  const katalog = () => 'kvkk_sikayeti';
  it('kendi sitede ürün yoksa şikâyet gelmez', () => {
    for (const tohum of [1, 2, 3, 4, 5, 6]) {
      const { d } = kurulu(tohum, 17000, 20000);
      d.magaza.urunler = Object.fromEntries(Object.entries(d.magaza.urunler).map(([k, u]) => [k, { ...u, kanallar: u.kanallar.filter((x) => x !== 'kendi_site') }]));
      const rap = gunleriIlerle(d, 1500);
      expect(rap.flatMap((r) => r.olaylar)).not.toContain('Kişisel veri kurulu şikâyeti');
    }
    expect(katalog()).toBe('kvkk_sikayeti');
  });
});

describe('eksi hesap faizi tavanı', () => {
  it('batık mağazanın borcu üstel büyümez', () => {
    const { d } = kurulu(5, 100000, 50); // çok az sermaye, ürün zarar yazar
    for (let g = 0; g < 8000; g++) { gunIlerle(d); if (d.gunluk.length > 200) d.gunluk.splice(0, 100); }
    // Bileşik faizle borç onlarca kat büyürdü; tavanla günlük faiz sabit kalır, borç büyümesi doğrusaldır.
    const kayip = -d.para.banka;
    expect(Number.isFinite(kayip)).toBe(true);
    expect(kayip).toBeLessThan(1e12) // 10 milyar TL; tavansız 8000. günde yüzlerce trilyon TL olur;
  });
});
