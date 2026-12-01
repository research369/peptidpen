import type { ShopProduct } from "./api";

export interface WawiSelection {
  id: string;
  kind: "cartridge" | "pen";
  name: string;
  shopProductId: string;
  articleId?: number;
  sku?: string;
  dosage: string;
  price: number;
  stock: number;
  inStock: boolean;
}
const normalized = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
/** Explicit product-form category only. Never infer cartridges from eligibility,
 * peptide names, descriptions, preparation flags or a negative exclusion list.
 * The public feed currently has no cartridge category; that means an empty list.
 */
export function isWawiCartridge(product: Pick<ShopProduct, "category" | "categories">): boolean {
  return [product.category, ...(product.categories ?? [])].filter(Boolean).some(category =>
    /^(369)?plug(and)?playpatrone(n)?$/.test(normalized(category)));
}
export function toWawiSelections(products: ShopProduct[], pen: ShopProduct | null): WawiSelection[] {
  const result: WawiSelection[] = [];
  const add = (product: ShopProduct, kind: WawiSelection["kind"]) => {
    const variants = product.variants?.filter(v => !v.hidden) ?? [];
    if (variants.length) {
      for (const variant of variants) {
        // An exact SKU or inventory article prevents a vague family selection.
        const reference = variant.sku || variant.articleId?.toString();
        if (!reference || !Number.isFinite(variant.price) || variant.price <= 0) continue;
        result.push({id:`wawi:${product.shopProductId}:${reference}`,kind,
          name:`${product.name} · ${variant.label || variant.dosage || reference}`,
          shopProductId:product.shopProductId,articleId:variant.articleId,sku:variant.sku,
          dosage:variant.dosage || variant.label || "",price:variant.price,
          stock:variant.stock ?? 0,inStock:variant.inStock===true && (variant.stock ?? 0)>0});
      }
    } else if (Number.isFinite(product.price) && product.price > 0) {
      result.push({id:`wawi:${product.shopProductId}`,kind,name:product.name,
        shopProductId:product.shopProductId,articleId:product.masterArticleId,
        dosage:"",price:product.price,stock:product.stock,
        inStock:product.inStock===true && product.stock>0});
    }
  };
  for (const product of products) if (product.shopProductId && isWawiCartridge(product)) add(product,"cartridge");
  if (pen?.shopProductId === "forscherpen") add(pen,"pen");
  return result;
}
