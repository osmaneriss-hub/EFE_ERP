export function paymentDefault(party){
 if(party.default_payment_method==='card'&&party.allow_tl_card!==false)return 'credit_card';
 if(party.default_payment_method==='bank_transfer'&&party.allow_tl_bank_transfer!==false)return 'transfer';
 return '';
}
export async function deliveryChoices(store,party){
 const rows=(await store.entities.PartyAddress.filter({party_id:party.id})).filter(r=>r.party_id===party.id&&r.is_active===true&&r.address_type==='delivery'&&typeof r.address==='string'&&r.address.trim());
 const choices=rows.map(({id,label,address,city,district,is_default})=>({id,label:label??'',address,city:city??'',district:district??'',is_default:is_default===true}));
 const defaults=choices.filter(r=>r.is_default);
 return {rows:choices,default_id:defaults.length===1?defaults[0].id:'',payment_type:paymentDefault(party)};
}
export async function deliverySnapshot(store,party,id){
 if(!id)return {delivery_address_id:'',delivery_address_text:''};
 const {rows}=await deliveryChoices(store,party),row=rows.find(r=>r.id===id);
 if(!row)throw Error('Etkin müşteriye ait sevkiyat adresi gerekli.');
 return {delivery_address_id:row.id,delivery_address_text:[row.address,row.district,row.city].filter(Boolean).join(', ')};
}
