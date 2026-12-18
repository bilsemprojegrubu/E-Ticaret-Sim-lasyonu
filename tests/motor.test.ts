import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DOSYALAR, a, tumYapraklar, yaprakMi } from '../engine/ayar';
import { gunleriIlerle } from '../engine/gun';
import { bakiye, mizanDengeli } from '../engine/muhasebe';
import { parmakIzi, rngUret } from '../engine/rng';
import { kurulu } from './yardim';

describe('ayar dosyaları', () => {
  it('her yaprakta 7 alan var', () => {
    const eksik: string[] = [];
    for (const { yol, yaprak } of tumYapraklar()) {
      for (const k of ['deger', 'birim', 'aciklama', 'kaynak', 'tarih', 'guven', 'kontrol_et']) if (!(k in yaprak)) eksik.push(`${yol}.${k}`);
      if (!['düşük', 'orta', 'yüksek'].includes(yaprak.guven)) eksik.push(`${yol}: güven değeri geçersiz`);
    }
    expect(eksik).toEqual([]);
  });
  it('motorda geçen her ayar yolu mevcut', () => {
    const eksik: string[] = [];
    for (const f of readdirSync('engine').filter((x) => x.endsWith('.ts'))) {
      const s = readFileSync('engine/' + f, 'utf8');
      const re = /\b(?:ay|a)(?:<[^>]*(?:<[^>]*>[^>]*)*>)?\(\s*(?:d\s*,\s*)?['"`]([a-z_0-9]+(?:\.[a-z_0-9]+)+)['"`]/g;
      for (const x of s.matchAll(re)) { try { a(x[1]); } catch { eksik.push(`${f}: ${x[1]}`); } }
      for (const x of s.matchAll(/\bm\(\s*\w+\s*,\s*['"`]([a-z_0-9]+)['"`]\s*\)/g)) if (!yaprakMi((DOSYALAR.model as Record<string, unknown>)[x[1]])) eksik.push(`${f}: model.${x[1]}`);
    }
    expect(eksik).toEqual([]);
  });
  it('motor kodunda ayarlanabilir ondalık sabit yok', () => {
    const izinli = new Set(['rng.ts', 'ayar.ts']);
    const kotu: string[] = [];
    for (const f of readdirSync('engine').filter((x) => x.endsWith('.ts') && !izinli.has(x))) {
      const satirlar = readFileSync('engine/' + f, 'utf8').split('\n');
      satirlar.forEach((s, i) => {
        const kod = s.replace(/\/\/.*$/, '').replace(/(['"`]).*?\1/g, '""');
        for (const x of kod.matchAll(/(?<![\w.])(\d*\.\d+)(?![\w])/g)) if (x[1] !== '0.5') kotu.push(`${f}:${i + 1} ${x[1]}`);
      });
    }
    expect(kotu).toEqual([]);
  });
});

describe('rastgelelik', () => {
  it('aynı tohum aynı akışı verir, farklı tohum farklı', () => {
    const x = rngUret('1', 'm', 3, 'k'), y = rngUret('1', 'm', 3, 'k'), z = rngUret('2', 'm', 3, 'k');
    const ax = [x.s(), x.s(), x.s()], ay2 = [y.s(), y.s(), y.s()], az = [z.s(), z.s(), z.s()];
    expect(ax).toEqual(ay2);
    expect(ax).not.toEqual(az);
  });
  it('poisson ortalaması beklenene yakın', () => {
    const r = rngUret('7', 'p', 1, '');
    let t = 0; for (let i = 0; i < 4000; i++) t += r.poisson(4);
    expect(t / 4000).toBeGreaterThan(3.8); expect(t / 4000).toBeLessThan(4.2);
  });
});

describe('dikey dilim', () => {
  it('60 gün çalışır, defter dengeli, banka = 102', () => {
    const { d } = kurulu();
    gunleriIlerle(d, 60);
    expect(mizanDengeli(d)).toBe(true);
    expect(d.para.banka).toBe(bakiye(d, '102'));
    expect(d.gun).toBe(60);
    expect(d.istatistik.toplamSiparis).toBeGreaterThan(0);
  });
  it('aynı tohum ve kararlar aynı sonucu verir; farklı tohum farklı', () => {
    const al = (t: number) => { const { d } = kurulu(t); gunleriIlerle(d, 45); return parmakIzi(JSON.stringify(d)); };
    expect(al(5)).toBe(al(5));
    expect(al(5)).not.toBe(al(6));
  });
  it('1 gün 100 ms altında', () => {
    const { d } = kurulu();
    gunleriIlerle(d, 5);
    const t0 = performance.now(); gunleriIlerle(d, 20);
    expect((performance.now() - t0) / 20).toBeLessThan(100);
  });
  it('1 yıl hızlı sarma 10 sn altında', () => {
    const { d } = kurulu();
    const t0 = performance.now(); gunleriIlerle(d, 365);
    expect(performance.now() - t0).toBeLessThan(10000);
    expect(mizanDengeli(d)).toBe(true);
  });
});
