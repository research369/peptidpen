import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildPreviewRequest,parsePricePreview,requestPricePreview} from '../src/lib/pricePreview.ts';

const catalog=[{id:'pen',kind:'pen',name:'Pen',shopProductId:'forscherpen',dosage:'',price:49,stock:3,inStock:true}];
const request=buildPreviewRequest([{id:'pen',quantity:1}],catalog,{firstName:'Test',lastName:'Test',email:'test@example.test',phone:'12345678',street:'Test',houseNumber:'1',zip:'10115',city:'Berlin',country:'DE',deliveryType:'home'},'de');
const result=()=>({currency:'EUR',subtotal:49,discount:0,shipping:8,total:57,items:[{shopProductId:'forscherpen',name:'Pen',quantity:1,price:49}],addressNeedsConfirmation:false,checkoutEnabled:false,expiresAt:new Date(Date.now()+300000).toISOString()});
test('preview request contains references, never caller pricing or order flags',()=>{
  assert.deepEqual(request.items,[{reference:'forscherpen',quantity:1}]);
  assert.deepEqual(Object.keys(request).sort(),['communicationLanguage','customer','items']);
  assert.throws(()=>buildPreviewRequest([{id:'missing',quantity:1}],catalog,request.customer,'de'));
  assert.throws(()=>buildPreviewRequest([{id:'pen',quantity:4}],catalog,request.customer,'de'));
});
test('preview validates totals, exact selection, expiry and no sale permission; strips private fields',()=>{
  const clean=parsePricePreview({...result(),customer:request.customer,iban:'private',orderId:'never'},request);
  assert.equal(clean.total,57);assert.equal(clean.customer,undefined);assert.equal(clean.iban,undefined);assert.equal(clean.orderId,undefined);
  for(const patch of [{total:1},{checkoutEnabled:true},{expiresAt:new Date(0).toISOString()},{subtotal:50},{items:[{...result().items[0],shopProductId:'other'}]},{items:[{...result().items[0],quantity:2}]},{total:57.001}])assert.throws(()=>parsePricePreview({...result(),...patch},request));
});
test('transport is one anonymous POST, no order endpoint or automatic retry',async()=>{
  const original=globalThis.fetch;let calls=0;
  try{
    globalThis.fetch=async(url,options)=>{calls++;assert.equal(url,'https://example.test/api/trpc/order.peptidpenPreview');assert.equal(options.method,'POST');assert.equal(options.credentials,'omit');assert.equal(options.cache,'no-store');assert.deepEqual(JSON.parse(options.body),{json:request});return {ok:true,json:async()=>({result:{data:{json:result()}}})};};
    assert.equal((await requestPricePreview('https://example.test',request)).total,57);assert.equal(calls,1);
    globalThis.fetch=async()=>{calls++;return {ok:false,status:503};};
    await assert.rejects(requestPricePreview('https://example.test',request));assert.equal(calls,2);
  }finally{globalThis.fetch=original;}
});
test('cartridge preview requires matching server tube count and exact approved tier, never inferred gifts or stacked discounts',()=>{
  const cartridgeRequest={...request,items:[{reference:'cartridge-sku',quantity:5}]};
  const quote={...result(),subtotal:400,discount:60,total:348,freeTravelTubeCount:5,discountPercent:15,items:[{shopProductId:'cartridge-sku',name:'369 Plug&Play Patrone',price:80,quantity:5}]};
  assert.equal(parsePricePreview(quote,cartridgeRequest,Date.now(),5).freeTravelTubeCount,5);
  for(const patch of [{freeTravelTubeCount:4},{freeTravelTubeCount:6},{freeTravelTubeCount:1.5},{discountPercent:20},{discount:80,total:328},{freeTravelTubeCount:undefined,discountPercent:undefined}])assert.throws(()=>parsePricePreview({...quote,...patch},cartridgeRequest,Date.now(),5));
  assert.throws(()=>parsePricePreview(quote,cartridgeRequest,Date.now(),0));
  assert.equal(parsePricePreview(result(),request,Date.now(),0).freeTravelTubeCount,undefined);
});
