// Kayıt deposu: IndexedDB (localStorage'a göre çok daha büyük kota) + persist() isteği.
// IndexedDB yoksa ya da açılamazsa localStorage'a düşer. Eski localStorage kaydı ilk yüklemede göç eder.
const VT = 'eticaret-sim', DEPO = 'kayit', ANAHTAR = 'otomatik', ESKI = 'eticaret-sim-kayit';

function ac(): Promise<IDBDatabase> {
  return new Promise((coz, red) => {
    if (typeof indexedDB === 'undefined') { red(new Error('IndexedDB yok')); return; }
    const i = indexedDB.open(VT, 1);
    i.onupgradeneeded = () => { i.result.createObjectStore(DEPO); };
    i.onsuccess = () => coz(i.result);
    i.onerror = () => red(i.error ?? new Error('IndexedDB açılamadı'));
  });
}

function islem<T>(mod: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return ac().then((db) => new Promise<T>((coz, red) => {
    const t = db.transaction(DEPO, mod); const r = f(t.objectStore(DEPO));
    t.oncomplete = () => { db.close(); coz(r.result); };
    t.onerror = t.onabort = () => { db.close(); red(t.error ?? new Error('IndexedDB işlemi başarısız')); };
  }));
}

/** Tarayıcıdan, depoyu kota baskısında silmemesini ister. Sonuç bilgi amaçlıdır. */
export async function kaliciIste(): Promise<boolean> {
  try { return (await navigator.storage?.persist?.()) ?? false; } catch { return false; }
}

export async function depoYaz(metin: string): Promise<'indexeddb' | 'localstorage'> {
  try { await islem('readwrite', (s) => s.put(metin, ANAHTAR)); void kaliciIste(); return 'indexeddb'; }
  catch { localStorage.setItem(ESKI, metin); return 'localstorage'; }
}

export async function depoOku(): Promise<string | null> {
  try {
    const m = await islem<unknown>('readonly', (s) => s.get(ANAHTAR));
    if (typeof m === 'string') return m;
  } catch { /* localStorage'a düş */ }
  return localStorage.getItem(ESKI);
}
