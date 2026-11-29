import type { ReactNode } from "react";
import { addPreviewItem, readPreviewCart } from "../lib/previewCart";
import { getCheckoutUrl } from "../lib/config";
import { useProducts } from "../hooks/useProducts";

export default function PenSelectionLink({ children, className }: { children: ReactNode; className?: string }) {
  const {selections}=useProducts();
  const pen=selections.find(item=>item.kind==="pen");
  return <a href={getCheckoutUrl()} aria-disabled={!pen?.inStock} className={className} onClick={(event) => {
    if (!pen?.inStock || (!readPreviewCart().some(item => item.id === pen.id) && !addPreviewItem(pen.id, pen.name))) event.preventDefault();
  }}>{children}</a>;
}
