import { buildNativeOrderLines, type NativeCheckoutRequest } from "./nativeCheckout";
import type { WawiSelection } from "./wawiCatalog";

export interface PricePreview {
  currency:"EUR"; subtotal:number; discount:number; shipping:number; total:number;
  items:Array<{shopProductId:string;name:string;dosage?:string;quantity:number;price:number}>;
  addressNeedsConfirmation:boolean; checkoutEnabled:false; expiresAt:string;
}
export function buildPreviewRequest(items:Array<{id:string;quantity:number}>,catalog:WawiSelection[],customer:NativeCheckoutRequest["customer"],communicationLanguage:"de"|"en") {
  const lines=buildNativeOrderLines(items,catalog);
  if(lines.length>30||lines.some(line=>line.quantity>99))throw Error("PREVIEW_SELECTION_LIMIT");
  return {communicationLanguage,items:lines.map(line=>({reference:line.shopProductId,quantity:line.quantity})),customer};
}
type PreviewRequest=ReturnType<typeof buildPreviewRequest>;
export function parsePricePreview(value:unknown,request:PreviewRequest,now=Date.now()):PricePreview {
  if(!value||typeof value!=="object")throw Error("INVALID_PRICE_PREVIEW");
  const v=value as PricePreview;
  const money=(n:unknown)=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&Number.isSafeInteger(Math.round(n*100))&&Math.abs(n*100-Math.round(n*100))<0.00001;
  const expiry=Date.parse(v.expiresAt);
  if(v.currency!=="EUR"||v.checkoutEnabled!==false||typeof v.addressNeedsConfirmation!=="boolean"
    ||![v.subtotal,v.discount,v.shipping,v.total].every(money)||v.discount>v.subtotal
    ||Math.round(v.total*100)!==Math.round(v.subtotal*100)-Math.round(v.discount*100)+Math.round(v.shipping*100)
    ||!Number.isFinite(expiry)||expiry<=now||expiry>now+6*60*1000||!Array.isArray(v.items)||v.items.length!==request.items.length)throw Error("INVALID_PRICE_PREVIEW");
  const seen=new Set<string>();
  const items=v.items.map(line=>{
    const expected=request.items.find(item=>item.reference===line.shopProductId);
    if(!expected||seen.has(line.shopProductId)||line.quantity!==expected.quantity||!money(line.price)||line.price<=0||typeof line.name!=="string"||!line.name.trim()||(line.dosage!==undefined&&typeof line.dosage!=="string"))throw Error("PRICE_PREVIEW_SELECTION_MISMATCH");
    seen.add(line.shopProductId);
    return {shopProductId:line.shopProductId,name:line.name,quantity:line.quantity,price:line.price,...(line.dosage!==undefined?{dosage:line.dosage}:{})};
  });
  if(Math.round(items.reduce((sum,line)=>sum+line.price*line.quantity,0)*100)!==Math.round(v.subtotal*100))throw Error("PRICE_PREVIEW_SUBTOTAL_MISMATCH");
  return {currency:"EUR",subtotal:v.subtotal,discount:v.discount,shipping:v.shipping,total:v.total,items,addressNeedsConfirmation:v.addressNeedsConfirmation,checkoutEnabled:false,expiresAt:v.expiresAt};
}
/** Explicit user action only. No orders, retry, credentials, URL PII or storage. */
export async function requestPricePreview(baseUrl:string,input:PreviewRequest):Promise<PricePreview> {
  const response=await fetch(`${baseUrl}/api/trpc/order.peptidpenPreview`,{method:"POST",credentials:"omit",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify({json:input}),signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error("PRICE_PREVIEW_UNAVAILABLE");
  const payload=await response.json();
  if(payload.error||!payload.result)throw Error("PRICE_PREVIEW_UNAVAILABLE");
  return parsePricePreview(payload.result.data?.json??payload.result.data,input);
}
