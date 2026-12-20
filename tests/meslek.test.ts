import { describe, it, expect } from 'vitest';
import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
import { meslegiTahminEt, tabanKart } from '../content/meslekler';

describe('meslek sihirbazı', () => {
  it('bilinen meslekleri türe bağlar, bilinmeyeni sormak üzere boş bırakır', () => {
    expect(meslegiTahminEt('Yazılımcı')).toBe('dijital');
    expect(meslegiTahminEt('berber')).toBe('hizmet');
    expect(meslegiTahminEt('El yapımı sabun')).toBe('mal');
    expect(meslegiTahminEt('aylık kahve aboneliği')).toBe('abonelik');
    expect(meslegiTahminEt('zzzxx')).toBeNull();
    expect(meslegiTahminEt('')).toBeNull();
  });

  it('her tür var olan bir hazır karta bağlanır', () => {
    const d = yeniDunya(3);
    for (const t of ['mal', 'hizmet', 'dijital', 'abonelik'] as const)
      for (const c of ['bozulur', 'giyim', 'elektronik', 'diger'] as const) expect(kartlar(d)[tabanKart(t, c)]).toBeTruthy();
  });

  it('yazılımcı: maliyeti 0 olan dijital ürün eklenir ve satar; fiziksel üründe 0 maliyet reddedilir', () => {
    const d = yeniDunya(3); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
    komutUygula(d, { t: 'kanalAc', kanal: 'kendi_site', acik: true });
    const kmt = { t: 'ozelUrun' as const, ad: 'Web sitesi şablonu', benzer: tabanKart('dijital', 'diger'), birimMaliyet: 0, fiyat: 90000, kanallar: ['kendi_site'], tedarikci: 'dengeli' };
    expect(komutUygula(d, kmt).ok).toBe(true);
    expect(komutUygula(d, { ...kmt, ad: 'Mum', benzer: 'kilif' }).ok).toBe(false);
    for (let g = 0; g < 90; g++) gunIlerle(d);
    expect(d.istatistik.toplamSiparis).toBeGreaterThan(0);
  });
});
