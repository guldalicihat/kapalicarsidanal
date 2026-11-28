import { notFound } from "next/navigation";
import KategoriSerit from "@/components/KategoriSerit";
import Listing from "@/components/Listing";
import { CATEGORIES, category } from "@/lib/catalog";
import { getCatalog } from "@/lib/db";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export default async function Kategori({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ firsat?: string; sirala?: string }> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const c = category(slug);
  if (!c) notFound();
  const { products: PRODUCTS } = await getCatalog();
  return (
    <div className="shell">
      <KategoriSerit urunler={PRODUCTS} aktif={slug} />
      <Listing key={slug} products={PRODUCTS.filter((p) => p.kategori === slug)} title={c.cogul} initialFirsat={sp.firsat === "1"} initialSort={sp.sirala} />
    </div>
  );
}
