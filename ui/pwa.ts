// PWA: çevrimdışı çalışma ve elle "Güncelle" düğmesi. Otomatik yeniden yükleme yok, oyun kullanıcıya karışmaz.
export function kaydol(): void {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => undefined); });
}
/** Yeni sürüm var mı bakar; varsa etkinleştirip sayfayı yeniler. Mesaj döndürür. */
export async function guncelle(): Promise<string> {
  if (!('serviceWorker' in navigator)) return 'Bu tarayıcı güncellemeyi desteklemiyor.';
  const kayit = await navigator.serviceWorker.getRegistration();
  if (!kayit) return 'Çevrimdışı paket henüz kurulmadı (geliştirme modunda olabilir).';
  try { await kayit.update(); } catch { return 'Güncelleme denetlenemedi, internet bağlantısını kontrol et.'; }
  const bekleyen = kayit.waiting ?? kayit.installing;
  if (!bekleyen) return 'Zaten en son sürümdesin.';
  await new Promise<void>((tamam) => {
    if (bekleyen.state === 'installed') return tamam();
    bekleyen.addEventListener('statechange', () => { if (bekleyen.state === 'installed') tamam(); });
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload());
  (kayit.waiting ?? bekleyen).postMessage('GUNCELLE');
  return 'Yeni sürüm bulundu, yenileniyor. Kayıtlı oyunun silinmez.';
}
