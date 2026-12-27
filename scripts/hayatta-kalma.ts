// Ölçüm: farklı başlangıçlarda işletme kaç tohumda ayakta kalıyor? Bot makul ama kusursuz olmayan bir satıcıdır.
import { yeniDunya, komutUygula } from '../engine/dunya';
import { gunIlerle } from '../engine/gun';
import { kartlar } from '../engine/talep';
const GUN = Number(process.env.GUN ?? 365), N = Number(process.env.N ?? 12);
/** Talep anahtarı 'ürün:kanal:grup' biçimindedir. */
const satilan = (r: { talep: Record<string, { siparis: number }> }, id: string) => Object.entries(r.talep).reduce((s, [k, v]) => s + (k.startsWith(id + ':') ? v.siparis : 0), 0);
const KANAL = ['pazaryeri_a', 'pazaryeri_b'];
const SEN: [string, number, boolean, string[]][] = [
  ['50b, Bağ-Kurlu, 1 ürün', 50e5, false, ['kilif']], ['50b, sigortalı, 1 ürün', 50e5, true, ['kilif']],
  ['50b, sigortalı, 3 ürün', 50e5, true, ['kilif', 'kahve', 'elbise']],
  ['300b, Bağ-Kurlu, 4 ürün', 300e5, false, ['kilif', 'kahve', 'elbise', 'elektronik']],
  ['50b, Bağ-Kurlu, kurs', 50e5, false, ['kurs']], ['50b, Bağ-Kurlu, temizlik', 50e5, false, ['temizlik']],
  ['100b, Bağ-Kurlu, su', 100e5, false, ['su']], ['50b, Bağ-Kurlu, yemek k.', 50e5, false, ['yemek_kutusu']],
];
const sec = process.env.SEN ? process.env.SEN.split(',').map(Number) : SEN.map((_, i) => i);
for (const si of sec) {
  const [ad, ser, sig, urun] = SEN[si]; const son: number[] = []; let ayakta = 0; const sip: number[] = [], dibi: number[] = [];
  for (let t = 1; t <= N; t++) {
    const d = yeniDunya(t, { sermaye: ser, yama: sig ? { 'vergi.sahis_sgk_aylik_kurus': 0 } : {} });
    komutUygula(d, { t: 'yapiSec', yapi: 'sahis' });
    const kanal = ['kurs', 'temizlik', 'su', 'yemek_kutusu'].includes(urun[0]) ? ['sosyal', ...KANAL] : KANAL;
    for (const c of kanal) komutUygula(d, { t: 'kanalAc', kanal: c, acik: true });
    const kl = kartlar(d);
    for (const u of urun) komutUygula(d, { t: 'urunEkle', kartId: u, fiyat: kl[u].fiyat_pazar_kurus, kanallar: kanal, tedarikci: 'dengeli' });
    const ids = Object.values(d.magaza.urunler); let eksi = 0, battı = -1;
    for (let g = 0; g < GUN; g++) {
      if (g % 5 === 0) for (const u of ids) {
        const k = kl[u.kartId]; if (k.tip === 'dijital' || k.tip === 'hizmet') continue;
        const stok = u.partiler.reduce((s, p) => s + p.adet, 0) + d.tedarik.filter((x) => x.durum === 'yolda' && x.urun === u.id).reduce((s, x) => s + x.adet, 0);
        const satis = d.gunluk.slice(-21).reduce((s, r) => s + satilan(r, u.id), 0) / Math.max(1, Math.min(21, g));
        const omur = k.fire.raf_omru_gun ?? 60; const hedef = Math.min(30 + k.tedarik_sure_gun, omur * 0.6) * satis;
        // Parası hedefin tamamına yetmeyen satıcı yettiği kadarını alır.
        const yeter = Math.floor((d.para.banka * 0.6) / (k.maliyet_kurus * d.pazar.enflasyonIndeks));
        const adet = g === 0 ? k.min_adet_tedarik : Math.min(yeter, Math.ceil(hedef - stok));
        if (adet >= Math.max(1, k.min_adet_tedarik)) komutUygula(d, { t: 'tedarikSiparis', urun: u.id, adet });
      }
      // Ayda bir enflasyon güncellemesi; üç günde bir göz atar, yanlış girilmiş fiyatı fark edip düzeltir.
      if (g % 3 === 2) for (const u of ids) { const f = Math.round(kl[u.kartId].fiyat_pazar_kurus * d.pazar.enflasyonIndeks); if (g % 30 === 29 || u.fiyat < f * 0.6 || u.fiyat > f * 1.6) komutUygula(d, { t: 'fiyat', urun: u.id, fiyat: f }); }
      gunIlerle(d);
      if (process.env.IZ === String(t) && g % 30 === 29) { const q = d.gunluk.slice(-30), top = (f: (r: typeof q[0]) => number) => Math.round(q.reduce((s, r) => s + f(r), 0) / 1e5), l = q[29];
        console.log(`ay ${(g + 1) / 30} zam ${d.pazar.tedarikZam.toFixed(2)} enf ${d.pazar.enflasyonIndeks.toFixed(2)} | net satış ${top((r) => r.netSatis)} mal ${top((r) => r.maliyet)} kom ${top((r) => r.komisyon)} kargo ${top((r) => r.kargo)} | banka ${Math.round(d.para.banka / 1e5)} stok ${Math.round(l.stokDegeri / 1e5)} alacak ${Math.round(l.alacak / 1e5)} borç ${Math.round(l.borc / 1e5)}`, ids.map((u) => { const h = u.partiler.reduce((s, p) => s + p.adet, 0); return `${u.id}:${h}ad/${h ? Math.round(u.partiler.reduce((s, p) => s + p.adet * p.maliyet, 0) / h / 100) : 0}TL@${Math.round(u.fiyat / 100)}`; }).join(' ')); }
      eksi = d.para.banka < 0 ? eksi + 1 : 0; if (eksi >= 90 && battı < 0) battı = g;
    }
    if (process.env.KALEM && process.env.KALEM.split(',').map(Number).includes(t)) {
      const h: Record<string, number> = {};
      for (const f of d.muhasebe.yevmiye) if (!/kapan/i.test(f.aciklama)) for (const x of f.satirlar) if (/^[67]/.test(x.hesap)) { const ad2 = x.hesap + ' ' + f.aciklama.replace(/[#\d].*$/, '').slice(0, 34); h[ad2] = (h[ad2] ?? 0) + (x.borc ?? 0) - (x.alacak ?? 0); }
      console.log('tohum', t, Object.entries(h).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])).slice(0, 16).map(([k, v]) => `${k}: ${Math.round(v / 1e5)}b`).join(' | '));
    }
    const r = d.gunluk.slice(-1)[0]; son.push(Math.round((d.para.banka + r.stokDegeri + r.alacak - r.borc) / 1e5)); if (battı < 0) ayakta++; else dibi.push(battı);
    sip.push(Math.round(d.istatistik.toplamSiparis / GUN * 10) / 10);
  }
  console.log(ad.padEnd(28), `ayakta ${ayakta}/${N}, artıda ${son.filter((x) => x > 0).length}`, 'net bin TL', son.join(' '), '| sip/gün', sip.join(' '), '| batış günü', dibi.join(' '));
}
