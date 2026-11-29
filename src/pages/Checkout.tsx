import { useState, useEffect } from "react";
import { readPreviewCart, setPreviewCart, addPreviewItem, freeTravelTubeCount } from "../lib/previewCart";
import { useProducts } from "../hooks/useProducts";

import { cartridgeDiscountPercent } from "../lib/commerceRules";
import { withAttribution } from "../lib/config";
import LanguageSwitch from "../components/LanguageSwitch";
import "../checkout.css";

export default function Checkout({english=false}:{english?:boolean}) {
  const t=(de:string,en:string)=>english?en:de;
  const euro=(value:number)=>new Intl.NumberFormat(english?"en":"de-DE",{style:"currency",currency:"EUR"}).format(value);
  const home=english?"/en/":"/";
  const {selections,loading,error}=useProducts();
  const [items,setItems] = useState(readPreviewCart);
  useEffect(()=>{if(!loading&&!error)setItems(readPreviewCart());},[loading,error,selections]);
  const freeTubes = freeTravelTubeCount(items,selections);
  const pen=selections.find(item=>item.kind==="pen");
  const subtotal=items.reduce((sum,item)=>sum+(selections.find(product=>product.id===item.id)?.price??0)*item.quantity,0);
  const allPriced=!loading&&!error&&items.length>0&&items.every(item=>selections.some(product=>product.id===item.id));
  const discountPercent = cartridgeDiscountPercent(freeTubes);
  const [delivery,setDelivery] = useState("home");
  const [company,setCompany] = useState(false);
  const [payment,setPayment] = useState("bunq");
  const updateQuantity = (id:string, quantity:number) => {
    const next = items.map(i=>i.id===id?{...i,quantity:Math.min(99,Math.max(0,Math.floor(quantity)||0))}:i).filter(i=>i.quantity>0);
    setItems(next);setPreviewCart(next);
  };
  const add = (id:string,name:string) => { addPreviewItem(id,name);setItems(readPreviewCart()); };
  const field = (label:string,type="text",autoComplete?:string) => <label className="checkout-v2-field"><span>{label}</span><input type={type} autoComplete={autoComplete} /></label>;
  return <main className="checkout-v2-shell">
    <div className="checkout-v2-wrap"><a href={withAttribution(`${home}#produkte`)} className="checkout-v2-back">{t("Zurück zur Auswahl","Back to selection")}</a>
      <LanguageSwitch english={english} deHref="/checkout" enHref="/en/checkout" />
      <header className="checkout-v2-header"><div><p>369 Research · Checkout</p><h1>{t("Präzise. Ruhig.","Your selection.")}<br /><span>{t("Schritt für Schritt.","Step by step.")}</span></h1></div>
        <div className="checkout-v2-steps"><span className="active"><i>1</i>{t("Auswahl","Selection")}</span><span><i>2</i>{t("Lieferung","Delivery")}</span><span><i>3</i>{t("Abschluss","Review")}</span></div>
      </header>
      <div className="checkout-v2-info mb-6" role="status"><p><strong>{t("Checkout-Vorschau – noch nicht bestellbar.","Checkout preview — ordering is not yet available.")}</strong> {t("Produktauswahl und Preise werden zentral geladen. Der Bestellabschluss wird noch geprüft. Es werden keine Bestellungen angelegt, keine Zahlungen ausgelöst und keine Formulardaten übertragen.","Products and prices are loaded centrally. Order completion is still being reviewed. No orders are created, no payments are initiated and no form data is transmitted.")}</p></div>
      <div className="checkout-v2-grid"><div className="checkout-v2-main">
        <section className="checkout-v2-card"><div className="checkout-v2-section-title"><div><h2>{t("Deine Kontaktdaten","Your contact details")}</h2></div></div>
          <div className="checkout-v2-fields">{field(t("Vorname","First name"),"text","given-name")}{field(t("Nachname","Last name"),"text","family-name")}{field(t("E-Mail","Email"),"email","email")}{field(t("Telefon","Phone"),"tel","tel")}</div>
          <label className="block mt-5 text-sm"><input type="checkbox" checked={company} onChange={e=>setCompany(e.target.checked)} /> {t("Firma / Institution","Company / institution")}</label>
          {company && <div className="checkout-v2-fields mt-4">{field(t("Firma / Institution","Company / institution"),"text","organization")}{field(t("Umsatzsteuer-ID (optional)","VAT ID (optional)"))}</div>}
        </section>
        <section className="checkout-v2-card"><div className="checkout-v2-section-title"><div><h2>{t("Lieferung","Delivery")}</h2></div></div>
          <div className="checkout-v2-delivery-options">{[["home",t("Privatadresse","Home address"),t("Direkt zu dir","Delivered to you")],["packstation","DHL Packstation",t("Abholung an deiner Station","Collect from your station")],["postfiliale",t("DHL Postfiliale","DHL post office"),t("Abholung in deiner Filiale","Collect from your post office")]].map(([id,title,sub])=><button type="button" key={id} className={delivery===id?"selected":""} aria-pressed={delivery===id} onClick={()=>setDelivery(id)}><strong>{title}</strong><small>{sub}</small></button>)}</div>
          <div className="checkout-v2-fields">
            {delivery==="home"?<>{field(t("Straße","Street"),"text","address-line1")}{field(t("Hausnummer","House number"))}</>:<>{field(delivery==="packstation"?t("Packstation-Nummer","Packstation number"):t("Postfiliale-Nummer","Post office number"))}{field(t("DHL Postnummer","DHL customer number"))}</>}
            {field(t("Postleitzahl","Postal code"),"text","postal-code")}{field(t("Ort","City"),"text","address-level2")}
            <label className="checkout-v2-field"><span>{t("Land","Country")}</span><select defaultValue="DE" autoComplete="country"><option value="DE">{t("Deutschland","Germany")}</option><option value="AT">{t("Österreich","Austria")}</option><option value="PL">{t("Polen","Poland")}</option><option value="CH">{t("Schweiz","Switzerland")}</option><option value="FR">{t("Frankreich","France")}</option><option value="NL">{t("Niederlande","Netherlands")}</option></select></label>
          </div>
        </section>
        <section className="checkout-v2-card"><div className="checkout-v2-section-title"><div><h2>{t("Zahlung","Payment")}</h2></div></div>
          <label className="checkout-v2-payment-preview block"><input type="radio" name="payment" checked={payment==="bunq"} onChange={()=>setPayment("bunq")} /> <strong>{t("Banküberweisung","Bank transfer")}</strong><p>{t("Die Zahlungsdaten und der Verwendungszweck werden erst mit einer bestätigten Bestellung bereitgestellt.","Payment details and the reference are provided only with a confirmed order.")}</p></label>
        </section>
        <section className="checkout-v2-card checkout-v2-research-card"><div className="checkout-v2-section-title"><div><h2>{t("Prüfen & abschließen","Review & finish")}</h2></div></div>
          <div className="checkout-preview-confirmations">{[t("Ich bin mindestens 18 Jahre alt.","I am at least 18 years old."),t("Ich bestelle ausschließlich zu Forschungszwecken.","I order exclusively for research purposes."),t("Ich habe meine Lieferadresse geprüft.","I have checked my delivery address.")].map(text=><label key={text}><input type="checkbox" /> <span>{text}</span></label>)}</div>
          <p className="text-sm mt-5 text-slate-500">{t("Die ","The ")}<a className="underline" href={english?"/en/terms":"/agb"}>{t("AGB","ordering information")}</a>, <a className="underline" href={english?"/en/privacy":"/datenschutz"}>{t("Datenschutzhinweise","privacy notice")}</a>{t(" und das "," and ")}<a className="underline" href={english?"/en/imprint":"/impressum"}>{t("Impressum","legal notice")}</a>{t(" findest du hier."," are available here.")}</p>
          <button type="button" disabled className="checkout-v2-cta w-full mt-6">{t("Bestellstart folgt","Ordering coming soon")}</button>
        </section>
      </div>
      <aside className="checkout-v2-summary"><div className="checkout-v2-summary-head"><span>{t("Deine Auswahl","Your selection")}</span><em>{items.reduce((n,i)=>n+i.quantity,0)}{t(" Stück"," units")}</em></div>
        {error&&<p role="alert">{english?"Product selection is temporarily unavailable. Please reload the page.":error}</p>}
        <div className="checkout-v2-lines">{items.length===0?<p>{t("Noch keine Produkte ausgewählt. ","No products selected yet. ")}<a href={`${home}#produkte`} className="underline">{t("Auswahl entdecken","Explore products")}</a></p>:items.map(item=>{const product=selections.find(product=>product.id===item.id);return <div key={item.id}><div><strong>{product?.name??t("Produktauswahl wird geprüft","Checking product selection")}</strong><small>{product?`${euro(product.price)} ${t("pro Stück","each")} · ${euro(product.price*item.quantity)}`:t("Preis wird geprüft","Checking price")}</small>{product&&(!product.inStock||item.quantity>product.stock)&&<p className="text-red-700 text-sm">{t("Die gewünschte Menge ist derzeit nicht verfügbar.","The requested quantity is currently unavailable.")}</p>}<label className="block mt-2 text-sm">{t("Menge ","Quantity ")}<input className="w-16 border rounded p-1" type="number" min="0" max={product?Math.min(99,product.stock):99} value={item.quantity} onChange={e=>updateQuantity(item.id,Number(e.target.value))} /></label></div><button type="button" aria-label={`${product?.name??t("Artikel","Item")} ${t("entfernen","remove")}`} onClick={()=>updateQuantity(item.id,0)}>{t("Entfernen","Remove")}</button></div>;})}</div>
        {freeTubes>0 && <div className="checkout-v2-info mb-5"><p><strong>{freeTubes}{t(" × 369 Travel Tube · kostenlos"," × 369 Travel Tube · free")}</strong><br />{t("Eine pro 369 Plug&Play Patrone. Schützt deine Patrone beim Versand.","One per 369 Plug&Play Patrone. Protects your cartridge during shipping.")}</p></div>}
        {pen?.inStock&&!items.some(i=>i.id===pen.id)&&<button className="staging-outline-button w-full mb-3" onClick={()=>add(pen.id,pen.name)}>{t("369 Pen ergänzen · ","Add the 369 Pen · ")}{euro(pen.price)}</button>}
        <div className="checkout-v2-totals"><p><span>{t("Warenwert","Items subtotal")}</span><span>{allPriced?euro(subtotal):"–"}</span></p>{discountPercent>0 && <p><span>{t("Rabattstaffel der Auswahl","Selection discount tier")}</span><span>{discountPercent} %</span></p>}<p><span>{t("Versand","Shipping")}</span><span>{t("wird geprüft","Under review")}</span></p><p className="total"><span>{t("Gesamt","Total")}</span><b>–</b></p></div>
        <div className="checkout-v2-summary-trust"><p>{t("Die Vorschau speichert nur deine Produktauswahl auf diesem Gerät. Kontakt- und Adressdaten werden hier nicht gespeichert oder gesendet.","The preview only stores your product selection on this device. Contact and address details are not stored or sent.")}</p></div>
      </aside></div>
    </div>
  </main>;
}
