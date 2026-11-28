// Tek sıra kategori kutucukları: parlak yuvarlak fotoğraf + kısa ad + gerçek veriden küçük rozet. Telefonda yana kayar.
import Link from "next/link";
import { CATEGORIES, type Product } from "@/lib/catalog";

export default function KategoriSerit({ urunler, aktif }: { urunler: Product[]; aktif?: string }) {
  return (
    <nav className="kat-serit" aria-label="Kategoriler">
      {CATEGORIES.map((c) => {
        const l = urunler.filter((p) => p.kategori === c.slug);
        const firsat = l.some((p) => p.firsat);
        return (
          <Link key={c.slug} href={`/kategori/${c.slug}`} className={`ks${aktif === c.slug ? " on" : ""}`} aria-current={aktif === c.slug ? "page" : undefined}>
            <span className="ks-foto"><img src={`/kategori/${c.slug}.jpg`} alt="" loading="lazy" />{firsat ? <em className="ks-rz f">Fırsat</em> : l.length ? <em className="ks-rz">{l.length} model</em> : null}</span>
            <span className="ks-ad">{c.ad}</span>
          </Link>
        );
      })}
    </nav>
  );
}
