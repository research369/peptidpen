import type {NativeCheckoutRequest} from "./nativeCheckout";

export const CHECKOUT_COUNTRIES=["DE","AT","PL","CH","FR","NL"] as const;
export type CheckoutCountry=typeof CHECKOUT_COUNTRIES[number];
export type DeliveryType="home"|"packstation"|"postfiliale";
export interface CheckoutForm {
  firstName:string; lastName:string; email:string; phone:string;
  street:string; houseNumber:string; zip:string; city:string; country:CheckoutCountry;
  company:string; companyEnabled:boolean; deliveryType:DeliveryType;
  stationNumber:string; dhlPostNumber:string;
  adult:boolean; research:boolean; addressConfirmed:boolean; terms:boolean;
}
export const emptyCheckoutForm:CheckoutForm={firstName:"",lastName:"",email:"",phone:"",street:"",houseNumber:"",zip:"",city:"",country:"DE",company:"",companyEnabled:false,deliveryType:"home",stationNumber:"",dhlPostNumber:"",adult:false,research:false,addressConfirmed:false,terms:false};
export type FormIssue={field:keyof CheckoutForm;code:"required"|"invalid"|"unsupported"|"confirm"};
const text=(value:string)=>value.trim();
const safe=(value:string,max:number)=>value.length<=max&&Array.from(value).every(c=>c.charCodeAt(0)>=32&&c.charCodeAt(0)!==127);
const postcodes:Record<CheckoutCountry,RegExp>={DE:/^\d{5}$/,AT:/^\d{4}$/,PL:/^\d{2}-\d{3}$/,CH:/^\d{4}$/,FR:/^\d{5}$/,NL:/^\d{4}\s?[A-Z]{2}$/i};
/** Local plausibility only. Server validation must run again before any order. */
export function validateCheckoutForm(form:CheckoutForm):FormIssue[] {
  const issues:FormIssue[]=[];
  const check=(field:keyof CheckoutForm,valid:boolean,code:FormIssue["code"]="invalid")=>{if(!valid)issues.push({field,code});};
  for(const field of ["firstName","lastName","city"] as const)check(field,!!text(form[field])&&safe(form[field],160));
  check("email",safe(form.email,254)&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(form.email)));
  check("phone",safe(form.phone,40)&&/^[+\d()\s.-]+$/.test(form.phone)&&form.phone.replace(/\D/g,"").length>=7&&form.phone.replace(/\D/g,"").length<=15);
  check("country",CHECKOUT_COUNTRIES.includes(form.country),"unsupported");
  check("zip",!!postcodes[form.country]?.test(text(form.zip)));
  if(form.deliveryType==="home") {
    check("street",!!text(form.street)&&safe(form.street,180));
    check("houseNumber",!!text(form.houseNumber)&&safe(form.houseNumber,20));
    if(form.companyEnabled)check("company",!!text(form.company)&&safe(form.company,160));
  } else if(form.deliveryType==="packstation"||form.deliveryType==="postfiliale") {
    check("country",form.country==="DE","unsupported");
    check("stationNumber",/^\d{3}$/.test(text(form.stationNumber)));
    check("dhlPostNumber",/^\d{6,12}$/.test(text(form.dhlPostNumber)));
  } else check("deliveryType",false,"unsupported");
  for(const field of ["adult","research","addressConfirmed","terms"] as const)check(field,form[field]===true,"confirm");
  return issues;
}
export function toNativeCustomer(form:CheckoutForm):NativeCheckoutRequest["customer"] {
  if(validateCheckoutForm(form).length)throw Error("CHECKOUT_FORM_INVALID");
  const station=form.deliveryType!=="home";
  return {firstName:text(form.firstName),lastName:text(form.lastName),email:text(form.email),phone:text(form.phone),
    street:station?(form.deliveryType==="packstation"?"Packstation":"Postfiliale"):text(form.street),
    houseNumber:station?text(form.stationNumber):text(form.houseNumber),zip:text(form.zip),city:text(form.city),country:form.country,
    deliveryType:form.deliveryType,...(station?{dhlPostNumber:text(form.dhlPostNumber)}:form.companyEnabled?{company:text(form.company)}:{})};
}

export interface BankTransferPresentation {enabled:boolean;accountCount:number;checkoutLabelDe:string;checkoutLabelEn:string;checkoutHintDe:string;checkoutHintEn:string;}
/** Whitelist public display fields only; never retain accidental bank details. */
export function parseBankTransferPresentation(value:unknown):BankTransferPresentation|null {
  if(!value||typeof value!=="object")return null;
  const p=(value as {presentation?:unknown}).presentation;
  if(!p||typeof p!=="object")return null;
  const v=p as Record<string,unknown>;
  if(v.enabled!==true||!Number.isSafeInteger(v.accountCount)||Number(v.accountCount)<1||Number(v.accountCount)>5)return null;
  const strings=["checkoutLabelDe","checkoutLabelEn","checkoutHintDe","checkoutHintEn"] as const;
  if(strings.some(k=>typeof v[k]!=="string"||!String(v[k]).trim()||!safe(String(v[k]),k.includes("Hint")?320:160)))return null;
  return {enabled:true,accountCount:Number(v.accountCount),checkoutLabelDe:String(v.checkoutLabelDe),checkoutLabelEn:String(v.checkoutLabelEn),checkoutHintDe:String(v.checkoutHintDe),checkoutHintEn:String(v.checkoutHintEn)};
}
