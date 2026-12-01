/** Adapter for the existing mainshop contract. No separate order database,
 * stock mutation, bank account fallback, mail sender or payment processor.
 * The preview UI does not call this until its release gates pass.
 */
import type { WawiSelection } from "./wawiCatalog";
export function buildNativeOrderLines(items:Array<{id:string;quantity:number}>,catalog:WawiSelection[]):NativeCheckoutRequest["items"] {
  if(items.length===0)throw Error("EMPTY_SELECTION");
  const seen=new Set<string>();
  return items.map(item=>{
    const product=catalog.find(product=>product.id===item.id);
    if(seen.has(item.id))throw Error("DUPLICATE_SELECTION");
    seen.add(item.id);
    if(!product||!product.inStock||!Number.isSafeInteger(item.quantity)||item.quantity<1||!Number.isSafeInteger(product.stock)||item.quantity>product.stock
      ||!Number.isFinite(product.price)||product.price<=0||!product.shopProductId?.trim()
      ||(product.dosage&&!product.sku))throw Error("SELECTION_UNAVAILABLE");
    return {name:product.name,dosage:product.dosage,variant:product.dosage,price:product.price,quantity:item.quantity,
      type:product.kind==="pen"?"accessory":"peptide",shopProductId:product.sku||product.shopProductId,
      // A separately priced WaWi cartridge is NOT the legacy +15 preparation option.
      isPlugPlay:false,isNasalSpray:false,isNasalDiySet:false};
  });
}
export interface NativeCheckoutRequest {
  orderSource:"shop";
  storeKey:"369research";
  communicationLanguage:"de"|"en";
  items:Array<{name:string;dosage:string;variant:string;price:number;quantity:number;type:string;shopProductId:string;isPlugPlay:boolean;isNasalSpray:boolean;isNasalDiySet:boolean}>;
  customer:{firstName:string;lastName:string;email:string;phone:string;street:string;houseNumber:string;zip:string;city:string;country:string;company?:string;deliveryType:"home"|"packstation"|"postfiliale";dhlPostNumber?:string};
  subtotal:number;discount:number;discountCode:null;shipping:number;shippingCountry:string;total:number;
  paymentMethod:"SEPA";
  date:string;
}
export interface NativeReceipt {
  success:boolean;orderId:string;subtotal?:number;discount?:number;shipping?:number;total?:number;
  orderSnapshot?:Record<string,unknown>;
  paymentInstructions?:{accountCount:number;accounts:Array<{id:string;labelDe:string;labelEn:string;accountHolder:string;iban:string;bic:string;bankAddress?:string}>}|null;
}
export type CheckoutIntent={key:string;fingerprint:string;date:string};
const INTENT_KEY="369-checkout-intent-v1";

// Same canonical representation/defaults as the current mainshop's checkoutIntent.ts.
export function canonicalCheckoutValue(value:unknown):string {
  if(Array.isArray(value)) return "["+value.map(canonicalCheckoutValue).join(",")+"]";
  if(value&&typeof value==="object") {
    const object=value as Record<string,unknown>;
    return "{"+Object.keys(object).filter(key=>object[key]!==undefined).sort().map(key=>JSON.stringify(key)+":"+canonicalCheckoutValue(object[key])).join(",")+"}";
  }
  return JSON.stringify(value) as string;
}
export function checkoutPayloadIntent(input:Record<string,unknown>) {
  const intent=Object.fromEntries(Object.entries(input).filter(([key])=>!["checkoutIdempotencyKey","orderId","date","customerDataChangeConfirmationToken","kwkCreditToken"].includes(key)));
  return canonicalCheckoutValue({orderSource:"shop",storeKey:"369research",communicationLanguage:"de",...intent,
    customer:{deliveryType:"home",...(intent.customer as Record<string,unknown>)}});
}
export async function getCheckoutIntent(input:NativeCheckoutRequest,storage:Pick<Storage,"getItem"|"setItem">=sessionStorage):Promise<CheckoutIntent> {
  const signature=checkoutPayloadIntent(input as unknown as Record<string,unknown>);
  const fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(signature))),value=>value.toString(16).padStart(2,"0")).join("");
  try {const prior=JSON.parse(storage.getItem(INTENT_KEY)||"null");
    if(prior?.fingerprint===fingerprint&&/^[a-f0-9]{64}$/.test(prior?.key)&&typeof prior.date==="string")return prior;
  }catch{/* Corrupt evidence is never an order key. */}
  const key=Array.from(crypto.getRandomValues(new Uint8Array(32)),value=>value.toString(16).padStart(2,"0")).join("");
  const intent={key,fingerprint,date:input.date};
  storage.setItem(INTENT_KEY,JSON.stringify(intent)); // No contact/address data.
  return intent;
}
export interface NativeOrderTransport {
  create:(input:NativeCheckoutRequest&{checkoutIdempotencyKey:string})=>Promise<NativeReceipt>;
  status:(input:{checkoutIdempotencyKey:string;payloadFingerprint:string})=>Promise<{state:"committed"|"not_found";orderId?:string}>;
}
export async function submitNativeCheckout(request:NativeCheckoutRequest,intent:CheckoutIntent,transport:NativeOrderTransport):Promise<NativeReceipt> {
  const input={...request,date:intent.date,checkoutIdempotencyKey:intent.key};
  let receipt:NativeReceipt;
  try {receipt=await transport.create(input);}
  catch(error) {
    const status=await transport.status({checkoutIdempotencyKey:intent.key,payloadFingerprint:intent.fingerprint}).catch(()=>null);
    if(status?.state!=="committed") throw error;
    // Native receipt recovery only: same key/payload, never a new order intent.
    receipt=await transport.create(input);
    if(status.orderId&&receipt.orderId!==status.orderId)throw Error("ORDER_RECEIPT_MISMATCH");
  }
  if(!receipt.success||!receipt.orderId)throw Error("ORDER_NOT_CONFIRMED");
  return receipt;
}
