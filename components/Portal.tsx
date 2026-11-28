"use client";
// Pencereleri document.body'ye çizer; yapışkan/sabit öğelerin altında kalmaz.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function Portal({ children }: { children: React.ReactNode }) {
  const [hazir, setHazir] = useState(false);
  useEffect(() => setHazir(true), []);
  return hazir ? createPortal(children, document.body) : null;
}
