import Link from "next/link";
import Icon from "@/components/Icon";
import { getCatalog } from "@/lib/db";
import { GuvenSeridi } from "@/components/Guvence";
import Yaziyor from "@/components/Yaziyor";

const MANIFESTO = [
  { b: "Aracısız", s: "Takı, araya kimse girmeden atölyeden ve toptancıdan sana gelir. Aracı payı fiyata binmez." },
  { b: "Atölyeden", s: "Kapalıçarşı'nın üretici atölyelerinde yapılan modeller, ilk elden." },
  { b: "Toptancıdan", s: "Kuyum toptancılarının kataloglarından, toptan fiyatına yakın alım." },
  { b: "Çarşının çeşidi tek ekranda", s: "Çarşıyı tek tek gezmeden, toptancı kataloglarının tamamından seç." },
];

import Raf from "@/components/Raf";
import GezdiklerinRaf from "@/components/GezdiklerinRaf";
import KategoriSerit from "@/components/KategoriSerit";
import Afis from "@/components/Afis";
import KampanyaBandi from "@/components/KampanyaBandi";
import { butceCipleri, indirimYuzde, kategoriCipleri } from "@/lib/vitrin";
import type { Product } from "@/lib/catalog";

const ilkCumle = (t: string) => (t.match(/^.*?[.!?](\s|$)/)?.[0] ?? t).trim();

export default async function Home() {
  const { products: PRODUCTS } = await getCatalog();
  const firsatlar = PRODUCTS.filter((p) => p.firsat);
  const secki = PRODUCTS.filter((p) => p.ustaSecimi);
  const yeniler = PRODUCTS.filter((p) => p.yeni);
  const begenilen = PRODUCTS.filter((p) => (p.begeni ?? 0) > 0 || (p.yorumSayisi ?? 0) > 0)
    .sort((a, b) => (b.begeni ?? 0) - (a.begeni ?? 0) || (b.puan ?? 0) - (a.puan ?? 0));
  const enYakin = firsatlar.map((p) => p.firsat?.bitis).filter(Boolean).sort()[0];
  // Ara afişler: her biri farklı ürün; uygun ürün yoksa afiş çizilmez.
  const kullanilan = new Set<string>();
  const sec = (l: Product[]) => { const x = l.find((p) => !kullanilan.has(p.kod)); if (x) kullanilan.add(x.kod); return x; };
  const haftaninFirsati = sec([...firsatlar].sort((a, b) => (a.firsat?.bitis ?? "9").localeCompare(b.firsat?.bitis ?? "9")));
  const ustaninSecimi = sec(secki);
  const yeniGelen = sec(yeniler);
  return (
    <div className="shell vitrin">
      <KategoriSerit urunler={PRODUCTS} />

      <section className="hero hero-promise hero-kompakt">
        <img src="/cevat/hos-geldin.jpg" alt="Cevat Usta, Kapalıçarşı'daki tezgâhında müşterisini karşılıyor" />
        <div className="copy">
          <span className="eyebrow" style={{ color: "#d9b96c" }}>Kapalıçarşıdan Al</span>
          <h1>Çarşıdan aracısız.</h1>
          <p className="lead-copy">Kapalıçarşı'nın atölyelerinden ve toptancılarından, ilk elden kapına.</p>
          <div className="cta">
            {firsatlar.length > 0 && <a href="/firsatlar" className="btn btn-gold">Süreli fırsatlar <Icon name="clock" size={18} /></a>}
            <Link href="/ara" className="btn btn-outline">Tüm takılar</Link>
          </div>
        </div>
      </section>

      <KampanyaBandi firsatSayisi={firsatlar.length} enYakin={enYakin} enYuksekIndirim={Math.max(0, ...firsatlar.map(indirimYuzde))} ustaSayisi={secki.length} />

      <div className="promise-strip">
        <div><Icon name="gem" /><span><b>Geniş çeşit</b>Toptancı kataloglarından</span></div>
        <div><Icon name="coin" /><span><b>Güncel altın fiyatı</b>15 dakikada bir</span></div>
        <div><Icon name="hand" /><span><b>Pazarlık var</b>Teklifini patrona ilet</span></div>
        <div><Icon name="truck" /><span><b>Sigortalı teslimat</b>Takip numarasıyla</span></div>
      </div>

      <Raf id="firsat" baslik="Süreli fırsatlar" alt="Patronun eli açıkken yakala!" tema="firsat" yuz="/cevat/pazarlik.jpg" urunler={firsatlar} sayac={enYakin} tumuHref="/firsatlar" />
      <GezdiklerinRaf />
      <Afis p={haftaninFirsati} etiket="Haftanın fırsatı" metin="Sayaç bitince eski fiyatına döner." tema="firsat" />
      <Raf id="yeni" baslik="Yeni eklenenler" alt="Atölyelerden yeni çıkanlar" urunler={yeniler} tumuHref="/ara?sirala=yeni" />
      <Raf id="butce" baslik="Bütçene göre" alt="Fiyat aralığını seç, takılar değişsin" cipler={butceCipleri(PRODUCTS)} />
      <Afis p={ustaninSecimi} etiket="Cevat Usta'nın seçimi" metin={ustaninSecimi ? `“${ilkCumle(ustaninSecimi.ustaNotu)}”` : undefined} tema="usta" />
      <Raf id="kategori" baslik="Çarşının sokaklarından" alt="Kategoriye göre gez" cipler={kategoriCipleri(PRODUCTS)} />

      <GuvenSeridi />

      <Raf id="usta" baslik="Cevat Usta'nın seçtikleri" alt="Çarşıyı tezgâh tezgâh dolaşıp ayırdıklarım" tema="usta" yuz="/cevat/isinin-ehli.jpg" urunler={secki} tumuHref="/ustanin-secimi" />
      <Afis p={yeniGelen} etiket="Yeni geldi" tema="yeni" />
      {begenilen.length > 0 && <Raf id="begeni" baslik="En çok beğenilenler" alt="Ziyaretçilerin favorileri" urunler={begenilen} tumuHref="/ara?sirala=begeni" />}

      <section className="section manifesto" aria-labelledby="man">
        <div className="man-copy">
          <img className="man-foto" src="/carsi/vitrin.jpg" alt="Kapalıçarşı'da altın takılarla dolu bir kuyumcu vitrini" loading="lazy" />
          <span className="eyebrow">Neden daha uygun?</span>
          <h2 id="man">Aracısız, ilk elden.</h2>
          <p>Takıyı Kapalıçarşı'nın atölyelerinden ve kuyum toptancılarından alıp, araya kimse girmeden sigortalı olarak kapına getiriyoruz. Aracı payı olmadığı için fiyat avantajı senin cebinde kalır.</p>
          <div className="usta" style={{ marginTop: 16 }}>
            <img className="avatar" src="/cevat/isinin-ehli.jpg" alt="" />
            <div className="bubble"><Yaziyor metin="Çeşit bende, karar sende. Beğendiğine teklif ver, patrona ileteyim." /><small>— Cevat Usta</small></div>
          </div>
        </div>
        <ol className="man-list">
          {MANIFESTO.map((m, i) => (
            <li key={m.b}><span className="n">{i + 1}</span><span><b>{m.b}</b>{m.s}</span></li>
          ))}
        </ol>
      </section>

      <section className="section">
        <div className="bargain-band">
          <img src="/cevat/pazarlik.jpg" alt="" />
          <div>
            <h3>Fiyatta anlaşalım.</h3>
            <p>Beğendiğin takıya teklif ver; patron kabul eder ya da karşı teklif yapar. Anlaşınca ürün 15 dakika senin için ayrılır.</p>
            <Link href="/pazarlik" className="btn btn-gold btn-sm">Pazarlık nasıl olur? <Icon name="chevron" size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="duo">
          <div className="panel">
            <Icon name="coin" size={30} stroke="var(--gold-2)" />
            <div>
              <h3>Her alışverişte %1 Altın Lira</h3>
              <p>Aldığın her takının %1'i Altın Lira olarak hesabına geçer; bir sonraki alışverişinde indirim olarak kullanırsın.</p>
            </div>
          </div>
          <div className="panel">
            <Icon name="chat" size={30} stroke="var(--emerald)" />
            <div>
              <h3>Takıldığın yerde Cevat Usta'ya sor</h3>
              <p>Ürün kodu ve ölçünle WhatsApp'tan yaz; ölçü, gram ve modeli anlatalım.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="trust">
          <div><Icon name="ruler" /><span><b>Ölçü rehberi</b>Yüzük ölçünü evde bul.</span></div>
          <div><Icon name="truck" /><span><b>Sigortalı teslimat</b>Takip numarasıyla kapına.</span></div>
          <div><Icon name="lock" /><span><b>Güvenli ödeme</b>3D Secure, kart bilgin bizde tutulmaz.</span></div>
          <div><Icon name="check" /><span><b>Ayar garantisi</b>Damgalı, faturalı ürün.</span></div>
        </div>
        <p className="demo-note">Tasarım önizlemesi · Ürünler ve görseller temsilidir</p>
      </section>
    </div>
  );
}
