import type { WawiSelection } from "./wawiCatalog";
export type PreviewCartItem = { id:string; name:string; quantity:number };
export const TRAVEL_TUBE_UNIT_PRICE = 5; // Owner-approved extra-tube information, not a saleable SKU.
const KEY = "peptidpen_wawi_selection_v2";
let catalog: WawiSelection[] | null = null;
export function registerWawiSelections(items: WawiSelection[]) {
  catalog=items;
  if(typeof window!=="undefined") window.dispatchEvent(new Event("peptidpen-cart-updated"));
}
export function normalizePreviewCart(raw: unknown, source: WawiSelection[] | null = catalog): PreviewCartItem[] {
  if(!Array.isArray(raw)) return [];
  const references=new Map<string,number>();
  for(const item of raw) {
    if(typeof item?.id!=="string" || !item.id.startsWith("wawi:") || !Number.isSafeInteger(item.quantity) || item.quantity<=0) continue;
    if(source && !source.some(product=>product.id===item.id)) continue;
    references.set(item.id,Math.min(99,(references.get(item.id)??0)+item.quantity));
  }
  return [...references].map(([id,quantity])=>({id,quantity,name:source?.find(item=>item.id===id)?.name ?? "Produktauswahl wird geprüft"}));
}
export function readPreviewCart() {
  try{return normalizePreviewCart(JSON.parse(localStorage.getItem(KEY)||"[]"));}catch{return [];}
}
export function setPreviewCart(items:PreviewCartItem[]):boolean {
  try {localStorage.setItem(KEY,JSON.stringify(normalizePreviewCart(items).map(({id,quantity})=>({id,quantity}))));}
  catch {window.dispatchEvent(new Event("peptidpen-cart-storage-error"));return false;}
  window.dispatchEvent(new Event("peptidpen-cart-updated"));return true;
}
export function addPreviewItem(id:string,_name:string):boolean {
  const product=catalog?.find(item=>item.id===id);
  if(!product?.inStock) return false;
  const items=readPreviewCart();const item=items.find(item=>item.id===id);
  if(item) item.quantity=Math.min(item.quantity+1,99,product.stock);
  else items.push({id,name:product.name,quantity:1});
  return setPreviewCart(items);
}
export function freeTravelTubeCount(items:PreviewCartItem[],source:WawiSelection[]=catalog??[]) {
  return items.reduce((sum,item)=>sum+(source.some(p=>p.id===item.id&&p.kind==="cartridge")?item.quantity:0),0);
}
