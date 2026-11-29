"use client";
// Kullanıcı sayfadan çıkıp (başka sekme/uygulama, telefon kilidi, geri tuşu) 5 dakika ya da daha sonra dönerse
// sayfa sessizce yenilenir: fiyatlar, sayaçlar ve stok güncel gelir. Sepet, favori ve yazılan formlar kaybolmaz.
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const SURE = 5 * 60_000;

export default function GeriDonusYenile() {
  const router = useRouter();
  useEffect(() => {
    let ayrildi = 0;
    const gorunurluk = () => {
      if (document.visibilityState === "hidden") ayrildi = Date.now();
      else if (ayrildi && Date.now() - ayrildi >= SURE) { ayrildi = 0; router.refresh(); }
    };
    // Geri/ileri tuşuyla önbellekten dönülen sayfa (özellikle iPhone Safari) tam yenilenir.
    const gosterim = (e: PageTransitionEvent) => { if (e.persisted && ayrildi && Date.now() - ayrildi >= SURE) location.reload(); };
    const gizlenme = () => { ayrildi = Date.now(); };
    document.addEventListener("visibilitychange", gorunurluk);
    addEventListener("pageshow", gosterim);
    addEventListener("pagehide", gizlenme);
    return () => { document.removeEventListener("visibilitychange", gorunurluk); removeEventListener("pageshow", gosterim); removeEventListener("pagehide", gizlenme); };
  }, [router]);
  return null;
}
