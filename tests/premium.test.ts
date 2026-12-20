import { describe, it, expect } from 'vitest';
import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kart, kartlar } from '../engine/talep';
import { meslegiTahminEt, tabanKart } from '../content/meslekler';

function kos(kartId: string, gelirIlgisi: boolean): number {
  const d = yeniDunya(7);
  komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
  const k = kart(d, kartId);
  const kopya = { ...k, ...(gelirIlgisi ? {} : { gelir_ilgisi: undefined }) };
  d.ayar.yama['urunler.urunler'] = { ...kartlar(d), [kartId]: kopya };
  komutUygula(d, { t: 'kanalAc', kanal: 'kendi_site', acik: true });
  komutUygula(d, { t: 'urunEkle', kartId, fiyat: k.fiyat_pazar_kurus, kanallar: ['kendi_site'], tedarikci: 'dengeli' });
  for (let g = 0; g < 120; g++) gunIlerle(d);
  return Object.values(d.magaza.urunler)[0] ? d.muhasebe.yevmiye.filter((f) => f.satirlar.some((s) => s.hesap === '600')).length : 0;
}

describe('premium ev hizmeti', () => {
  it('kart var, gelir ilgisi yüksek gelire ağır basar', () => {
    const d = yeniDunya(1);
    const k = kart(d, 'premium_ev');
    expect(k.tip).toBe('hizmet');
    expect(k.gelir_ilgisi!.yuksek).toBeGreaterThan(k.gelir_ilgisi!.dusuk);
  });
  it('gelir ilgisi talebi değiştirir (alanı silince farklı sonuç)', () => {
    expect(kos('premium_ev', true)).not.toBe(kos('premium_ev', false));
  });
  it('alanı olmayan kartlar etkilenmez', () => {
    expect(kart(yeniDunya(1), 'temizlik').gelir_ilgisi).toBeUndefined();
  });
  it('sihirbaz premium ev mesleklerini hizmete ve premium karta bağlar', () => {
    expect(meslegiTahminEt('Ev yöneticisi')).toBe('hizmet');
    expect(tabanKart('hizmet', 'diger', 'Villa görevlisi')).toBe('premium_ev');
    expect(tabanKart('hizmet', 'diger', 'berber')).toBe('temizlik');
  });
});
