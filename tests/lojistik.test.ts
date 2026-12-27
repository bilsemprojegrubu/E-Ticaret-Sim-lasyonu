import { describe, it, expect } from 'vitest';
import { komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { mizanDengeli } from '../engine/muhasebe';
import { kurulu } from './yardim';

describe('lojistik ve dış ticaret', () => {
  it('çok küçük sevkiyat reddedilir', () => {
    const { d, id } = kurulu(11);
    expect(komutUygula(d, { t: 'ithalat', urun: id, adet: 10, yol: 'deniz', ulke: 'cin', sigorta: true, belgeTamam: true }).ok).toBe(false);
  });
  it('sevkiyat yola çıkar, gümrükten geçer, stoğa girer ya da zarar yazılır; defter dengeli', () => {
    const sonuclar = new Set<string>();
    for (let tohum = 1; tohum <= 40; tohum++) {
      const { d, id } = kurulu(tohum, 17000, 0);
      const s = komutUygula(d, { t: 'ithalat', urun: id, adet: 1500, yol: tohum % 2 ? 'deniz' : 'hava', ulke: 'cin', sigorta: tohum % 3 === 0, belgeTamam: tohum % 4 === 0 });
      expect(s.ok).toBe(true);
      for (let i = 0; i < 120; i++) gunIlerle(d);
      expect(d.sevkiyatlar[0].durum).not.toBe('yolda');
      expect(mizanDengeli(d)).toBe(true);
      sonuclar.add(d.sevkiyatlar[0].durum);
    }
    expect(sonuclar.has('teslim')).toBe(true);
  });
});
