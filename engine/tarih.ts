// Takvim yardımcıları. Date nesnesi kullanılmaz (belirlenimcilik); tam sayı aritmetiği.
import { a } from './ayar';
import type { Tarih, Dunya } from './tipler';

function gunlerdenSivil(z0: number): [number, number, number] {
  const z = z0 + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  return [m <= 2 ? y + 1 : y, m, d];
}
export function sivildenGunler(y0: number, m: number, d: number): number {
  const y = m <= 2 ? y0 - 1 : y0;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (m > 2 ? m - 3 : m + 9) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
export function baslangicGunu(yama?: Record<string, unknown>): number {
  return sivildenGunler(a('ekonomi.baslangic_yili', yama), a('ekonomi.baslangic_ay', yama), a('ekonomi.baslangic_gun', yama));
}
/** Oyun günü (0 tabanlı) -> tarih. haftaGunu: 0 = pazartesi. */
export function tarihAl(gun: number, yama?: Record<string, unknown>): Tarih {
  const mutlak = baslangicGunu(yama) + gun;
  const [yil, ay, g] = gunlerdenSivil(mutlak);
  const haftaGunu = (((mutlak + 3) % 7) + 7) % 7;
  const yilGunu = mutlak - sivildenGunler(yil, 1, 1) + 1;
  return { yil, ay, gun: g, haftaGunu, yilGunu };
}
export function tarihYaz(t: Tarih): string {
  const p = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  return `${t.yil}-${p(t.ay)}-${p(t.gun)}`;
}
export function oyunGunuIcin(yil: number, ay: number, gun: number, yama?: Record<string, unknown>): number {
  return sivildenGunler(yil, ay, gun) - baslangicGunu(yama);
}
export function ayinGunSayisi(yil: number, ay: number): number {
  return sivildenGunler(ay === 12 ? yil + 1 : yil, ay === 12 ? 1 : ay + 1, 1) - sivildenGunler(yil, ay, 1);
}
export function tarihD(d: Dunya, gun = d.gun): Tarih { return tarihAl(gun, d.ayar.yama); }
export const HAFTA_ADLARI = ['pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'];
