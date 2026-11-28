import Listing from "@/components/Listing";
import DealTimer from "@/components/DealTimer";
import { getCatalog } from "@/lib/db";
import { indirimYuzde } from "@/lib/vitrin";

export const metadata = { title: "Süreli fırsatlar · Kapalıçarşıdan Al" };

export default async function Firsatlar() {
  const { products } = await getCatalog();
  const firsatlar = products.filter((p) => p.firsat);
  const enYakin = firsatlar.map((p) => p.firsat?.bitis).filter(Boolean).sort()[0];
  const enYuksek = Math.max(0, ...firsatlar.map(indirimYuzde));
  return (
    <div className="shell">
      <section className="firsat-bas">
        <img src="/cevat/pazarlik.jpg" alt="" />
        <div>
          <span className="eyebrow">Fırsat köşesi</span>
          <h1>Patronun eli açıkken yakala!</h1>
          <p>{firsatlar.length ? `${firsatlar.length} takıda işçilik indirimi${enYuksek ? ` (fiyatta en çok %${enYuksek})` : ""}. Sayaç bitince eski fiyatına döner.` : "Şu an süreli fırsat yok; yenileri eklenince burada görünür."}</p>
          {firsatlar.length > 0 && <DealTimer label="En yakın bitiş" bitis={enYakin} />}
        </div>
      </section>
      {firsatlar.length > 0 && <Listing products={firsatlar} title="Süreli fırsatlar" initialSort="bitiyor" />}
    </div>
  );
}
