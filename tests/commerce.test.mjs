import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartridgeDiscountPercent } from '../src/lib/commerceRules.ts';
import { normalizePreviewCart, freeTravelTubeCount } from '../src/lib/previewCart.ts';
import { cartridgePreviewCatalog } from '../src/lib/cartridgePreviewCatalog.ts';
import { isWawiCartridge,toWawiSelections } from '../src/lib/wawiCatalog.ts';

const selection={id:'wawi:cartridge-test:SKU-5',name:'WaWi Patrone 5 mg',kind:'cartridge',price:70,stock:10,inStock:true};
const pen={id:'wawi:forscherpen',name:'Peptidpen mit Case',kind:'pen',price:49,stock:10,inStock:true};

test('discount boundaries match approved tiers', () => {
  for (const [quantity, percent] of [[0,0],[4,0],[5,15],[9,15],[10,20],[19,20],[20,25],[39,25],[40,35],[99,35],[-1,0],[1.5,0]]) {
    assert.equal(cartridgeDiscountPercent(quantity), percent);
  }
});
test('catalog contains unique preview-only identifiers and excludes retired products', () => {
  const ids = cartridgePreviewCatalog.map(item => item.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every(id => id.startsWith('preview-cartridge-')));
  for (const id of ['preview-cartridge-ahk-cu','preview-cartridge-slu-pp-332','preview-cartridge-nexus-iv']) assert.ok(!ids.includes(id));
});
test('cart normalizes names, rejects unknown/invalid rows and merges duplicate rows', () => {
  const id = selection.id;
  const rows = normalizePreviewCart([{id,name:'forged',quantity:2},{id,quantity:3},{id:'unknown',quantity:2},{id,quantity:-1},{id,quantity:1.5},{id,quantity:Infinity}],[selection]);
  assert.deepEqual(rows, [{ id, name:selection.name, quantity:5 }]);
  assert.deepEqual(normalizePreviewCart(null,[selection]), []);
  assert.equal(normalizePreviewCart([{id,quantity:1000}],[selection])[0].quantity,99);
});
test('gift tube quantity excludes pen and separately purchased tubes', () => {
  const id = selection.id;
  const rows = normalizePreviewCart([{id,quantity:3},{id:pen.id,quantity:1},{id:'preview-travel-tube',quantity:2}],[selection,pen]);
  assert.equal(freeTravelTubeCount(rows,[selection,pen]),3);
  assert.equal(freeTravelTubeCount([]),0);
});
test('only explicit WaWi product-form categories qualify, never general peptides or names',()=>{
  assert.equal(isWawiCartridge({category:'Plug&Play Patronen',categories:[]}),true);
  assert.equal(isWawiCartridge({category:'Peptide',categories:['369 Plug&Play Patrone']}),true);
  assert.equal(isWawiCartridge({name:'Plug&Play eligible peptide',category:'Vials',categories:['Metabolisch & Körperkomposition'],isPlugPlayEligible:true}),false);
  assert.equal(isWawiCartridge({category:'Plug&Play System',categories:[]}),false);
});
test('exact variant references and central prices are preserved without surcharges',()=>{
  const product={id:'test',shopProductId:'test',name:'Patrone',category:'Plug&Play Patronen',categories:[],price:1,stock:100,inStock:true,
    variants:[{label:'5 mg',dosage:'5 mg',sku:'SKU-5',articleId:321,price:82,stock:4,inStock:true},{label:'hidden',sku:'HIDDEN',hidden:true,price:1,stock:1,inStock:true}]};
  const result=toWawiSelections([product,{...product,id:'vial',shopProductId:'vial',category:'Vials'}],{id:'forscherpen',shopProductId:'forscherpen',name:pen.name,price:49,stock:10,inStock:true});
  assert.equal(result.length,2);
  assert.equal(result[0].price,82);
  assert.equal(result[0].articleId,321);
  assert.equal(result[0].sku,'SKU-5');
  assert.equal(result[1].price,49);
  assert.deepEqual(normalizePreviewCart([{id:'preview-cartridge-test',quantity:1}],result),[]);
});
test('approved blends have exact component totals and ratios', () => {
  for (const [id,total] of [['nexus-iv-25mg',25],['nexus-v-12-5mg',12.5],['nexus-v-25mg',25],['mitobolic-120',120]]) {
    const product = cartridgePreviewCatalog.find(item=>item.id===`preview-cartridge-${id}`);
    assert.ok(product?.composition);
    const amounts = [...product.composition.matchAll(/(\d+(?:,\d+)?) mg/g)].map(match=>Number(match[1].replace(',','.')));
    assert.equal(amounts.reduce((a,b)=>a+b,0),total);
    if(id.startsWith('nexus')) assert.equal(amounts[0]/amounts[1],4);
  }
});
