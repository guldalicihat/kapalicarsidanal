// Vitrin (raf, kart, afiş) için ortak yardımcılar — yalnız gerçek katalog verisinden türetir.
import { CATEGORIES, defaultVariant, firsatPrice, variantPrice, type Product } from "./catalog";

export const fiyatKurus = (p: Product) => { const v = defaultVariant(p); return (firsatPrice(p, v) ?? variantPrice(p, v)).toplamKurus; };
export const eskiKurus = (p: Product) => { const v = defaultVariant(p); return firsatPrice(p, v) ? variantPrice(p, v).toplamKurus : null; };
/** İndirim yüzdesi — yalnız fırsatta ve gerçek fiyatlardan. */
export const indirimYuzde = (p: Product) => { const e = eskiKurus(p); return e ? Math.round((1 - fiyatKurus(p) / e) * 100) : 0; };

export const RAF_EN_COK = 12;

/** Bütçe çipleri: yalnız içinde ürün olan aralıklar. */
export function butceCipleri(list: Product[]) {
  const ar = [
    { ad: "15.000 TL altı", alt: 0, ust: 1_500_000 },
    { ad: "15.000 – 30.000 TL", alt: 1_500_000, ust: 3_000_000 },
    { ad: "30.000 – 60.000 TL", alt: 3_000_000, ust: 6_000_000 },
    { ad: "60.000 TL üstü", alt: 6_000_000, ust: Infinity },
  ];
  return ar.map((a) => ({ ad: a.ad, urunler: list.filter((p) => { const f = fiyatKurus(p); return f >= a.alt && f < a.ust; }).sort((x, y) => fiyatKurus(x) - fiyatKurus(y)), href: "/ara" }))
    .filter((c) => c.urunler.length > 0);
}

export function kategoriCipleri(list: Product[]) {
  return CATEGORIES.map((c) => ({ ad: c.ad, urunler: list.filter((p) => p.kategori === c.slug), href: `/kategori/${c.slug}` })).filter((c) => c.urunler.length > 0);
}
