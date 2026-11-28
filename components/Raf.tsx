"use client";
// Yan yana kayan ürün rafı. Telefonda ~2,2 kart, bilgisayarda 5–6 kart + ‹ › okları.
// En çok 12 ürün; 13. kart "Tümünü gör". Çipli raflarda çipe dokununca raf değişir.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import ProductCard from "./ProductCard";
import Icon from "./Icon";
import DealTimer from "./DealTimer";
import type { Product } from "@/lib/catalog";
import { RAF_EN_COK } from "@/lib/vitrin";

export type RafCip = { ad: string; urunler: Product[]; href: string };

export default function Raf({ id, baslik, alt, tema = "normal", urunler, tumuHref, cipler, sayac, yuz }: {
  id: string; baslik: string; alt?: string; tema?: "normal" | "firsat" | "usta" | "sade";
  urunler?: Product[]; tumuHref?: string; cipler?: RafCip[]; sayac?: string; yuz?: string;
}) {
  const [cip, setCip] = useState(0);
  const iz = useRef<HTMLDivElement>(null);
  const [bas, setBas] = useState(true);
  const [son, setSon] = useState(false);
  const liste = (cipler ? cipler[cip]?.urunler : urunler) ?? [];
  const href = cipler ? cipler[cip]?.href : tumuHref;
  const gorunen = liste.slice(0, RAF_EN_COK);

  const durum = useCallback(() => {
    const e = iz.current; if (!e) return;
    setBas(e.scrollLeft < 4);
    setSon(e.scrollLeft + e.clientWidth >= e.scrollWidth - 4);
  }, []);
  useEffect(() => { durum(); const e = iz.current; if (e) e.scrollLeft = 0; durum(); }, [cip, durum]);
  useEffect(() => { addEventListener("resize", durum); return () => removeEventListener("resize", durum); }, [durum]);

  // Ok adımı: görünen tam kart sayısı × (kart genişliği + boşluk)
  const kaydir = (yon: 1 | -1) => {
    const e = iz.current; const k = e?.firstElementChild as HTMLElement | null; if (!e || !k) return;
    const bosluk = parseFloat(getComputedStyle(e).columnGap) || 0;
    const adim = k.offsetWidth + bosluk;
    const kac = Math.max(1, Math.floor((e.clientWidth + bosluk) / adim));
    e.scrollTo({ left: Math.round(e.scrollLeft / adim) * adim + yon * kac * adim, behavior: "smooth" });
  };

  if (!gorunen.length) return null;
  return (
    <section className={`raf raf-${tema}`} aria-labelledby={`raf-${id}`}>
      <div className="raf-bas">
        {yuz && <img src={yuz} alt="" className="raf-yuz" />}
        <div className="raf-baslik">
          <h2 id={`raf-${id}`}>{baslik}</h2>
          {alt && <p>{alt}</p>}
        </div>
        {sayac && <span className="raf-sayac"><DealTimer label="Bitiyor" bitis={sayac} /></span>}
        {href && <Link href={href} className="raf-tumu">Tümü <Icon name="chevron" size={15} /></Link>}
      </div>
      {cipler && cipler.length > 1 && (
        <div className="raf-cipler" role="tablist" aria-label={`${baslik} seçenekleri`}>
          {cipler.map((c, i) => (
            <button key={c.ad} role="tab" aria-selected={i === cip} className={`chip${i === cip ? " on" : ""}`} onClick={() => setCip(i)}>{c.ad}</button>
          ))}
        </div>
      )}
      <div className="raf-gov">
        <button className="raf-ok sol" onClick={() => kaydir(-1)} disabled={bas} aria-label="Önceki ürünler"><Icon name="back" size={20} /></button>
        <div className="raf-iz" ref={iz} onScroll={durum}>
          {gorunen.map((p) => <ProductCard key={p.kod} p={p} />)}
          {href && (
            <Link href={href} className="raf-hepsi">
              <span className="rh-ic"><Icon name="chevron" size={26} /></span>
              <b>Tümünü gör</b>
              <span>{liste.length} takı</span>
            </Link>
          )}
        </div>
        <button className="raf-ok sag" onClick={() => kaydir(1)} disabled={son} aria-label="Sonraki ürünler"><Icon name="chevron" size={20} /></button>
      </div>
    </section>
  );
}
