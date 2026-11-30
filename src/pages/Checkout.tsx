import { useState, useEffect, useRef } from "react";
import {buildPreviewRequest,requestPricePreview,type PricePreview} from "../lib/pricePreview";
import {toNativeCustomer} from "../lib/checkoutForm";
import { readPreviewCart, setPreviewCart, addPreviewItem, freeTravelTubeCount } from "../lib/previewCart";
import { useProducts } from "../hooks/useProducts";

import { cartridgeDiscountPercent } from "../lib/commerceRules";
import { withAttribution, config } from "../lib/config";
import { publicTrpcQuery } from "../lib/publicTrpc";
import {emptyCheckoutForm,validateCheckoutForm,parseBankTransferPresentation,type CheckoutForm,type FormIssue,type BankTransferPresentation,type CheckoutCountry,type DeliveryType} from "../lib/checkoutForm";
import LanguageSwitch from "../components/LanguageSwitch";
import "../checkout.css";
type TextField="firstName"|"lastName"|"email"|"phone"|"street"|"houseNumber"|"zip"|"city"|"company"|"stationNumber"|"dhlPostNumber";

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
  const [form,setForm]=useState<CheckoutForm>({...emptyCheckoutForm});
  const [issues,setIssues]=useState<FormIssue[]>([]);
  const [reviewed,setReviewed]=useState(false);
  const [reviewAttempted,setReviewAttempted]=useState(false);
  const [quote,setQuote]=useState<PricePreview|null>(null);
  const [quoteLoading,setQuoteLoading]=useState(false);
  const [quoteError,setQuoteError]=useState(false);
  const revision=useRef(0);
  function invalidateQuote(){revision.current++;setQuote(null);setQuoteLoading(false);setQuoteError(false);}
  useEffect(()=>{revision.current++;setQuote(null);setQuoteLoading(false);setQuoteError(false);},[selections,english]);
  useEffect(()=>()=>{revision.current++;},[]);
  useEffect(()=>{
    if(!quote)return;
    const timer=setTimeout(()=>{revision.current++;setQuote(null);},Math.max(0,Date.parse(quote.expiresAt)-Date.now()));
    return ()=>clearTimeout(timer);
  },[quote]);
  const [bank,setBank]=useState<BankTransferPresentation|null>(null);
  const [bankLoading,setBankLoading]=useState(true);
  const delivery=form.deliveryType;
  const company=form.companyEnabled;
  const allAvailable=allPriced&&items.every(i=>{const p=selections.find(p=>p.id===i.id);return p?.inStock&&Number.isSafeInteger(i.quantity)&&i.quantity>0&&i.quantity<=p.stock;});
  useEffect(()=>{
    let active=true;
    publicTrpcQuery(config.apiBaseUrl,"shopSettings.getBankTransferPresentation")
      .then(value=>{if(active)setBank(parseBankTransferPresentation(value));})
      .catch(()=>{if(active)setBank(null);}).finally(()=>{if(active)setBankLoading(false);});
    return ()=>{active=false;};
  },[]);
  function update<K extends keyof CheckoutForm>(key:K,value:CheckoutForm[K]) {
    invalidateQuote();
    setForm(previous=>({...previous,[key]:value,
      ...(["street","houseNumber","zip","city","country","deliveryType","stationNumber","dhlPostNumber"].includes(key)?{addressConfirmed:false}:{}),
      ...(key==="country"&&value!=="DE"?{deliveryType:"home" as const}:{})}));
    setReviewed(false);setReviewAttempted(false);setIssues([]);
  }
  const setDelivery=(value:DeliveryType)=>update("deliveryType",value);
  const setCompany=(value:boolean)=>update("companyEnabled",value);
  const fieldNames:Partial<Record<keyof CheckoutForm,string>>={
    firstName:t("Vorname","First name"),lastName:t("Nachname","Last name"),email:t("E-Mail","Email"),phone:t("Telefon","Phone"),street:t("Straße","Street"),houseNumber:t("Hausnummer","House number"),zip:t("Postleitzahl","Postal code"),city:t("Ort","City"),country:t("Land","Country"),company:t("Firma","Company"),stationNumber:t("Stationsnummer","Station number"),dhlPostNumber:t("DHL Postnummer","DHL customer number"),
    adult:t("Mindestalter bestätigen","Confirm minimum age"),research:t("Forschungszweck bestätigen","Confirm research purpose"),addressConfirmed:t("Adresse bestätigen","Confirm address"),terms:t("Bestellhinweise bestätigen","Confirm ordering information"),deliveryType:t("Lieferart","Delivery type"),
  };
  const review=async()=>{
    const next=validateCheckoutForm(form);setIssues(next);setReviewAttempted(true);setReviewed(next.length===0&&allAvailable);
    if(next.length)document.getElementById("checkout-"+next[0].field)?.focus();
    if(next.length||!allAvailable||!config.pricePreviewEnabled)return;
    const current=++revision.current;setQuote(null);setQuoteError(false);setQuoteLoading(true);
    try {
      const input=buildPreviewRequest(items,selections,toNativeCustomer(form),english?"en":"de");
      const result=await requestPricePreview(config.apiBaseUrl,input);
      if(current===revision.current)setQuote(result);
    }catch{if(current===revision.current)setQuoteError(true);}
    finally{if(current===revision.current)setQuoteLoading(false);}
  };
  const updateQuantity = (id:string, quantity:number) => {
    invalidateQuote();
    const next = items.map(i=>i.id===id?{...i,quantity:Math.min(99,Math.max(0,Math.floor(quantity)||0))}:i).filter(i=>i.quantity>0);
    setItems(next);setPreviewCart(next);setReviewed(false);setReviewAttempted(false);
  };
  const add = (id:string,name:string) => { invalidateQuote();addPreviewItem(id,name);setItems(readPreviewCart());setReviewed(false);setReviewAttempted(false); };
  const field = (name:TextField,label:string,type="text",autoComplete?:string) => <label className="checkout-v2-field"><span>{label}</span><input id={"checkout-"+name} name={name} type={type} autoComplete={autoComplete} maxLength={name==="email"?254:180} value={form[name]} onChange={e=>update(name,e.target.value)} aria-invalid={issues.some(i=>i.field===name)} /></label>;
  return <main className="checkout-v2-shell">
    <div className="checkout-v2-wrap"><a href={withAttribution(`${home}#produkte`)} className="checkout-v2-back">{t("Zurück zur Auswahl","Back to selection")}</a>
      <LanguageSwitch english={english} deHref="/checkout" enHref="/en/checkout" />
      <header className="checkout-v2-header"><div><p>369 Research · Checkout</p><h1>{t("Präzise. Ruhig.","Your selection.")}<br /><span>{t("Schritt für Schritt.","Step by step.")}</span></h1></div>
        <div className="checkout-v2-steps"><span className="active"><i>1</i>{t("Auswahl","Selection")}</span><span><i>2</i>{t("Lieferung","Delivery")}</span><span><i>3</i>{t("Abschluss","Review")}</span></div>
      </header>
      <div className="checkout-v2-info mb-6" role="status"><p><strong>{t("Checkout-Vorschau – noch nicht bestellbar.","Checkout preview — ordering is not yet available.")}</strong> {t("Produktauswahl und Preise werden zentral geladen. Der Bestellabschluss wird noch geprüft. Es werden keine Bestellungen angelegt, keine Zahlungen ausgelöst und ohne deine Aktion keine Formulardaten übertragen.","Products and prices are loaded centrally. Order completion is still being reviewed. No orders are created, no payments are initiated and form data is not transmitted without your action.")}</p></div>
      <div className="checkout-v2-grid"><div className="checkout-v2-main">
        <section className="checkout-v2-card"><div className="checkout-v2-section-title"><div><h2>{t("Deine Kontaktdaten","Your contact details")}</h2></div></div>
          <div className="checkout-v2-fields">{field("firstName",t("Vorname","First name"),"text","given-name")}{field("lastName",t("Nachname","Last name"),"text","family-name")}{field("email",t("E-Mail","Email"),"email","email")}{field("phone",t("Telefon","Phone"),"tel","tel")}</div>
          <label className="block mt-5 text-sm"><input type="checkbox" checked={company} onChange={e=>setCompany(e.target.checked)} /> {t("Firma / Institution","Company / institution")}</label>
          {company && <div className="checkout-v2-fields mt-4">{field("company",t("Firma / Institution","Company / institution"),"text","organization")}</div>}
        </section>
        <section className="checkout-v2-card"><div className="checkout-v2-section-title"><div><h2>{t("Lieferung","Delivery")}</h2></div></div>
          <div className="checkout-v2-delivery-options">{[["home",t("Privatadresse","Home address"),t("Direkt zu dir","Delivered to you")],["packstation","DHL Packstation",t("Abholung an deiner Station","Collect from your station")],["postfiliale",t("DHL Postfiliale","DHL post office"),t("Abholung in deiner Filiale","Collect from your post office")]].map(([id,title,sub])=><button type="button" key={id} className={delivery===id?"selected":""} aria-pressed={delivery===id} onClick={()=>setDelivery(id as DeliveryType)} disabled={form.country!=="DE"&&id!=="home"}><strong>{title}</strong><small>{sub}</small></button>)}</div>
          <div className="checkout-v2-fields">
            {delivery==="home"?<>{field("street",t("Straße","Street"),"text","address-line1")}{field("houseNumber",t("Hausnummer","House number"))}</>:<>{field("stationNumber",delivery==="packstation"?t("Packstation-Nummer","Packstation number"):t("Postfiliale-Nummer","Post office number"))}{field("dhlPostNumber",t("DHL Postnummer","DHL customer number"))}</>}
            {field("zip",t("Postleitzahl","Postal code"),"text","postal-code")}{field("city",t("Ort","City"),"text","address-level2")}
            <label className="checkout-v2-field"><span>{t("Land","Country")}</span><select id="checkout-country" value={form.country} onChange={e=>update("country",e.target.value as CheckoutCountry)} autoComplete="country"><option value="DE">{t("Deutschland","Germany")}</option><option value="AT">{t("Österreich","Austria")}</option><option value="PL">{t("Polen","Poland")}</option><option value="CH">{t("Schweiz","Switzerland")}</option><option value="FR">{t("Frankreich","France")}</option><option value="NL">{t("Niederlande","Netherlands")}</option></select></label>
          </div>
        </section>
        <section className="checkout-v2-card"><div className="checkout-v2-section-title"><div><h2>{t("Zahlung","Payment")}</h2></div></div>
          <div className="checkout-v2-payment-preview block"><strong>{bank?(english?bank.checkoutLabelEn:bank.checkoutLabelDe):t("Banküberweisung","Bank transfer")}</strong><p role="status">{bankLoading?t("Zahlungsart wird geladen …","Loading payment method …"):bank?(english?bank.checkoutHintEn:bank.checkoutHintDe):t("Die Zahlungsart ist derzeit nicht freigegeben.","This payment method is currently unavailable.")}</p></div>
        </section>
        <section className="checkout-v2-card checkout-v2-research-card"><div className="checkout-v2-section-title"><div><h2>{t("Prüfen & abschließen","Review & finish")}</h2></div></div>
          <div className="checkout-preview-confirmations">{(["adult","research","addressConfirmed","terms"] as const).map(key=><label key={key}><input id={"checkout-"+key} type="checkbox" checked={form[key]} onChange={e=>update(key,e.target.checked)} aria-invalid={issues.some(i=>i.field===key)}/><span>{{adult:t("Ich bin mindestens 18 Jahre alt.","I am at least 18 years old."),research:t("Ich bestelle ausschließlich zu Forschungszwecken.","I order exclusively for research purposes."),addressConfirmed:t("Ich habe meine Lieferadresse geprüft.","I have checked my delivery address."),terms:t("Ich habe die Bestell- und Vertragshinweise gelesen.","I have read the ordering information.")}[key]}</span></label>)}</div>
          <p className="text-sm mt-5 text-slate-500">{t("Die ","The ")}<a className="underline" href={english?"/en/terms":"/agb"}>{t("AGB","ordering information")}</a>, <a className="underline" href={english?"/en/privacy":"/datenschutz"}>{t("Datenschutzhinweise","privacy notice")}</a>{t(" und das "," and ")}<a className="underline" href={english?"/en/imprint":"/impressum"}>{t("Impressum","legal notice")}</a>{t(" findest du hier."," are available here.")}</p>
          {issues.length>0&&<div role="alert" className="mt-5 p-4 border border-red-300 rounded-lg"><p>{t("Bitte prüfe diese Angaben:","Please check these details:")}</p><ul className="list-disc pl-5">{issues.map(i=><li key={i.field+i.code}><a className="underline" href={"#checkout-"+i.field}>{fieldNames[i.field]}</a></li>)}</ul></div>}
          {reviewAttempted&&!allAvailable&&<p role="alert" className="mt-4">{t("Bitte wähle verfügbare Artikel in der gewünschten Menge aus.","Please select available products in the requested quantity.")}</p>}
          {reviewed&&<p role="status" className="mt-5 p-4 bg-blue-50 rounded-lg">{t("Deine Angaben sind lokal geprüft. Für die Bestellung fehlen noch die verbindliche Preisprüfung und die Freigabe des Bestellabschlusses.","Your details have passed the local check. Ordering still requires authoritative price validation and checkout release.")}</p>}
          {config.pricePreviewEnabled&&<p className="text-sm mt-5">{t("Mit „Preis & Versand prüfen“ sendest du deine Kontakt- und Lieferdaten zur Berechnung an unseren Shop. Es entsteht keine Bestellung.","By selecting “Check price & delivery”, you send your contact and delivery details to our shop for calculation. No order is created.")}</p>}
          {quoteError&&<p role="alert" className="mt-4">{t("Preis und Versand konnten nicht geprüft werden. Bitte versuche es erneut.","Price and delivery could not be checked. Please try again.")}</p>}
          {quote&&<p role="status" className="mt-4">{quote.addressNeedsConfirmation?t("Bitte prüfe deine Lieferadresse erneut.","Please check your delivery address again."):t("Preis und Versand geprüft. Noch keine Bestellung.","Price and delivery checked. No order has been created.")}</p>}
          <button type="button" onClick={review} disabled={quoteLoading} className="staging-outline-button w-full mt-6">{quoteLoading?t("Wird geprüft …","Checking …"):config.pricePreviewEnabled?t("Preis & Versand prüfen","Check price & delivery"):t("Angaben prüfen","Check details")}</button>
          <button type="button" disabled className="checkout-v2-cta w-full mt-6">{t("Bestellstart folgt","Ordering coming soon")}</button>
        </section>
      </div>
      <aside className="checkout-v2-summary"><div className="checkout-v2-summary-head"><span>{t("Deine Auswahl","Your selection")}</span><em>{items.reduce((n,i)=>n+i.quantity,0)}{t(" Stück"," units")}</em></div>
        {error&&<p role="alert">{english?"Product selection is temporarily unavailable. Please reload the page.":error}</p>}
        <div className="checkout-v2-lines">{items.length===0?<p>{t("Noch keine Produkte ausgewählt. ","No products selected yet. ")}<a href={`${home}#produkte`} className="underline">{t("Auswahl entdecken","Explore products")}</a></p>:items.map(item=>{const product=selections.find(product=>product.id===item.id);return <div key={item.id}><div><strong>{product?.name??t("Produktauswahl wird geprüft","Checking product selection")}</strong><small>{product?`${euro(product.price)} ${t("pro Stück","each")} · ${euro(product.price*item.quantity)}`:t("Preis wird geprüft","Checking price")}</small>{product&&(!product.inStock||item.quantity>product.stock)&&<p className="text-red-700 text-sm">{t("Die gewünschte Menge ist derzeit nicht verfügbar.","The requested quantity is currently unavailable.")}</p>}<label className="block mt-2 text-sm">{t("Menge ","Quantity ")}<input className="w-16 border rounded p-1" type="number" min="0" max={product?Math.min(99,product.stock):99} value={item.quantity} onChange={e=>updateQuantity(item.id,Number(e.target.value))} /></label></div><button type="button" aria-label={`${product?.name??t("Artikel","Item")} ${t("entfernen","remove")}`} onClick={()=>updateQuantity(item.id,0)}>{t("Entfernen","Remove")}</button></div>;})}</div>
        {freeTubes>0 && <div className="checkout-v2-info mb-5"><p><strong>{freeTubes}{t(" × 369 Travel Tube · kostenlos"," × 369 Travel Tube · free")}</strong><br />{t("Eine pro 369 Plug&Play Patrone. Schützt deine Patrone beim Versand.","One per 369 Plug&Play Patrone. Protects your cartridge during shipping.")}</p></div>}
        {pen?.inStock&&!items.some(i=>i.id===pen.id)&&<button className="staging-outline-button w-full mb-3" onClick={()=>add(pen.id,pen.name)}>{t("369 Pen ergänzen · ","Add the 369 Pen · ")}{euro(pen.price)}</button>}
        <div className="checkout-v2-totals"><p><span>{t("Warenwert","Items subtotal")}</span><span>{quote?euro(quote.subtotal):allPriced?euro(subtotal):"–"}</span></p>{discountPercent>0 && <p><span>{t("Rabattstaffel der Auswahl","Selection discount tier")}</span><span>{discountPercent} %</span></p>}{quote&&quote.discount>0&&<p><span>{t("Rabatt","Discount")}</span><span>−{euro(quote.discount)}</span></p>}<p><span>{t("Versand","Shipping")}</span><span>{quote?euro(quote.shipping):t("wird geprüft","Under review")}</span></p><p className="total"><span>{t("Gesamt","Total")}</span><b>{quote?euro(quote.total):"–"}</b></p></div>
        <div className="checkout-v2-summary-trust"><p>{t("Die Vorschau speichert nur deine Produktauswahl auf diesem Gerät. Kontakt- und Adressdaten werden nicht im Browser gespeichert. Nur bei freigeschalteter Preisprüfung und deinem Klick werden sie zur Berechnung an unseren Shop gesendet.","The preview only stores your product selection on this device. Contact and address details are not stored in the browser. Only when price checking is enabled and you click to check are they sent to our shop for calculation.")}</p></div>
      </aside></div>
    </div>
  </main>;
}
