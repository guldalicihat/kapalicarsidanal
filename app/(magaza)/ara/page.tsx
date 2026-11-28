import Listing from "@/components/Listing";
import { CATEGORIES } from "@/lib/catalog";
import { getCatalog } from "@/lib/db";

const norm = (s: string) => s.toLocaleLowerCase("tr-TR");

export default async function Ara({ searchParams }: { searchParams: Promise<{ q?: string; firsat?: string; sirala?: string }> }) {
  const { products: PRODUCTS } = await getCatalog();
  const sp = await searchParams;
  const q = norm(sp.q ?? "").trim();
  const found = q
    ? PRODUCTS.filter((p) => norm(`${p.ad} ${p.kod} ${p.renk} ${CATEGORIES.find((c) => c.slug === p.kategori)?.ad}`).includes(q))
    : PRODUCTS;
  const firsat = sp.firsat === "1";
  const baslik = q ? `“${q}” için sonuçlar` : firsat ? "Süreli fırsatlar" : "Tüm takılar";
  return <div className="shell"><Listing key={`${q}-${sp.firsat}-${sp.sirala}`} products={found} title={baslik} initialFirsat={firsat} initialSort={sp.sirala} /></div>;
}
