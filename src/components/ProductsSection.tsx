import { useState } from "react";
import { useProducts } from "../hooks/useProducts";
import type { ShopProduct } from "../lib/api";
import type { WawiSelection } from "../lib/wawiCatalog";
import { addPreviewItem } from "../lib/previewCart";
import { getCheckoutUrl } from "../lib/config";

export const euro = (value:number)=>new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR"}).format(value);
function ProductCard({product,options,english=false}:{product:ShopProduct;options:WawiSelection[];english?:boolean}) {
  const t=(de:string,en:string)=>english?en:de;
  const [selectedId,setSelectedId]=useState(options.find(option=>option.inStock)?.id || options[0]?.id);
  const [added,setAdded]=useState(false);
  const selected=options.find(option=>option.id===selectedId) ?? options[0];
  return <article className="product-card">
    <div className="catalog-label-stage"><div className="catalog-label" role="img" aria-label={`${product.name} – 369 ${t("Produktlabel","product label")}`}>
      <img src="/assets/369-research-logo.png" alt="369 Research" />
      <span className="catalog-label-format">369 Plug&amp;Play Patrone</span><strong>{product.name}</strong>
      {selected?.dosage && <span>{selected.dosage}</span>}
      <span className="catalog-label-footer">RESEARCH USE ONLY</span>
    </div></div>
    <div className="p-5"><h3 className="font-bold text-brand-dark text-lg mb-3">{product.name}</h3>
      {options.length>0 && <label className="block mb-4">{t("Stärke","Strength")}
        <select className="block w-full mt-2 border rounded-lg p-3" value={selected?.id} onChange={event=>{setSelectedId(event.target.value);setAdded(false);}}>
          {options.map(option=><option key={option.id} value={option.id}>{option.dosage || product.name}{!option.inStock?t(" · Nicht verfügbar"," · Unavailable"):""}</option>)}
        </select></label>}
      <p className="font-bold text-xl">{selected?euro(selected.price):t("Derzeit nicht verfügbar","Currently unavailable")}</p>
      <p className="text-sm text-slate-500 mt-2">{t("Travel Tube kostenlos dabei","Free Travel Tube included")}</p>
      <button disabled={!selected?.inStock} className="staging-outline-button w-full mt-4 disabled:opacity-50" onClick={()=>selected&&setAdded(addPreviewItem(selected.id,selected.name))}>
        {!selected?.inStock?t("NICHT VERFÜGBAR","UNAVAILABLE"):added?t("HINZUGEFÜGT","ADDED"):t("ZUR AUSWAHL","ADD TO SELECTION")}
      </button>
      {added&&<a href={getCheckoutUrl(english)} className="block mt-3 text-brand-blue underline">{t("Auswahl ansehen","View selection")}</a>}
    </div>
  </article>;
}
export default function ProductsSection({english=false}:{english?:boolean}) {
  const t=(de:string,en:string)=>english?en:de;
  const {products,selections,loading,error}=useProducts();
  const [search,setSearch]=useState("");
  const filtered=products.filter(product=>product.name.toLowerCase().includes(search.toLowerCase()));
  return <section id="produkte" className="products-lab-section"><div className="container mx-auto px-4">
    <div className="text-center mb-12"><h2 className="staging-heading">369 Plug&amp;Play Patrone</h2>
      <p className="section-subtitle mx-auto text-center mt-5">{t("Wähle dein Produkt und die passende Stärke.","Choose your product and strength.")}</p></div>
    <label className="block max-w-md mx-auto mb-8"><span className="sr-only">{t("Patrone suchen","Search cartridges")}</span>
      <input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder={t("Produkt suchen …","Search products …")} className="w-full p-4 border rounded-xl" /></label>
    {loading?<p role="status" className="text-center py-12">{t("Produktauswahl wird geladen …","Loading products …")}</p>
      :error?<p role="alert" className="text-center py-12">{english?"Product selection is temporarily unavailable. Please reload the page.":error}</p>
      :products.length===0?<p role="status" className="text-center py-12">{t("Die Patronenauswahl ist derzeit noch nicht freigeschaltet.","Cartridge selection is not yet available.")}</p>
      :filtered.length===0?<p className="text-center py-12">{t("Keine passende Patrone gefunden.","No matching cartridge found.")}</p>
      :<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filtered.map(product=><ProductCard english={english} key={product.id} product={product} options={selections.filter(item=>item.kind==="cartridge"&&item.shopProductId===product.shopProductId)} />)}
      </div>}
    <p className="mt-12 text-center text-sm text-slate-500">{t("Ausschließlich für Forschungszwecke (Research Use Only). Nicht zur menschlichen Anwendung.","Research Use Only. Not for human use.")}</p>
  </div></section>;
}
