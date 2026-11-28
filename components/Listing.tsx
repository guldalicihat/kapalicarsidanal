"use client";
// Liste: telefonda yapışkan "Sırala | Filtrele" çubuğu + alttan açılan pencereler + hızlı çipler, 2 sütun.
// Bilgisayarda solda yapışkan süzgeç, üstte çipler + Sırala, 4 sütun.
import { useEffect, useMemo, useRef, useState } from "react";
import ProductCard from "./ProductCard";
import Icon from "./Icon";
import Portal from "./Portal";
import { defaultVariant, type Product } from "@/lib/catalog";
import { fiyatKurus } from "@/lib/vitrin";

type Sort = "onerilen" | "bitiyor" | "artan" | "azalan" | "yeni" | "gram" | "begeni";
const SAYFA = 12;
const SORTS: Record<Sort, string> = { onerilen: "Önerilen", bitiyor: "Fırsatı bitmek üzere", artan: "En düşük fiyat", azalan: "En yüksek fiyat", yeni: "En yeniler", begeni: "En çok beğenilen", gram: "Gram: hafiften ağıra" };
const ARALIK = [
  { ad: "15.000 TL altı", alt: 0, ust: 1_500_000 },
  { ad: "15.000 – 30.000 TL", alt: 1_500_000, ust: 3_000_000 },
  { ad: "30.000 – 60.000 TL", alt: 3_000_000, ust: 6_000_000 },
  { ad: "60.000 TL üstü", alt: 6_000_000, ust: Infinity },
];

export default function Listing({ products, title, initialFirsat = false, initialSort }: { products: Product[]; title: string; initialFirsat?: boolean; initialSort?: string }) {
  const [sort, setSort] = useState<Sort>(initialSort && initialSort in SORTS ? (initialSort as Sort) : "onerilen");
  const [ayar, setAyar] = useState<number | null>(null);
  const [renk, setRenk] = useState<string | null>(null);
  const [stokta, setStokta] = useState(false);
  const [firsat, setFirsat] = useState(initialFirsat);
  const [olcu, setOlcu] = useState<string | null>(null);
  const [aralik, setAralik] = useState<number | null>(null);
  const [pencere, setPencere] = useState<"" | "sirala" | "filtre">("");

  useEffect(() => {
    if (!pencere) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setPencere("");
    addEventListener("keydown", k); document.body.classList.add("pencere-acik");
    return () => { removeEventListener("keydown", k); document.body.classList.remove("pencere-acik"); };
  }, [pencere]);

  const ayarlar = [...new Set(products.map((p) => p.ayar))].sort((a, b) => a - b);
  const renkler = [...new Set(products.map((p) => p.renk))];
  const olculer = [...new Set(products.flatMap((p) => p.varyantlar.map((v) => v.olcu)))].filter((o) => o !== "Tek ölçü");
  const araliklar = ARALIK.map((a, i) => ({ ...a, i })).filter((a) => products.some((p) => { const f = fiyatKurus(p); return f >= a.alt && f < a.ust; }));

  const list = useMemo(() => {
    let l = products.filter((p) =>
      (ayar === null || p.ayar === ayar) &&
      (renk === null || p.renk === renk) &&
      (!firsat || !!p.firsat) &&
      (aralik === null || (fiyatKurus(p) >= ARALIK[aralik].alt && fiyatKurus(p) < ARALIK[aralik].ust)) &&
      (olcu === null || p.varyantlar.some((v) => v.olcu === olcu && v.stok !== "yok")) &&
      (!stokta || p.varyantlar.some((v) => v.stok === "kendi")));
    if (sort === "bitiyor") l = [...l].sort((a, b) => Number(!!b.firsat) - Number(!!a.firsat) || (a.firsat?.bitis ?? "9").localeCompare(b.firsat?.bitis ?? "9"));
    if (sort === "artan") l = [...l].sort((a, b) => fiyatKurus(a) - fiyatKurus(b));
    if (sort === "azalan") l = [...l].sort((a, b) => fiyatKurus(b) - fiyatKurus(a));
    if (sort === "yeni") l = [...l].sort((a, b) => Number(!!b.yeni) - Number(!!a.yeni));
    if (sort === "begeni") l = [...l].sort((a, b) => (b.begeni ?? 0) - (a.begeni ?? 0) || (b.puan ?? 0) - (a.puan ?? 0));
    if (sort === "gram") l = [...l].sort((a, b) => defaultVariant(a).netMg - defaultVariant(b).netMg);
    return l;
  }, [products, ayar, renk, firsat, olcu, stokta, sort, aralik]);

  // Kaydırdıkça yüklenir: önce 12 ürün, liste sonuna gelince 12 daha.
  const [adet, setAdet] = useState(SAYFA);
  const son = useRef<HTMLDivElement>(null);
  useEffect(() => setAdet(SAYFA), [list]);
  useEffect(() => {
    const e = son.current; if (!e || adet >= list.length) return;
    const io = new IntersectionObserver((g) => { if (g[0].isIntersecting) setAdet((x) => x + SAYFA); }, { rootMargin: "600px 0px" });
    io.observe(e); return () => io.disconnect();
  }, [adet, list.length]);

  const aktif: [string, () => void][] = [];
  if (ayar !== null) aktif.push([`${ayar} ayar`, () => setAyar(null)]);
  if (renk) aktif.push([renk, () => setRenk(null)]);
  if (aralik !== null) aktif.push([ARALIK[aralik].ad, () => setAralik(null)]);
  if (olcu) aktif.push([`Ölçü ${olcu}`, () => setOlcu(null)]);
  if (stokta) aktif.push(["Hemen gönderilir", () => setStokta(false)]);
  if (firsat) aktif.push(["Fırsattakiler", () => setFirsat(false)]);
  const temizle = () => { setAyar(null); setRenk(null); setOlcu(null); setStokta(false); setFirsat(false); setAralik(null); };

  // Süzgeç gövdesi: telefonda alttan pencerede, bilgisayarda sol kenar çubuğunda aynı içerik.
  const Grup = ({ ad, children }: { ad: string; children: React.ReactNode }) => (
    <div className="sz-grup"><div className="sz-ad">{ad}</div><div className="sz-sec">{children}</div></div>
  );
  const secim = (on: boolean, ad: string, f: () => void) => (
    <button key={ad} className={`sz-btn${on ? " on" : ""}`} aria-pressed={on} onClick={f}>{on && <Icon name="check" size={14} />}{ad}</button>
  );
  const suzgec = (
    <>
      {ayarlar.length > 1 && <Grup ad="Ayar">{ayarlar.map((a) => secim(ayar === a, `${a} ayar`, () => setAyar(ayar === a ? null : a)))}</Grup>}
      {renkler.length > 1 && <Grup ad="Renk">{renkler.map((r) => secim(renk === r, r, () => setRenk(renk === r ? null : r)))}</Grup>}
      {araliklar.length > 1 && <Grup ad="Fiyat aralığı">{araliklar.map((a) => secim(aralik === a.i, a.ad, () => setAralik(aralik === a.i ? null : a.i)))}</Grup>}
      {olculer.length > 0 && <Grup ad="Ölçü">{olculer.map((o) => secim(olcu === o, o, () => setOlcu(olcu === o ? null : o)))}</Grup>}
      <Grup ad="Teslimat ve kampanya">
        {secim(stokta, "Hemen gönderilir", () => setStokta(!stokta))}
        {secim(firsat, "Fırsattakiler", () => setFirsat(!firsat))}
      </Grup>
    </>
  );

  return (
    <div className="liste">
      <aside className="liste-yan" aria-label="Süzgeç">
        <div className="ly-bas"><b>Süzgeç</b>{aktif.length > 0 && <button className="link" onClick={temizle}>Temizle</button>}</div>
        {suzgec}
      </aside>

      <div className="liste-ana">
        <div className="list-head">
          <div><h1>{title}</h1><span className="count">{list.length} model</span></div>
          <label className="ls-sirala-pc">
            Sırala
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value as Sort)} id="siralama">
              {Object.entries(SORTS).filter(([k]) => k !== "bitiyor" || products.some((p) => p.firsat)).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>

        <div className="ls-cubuk">
          <button onClick={() => setPencere("sirala")}><Icon name="sort" size={17} />Sırala<small>{SORTS[sort]}</small></button>
          <button onClick={() => setPencere("filtre")}><Icon name="filter" size={17} />Filtrele{aktif.length > 0 && <em>{aktif.length}</em>}</button>
        </div>

        <div className="chips ls-cipler" role="group" aria-label="Hızlı filtreler">
          {ayarlar.length > 1 && ayarlar.map((a) => <button key={a} className={`chip${ayar === a ? " on" : ""}`} onClick={() => setAyar(ayar === a ? null : a)}>{a} ayar</button>)}
          <button className={`chip${stokta ? " on" : ""}`} onClick={() => setStokta(!stokta)}>Hemen gönderilir</button>
          <button className={`chip${firsat ? " on" : ""}`} onClick={() => setFirsat(!firsat)}>Fırsattakiler</button>
          {renkler.length > 1 && renkler.map((r) => <button key={r} className={`chip${renk === r ? " on" : ""}`} onClick={() => setRenk(renk === r ? null : r)}>{r}</button>)}
        </div>

        {aktif.length > 0 && (
          <div className="active-filters">
            {aktif.map(([t, f]) => <button key={t} onClick={f}>{t} <Icon name="x" size={14} /></button>)}
            <button onClick={temizle} style={{ background: "transparent", textDecoration: "underline" }}>Tümünü temizle</button>
          </div>
        )}
        {list.length ? (
          <><div className="grid liste-grid">{list.slice(0, adet).map((p) => <ProductCard key={p.kod} p={p} />)}</div>{adet < list.length && <div ref={son} className="ls-yukle" role="status">Takılar yükleniyor…</div>}</>
        ) : (
          <div className="empty">
            <img src="/cevat/isinin-ehli.jpg" alt="" />
            <p>Bu filtrelere uyan takı şu an yok. Filtreleri gevşetmeyi dene ya da WhatsApp'tan sor, toptancılarımızda arayalım.</p>
          </div>
        )}
        <p className="demo-note">Tasarım örneği · Fiyatlar temsilidir</p>
      </div>

      {pencere && (
        <Portal>
          <div className="alt-pencere-ort" onClick={() => setPencere("")}>
            <div className="alt-pencere" role="dialog" aria-modal="true" aria-label={pencere === "sirala" ? "Sıralama" : "Filtrele"} onClick={(e) => e.stopPropagation()}>
              <div className="ap-bas"><b>{pencere === "sirala" ? "Sıralama" : "Filtrele"}</b><button className="icon-btn" onClick={() => setPencere("")} aria-label="Kapat"><Icon name="x" /></button></div>
              {pencere === "sirala" ? (
                <div className="ap-sirala">
                  {(Object.entries(SORTS) as [Sort, string][]).filter(([k]) => k !== "bitiyor" || products.some((p) => p.firsat)).map(([k, v]) => (
                    <button key={k} className={sort === k ? "on" : ""} aria-pressed={sort === k} onClick={() => { setSort(k); setPencere(""); }}>{v}{sort === k && <Icon name="check" size={18} />}</button>
                  ))}
                </div>
              ) : (
                <>
                  <div className="ap-gov">{suzgec}</div>
                  <div className="ap-alt">
                    <button className="btn btn-outline" onClick={temizle}>Temizle</button>
                    <button className="btn btn-primary" onClick={() => setPencere("")}>{list.length} ürünü gör</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}
