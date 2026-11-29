import { useState } from "react";
import { useProducts } from "../hooks/useProducts";
import type { ShopProduct } from "../lib/api";
import type { WawiSelection } from "../lib/wawiCatalog";
import { addPreviewItem } from "../lib/previewCart";
import { getCheckoutUrl } from "../lib/config";

export const euro = (value:number)=>new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR"}).format(value);
function ProductCard({product,options}:{product:ShopProduct;options:WawiSelection[]}) {
  const [selectedId,setSelectedId]=useState(options.find(option=>option.inStock)?.id || options[0]?.id);
  const [added,setAdded]=useState(false);
  const selected=options.find(option=>option.id===selectedId) ?? options[0];
  return <article className="product-card">
    <div className="catalog-label-stage"><div className="catalog-label" role="img" aria-label={`${product.name} – 369 Produktlabel`}>
      <img src="/assets/369-research-logo.png" alt="369 Research" />
      <span className="catalog-label-format">369 Plug&amp;Play Patrone</span><strong>{product.name}</strong>
      {selected?.dosage && <span>{selected.dosage}</span>}
      <span className="catalog-label-footer">RESEARCH USE ONLY</span>
    </div></div>
    <div className="p-5"><h3 className="font-bold text-brand-dark text-lg mb-3">{product.name}</h3>
      {options.length>0 && <label className="block mb-4">Stärke
        <select className="block w-full mt-2 border rounded-lg p-3" value={selected?.id} onChange={event=>{setSelectedId(event.target.value);setAdded(false);}}>
          {options.map(option=><option key={option.id} value={option.id}>{option.dosage || product.name}{!option.inStock?" · Nicht verfügbar":""}</option>)}
        </select></label>}
      <p className="font-bold text-xl">{selected?euro(selected.price):"Derzeit nicht verfügbar"}</p>
      <p className="text-sm text-slate-500 mt-2">Travel Tube kostenlos dabei</p>
      <button disabled={!selected?.inStock} className="staging-outline-button w-full mt-4 disabled:opacity-50" onClick={()=>selected&&setAdded(addPreviewItem(selected.id,selected.name))}>
        {!selected?.inStock?"NICHT VERFÜGBAR":added?"HINZUGEFÜGT":"ZUR AUSWAHL"}
      </button>
      {added&&<a href={getCheckoutUrl()} className="block mt-3 text-brand-blue underline">Auswahl ansehen</a>}
    </div>
  </article>;
}
export default function ProductsSection() {
  const {products,selections,loading,error}=useProducts();
  const [search,setSearch]=useState("");
  const filtered=products.filter(product=>product.name.toLowerCase().includes(search.toLowerCase()));
  return <section id="produkte" className="products-lab-section"><div className="container mx-auto px-4">
    <div className="text-center mb-12"><h2 className="staging-heading">369 Plug&amp;Play Patrone</h2>
      <p className="section-subtitle mx-auto text-center mt-5">Wähle dein Produkt und die passende Stärke.</p></div>
    <label className="block max-w-md mx-auto mb-8"><span className="sr-only">Patrone suchen</span>
      <input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Produkt suchen …" className="w-full p-4 border rounded-xl" /></label>
    {loading?<p role="status" className="text-center py-12">Produktauswahl wird geladen …</p>
      :error?<p role="alert" className="text-center py-12">{error}</p>
      :products.length===0?<p role="status" className="text-center py-12">Die Patronenauswahl ist derzeit noch nicht freigeschaltet.</p>
      :filtered.length===0?<p className="text-center py-12">Keine passende Patrone gefunden.</p>
      :<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filtered.map(product=><ProductCard key={product.id} product={product} options={selections.filter(item=>item.kind==="cartridge"&&item.shopProductId===product.shopProductId)} />)}
      </div>}
    <p className="mt-12 text-center text-sm text-slate-500">Ausschließlich für Forschungszwecke (Research Use Only). Nicht zur menschlichen Anwendung.</p>
  </div></section>;
}
