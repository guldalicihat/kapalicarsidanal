// Favoriye eklendiği andaki fiyat (yalnız bu tarayıcıda). Fiyat altın kuruyla gerçekten düşerse favorilerde gösterilir.
const K = "ka.favFiyat";
export function favFiyatlari(): Record<string, number> { try { return JSON.parse(localStorage.getItem(K) ?? "{}"); } catch { return {}; } }
export function favFiyatKaydet(kod: string, kurus: number | null) {
  try { const m = favFiyatlari(); if (kurus === null) delete m[kod]; else m[kod] = kurus; localStorage.setItem(K, JSON.stringify(m)); } catch { /* gizli pencere */ }
}
