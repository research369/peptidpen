export type Language = "de" | "en";
export const SITE = "https://peptidpen.de";
export const pageDefinitions = [
  {path:"",lang:"de",title:"369 Peptid-Pen mit Case & 369 Plug&Play Patrone | 369 Research",description:"Entdecke den wiederverwendbaren 369 Peptid-Pen mit Case und die 369 Plug&Play Patrone. Pulver und BAC-Wasser getrennt, mit einem Klick verbunden.",index:true,pair:"home"},
  {path:"en",lang:"en",title:"369 Peptide Pen with Case & 369 Plug&Play Patrone | 369 Research",description:"Discover the reusable 369 Peptide Pen with case and the 369 Plug&Play Patrone. Powder and BAC water stay separate until activated with one click.",index:true,pair:"home"},
  {path:"checkout",lang:"de",title:"Deine Auswahl | 369 Research",description:"Deine Produktauswahl und Checkout-Vorschau von 369 Research.",index:false,pair:"checkout"},
  {path:"en/checkout",lang:"en",title:"Your selection | 369 Research",description:"Your product selection and checkout preview from 369 Research.",index:false,pair:"checkout"},
  {path:"impressum",lang:"de",title:"Impressum | 369 Research Sp. z o.o.",description:"Anbieterkennzeichnung und Kontakt der 369 Research Sp. z o.o.",index:true,pair:"legal"},
  {path:"datenschutz",lang:"de",title:"Datenschutzhinweise | 369 Research",description:"Informationen zur Verarbeitung personenbezogener Daten auf peptidpen.de.",index:true,pair:"privacy"},
  {path:"agb",lang:"de",title:"Bestell- und Vertragshinweise | 369 Research",description:"Informationen zum Vorschauzustand und Bestellstart bei 369 Research.",index:true,pair:"terms"},
  {path:"en/imprint",lang:"en",title:"Legal notice | 369 Research Sp. z o.o.",description:"Company and contact information for 369 Research Sp. z o.o.",index:true,pair:"legal"},
  {path:"en/privacy",lang:"en",title:"Privacy notice | 369 Research",description:"Information about personal data processing on peptidpen.de.",index:true,pair:"privacy"},
  {path:"en/terms",lang:"en",title:"Ordering information | 369 Research",description:"Information about the preview and future ordering at 369 Research.",index:true,pair:"terms"},
] as const;
// Netlify Pretty URLs serve directory index pages with a trailing slash.
export const pageUrl=(path:string)=>`${SITE}/${path}${path?"/":""}`;
export function alternatePages(pair:string) { return pageDefinitions.filter(p=>p.pair===pair); }
export const faqContent = {
  de:[
    {q:"Was ist eine 369 Plug&Play Patrone?",a:"Die 369 Plug&Play Patrone enthält Pulver und BAC-Wasser in zwei getrennten Kammern. Ein Klick verbindet beide Inhalte direkt in der Glaspatrone."},
    {q:"Wie wird die Patrone aktiviert?",a:"Durch einen Klick wird die Verbindung zwischen den Kammern geöffnet. Das BAC-Wasser gelangt zum Forschungsprodukt und beides wird direkt in der Patrone vermischt."},
    {q:"Was enthält das Peptid-Pen Set?",a:"Den wiederverwendbaren 369 Peptid-Pen, das Case und drei Pen-Nadeln. Die 369 Plug&Play Patrone wählst du separat aus."},
    {q:"Kann ich den Pen wiederverwenden?",a:"Ja. Du behältst den 369 Peptid-Pen und wechselst die 369 Plug&Play Patrone."},
    {q:"Gelten die Mengenrabatte auch für Patronen?",a:"15 % ab 5 Stück, 20 % ab 10 Stück, 25 % ab 20 Stück und 35 % ab 40 Stück."},
    {q:"Wie funktionieren Bestellung und Banküberweisung?",a:"Du bestellst bei 369 Research. Bei Banküberweisung erhältst du im Bestellablauf die Bankverbindung und den Verwendungszweck."},
  ],
  en:[
    {q:"What is the 369 Plug&Play Patrone?",a:"The 369 Plug&Play Patrone contains powder and BAC water in two separate chambers. One click connects the contents directly inside the glass cartridge."},
    {q:"How is the cartridge activated?",a:"One click opens the connection between the chambers. The BAC water reaches the research product and both are mixed inside the cartridge."},
    {q:"What is included in the pen set?",a:"The reusable 369 Peptide Pen, its case and three pen needles. Select your 369 Plug&Play Patrone separately."},
    {q:"Can I reuse the pen?",a:"Yes. Keep your 369 Peptide Pen and replace the 369 Plug&Play Patrone."},
    {q:"What are the cartridge quantity discounts?",a:"15% from 5 units, 20% from 10 units, 25% from 20 units and 35% from 40 units."},
    {q:"How do ordering and bank transfer work?",a:"Orders are placed with 369 Research. Bank details and the payment reference are provided during the ordering process when paying by bank transfer."},
  ],
};
export function structuredGraph(lang:Language) {
  const url=pageUrl(lang==="en"?"en":"");
  const page=pageDefinitions.find(p=>p.pair==="home"&&p.lang===lang)!;
  return {"@context":"https://schema.org","@graph":[
    {"@type":"Organization","@id":`${SITE}/#organization`,name:"369 Research Sp. z o.o.",url:"https://www.369research.eu",logo:`${SITE}/assets/369-research-logo.png`},
    {"@type":"WebSite","@id":`${SITE}/#website`,url:SITE,name:"Peptidpen by 369 Research",inLanguage:["de","en"],publisher:{"@id":`${SITE}/#organization`}},
    {"@type":"WebPage","@id":`${url}#webpage`,url,name:page.title,description:page.description,inLanguage:lang,isPartOf:{"@id":`${SITE}/#website`},about:{"@id":`${url}#pen`}},
    {"@type":"Product","@id":`${url}#pen`,name:lang==="en"?"369 Peptide Pen with Case":"369 Peptid-Pen mit Case",description:lang==="en"?"Reusable pen with case and three pen needles. Research Use Only.":"Wiederverwendbarer Pen mit Case und drei Pen-Nadeln. Research Use Only.",image:"https://www.369research.eu/products/peptidpen-case-1.png",url:"https://www.369research.eu/product/forscherpen",brand:{"@type":"Brand",name:"369 Research"}},
    {"@type":"FAQPage","@id":`${url}#faq`,inLanguage:lang,mainEntity:faqContent[lang].map(({q,a})=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))},
  ]};
}
export const jsonLd=(value:unknown)=>JSON.stringify(value).replace(/</g,"\\u003c");
export function sitemapXml() {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pageDefinitions.filter(p=>p.index).map(p=>`<url><loc>${pageUrl(p.path)}</loc>${alternatePages(p.pair).map(a=>`<xhtml:link rel="alternate" hreflang="${a.lang}" href="${pageUrl(a.path)}"/>`).join("")}<xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(alternatePages(p.pair)[0].path)}"/></url>`).join("\n")}\n</urlset>`;
}
