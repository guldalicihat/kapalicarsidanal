"use client";
// SABİT KART İSKELETİ: foto (1:1) + bindirilmiş tek sinyal şeridi · başlık 2 satır · sabit yükseklikte fiyat alanı
// · tek rozet satırı · tek bilgi satırı. Olmayan bilgi yer tutar; raftaki bütün kartlar aynı boyda olur.
// Kartın her noktası ürüne gider (tek bağlantı); favori düğmesi bağlantının dışında durur.
import Link from "next/link";
import JewelryArt from "./JewelryArt";
import Icon from "./Icon";
import Stars from "./Stars";
import { useStore } from "@/lib/useStore";
import { defaultVariant, type Product } from "@/lib/catalog";
import { gram, tl } from "@/lib/pricing";
import { eskiKurus, fiyatKurus, indirimYuzde } from "@/lib/vitrin";
import { favFiyatKaydet } from "@/lib/favFiyat";

function serit(p: Product): { ad: string; tur: string } | null {
  if (p.firsat) { const y = indirimYuzde(p); return { ad: y > 0 ? `Süreli fırsat · %${y}` : "Süreli fırsat", tur: "firsat" }; }
  if (p.yeni) return { ad: "Yeni geldi", tur: "yeni" };
  if (p.ustaSecimi) return { ad: "Ustanın seçimi", tur: "usta" };
  if ((p.begeni ?? 0) >= 3) return { ad: "Çok beğenilen", tur: "begeni" };
  return null;
}

export default function ProductCard({ p, etiket }: { p: Product; usta?: boolean; etiket?: { ad: string; tur: string } }) {
  const { fav, toggleFav } = useStore();
  const v = defaultVariant(p);
  const s = etiket ?? serit(p);
  const eski = eskiKurus(p);
  const on = fav.includes(p.kod);
  const stok = p.varyantlar.some((x) => x.stok === "kendi") ? "kendi" : p.varyantlar.some((x) => x.stok === "tedarikci") ? "tedarikci" : "yok";
  return (
    <article className="uk">
      <Link href={`/urun/${p.kod}`} className="uk-link" aria-label={`${p.ad}, ${tl(fiyatKurus(p))}`}>
        <span className="uk-foto">
          <JewelryArt art={p.art} tone={p.renk} id={`uk${p.kod}`} size="80%" />
          {s && <span className={`uk-serit s-${s.tur}`}>{s.ad}</span>}
        </span>
        <span className="uk-govde">
          <span className="uk-ad">{p.ad}</span>
          <span className="uk-fiyat">
            <span className={`uk-eski num${eski ? "" : " bos"}`}>{eski ? tl(eski) : "–"}</span>
            <b className="uk-tutar num">{tl(fiyatKurus(p))}</b>
          </span>
          <span className="uk-rozet">
            {stok === "kendi" ? <span className="rz rz-ok"><Icon name="truck" size={12} />Hemen gönderilir</span>
              : stok === "tedarikci" ? <span className="rz rz-at">Atölyeden · 1–2 gün</span>
              : <span className="rz rz-yok">Ölçüsü sorulur</span>}
          </span>
          <span className="uk-bilgi">
            {p.yorumSayisi ? <><Stars deger={p.puan ?? 0} size={11} /><span className="num">{(p.puan ?? 0).toLocaleString("tr-TR")} ({p.yorumSayisi})</span></>
              : <span>{p.ayar} ayar · {gram(v.netMg)}{p.pirlanta ? ` · ${p.pirlanta.karat}` : ""}</span>}
          </span>
          <span className="uk-lira"><span className="coin">₺</span><span className="num">+{tl(Math.floor(fiyatKurus(p) / 100))} Altın Lira</span></span>
        </span>
      </Link>
      <button className={`uk-fav${on ? " on" : ""}`} onClick={() => { favFiyatKaydet(p.kod, on ? null : fiyatKurus(p)); toggleFav(p.kod); }} aria-pressed={on} aria-label={on ? "Favorilerden çıkar" : "Favorilere ekle"}>
        <Icon name="heart" size={17} />
      </button>
    </article>
  );
}
