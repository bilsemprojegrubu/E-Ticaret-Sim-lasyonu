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
