import { describe, it, expect } from 'vitest';
import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';

describe('hizmet ürünü', () => {
  it('stoksuz hizmet kapasiteyle satılır (eskiden hiç sipariş almıyordu)', () => {
    const d = yeniDunya(3); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
    komutUygula(d, { t: 'kanalAc', kanal: 'pazaryeri_a', acik: true });
    komutUygula(d, { t: 'urunEkle', kartId: 'temizlik', fiyat: kartlar(d)['temizlik'].fiyat_pazar_kurus, kanallar: ['pazaryeri_a'], tedarikci: 'dengeli' });
    for (let g = 0; g < 120; g++) gunIlerle(d);
    expect(d.istatistik.toplamSiparis).toBeGreaterThan(0);
    const u = Object.values(d.magaza.urunler)[0];
    expect(u.kapasiteHizmet).toBeGreaterThan(0);
  });
});
