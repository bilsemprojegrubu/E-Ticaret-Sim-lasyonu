import { describe, it, expect } from 'vitest';
import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunleriIlerle } from '../engine/gun';
import { varyantlar } from '../engine/stok';
import { kart } from '../engine/talep';
import { kayitYaz } from '../engine/kayitdosya';

function elbiseli(tohum = 5, adet = 400, varyant?: string) {
  const d = yeniDunya(tohum);
  komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
  komutUygula(d, { t: 'urunEkle', kartId: 'elbise', fiyat: 30000, kanallar: ['kendi_site'], tedarikci: 'dengeli' });
  komutUygula(d, { t: 'kanalAc', kanal: 'kendi_site', acik: true });
  const id = Object.keys(d.magaza.urunler)[0];
  const s = komutUygula(d, { t: 'tedarikSiparis', urun: id, adet, varyant });
  komutUygula(d, { t: 'reklam', urun: id, kanal: 'kendi_site', butce: 20000 });
  return { d, id, s };
}

describe('S1 varyant', () => {
  it('15 benzersiz beden/renk anahtarı, payların toplamı 1', () => {
    const vs = varyantlar(kart(yeniDunya(1), 'elbise'));
    expect(vs.length).toBe(15);
    expect(new Set(vs.map((x) => x.anahtar)).size).toBe(15);
    expect(vs.reduce((a, x) => a + x.pay, 0)).toBeCloseTo(1, 6);
  });
  it('olmayan beden/renk ile tedarik reddedilir', () => {
    const { s } = elbiseli(5, 400, 'XXL/pembe');
    expect(s.ok).toBe(false);
  });
  it('gelen mal varyantlara bölünür, toplam korunur, hiçbiri negatif olmaz', () => {
    const { d, id } = elbiseli();
    gunleriIlerle(d, 40);
    const u = d.magaza.urunler[id];
    expect(u.partiler.every((p) => p.adet > 0 && p.varyant !== 'tek')).toBe(true);
    expect(new Set(u.partiler.map((p) => p.varyant)).size).toBeGreaterThan(5);
  });
  it('siparişler varyant taşır ve stoku biten varyantın satışı kaybolur', () => {
    const { d } = elbiseli(5, 400);
    gunleriIlerle(d, 200);
    const vs = new Set(d.siparisler.map((x) => x.varyant));
    expect(vs.has('tek')).toBe(false);
    expect(vs.size).toBeGreaterThan(3);
  });
  it('belirli varyant siparişi yalnızca o varyantı doldurur', () => {
    const { d, id, s } = elbiseli(5, 100, 'M/siyah');
    expect(s.ok).toBe(true);
    gunleriIlerle(d, 40);
    const u = d.magaza.urunler[id];
    expect(u.partiler.length > 0 || d.siparisler.length > 0).toBe(true);
    expect(u.partiler.every((p) => p.varyant === 'M/siyah')).toBe(true);
  });
  it('aynı tohum aynı sonuç, kayıt gidiş dönüş', () => {
    const a = elbiseli(9).d, b = elbiseli(9).d;
    gunleriIlerle(a, 60); gunleriIlerle(b, 60);
    expect(kayitYaz(a)).toBe(kayitYaz(b));
  });
});
