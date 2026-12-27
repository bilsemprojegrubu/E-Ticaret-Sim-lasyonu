// PDF hedefi: 1 oyun günü < 100 ms, 1 yıl hızlı ileri sarma < 10 s.
import { describe, it, expect } from 'vitest';
import { kurulu } from './yardim';
import { gunIlerle } from '../engine/gun';

describe('performans', () => {
  it('1 gün < 100 ms (ortalama)', () => {
    const { d } = kurulu(42, 17000, 20000);
    const t0 = performance.now();
    for (let i = 0; i < 60; i++) gunIlerle(d);
    expect((performance.now() - t0) / 60).toBeLessThan(100);
  });
  it('1 yıl < 10 s', () => {
    const { d } = kurulu(7, 17000, 20000);
    const t0 = performance.now();
    for (let i = 0; i < 365; i++) gunIlerle(d);
    expect(performance.now() - t0).toBeLessThan(10000);
  });
});
