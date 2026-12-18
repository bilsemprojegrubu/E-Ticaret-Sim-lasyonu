import { describe, it, expect } from 'vitest';
import { komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { mizanDengeli } from '../engine/muhasebe';
import { kurulu } from './yardim';

function davaliDunya(tohum: number) {
  const { d } = kurulu(tohum);
  d.kesinti['dava_tetik'] = d.gun; // olay motoru tetiklemiş gibi
  gunIlerle(d);
  return d;
}

describe('hukuk', () => {
  it('dava gelir, gelen kutusuna düşer, savunma süresi vardır', () => {
    const d = davaliDunya(3);
    expect(d.davalar.length).toBe(1);
    expect(d.davalar[0].taraf).toBe('davali');
    expect(d.gelenKutusu.some((x) => x.tur === 'dava' && x.sonGun !== null)).toBe(true);
  });
  it('savunma verilmezse gıyabında karar çıkar', () => {
    const d = davaliDunya(3);
    for (let i = 0; i < 20; i++) gunIlerle(d);
    expect(d.davalar[0].durum).not.toBe('acik');
    expect(mizanDengeli(d)).toBe(true);
  });
  it('belge yoksa kanıt sıfır, belgeyle artar', () => {
    const d = davaliDunya(3); const id = d.davalar[0].id;
    komutUygula(d, { t: 'belgeEkle', tur: 'fatura', ad: 'F-1', ilgili: String(id) });
    komutUygula(d, { t: 'belgeEkle', tur: 'kargo_tutanagi', ad: 'K-1', ilgili: String(id) });
    expect(komutUygula(d, { t: 'savunma', dava: id }).ok).toBe(true);
    for (let i = 0; i < 1100; i++) gunIlerle(d);
    expect(d.davalar[0].kanit).toBeCloseTo(0.35, 5);
    expect(d.davalar[0].durum).not.toBe('acik');
  });
  it('avukat tutmak para harcar; davacı dava açabilir', () => {
    const { d } = kurulu(5);
    const once = d.para.banka;
    expect(komutUygula(d, { t: 'davaAc', tur: 'ticari', konu: 'Alacak', tutar: 500000, avukat: 'genc' }).ok).toBe(true);
    expect(d.para.banka).toBeLessThan(once);
    for (let i = 0; i < 1100; i++) gunIlerle(d);
    expect(d.davalar[0].durum).not.toBe('acik');
    expect(mizanDengeli(d)).toBe(true);
  });
});
