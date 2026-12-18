import { describe, it, expect } from 'vitest';
import { gunleriIlerle } from '../engine/gun';
import { kayitOku, kayitYaz } from '../engine/kayitdosya';
import { parmakIzi } from '../engine/rng';
import { kurulu } from './yardim';

describe('kayıt', () => {
  it('dışa aktarıp içe aktarınca durum birebir aynı kalır ve oyun aynı devam eder', () => {
    const { d } = kurulu(21); gunleriIlerle(d, 30);
    const s = kayitOku(kayitYaz(d));
    expect(s.ok).toBe(true);
    if (!s.ok) return;
    expect(parmakIzi(JSON.stringify(s.d))).toBe(parmakIzi(JSON.stringify(d)));
    gunleriIlerle(d, 10); gunleriIlerle(s.d, 10);
    expect(parmakIzi(JSON.stringify(s.d))).toBe(parmakIzi(JSON.stringify(d)));
  });
  it('bozuk dosya hata verir, çökmez', () => {
    const { d } = kurulu(21); const t = kayitYaz(d);
    for (const kötü of ['', '{', 'null', '[]', '{"bicim":"x"}', t.slice(0, t.length / 2), t.replace('"banka":', '"banka":9')]) {
      const s = kayitOku(kötü); expect(s.ok).toBe(false);
      if (!s.ok) expect(s.hata.length).toBeGreaterThan(5);
    }
  });
  it('daha yeni sürüm reddedilir', () => {
    const { d } = kurulu(21); const z = JSON.parse(kayitYaz(d)); z.surum = 99;
    const s = kayitOku(JSON.stringify(z)); expect(s.ok).toBe(false);
  });
});
