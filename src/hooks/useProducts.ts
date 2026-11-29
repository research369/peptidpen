import { useState, useEffect } from "react";
import { fetchPlugPlayProducts, fetchPenProduct } from "../lib/api";
import { toWawiSelections } from "../lib/wawiCatalog";
import { registerWawiSelections } from "../lib/previewCart";

async function fetchCatalog() {
  const [products, penProduct] = await Promise.all([fetchPlugPlayProducts(),fetchPenProduct()]);
  const selections = toWawiSelections(products,penProduct);
  registerWawiSelections(selections);
  return { products,penProduct,selections };
}
let request: ReturnType<typeof fetchCatalog> | null = null;
let loadedAt = 0;
function loadCatalog() {
  if (!request || Date.now()-loadedAt>60_000) {
    loadedAt=Date.now();
    request=fetchCatalog().catch(error=>{request=null;throw error;});
  }
  return request;
}
export function useProducts() {
  const [catalog,setCatalog] = useState<Awaited<ReturnType<typeof fetchCatalog>>>({products:[],penProduct:null,selections:[]});
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState<string|null>(null);
  useEffect(()=>{
    let active=true;
    loadCatalog().then(result=>{if(active){setCatalog(result);setLoading(false);}})
      .catch(()=>{if(active){setError("Die Produktauswahl ist gerade nicht erreichbar. Bitte lade die Seite erneut.");setLoading(false);}});
    return ()=>{active=false;};
  },[]);
  return {...catalog,loading,error};
}
