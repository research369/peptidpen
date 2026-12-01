import { useState } from "react";
import { useProducts } from "../hooks/useProducts";
import { DISCOUNT_TIERS } from "../lib/commerceRules";
import { faqContent } from "../lib/seo";
import SchemaOrg from "./SchemaOrg";
import LanguageSwitch from "./LanguageSwitch";
import PenSelectionLink from "./PenSelectionLink";
import ProductsSection from "./ProductsSection";
import { getCheckoutUrl } from "../lib/config";

export default function EnglishHome() {
  const {penProduct}=useProducts();
  const [image,setImage]=useState(1);
  return <><SchemaOrg lang="en"/><main lang="en">
    <section className="staging-hero"><div className="staging-grid" aria-hidden="true"/>
      <header className="staging-header"><div className="container mx-auto px-4 min-h-20 py-3 flex flex-wrap items-center justify-between gap-3">
        <a href="/en/" aria-label="369 Research home"><img src="/assets/369-research-logo.png" alt="369 Research" className="h-12 w-auto"/></a>
        <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation"><a href="#system">THE PEN SYSTEM</a><a href="#rabatte">DISCOUNTS</a><a href="#produkte">CARTRIDGES</a></nav>
        <LanguageSwitch english/><a className="staging-outline-button" href={getCheckoutUrl(true)}>SELECTION</a>
      </div></header>
      <div className="relative z-10 container mx-auto px-4 py-14 md:py-20 grid lg:grid-cols-2 gap-12 items-center">
        <div><p className="staging-kicker">369 RESEARCH · PLUG&amp;PLAY PEN SYSTEM</p><h1 className="staging-hero-title">YOUR 369 PEN.<br/><span>ONE CLICK.</span><br/>PLUG&amp;PLAY.</h1>
          <p className="staging-hero-copy">Meet the interchangeable <strong>369 Plug&amp;Play Patrone.</strong> Powder and BAC water stay separate until one click connects them inside the cartridge.</p>
          <div className="flex flex-col sm:flex-row gap-3 mt-8"><a href="#produkte" className="staging-primary-button">EXPLORE CARTRIDGES</a><a href="#system" className="staging-outline-button">HOW IT WORKS</a></div>
        </div>
        <div className="staging-product-stage"><PenSelectionLink english className="staging-product-card"><img src={`https://www.369research.eu/products/peptidpen-case-${image}.png`} alt="369 Peptide Pen with case and accessories"/>
          <div className="staging-product-caption"><span>369 PEPTIDE PEN SET</span><strong>{penProduct?new Intl.NumberFormat("en",{style:"currency",currency:"EUR"}).format(penProduct.price):"–"}</strong><small>CASE AND 3 PEN NEEDLES INCLUDED</small></div></PenSelectionLink>
          <div className="staging-thumbnails" aria-label="Product views">{[1,2,3].map(n=><button key={n} onClick={()=>setImage(n)} aria-label={`Show pen view ${n}`} aria-pressed={image===n}><img src={`https://www.369research.eu/products/peptidpen-case-${n}.png`} alt=""/></button>)}</div>
        </div>
      </div>
    </section>
    <section id="system" className="system-section"><div className="container mx-auto px-4"><div className="system-intro"><h2 className="staging-heading">ONE CLICK.<br/><span>ONE CARTRIDGE.</span></h2><p>The glass cartridge holds powder and BAC water separately. One click connects the two — no separate transfer.</p></div><img className="w-full max-w-xl max-h-[420px] object-contain mx-auto" src="/assets/plugplay-doppelkammer.webp" alt="369 Plug&Play Patrone holding powder and BAC water separately" loading="lazy"/></div></section>
    <section className="pen-system-section"><div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center"><div className="pen-system-copy"><p className="staging-kicker staging-kicker-light">THE 369 PEN</p><h2>KEEP THE PEN.<br/><span>REPLACE THE CARTRIDGE.</span></h2><p>Your reusable 369 Peptide Pen comes with a case and three pen needles.</p><PenSelectionLink english className="staging-light-button">SELECT YOUR PEN</PenSelectionLink></div><img src="https://www.369research.eu/products/peptidpen-case-2.png" alt="Reusable 369 Peptide Pen and protective case" loading="lazy" className="w-full rounded-2xl"/></div></section>
    <section className="travel-tube-section"><div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center"><div className="travel-tube-photo"><img src="/assets/travel-tube-cutout.png" alt="White 369 Research Travel Tube with original blue logo" loading="lazy"/></div><div><p className="staging-kicker">FREE WITH EVERY CARTRIDGE</p><h2 className="staging-heading">YOUR CARTRIDGE.<br/><span>PROTECTED.</span></h2><p className="section-subtitle mt-6">The 369 Travel Tube protects your cartridge from damage during shipping. Keep it for storage and travel.</p></div></div></section>
    <section id="rabatte" className="discount-section"><div className="container mx-auto px-4 discount-grid"><div><p className="staging-kicker">QUANTITY DISCOUNTS</p><h2 className="staging-heading">MORE CARTRIDGES.<br/><span>MORE SAVINGS.</span></h2></div><div className="discount-tiers">{DISCOUNT_TIERS.map(t=><div key={t.quantity} className="discount-tier"><strong>−{t.percent}%</strong><span>FROM {t.quantity} UNITS</span></div>)}</div></div></section>
    <ProductsSection english/>
    <section className="checkout-section"><div className="container mx-auto px-4"><div className="checkout-intro"><h2>SELECT. INSERT.<br/><span>CLICK. READY.</span></h2></div><div className="checkout-steps">{[
      ["SELECT YOUR PRODUCT","Choose your product and strength. If you do not have a pen yet, add the 369 Pen once."],
      ["ORDER","Add your selection to the basket and complete your order."],
      ["INSERT","Insert the 369 Plug&Play Patrone into your 369 Pen."],
      ["CLICK. READY.","One click connects powder and BAC water inside the cartridge."],
    ].map(([title,description],i)=><article key={title}><b>{String(i+1).padStart(2,"0")}</b><h3>{title}</h3><p>{description}</p></article>)}</div></div></section>
    <section id="faq" className="faq-lab-section"><div className="container mx-auto px-4"><div className="text-center mb-12"><p className="staging-kicker">FREQUENTLY ASKED QUESTIONS</p><h2 className="staging-heading">PLUG&amp;PLAY.<br/><span>CLEAR ANSWERS.</span></h2></div><div className="max-w-4xl mx-auto faq-grid">{faqContent.en.map(f=><details className="faq-item p-5" key={f.q}><summary className="font-bold cursor-pointer">{f.q}</summary><p>{f.a}</p></details>)}</div></div></section>
  </main><footer className="bg-brand-dark text-white py-12"><div className="container mx-auto px-4"><h2 className="font-bold text-xl">Peptidpen.de</h2><p className="my-4">369 Plug&amp;Play and Peptidpen — two brands of 369 Research Sp. z o.o.</p><p>Research Use Only. Not for human use.</p><nav className="flex flex-wrap gap-6 my-6" aria-label="Legal information"><a href="/en/imprint">Legal notice</a><a href="/en/privacy">Privacy</a><a href="/en/terms">Ordering information</a><a href="https://www.369research.eu">369 Research shop</a></nav><p>© {new Date().getFullYear()} 369 Research · peptidpen.de</p></div></footer></>;
}
