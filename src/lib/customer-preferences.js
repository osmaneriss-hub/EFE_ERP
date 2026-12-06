export const customerCurrencies=["TRY","USD","EUR","GBP"];
export const collectionMethods=["cash","bank_transfer","card"];
export function validateCustomerPreferences(data){
  if(data.default_currency!=null&&data.default_currency!==""&&!customerCurrencies.includes(data.default_currency))throw new Error("Geçersiz varsayılan döviz.");
  if(data.default_payment_method!=null&&data.default_payment_method!==""&&!collectionMethods.includes(data.default_payment_method))throw new Error("Geçersiz varsayılan tahsilat yöntemi.");
  if(data.default_discount_rate!=null&&(typeof data.default_discount_rate!=="number"||!Number.isFinite(data.default_discount_rate)||data.default_discount_rate<0||data.default_discount_rate>30))throw new Error("Standart iskonto %0–30 arasında olmalıdır.");
}
export function customerPreferences(party){
  const discount=party?.default_discount_rate;
  return {
    currency:customerCurrencies.includes(party?.default_currency)?party.default_currency:"TRY",
    method:collectionMethods.includes(party?.default_payment_method)?party.default_payment_method:"cash",
    discount:typeof discount==="number"&&Number.isFinite(discount)&&discount>=0&&discount<=30?discount:0,
  };
}
export function resolveOrderDiscount(line,party){
  if(line.discount_rate!=null)return line.discount_rate;
  if(line.price_rule_id)throw new Error("Liste fiyatı için iskonto açıkça belirtilmelidir.");
  return customerPreferences(party).discount;
}
