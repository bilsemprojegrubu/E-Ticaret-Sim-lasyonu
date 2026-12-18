/**
 * Deterministik rastgelelik ve matematik.
 * Kural: Math.random, Date.now, Math.exp/log/pow/sin/cos KULLANILMAZ.
 * Bunlar tarayıcıya göre son basamakta farklı sonuç verebilir.
 * Burada yalnızca +, -, *, /, sqrt, floor (IEEE-754'te kesin sonuç verenler) kullanılır.
 */

export const LN2 = 0.6931471805599453;
export const PI = 3.141592653589793;

/** 2 üzeri n (n tam sayı), tam doğru. */
export function iki_uzeri(n: number): number {
  let r = 1;
  if (n >= 0) for (let i = 0; i < n; i++) r *= 2;
  else for (let i = 0; i < -n; i++) r /= 2;
  return r;
}

export function exp(x: number): number {
  if (x > 700) x = 700;
  if (x < -700) return 0;
  const k = Math.floor(x / LN2 + 0.5);
  const r = x - k * LN2;
  let term = 1;
  let sum = 1;
  for (let i = 1; i < 20; i++) {
    term = (term * r) / i;
    sum += term;
  }
  return sum * iki_uzeri(k);
}

export function ln(x: number): number {
  if (!(x > 0)) return -745;
  let e = 0;
  let m = x;
  while (m >= 1.5) {
    m /= 2;
    e++;
  }
  while (m < 0.75) {
    m *= 2;
    e--;
  }
  const z = (m - 1) / (m + 1);
  const z2 = z * z;
  let term = z;
  let sum = 0;
  for (let i = 0; i < 30; i++) {
    sum += term / (2 * i + 1);
    term *= z2;
  }
  return 2 * sum + e * LN2;
}

export function us(x: number, y: number): number {
  if (x <= 0) return 0;
  return exp(y * ln(x));
}

export function sin(x: number): number {
  const t = 2 * PI;
  x = x - t * Math.floor(x / t + 0.5);
  let term = x;
  let sum = x;
  const x2 = x * x;
  for (let i = 1; i < 14; i++) {
    term = (-term * x2) / ((2 * i) * (2 * i + 1));
    sum += term;
  }
  return sum;
}

export function cos(x: number): number {
  return sin(x + PI / 2);
}

/** 32 bit karma (cyrb128 benzeri) — metinden tohum */
function karma(str: string): [number, number, number, number] {
  let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  return [(h1 ^ h2 ^ h3 ^ h4) >>> 0, (h2 ^ h1) >>> 0, (h3 ^ h1) >>> 0, (h4 ^ h1) >>> 0];
}

export interface Rng {
  /** [0,1) */
  s(): number;
  aralik(a: number, b: number): number;
  tam(a: number, b: number): number; // a..b dahil
  olasilik(p: number): boolean;
  normal(ort?: number, sapma?: number): number;
  poisson(lambda: number): number;
  binom(n: number, p: number): number;
  sec<T>(liste: readonly T[]): T;
  agirlikli<T>(liste: readonly T[], agirlik: (x: T) => number): T;
  ustel(ortalama: number): number;
}

/** (tohum, modül, gün, anahtar) -> bağımsız akış. Aynı dörtlü her zaman aynı akışı verir. */
export function rngUret(tohum: string, modul: string, gun: number, anahtar = ''): Rng {
  let [a, b, c, d] = karma(`${tohum}|${modul}|${gun}|${anahtar}`);
  const sonraki = (): number => {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
  for (let i = 0; i < 12; i++) sonraki();
  let yedekNormal: number | null = null;
  const r: Rng = {
    s: sonraki,
    aralik: (x, y) => x + (y - x) * sonraki(),
    tam: (x, y) => x + Math.floor(sonraki() * (y - x + 1)),
    olasilik: (p) => sonraki() < p,
    normal(ort = 0, sapma = 1) {
      if (yedekNormal !== null) {
        const v = yedekNormal;
        yedekNormal = null;
        return ort + sapma * v;
      }
      let u = 0, v = 0, q = 0;
      do {
        u = sonraki() * 2 - 1;
        v = sonraki() * 2 - 1;
        q = u * u + v * v;
      } while (q >= 1 || q === 0);
      const f = Math.sqrt((-2 * ln(q)) / q);
      yedekNormal = v * f;
      return ort + sapma * u * f;
    },
    poisson(lambda) {
      if (!(lambda > 0)) return 0;
      if (lambda < 30) {
        const L = exp(-lambda);
        let k = 0;
        let p = 1;
        do {
          k++;
          p *= sonraki();
        } while (p > L);
        return k - 1;
      }
      const v = Math.round(r.normal(lambda, Math.sqrt(lambda)));
      return v < 0 ? 0 : v;
    },
    binom(n, p) {
      n = Math.floor(n);
      if (n <= 0 || p <= 0) return 0;
      if (p >= 1) return n;
      if (n <= 40) {
        let k = 0;
        for (let i = 0; i < n; i++) if (sonraki() < p) k++;
        return k;
      }
      const ort = n * p;
      if (ort < 12) return Math.min(n, r.poisson(ort));
      const sd = Math.sqrt(n * p * (1 - p));
      const v = Math.round(r.normal(ort, sd));
      return v < 0 ? 0 : v > n ? n : v;
    },
    sec: (l) => l[Math.floor(sonraki() * l.length)],
    agirlikli(l, w) {
      let top = 0;
      for (const x of l) top += w(x);
      let t = sonraki() * top;
      for (const x of l) {
        t -= w(x);
        if (t < 0) return x;
      }
      return l[l.length - 1];
    },
    ustel: (ortalama) => -ortalama * ln(1 - sonraki()),
  };
  return r;
}

/** Durum parmak izi (FNV-1a) — determinizm testleri için */
export function parmakIzi(metin: string): string {
  let h = 2166136261;
  for (let i = 0; i < metin.length; i++) {
    h ^= metin.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}
