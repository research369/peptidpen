import { useProducts } from "../hooks/useProducts";
import PenSelectionLink from "./PenSelectionLink";
import CartLink from "./CartLink";
import { useState } from "react";
import LanguageSwitch from "./LanguageSwitch";

const PEN_IMAGES = [
  "https://www.369research.eu/products/peptidpen-case-1.png",
  "https://www.369research.eu/products/peptidpen-case-2.png",
  "https://www.369research.eu/products/peptidpen-case-3.png",
];

export default function HeroSection() {
  const { penProduct, loading } = useProducts();
  const [activeImage, setActiveImage] = useState(0);
  const penPrice = penProduct?.price;

  return (
    <section className="staging-hero">
      <div className="staging-grid" aria-hidden="true" />
      <header className="staging-header">
        <div className="container mx-auto px-4 min-h-20 py-3 flex flex-wrap items-center justify-between gap-3">
          <a href="/" aria-label="369 Research Peptidpen Startseite">
            <img src="/assets/369-research-logo.png" alt="369 Research" className="h-12 md:h-14 w-auto" />
          </a>
          <nav className="hidden lg:flex items-center gap-8">
            <a href="#system">PEN-SYSTEM ERKLÄRT</a>
            <a href="#rabatte">RABATTE</a>
            <a href="#produkte">PATRONEN</a>
          </nav>
          <div className="flex items-center gap-4"><LanguageSwitch /><CartLink /></div>
        </div>
      </header>

      <div className="relative z-10 container mx-auto px-4 py-14 md:py-20">
        <div className="grid lg:grid-cols-[1.02fr_.98fr] gap-10 lg:gap-14 items-center">
          <div>
            <div className="staging-kicker">369 RESEARCH · PLUG&amp;PLAY PEN-SYSTEM</div>
            <h1 className="staging-hero-title">
              DER ERSTE ECHTE<br />
              <span>PEPTID-PEN</span><br />
              EUROPAS.
            </h1>
            <p className="staging-hero-copy">
              Mit der austauschbaren <strong>369 Plug&amp;Play Patrone.</strong>{" "}
              Ein Klick. Pulver und BAC-Wasser vermischen sich direkt in der Patrone.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 mt-8">
              <a href="#produkte" className="staging-primary-button">PATRONEN ENTDECKEN</a>
              <a href="#system" className="staging-outline-button">SO FUNKTIONIERT PLUG&amp;PLAY</a>
            </div>
          </div>

          <div className="staging-product-stage">
            <PenSelectionLink className="staging-product-card">
              <img src={PEN_IMAGES[activeImage]} alt="369 Research Peptid-Pen mit Case und Zubehör" />
              <div className="staging-product-caption">
                <span>PEPTID-PEN SET</span>
                <strong>{loading ? "…" : penPrice!==undefined ? `${penPrice} €` : "–"}</strong>
                <small>INKLUSIVE CASE UND 3 PEN-NADELN</small>
              </div>
            </PenSelectionLink>
            <div className="staging-thumbnails" aria-label="Weitere Produktansichten">
              {PEN_IMAGES.map((src, index) => (
                <button type="button" key={src} aria-label={`Peptid-Pen Ansicht ${index + 1} anzeigen`} aria-pressed={activeImage===index} onClick={()=>setActiveImage(index)}>
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
