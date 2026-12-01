import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyCheckoutForm,validateCheckoutForm,toNativeCustomer,parseBankTransferPresentation} from '../src/lib/checkoutForm.ts';
import {buildNativeOrderLines} from '../src/lib/nativeCheckout.ts';

const valid={...emptyCheckoutForm,firstName:' Synthetic ',lastName:'Fixture',email:'fixture@example.invalid',phone:'+49 123 456789',street:'Fixture Street',houseNumber:'1a',zip:'10115',city:'Berlin',adult:true,research:true,addressConfirmed:true,terms:true};
test('valid international names and native customer contract preserve entered facts without persisting them',()=>{
  const f={...valid,firstName:' Élodie ',lastName:'O’Connor'};assert.deepEqual(validateCheckoutForm(f),[]);
  const c=toNativeCustomer(f);assert.equal(c.firstName,'Élodie');assert.equal(c.lastName,'O’Connor');assert.equal(c.deliveryType,'home');assert(!('adult' in c));assert(!('dhlPostNumber' in c));assert.equal(f.firstName,' Élodie ');
});
test('empty, malformed and oversized contact data cannot reach native request preparation',()=>{
  for(const patch of [{email:'not-email'},{phone:'123'},{firstName:''},{lastName:'x'.repeat(161)},{city:'bad\ncontrol'}]) {
    assert(validateCheckoutForm({...valid,...patch}).length);assert.throws(()=>toNativeCustomer({...valid,...patch}),/FORM_INVALID/);
  }
});
test('local postcode plausibility checks all displayed destinations, unsupported countries fail closed',()=>{
  for(const [country,zip]of [['DE','10115'],['AT','1010'],['PL','00-682'],['CH','8001'],['FR','75001'],['NL','1012 AB']])assert.equal(validateCheckoutForm({...valid,country,zip}).length,0);
  for(const [country,zip]of [['DE','1234'],['CH','12345'],['PL','00682'],['NL','1234'],['ZZ','12345']])assert(validateCheckoutForm({...valid,country,zip}).some(i=>i.field==='zip'||i.field==='country'));
});
test('DHL delivery maps station to native street/number, requires Postnummer and Germany, ignores stale home/company data',()=>{
  for(const deliveryType of ['packstation','postfiliale']) {
    const f={...valid,deliveryType,stationNumber:'123',dhlPostNumber:'123456789',companyEnabled:true,company:'Old company'};
    const c=toNativeCustomer(f);assert.equal(c.street,deliveryType==='packstation'?'Packstation':'Postfiliale');assert.equal(c.houseNumber,'123');assert.equal(c.dhlPostNumber,'123456789');assert(!('company' in c));
    assert(validateCheckoutForm({...f,country:'AT',zip:'1010'}).length);assert(validateCheckoutForm({...f,dhlPostNumber:''}).length);assert(validateCheckoutForm({...f,stationNumber:'A12'}).length);
  }
});
test('each explicit confirmation is required; company is sent only when enabled',()=>{
  for(const key of ['adult','research','addressConfirmed','terms'])assert(validateCheckoutForm({...valid,[key]:false}).some(i=>i.field===key));
  assert(!('company' in toNativeCustomer({...valid,company:'stale'})));
  assert.equal(toNativeCustomer({...valid,companyEnabled:true,company:' Lab '}).company,'Lab');
  assert(validateCheckoutForm({...valid,companyEnabled:true}).some(i=>i.field==='company'));
});
test('bank presentation is read from the public contract, unsupported/disabled data fails closed and bank details are never retained',()=>{
  const p={enabled:true,accountCount:1,checkoutLabelDe:'SEPA',checkoutLabelEn:'SEPA',checkoutHintDe:'Nach Bestellung',checkoutHintEn:'After ordering'};
  assert.deepEqual(parseBankTransferPresentation({presentation:{...p,iban:'not-public',accounts:[{iban:'not-public'}]}}),p);
  for(const value of [null,{}, {presentation:{...p,enabled:false}},{presentation:{...p,checkoutLabelEn:''}},{presentation:{...p,accountCount:0}}])assert.equal(parseBankTransferPresentation(value),null);
});
test('native lines reject duplicate cumulative stock requests, NaN prices and ambiguous SKU-less variants',()=>{
  const p={id:'test',kind:'cartridge',name:'Fixture',shopProductId:'fixture',sku:'SKU-10',dosage:'10 mg',price:50,stock:3,inStock:true};
  assert.throws(()=>buildNativeOrderLines([{id:'test',quantity:2},{id:'test',quantity:2}],[p]),/DUPLICATE/);
  for(const patch of [{price:NaN},{price:0},{sku:undefined},{stock:2.5}])assert.throws(()=>buildNativeOrderLines([{id:'test',quantity:1}],[{...p,...patch}]));
});
