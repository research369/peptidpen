import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getCheckoutIntent,submitNativeCheckout,checkoutPayloadIntent,buildNativeOrderLines} from '../src/lib/nativeCheckout.ts';

// Synthetic fixture only; never sent to the live service.
const request={orderSource:'shop',storeKey:'369research',communicationLanguage:'de',items:[],customer:{firstName:'Test',lastName:'Fixture',email:'test@example.test',phone:'test',street:'Fixture',houseNumber:'1',zip:'00000',city:'Fixture',country:'DE',deliveryType:'home'},subtotal:49,discount:0,shipping:8,shippingCountry:'de',total:57,paymentMethod:'SEPA',date:'2026-11-29T00:00:00.000Z'};
const storage=()=>{const values=new Map();return {getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value),values};};
test('native lines retain WaWi SKU/price without legacy preparation surcharge or fabricated gift rows',()=>{
  const catalog=[{id:'wawi:test:SKU-5',name:'369 Plug&Play Patrone 5 mg',shopProductId:'test',sku:'SKU-5',dosage:'5 mg',price:82,stock:4,inStock:true,kind:'cartridge'}];
  const lines=buildNativeOrderLines([{id:catalog[0].id,quantity:2}],catalog);
  assert.equal(lines.length,1);assert.equal(lines[0].price,82);assert.equal(lines[0].shopProductId,'SKU-5');assert.equal(lines[0].isPlugPlay,false);
  assert.throws(()=>buildNativeOrderLines([{id:catalog[0].id,quantity:5}],catalog));
  assert.throws(()=>buildNativeOrderLines([{id:'unverified',quantity:1}],catalog));
});
test('mainshop intent ignores transient date and stores no customer data',async()=>{
  const store=storage();const first=await getCheckoutIntent(request,store);
  const second=await getCheckoutIntent({...request,date:'2026-11-29T01:00:00.000Z'},store);
  assert.deepEqual(first,second);
  assert.match(first.key,/^[a-f0-9]{64}$/);
  assert.ok(!JSON.stringify([...store.values]).includes('example.test'));
  assert.equal(checkoutPayloadIntent(request),checkoutPayloadIntent({...request,date:'later',checkoutIdempotencyKey:'ignored'}));
});
test('server receipt is authoritative and no status lookup follows a successful order',async()=>{
  const intent=await getCheckoutIntent(request,storage());
  const result=await submitNativeCheckout(request,intent,{create:async input=>{assert.equal(input.checkoutIdempotencyKey,intent.key);return {success:true,orderId:'fixture-id',total:55};},status:async()=>{throw Error('must not run');}});
  assert.equal(result.total,55);
});
test('unknown result never creates a new order or retries without committed status',async()=>{
  let creates=0;const intent=await getCheckoutIntent(request,storage());
  await assert.rejects(submitNativeCheckout(request,intent,{create:async()=>{creates++;throw Error('network');},status:async()=>({state:'not_found'})}));
  assert.equal(creates,1);
});
test('committed native order recovers only the same intent receipt',async()=>{
  const calls=[];const intent=await getCheckoutIntent(request,storage());
  const result=await submitNativeCheckout(request,intent,{create:async input=>{calls.push(input);if(calls.length===1)throw Error('network');return {success:true,orderId:'fixture-id'};},status:async()=>({state:'committed',orderId:'fixture-id'})});
  assert.deepEqual(calls[0],calls[1]);assert.equal(result.orderId,'fixture-id');
});
