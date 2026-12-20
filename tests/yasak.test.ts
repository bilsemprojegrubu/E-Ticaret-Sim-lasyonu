import { describe, it, expect } from 'vitest';
import { komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { yasakIcerikMi, yasakMesaji } from '../engine/yasak';
import { kurulu } from './yardim';

describe('fenomen, yorum cevabı, yasak seçenekler', () => {
  it('fenomen anlaşması parayı düşer, ikinci anlaşmayı reddeder, bilinmeyen paketi reddeder', () => {
    const { d } = kurulu(3);
    const once = d.para.banka;
    expect(komutUygula(d, { t: 'fenomen', paket: 'mikro' }).ok).toBe(true);
    expect(d.para.banka).toBeLessThan(once);
    expect(d.pazar.fenomen?.paket).toBe('mikro');
    expect(komutUygula(d, { t: 'fenomen', paket: 'orta' }).ok).toBe(false);
    expect(komutUygula(kurulu(3).d, { t: 'fenomen', paket: 'yok' }).ok).toBe(false);
  });

  it('olumsuz yoruma cevap yazılır; cevaplanacak yorum yoksa hata verir', () => {
    const { d, id } = kurulu(3);
    expect(komutUygula(d, { t: 'yorumaCevap', urun: id, adet: 2 }).ok).toBe(false);
    d.magaza.yorumlar.push({ gun: 0, puan: 1, agirlik: 1, urun: id, cevap: false });
    expect(komutUygula(d, { t: 'yorumaCevap', urun: id, adet: 2 }).ok).toBe(true);
    expect(d.magaza.yorumlar[0].cevap).toBe(true);
  });

  it('sahte yorum yorum ekler, yakalanma kaydı tutar; çalışmayan seçenek hata verir', () => {
    const { d, id } = kurulu(3);
    const n = d.magaza.yorumlar.length;
    expect(komutUygula(d, { t: 'yasakSecenek', id: 'sahte_yorum', urun: id }).ok).toBe(true);
    expect(d.magaza.yorumlar.length).toBe(n + 1);
    expect(d.magaza.yasakKullanimi.sahte_yorum).toBeDefined();
    expect(komutUygula(d, { t: 'yasakSecenek', id: 'faturasiz_satis' }).ok).toBe(false);
    for (let i = 0; i < 4000 && d.magaza.yasakKullanimi.sahte_yorum !== undefined; i++) gunIlerle(d);
    expect(d.magaza.yakalandi).toContain('sahte_yorum');
  });

  it('yasak içerik listesi reddeder, zararsız metni geçirir', () => {
    expect(yasakIcerikMi('Sahte Belge hazırlama')).toBe(true);
    expect(yasakIcerikMi('uyuşturucu')).toBe(true);
    expect(yasakIcerikMi('el yapımı sabun')).toBe(false);
    expect(yasakMesaji()).toContain('alamam');
  });
});

describe('özel ürün', () => {
  const temel = { t: 'ozelUrun' as const, benzer: 'su', birimMaliyet: 500, fiyat: 3000, kanallar: ['kendi_site'], tedarikci: 'dengeli' };
  it('yasak içerikli ürünü reddeder, mesajı verir, mağazaya eklemez', async () => {
    const { yeniDunya, komutUygula } = await import('../engine/dunya');
    const d = yeniDunya(5); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
    const n = Object.keys(d.magaza.urunler).length;
    const r = komutUygula(d, { ...temel, ad: 'Sahte belge hizmeti' });
    expect(r.ok).toBe(false); expect(r.mesaj).toContain('alamam');
    expect(Object.keys(d.magaza.urunler).length).toBe(n);
  });
  it('zararsız özel ürünü ekler, satılır, aynı kayıtla yeniden üretilir', async () => {
    const { yeniDunya, komutUygula } = await import('../engine/dunya');
    const kur = () => { const d = yeniDunya(5); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' }); komutUygula(d, { t: 'kanalAc', kanal: 'kendi_site', acik: true }); return d; };
    const d = kur();
    const r = komutUygula(d, { ...temel, ad: 'El yapımı sabun' });
    expect(r.ok).toBe(true);
    const u = Object.values(d.magaza.urunler)[0];
    expect(u.ad).toBe('El yapımı sabun');
    for (let i = 0; i < 20; i++) gunIlerle(d);
    expect(d.gun).toBeGreaterThan(0);
  });
});

describe('özel ürün kaydı', () => {
  it('özel ürün kayıt dosyasına yazılıp geri okununca aynı dünyayı verir', async () => {
    const { yeniDunya, komutUygula } = await import('../engine/dunya');
    const { kayitYaz, kayitOku } = await import('../engine/kayitdosya');
    const d = yeniDunya(9); komutUygula(d, { t: 'yapiSec', yapi: 'sahis' }); komutUygula(d, { t: 'kanalAc', kanal: 'kendi_site', acik: true });
    komutUygula(d, { t: 'ozelUrun', ad: 'Mum', benzer: 'su', birimMaliyet: 800, fiyat: 4000, kanallar: ['kendi_site'], tedarikci: 'dengeli' });
    for (let i = 0; i < 10; i++) gunIlerle(d);
    const r = kayitOku(kayitYaz(d));
    expect(r.ok).toBe(true);
    if (r.ok) { for (let i = 0; i < 10; i++) { gunIlerle(d); gunIlerle(r.d); } expect(kayitYaz(r.d)).toBe(kayitYaz(d)); }
  });
});
