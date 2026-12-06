export const bankKind='bank_definition';
const eligible=r=>['bank','pos'].includes(r.kind);
const activeBank=r=>r.kind===bankKind&&r.is_active===true;
const brief=({id,code,name})=>({id,code,name});
function admin(user){if(user?.role!=='admin'||!user.company_id)throw Error('Yetki gerekli.');}
export async function bankMasterRows(store,user){
 admin(user);
 const banks=(await store.entities.CatalogDefinition.filter({kind:bankKind})).filter(r=>r.kind===bankKind).map(r=>({...brief(r),is_active:r.is_active===true}));
 const accounts=(await store.entities.CashAccount.filter()).filter(eligible).map(r=>({...brief(r),kind:r.kind,currency:r.currency??'TRY',is_active:r.is_active===true,bank_id:r.bank_id??''}));
 return {banks,accounts};
}
export async function bankLink(store,user,{account_id,bank_id,expected_bank_id}){
 admin(user);
 const accounts=store.entities.CashAccount,r=await accounts.get(account_id);
 if(!eligible(r)||r.is_active!==true)throw Error('Etkin banka veya POS hesabı gerekli.');
 if((r.bank_id??'')!==expected_bank_id)throw Error('Hesap bağlantısı değişmiş; yenileyin.');
 if(bank_id){const bank=await store.entities.CatalogDefinition.get(bank_id);if(!activeBank(bank))throw Error('Etkin banka tanımı gerekli.');}
 if((r.bank_id??'')===bank_id)return brief(r);
 return brief(await accounts.update(r.id,{bank_id}));
}
export async function bankSnapshot(store,input){
 const blank={bank_id:'',bank_code:'',bank_name:''};
 const allowed=['transfer','dbs','credit_card'].includes(input.payment_type);
 if(input.bank_id&&!allowed)throw Error('Ödeme tipi banka seçimine uygun değil.');
 const account=input.payment_account_id?await store.entities.CashAccount.get(input.payment_account_id):null;
 if(account&&(account.bank_id??'')!==(input.bank_id??''))throw Error('Hesap seçilen bankaya ait değil.');
 if(!input.bank_id)return blank;
 const bank=await store.entities.CatalogDefinition.get(input.bank_id);
 if(!activeBank(bank))throw Error('Etkin banka tanımı gerekli.');
 return {bank_id:bank.id,bank_code:bank.code,bank_name:bank.name};
}
export async function draftBankChoices(store,user,payment){
 admin(user);
 if(!['transfer','dbs','credit_card'].includes(payment))return {banks:[],accounts:[]};
 const {banks,accounts}=await bankMasterRows(store,user),active=banks.filter(r=>r.is_active),ids=new Set(active.map(r=>r.id));
 return {banks:active.map(brief),accounts:accounts.filter(r=>r.is_active&&r.currency==='TRY'&&r.kind===(payment==='credit_card'?'pos':'bank')&&(!r.bank_id||ids.has(r.bank_id))).map(r=>({...brief(r),bank_id:r.bank_id}))};
}
