"use client";
// Sayfalarda bir süre gezen müşteriye Cevat Usta'dan tek, gerçek bir davet: pazarlık imkânı. Oturumda bir kez; kapatılabilir.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const SURE = 40_000;

export default function GezintiDurtme() {
  const yol = usePathname();
  const [acik, setAcik] = useState(false);
  const uygun = !/^\/(urun|sepet|pazarlik|hesabim|siparislerim)/.test(yol);
  useEffect(() => {
    if (!uygun) { setAcik(false); return; }
    try { if (sessionStorage.getItem("ka.durtme") === "kapali" || sessionStorage.getItem("ka.gezinti")) return; } catch { return; }
    const t = setTimeout(() => { setAcik(true); try { sessionStorage.setItem("ka.gezinti", "1"); } catch { /* */ } }, SURE);
    return () => clearTimeout(t);
  }, [uygun]);
  if (!acik || !uygun) return null;
  return (
    <div className="gezinti" role="status">
      <img src="/cevat/portre.jpg" alt="" />
      <div>
        <b>Cevat Usta</b>
        <p>Beğendiğin bir takı varsa teklifini ver, patrona ben ileteyim.</p>
        <Link href="/pazarlik" className="gezinti-btn" onClick={() => setAcik(false)}>Pazarlık nasıl olur?</Link>
      </div>
      <button onClick={() => setAcik(false)} aria-label="Kapat">×</button>
    </div>
  );
}
