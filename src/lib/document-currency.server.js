import {divRound,fmt,scaled} from "./money.server.js";

export function documentCurrency(input) {
  if (!input.currency || input.currency==="TRY") return {};
  if (!["USD","EUR","GBP"].includes(input.currency)) throw new Error("Desteklenmeyen belge para birimi.");
  const rate=scaled(input.exchange_rate,6);
  if (rate<=0n || !input.exchange_rate_date || !input.exchange_rate_reference?.trim()) {
    throw new Error("Döviz için kur, kur tarihi ve kaynak referansı gerekli.");
  }
  return {currency:input.currency,exchange_rate:fmt(rate,6),exchange_rate_date:input.exchange_rate_date,
    exchange_rate_reference:input.exchange_rate_reference.trim()};
}

export function confirmDocumentCurrency(order,rate,eventDate) {
  if (!order.currency) return {};
  const currency=documentCurrency({...rate,currency:order.currency});
  if (currency.exchange_rate_date!==eventDate) throw new Error("Fatura kur tarihi işlem tarihiyle aynı olmalı.");
  return currency;
}

export function convertDocumentAmount(cents,currency) {
  return currency.currency?divRound(cents*scaled(currency.exchange_rate,6),1000000n):cents;
}

export function currencyLine(line,amount,currency,unitField) {
  if (!currency.currency) return line;
  const net=convertDocumentAmount(amount.net,currency);
  const vat=convertDocumentAmount(amount.vat,currency);
  return {...line,["foreign_"+unitField]:line[unitField],
    [unitField]:fmt(convertDocumentAmount(scaled(line[unitField],unitField==="unit_cost"?6:2),currency),unitField==="unit_cost"?6:2),
    foreign_net:fmt(amount.net),foreign_vat:fmt(amount.vat),foreign_gross:fmt(amount.net+amount.vat),
    line_net:fmt(net),line_vat:fmt(vat),line_gross:fmt(net+vat)};
}

export function billCurrencyLine(line,currency,unitField) {
  if (!currency.currency) return line;
  return currencyLine({...line,[unitField]:line["foreign_"+unitField]},{
    net:scaled(line.foreign_net,2),vat:scaled(line.foreign_vat,2),
  },currency,unitField);
}

export function currencyTotals(lines,currency) {
  if (!currency.currency) return {};
  const sum=key=>fmt(lines.reduce((total,line)=>total+scaled(line[key],2),0n));
  return {...currency,total_net:sum("line_net"),total_vat:sum("line_vat"),total_gross:sum("line_gross"),
    foreign_net:sum("foreign_net"),foreign_vat:sum("foreign_vat"),foreign_gross:sum("foreign_gross")};
}
