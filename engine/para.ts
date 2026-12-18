/** Para HER YERDE tam sayı kuruştur (1 TL = 100 kuruş). Ondalık yok. */
export type Kurus = number;

export const TL = (x: number): Kurus => Math.round(x * 100);

/** Kuruşu oranla çarp, kuruşa yuvarla. */
export const oranla = (k: Kurus, oran: number): Kurus => Math.round(k * oran);

export function tlYaz(k: Kurus, sanalEk = true): string {
  const neg = k < 0;
  const a = Math.abs(Math.round(k));
  const tl = Math.floor(a / 100);
  const ks = a % 100;
  const tlStr = String(tl).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const s = `${neg ? '-' : ''}${tlStr},${String(ks).padStart(2, '0')}`;
  return sanalEk ? `${s} sanal TL` : s;
}

export function tlKisa(k: Kurus): string {
  const tl = k / 100;
  const a = Math.abs(tl);
  const s = a >= 1_000_000 ? `${(tl / 1_000_000).toFixed(1)} Mn` : a >= 10_000 ? `${Math.round(tl / 1000)} B` : `${Math.round(tl)}`;
  return `${s} sanal TL`;
}

/** Bir tutarı verilen paylara tam sayı olarak böler; toplam her zaman korunur. */
export function bol(toplam: Kurus, paylar: number[]): Kurus[] {
  const t = paylar.reduce((a, b) => a + b, 0);
  if (t <= 0) return paylar.map(() => 0);
  const out: Kurus[] = [];
  let dagitilan = 0;
  let kumPay = 0;
  for (let i = 0; i < paylar.length; i++) {
    kumPay += paylar[i];
    const hedef = Math.round((toplam * kumPay) / t);
    out.push(hedef - dagitilan);
    dagitilan = hedef;
  }
  return out;
}
