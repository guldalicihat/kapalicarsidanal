import { notFound } from "next/navigation";
import Link from "next/link";
import ProductView from "@/components/ProductView";
import Raf from "@/components/Raf";
import Icon from "@/components/Icon";
import { PRODUCTS as ORNEK, category } from "@/lib/catalog";
import Reviews from "@/components/Reviews";
import { getCatalog, getYorumlar } from "@/lib/db";

export function generateStaticParams() {
  return ORNEK.map((p) => ({ kod: p.kod }));
}

export default async function Urun({ params }: { params: Promise<{ kod: string }> }) {
  const { kod } = await params;
  const { products: PRODUCTS } = await getCatalog();
  const p = PRODUCTS.find((x) => x.kod === kod);
  if (!p) notFound();
  const c = category(p.kategori)!;
  const yorumlar = await getYorumlar(p.kod);
  const ayni = PRODUCTS.filter((x) => x.kategori === p.kategori && x.kod !== p.kod);
  // Benzer: aynı kategoride aynı ayar ya da aynı renk; diğerleri: kategorinin kalanı. Aynı ürün iki rafta görünmez.
  const benzer = ayni.filter((x) => x.ayar === p.ayar || x.renk === p.renk);
  const digerleri = ayni.filter((x) => !benzer.includes(x));
  const yakisir = PRODUCTS.filter((x) => x.kategori !== p.kategori && x.renk === p.renk);
  return (
    <div className="shell">
      <nav className="crumbs" aria-label="Sayfa yolu">
        <Link href="/">Ana sayfa</Link><Icon name="chevron" size={14} />
        <Link href={`/kategori/${c.slug}`}>{c.cogul}</Link><Icon name="chevron" size={14} />
        <span>{p.ad}</span>
      </nav>
      <ProductView
        p={p}
        yorumlar={<Reviews kod={p.kod} ad={p.ad} yorumlar={yorumlar} />}
        raflar={<>
          <Raf id="benzer" baslik="Benzer ürünler" alt={`${p.ayar} ayar ve ${p.renk.toLowerCase()} seçenekler`} urunler={benzer} tumuHref={`/kategori/${c.slug}`} />
          <Raf id="diger" baslik={`Bu kategorideki diğerleri`} alt={c.cogul} tema="sade" urunler={digerleri} tumuHref={`/kategori/${c.slug}`} />
          <Raf id="yakisir" baslik="Yanına yakışır" alt="Aynı renkte başka takılar" tema="usta" urunler={yakisir} />
        </>}
      />
    </div>
  );
}
