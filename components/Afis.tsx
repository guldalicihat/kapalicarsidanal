// Raflar arasına gerçek veriden ara afiş: tek ürünü öne çıkaran geniş kart. Ürün yoksa çizilmez.
import Link from "next/link";
import JewelryArt from "./JewelryArt";
import Icon from "./Icon";
import DealTimer from "./DealTimer";
import type { Product } from "@/lib/catalog";
import { tl } from "@/lib/pricing";
import { eskiKurus, fiyatKurus, indirimYuzde } from "@/lib/vitrin";

export default function Afis({ p, etiket, baslik, metin, tema = "firsat" }: { p?: Product; etiket: string; baslik?: string; metin?: string; tema?: "firsat" | "usta" | "yeni" }) {
  if (!p) return null;
  const eski = eskiKurus(p);
  const y = indirimYuzde(p);
  return (
    <Link href={`/urun/${p.kod}`} className={`afis afis-${tema}`}>
      <span className="afis-foto"><JewelryArt art={p.art} tone={p.renk} id={`af${p.kod}`} size="82%" /></span>
      <span className="afis-yazi">
        <span className="afis-etiket">{etiket}</span>
        <b className="afis-ad">{baslik ?? p.ad}</b>
        {metin && <span className="afis-metin">{metin}</span>}
        <span className="afis-fiyat">
          <b className="num">{tl(fiyatKurus(p))}</b>
          {eski && <s className="num">{tl(eski)}</s>}
          {y > 0 && <em>%{y}</em>}
        </span>
        {p.firsat && <span className="afis-sayac"><DealTimer label="Bitmesine" bitis={p.firsat.bitis} /></span>}
        <span className="afis-btn">İncele <Icon name="chevron" size={16} /></span>
      </span>
    </Link>
  );
}
