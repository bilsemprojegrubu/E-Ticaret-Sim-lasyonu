// Günlük işlem hattı (bölüm 5). Sıra sabittir; her adım kendi rastgele akışını kullanır.
import { disDunya, pazarlamaAdim, rakiplerAdim, tedarikVaris } from './dis';
import { finansAdim, raporDoldur } from './finans';
import { davaAdim } from './hukuk';
import { yasakAdim } from './yasak';
import { lojistikAdim } from './lojistik';
import { insanAdim } from './insan';
import { kurallariCalistir } from './kural';
import { olaylarBasla, olaylarSonra } from './olaylar';
import { iadeAdim, itibarAdim, satisAdim, sevkiyatAdim, teslimatAdim } from './satis';
import { tarihD } from './tarih';
import { gunRaporuBos, type Dunya, type GunRapor } from './tipler';
import { tarihYaz } from './tarih';
import { m } from './yardim';

/** Bir oyun gününü ilerletir ve günün raporunu döndürür. Oyun kendi kendine bitmez. */
export function gunIlerle(d: Dunya): GunRapor {
  const rap = gunRaporuBos(d.gun, tarihYaz(tarihD(d)));
  insanAdim(d);
  kurallariCalistir(d);
  disDunya(d);
  olaylarBasla(d, rap);
  rakiplerAdim(d);
  tedarikVaris(d);
  lojistikAdim(d, rap);
  pazarlamaAdim(d, rap);
  satisAdim(d, rap);
  sevkiyatAdim(d, rap);
  teslimatAdim(d, rap);
  iadeAdim(d, rap);
  itibarAdim(d, rap);
  olaylarSonra(d, rap);
  davaAdim(d, rap);
  yasakAdim(d);
  finansAdim(d, rap);
  raporDoldur(d, rap);
  d.gunluk.push(rap);
  const tut = m(d, 'gunluk_rapor_siniri');
  if (d.gunluk.length > tut) d.gunluk.splice(0, d.gunluk.length - tut);
  d.gun += 1;
  return rap;
}

export function gunleriIlerle(d: Dunya, n: number): GunRapor[] {
  const out: GunRapor[] = [];
  for (let i = 0; i < n; i++) out.push(gunIlerle(d));
  return out;
}
