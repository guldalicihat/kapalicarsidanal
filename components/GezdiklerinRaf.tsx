"use client";
// "Önceden gezdiklerin": yalnız bu telefonda tutulan son bakılan takılar. Kayıt yoksa raf çizilmez.
import { useEffect, useState } from "react";
import Raf from "./Raf";
import { useProducts } from "./CatalogProvider";

export const GEZILEN = "ka.gezilen";

export function gezildiKaydet(kod: string) {
  try {
    const l: string[] = JSON.parse(localStorage.getItem(GEZILEN) ?? "[]");
    localStorage.setItem(GEZILEN, JSON.stringify([kod, ...l.filter((k) => k !== kod)].slice(0, 20)));
  } catch { /* gizli pencere */ }
}

export default function GezdiklerinRaf({ haric }: { haric?: string }) {
  const urunler = useProducts();
  const [kodlar, setKodlar] = useState<string[]>([]);
  useEffect(() => { try { setKodlar(JSON.parse(localStorage.getItem(GEZILEN) ?? "[]")); } catch { /* */ } }, []);
  const liste = kodlar.filter((k) => k !== haric).map((k) => urunler.find((p) => p.kod === k)).filter((p): p is NonNullable<typeof p> => !!p);
  if (!liste.length) return null;
  return <Raf id="gezdiklerin" baslik="Önceden gezdiklerin" alt="Kaldığın yerden devam et" tema="sade" urunler={liste} />;
}
