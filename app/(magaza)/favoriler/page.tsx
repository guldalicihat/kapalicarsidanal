"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import Raf from "@/components/Raf";
import { useStore } from "@/lib/useStore";
import { useProducts } from "@/components/CatalogProvider";
import { favFiyatKaydet, favFiyatlari } from "@/lib/favFiyat";
import { fiyatKurus } from "@/lib/vitrin";
import { tl } from "@/lib/pricing";

export default function Favoriler() {
  const { fav } = useStore();
  const PRODUCTS = useProducts();
  const list = PRODUCTS.filter((p) => fav.includes(p.kod));
  const [ilk, setIlk] = useState<Record<string, number>>({});
  useEffect(() => {
    // Eklendiği andaki fiyatı bilinmeyen favoriler için bugünkü fiyat başlangıç olur.
    const m = favFiyatlari();
    for (const p of list) if (m[p.kod] === undefined) favFiyatKaydet(p.kod, fiyatKurus(p));
    setIlk(favFiyatlari());
  }, [list.map((p) => p.kod).join()]); // eslint-disable-line react-hooks/exhaustive-deps

  // Yalnız gerçek düşüş: eklendiği fiyattan en az %0,5 aşağıda.
  const dustu = (kod: string, simdi: number) => { const e = ilk[kod]; return e && simdi <= e * 0.995 ? Math.round((1 - simdi / e) * 100 * 10) / 10 : 0; };
  const dusenler = list.filter((p) => dustu(p.kod, fiyatKurus(p)) > 0);
  const toplamFark = dusenler.reduce((s, p) => s + (ilk[p.kod] - fiyatKurus(p)), 0);
  const oneri = PRODUCTS.filter((p) => !fav.includes(p.kod) && list.some((f) => f.kategori === p.kategori || f.renk === p.renk));

  return (
    <div className="shell">
      <h1 className="page-title">Favorilerim</h1>
      {dusenler.length > 0 && (
        <div className="fav-dustu" role="status"><b>{dusenler.length} favorinin fiyatı düştü</b><span>Eklediğin günden bu yana toplam <span className="num">{tl(toplamFark)}</span> daha uygun (altın kuruna göre).</span></div>
      )}
      {list.length ? <div className="grid liste-grid">{list.map((p) => {
        const d = dustu(p.kod, fiyatKurus(p));
        return <ProductCard key={p.kod} p={p} etiket={d ? { ad: `Fiyatı düştü · %${d.toLocaleString("tr-TR")}`, tur: "dustu" } : undefined} />;
      })}</div> : (
        <div className="empty panel">
          <img src="/cevat/urunu-anlatir.jpg" alt="" />
          <p>Henüz favorin yok. Beğendiğin takının kalbine dokun, burada toplansın; fiyatı düşünce burada görürsün.</p>
          <Link href="/kategori/yuzuk" className="btn btn-primary">Takılara bak</Link>
        </div>
      )}
      <Raf id="fav-oneri" baslik="Favorilerine benzeyenler" alt="Aynı kategori ya da aynı renkte" urunler={oneri} />
    </div>
  );
}
