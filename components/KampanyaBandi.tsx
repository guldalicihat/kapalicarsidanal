// Üstte yana kayan kampanya afişleri. Her afiş gerçek bir kurala ya da gerçek veriye dayanır; uydurma rakam yok.
import Link from "next/link";
import Icon from "./Icon";
import DealTimer from "./DealTimer";

export default function KampanyaBandi({ firsatSayisi, enYakin, enYuksekIndirim, ustaSayisi }: { firsatSayisi: number; enYakin?: string; enYuksekIndirim: number; ustaSayisi: number }) {
  return (
    <nav className="kb" aria-label="Kampanyalar">
      {firsatSayisi > 0 && (
        <Link href="/firsatlar" className="kb-kart kb-firsat">
          <span className="kb-etiket">Süreli fırsat</span>
          <b>{firsatSayisi} takıda işçilik indirimi</b>
          <span className="kb-metin">{enYuksekIndirim > 0 ? `Fiyatta en çok %${enYuksekIndirim} indirim` : "Sayaç bitince eski fiyatına döner"}</span>
          <span className="kb-sayac"><DealTimer label="Bitiyor" bitis={enYakin} /></span>
        </Link>
      )}
      <Link href="/hesabim" className="kb-kart kb-lira">
        <span className="kb-etiket">Her alışverişte</span>
        <b>%1 Altın Lira kazan</b>
        <span className="kb-metin">Bir sonraki alışverişinde indirim olarak kullan</span>
        <span className="kb-ic"><Icon name="coin" size={30} /></span>
      </Link>
      <Link href="/pazarlik" className="kb-kart kb-pazarlik">
        <span className="kb-etiket">Çarşı usulü</span>
        <b>Pazarlık var</b>
        <span className="kb-metin">Teklifini ver, Cevat Usta patrona iletsin</span>
        <span className="kb-ic"><Icon name="hand" size={30} /></span>
      </Link>
      {ustaSayisi > 0 && (
        <Link href="/ustanin-secimi" className="kb-kart kb-usta">
          <span className="kb-etiket">Cevat Usta'nın seçimi</span>
          <b>{ustaSayisi} takı ayırdı</b>
          <span className="kb-metin">Çarşıyı tezgâh tezgâh dolaştı</span>
          <img src="/cevat/isinin-ehli.jpg" alt="" className="kb-yuz" />
        </Link>
      )}
    </nav>
  );
}
