import { describe, it, expect } from 'vitest';
import { gunIlerle } from '../engine/gun';
import { kurulu } from './yardim';

// Kişisel veri cezaları: ciroya bağlı tavan, koşul (kendi site yoksa sızıntı yok).
describe('kişisel veri cezası', () => {
  it('uzun oyunda hiçbir veri cezası, son 365 gün cirosunun tavanını aşmaz', () => {
    for (const tohum of [3, 6, 9]) {
      const { d } = kurulu(tohum);
      for (let g = 0; g < 1500; g++) {
        const once = d.muhasebe.yevmiye.length;
        const ciro365 = d.gunluk.slice(-365).reduce((s, x) => s + x.netSatis, 0);
        gunIlerle(d);
        for (const f of d.muhasebe.yevmiye.slice(once)) {
          if (!/Veri sızıntısı: idari para cezası|Kişisel veri/.test(f.aciklama)) continue;
          const tutar = f.satirlar.reduce((s, x) => s + x.borc, 0);
          // tavan ya ciro oranı ya taban; ikisinden büyüğü + yuvarlama payı
          expect(tutar).toBeLessThanOrEqual(Math.max(500000, ciro365 * 0.1 + 10 * 100000) + 1);
        }
      }
    }
  });

  it('kendi site açık değilse veri sızıntısı olayı çıkmaz', () => {
    const { d } = kurulu(6);
    d.magaza.kanallar['kendi_site'].acik = false;
    for (let g = 0; g < 1500; g++) gunIlerle(d);
    expect(d.muhasebe.yevmiye.some((f) => f.aciklama.includes('Veri sızıntısı'))).toBe(false);
  });
});
