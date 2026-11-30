import { config } from "./config";
import { publicTrpcQuery } from "./publicTrpc";
import type { NativeOrderTransport,NativeReceipt } from "./nativeCheckout";

/** Same public endpoints as the current shop. Never call WaWi admin mutations. */
export const nativeOrderApi:NativeOrderTransport={
  create:async(input)=>{
    const response=await fetch(`${config.apiBaseUrl}/api/trpc/order.create`,{
      method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({json:input}),signal:AbortSignal.timeout(20000),
    });
    if(!response.ok)throw Error(`ORDER_SERVICE_${response.status}`);
    const payload=await response.json();
    if(payload.error||!payload.result)throw Error("ORDER_SERVICE_ERROR");
    return (payload.result.data?.json??payload.result.data) as NativeReceipt;
  },
  status:(input)=>publicTrpcQuery(config.apiBaseUrl,"order.checkoutStatus",input),
};
