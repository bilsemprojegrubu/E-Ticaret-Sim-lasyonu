import { describe, it, expect } from 'vitest';
import { komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { mizanDengeli } from '../engine/muhasebe';
import { kurulu } from './yardim';

describe('insan etmenleri', () => {
  it('uykusuzluk uyku borcunu artırır, bol uyku azaltır', () => {
    const { d } = kurulu(7);
    komutUygula(d, { t: 'saatDagilimi', dagilim: { uyku: 4, isletme: 10, yemek: 2, dinlenme: 4, aile: 3, kisisel: 1 } });
    for (let i = 0; i < 5; i++) gunIlerle(d);
    expect(d.insan.uykuBorcu).toBeGreaterThan(10);
    komutUygula(d, { t: 'saatDagilimi', dagilim: { uyku: 9, isletme: 5, yemek: 2, dinlenme: 4, aile: 3, kisisel: 1 } });
    const once = d.insan.uykuBorcu;
    for (let i = 0; i < 3; i++) gunIlerle(d);
    expect(d.insan.uykuBorcu).toBeLessThan(once);
  });
  it('saat toplamı 24 değilse reddeder', () => {
    const { d } = kurulu(7);
    const s = komutUygula(d, { t: 'saatDagilimi', dagilim: { uyku: 4, isletme: 4, yemek: 2, dinlenme: 4, aile: 3, kisisel: 1 } });
    expect(s.ok).toBe(false);
  });
  it('işletme saati sıfırken komut yapılamaz', () => {
    const { d, id } = kurulu(7);
    komutUygula(d, { t: 'saatDagilimi', dagilim: { uyku: 9, isletme: 0, yemek: 2, dinlenme: 7, aile: 5, kisisel: 1 } });
    gunIlerle(d);
    expect(komutUygula(d, { t: 'fiyat', urun: id, fiyat: 9000 }).ok).toBe(false);
  });
  it('çalışan al, mesai ver, çıkar; defter dengeli kalır', () => {
    const { d } = kurulu(7);
    expect(komutUygula(d, { t: 'personelAl', tip: 'depo' }).ok).toBe(true);
    const id = d.calisanlar[0].id;
    expect(komutUygula(d, { t: 'mesai', id, saat: 2 }).ok).toBe(true);
    for (let i = 0; i < 10; i++) gunIlerle(d);
    expect(d.calisanlar[0].moral).toBeLessThan(70);
    expect(komutUygula(d, { t: 'personelCikar', id }).ok).toBe(true);
    expect(mizanDengeli(d)).toBe(true);
  });
  it('insan etmeni kapalıyken zaman sınırı yok', () => {
    const { d, id } = kurulu(7);
    d.ayar.insanEtmeni = false;
    gunIlerle(d);
    for (let i = 0; i < 50; i++) expect(komutUygula(d, { t: 'fiyat', urun: id, fiyat: 9000 + i }).ok).toBe(true);
  });
});
