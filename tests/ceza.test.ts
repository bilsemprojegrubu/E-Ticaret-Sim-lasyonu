import { describe, it, expect } from 'vitest';
import { a } from '../engine/ayar';
import { komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { olayTetikle } from '../engine/olaylar';
import type { Dunya } from '../engine/tipler';
import { kurulu } from './yardim';

const KVKK_ALT = 10921400; // 2027 aydınlatma yükümlülüğü cezası alt sınırı (109.214 TL)
const cezalar = (d: Dunya, desen: RegExp) => d.muhasebe.yevmiye.filter((f) => desen.test(f.aciklama) && f.aciklama.includes('idari para cezası')).map((f) => f.satirlar.reduce((s, x) => s + x.borc, 0));

// Olay seyrek olduğu için doğrudan tetiklenir; yoksa test hiçbir şeyi denemeden geçerdi.
describe('kişisel veri cezası', () => {
  it('aydınlatma metni yoksa ceza yasal alt sınırdan başlar', () => {
    for (const tohum of [1, 2, 3, 4, 5]) {
      const { d } = kurulu(tohum); gunIlerle(d);
      olayTetikle(d, 'kvkk_sikayeti');
      const c = cezalar(d, /./);
      expect(c.length).toBe(1);
      expect(c[0]).toBeGreaterThanOrEqual(KVKK_ALT);
      expect(c[0]).toBeLessThanOrEqual(a<number>('model.ceza_taban_kurus'));
    }
  });

  it('aydınlatma metni varsa şikâyetten ceza çıkmaz', () => {
    const { d } = kurulu(1); gunIlerle(d);
    expect(komutUygula(d, { t: 'belgeEkle', tur: 'kvkk_aydinlatma', ad: 'KVKK aydınlatma metni' }).ok).toBe(true);
    olayTetikle(d, 'kvkk_sikayeti');
    expect(cezalar(d, /./)).toEqual([]);
  });

  it('veri sızıntısı yalnızca kendi sitesi açık mağazada çıkar', () => {
    const cikti = (acik: boolean) => {
      const { d } = kurulu(6);
      d.magaza.kanallar['kendi_site'].acik = acik;
      d.ayar.olayOnayar = 'ozel';
      d.ayar.olaylar['veri_sizintisi'] = { acik: true, siklikCarpan: 1e6, siddetCarpan: 1 };
      for (let g = 0; g < 30; g++) gunIlerle(d);
      return d.gelenKutusu.some((x) => x.eylem === 'veri_sizintisi');
    };
    expect(cikti(true)).toBe(true);
    expect(cikti(false)).toBe(false);
  });
});

describe('gerçek hayat kuralları', () => {
  it('tedarikçi zammı kalıcı birikmez', () => {
    const { d } = kurulu(12);
    d.pazar.tedarikZam = 2; d.ayar.olayOnayar = 'olaysiz';
    for (let g = 0; g < 365; g++) gunIlerle(d);
    expect(d.pazar.tedarikZam).toBeLessThan(1.05);
  });
  it('şahıs işletmesi de mali müşavir ve Bağ-Kur öder; sigortalıysa Bağ-Kur yok', () => {
    const say = (yama: boolean) => {
      const { d } = kurulu(3); if (yama) d.ayar.yama['vergi.sahis_sgk_aylik_kurus'] = 0;
      const ad = new Set<string>();
      for (let g = 0; g < 40; g++) { gunIlerle(d); for (const f of d.muhasebe.yevmiye) ad.add(f.aciklama); }
      return [[...ad].some((x) => x.includes('müşavir')), [...ad].some((x) => x.includes('Bağ-Kur'))];
    };
    expect(say(false)).toEqual([true, true]);
    expect(say(true)).toEqual([true, false]);
  });
});
