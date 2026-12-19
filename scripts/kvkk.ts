import { kurulu } from '../tests/yardim';
import { gunleriIlerle } from '../engine/gun';
let sitesiz = 0, sitesi = 0;
for (let t = 1; t <= 40; t++) {
  const { d } = kurulu(t, 9500, 20000);
  const var_ = Object.values(d.magaza.urunler).some((u) => u.kanallar.includes('kendi_site'));
  const n = gunleriIlerle(d, 1500).flatMap((r) => r.olaylar).filter((o) => o === 'Kişisel veri kurulu şikâyeti').length;
  if (var_) sitesi += n; else sitesiz += n;
}
console.log({ sitesiz, sitesi });
