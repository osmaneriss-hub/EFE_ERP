function admin(user){if(user?.role!=='admin'||!user.company_id)throw Error('Yetki gerekli.');}
const validParty=p=>p.is_active===true&&['customer','both'].includes(p.party_type);
async function target(store,partyId,accountId){
 const [party,account]=await Promise.all([store.entities.Party.get(partyId),store.entities.CashAccount.get(accountId)]);
 if(!validParty(party))throw Error('Etkin müşteri gerekli.');
 if(account.kind!=='bank'||account.is_active!==true||(account.currency??'TRY')!=='TRY'||!account.bank_id)throw Error('Bankaya bağlı etkin TL hesabı gerekli.');
 const bank=await store.entities.CatalogDefinition.get(account.bank_id);
 if(bank.kind!=='bank_definition'||bank.is_active!==true)throw Error('Etkin banka gerekli.');
 return {party,account,bank};
}
export async function customerBankRows(store,user,partyId){
 admin(user);const party=await store.entities.Party.get(partyId);
 if(!validParty(party))throw Error('Etkin müşteri gerekli.');
 const rows=await store.entities.CustomerBankAssignment.filter({party_id:partyId});
 const accounts=await store.entities.CashAccount.filter({kind:'bank',is_active:true});
 const banks=new Map((await store.entities.CatalogDefinition.filter({kind:'bank_definition',is_active:true})).map(r=>[r.id,r]));
 return {rows,accounts:accounts.filter(a=>(a.currency??'TRY')==='TRY'&&banks.has(a.bank_id)).map(a=>({id:a.id,code:a.code,name:a.name,bank_id:a.bank_id,bank_name:banks.get(a.bank_id).name}))};
}
export async function saveCustomerBank(store,user,input){
 admin(user);const c=store.entities.CustomerBankAssignment;
 if(!['transfer','dbs'].includes(input.method)||typeof input.is_active!=='boolean')throw Error('Atama türü geçersiz.');
 const reason=typeof input.reason==='string'?input.reason.trim():'';
 if(reason.length<5||reason.length>240)throw Error('Atama gerekçesi gerekli.');
 const old=input.id?await c.get(input.id):null;
 if(old&&(old.party_id!==input.party_id||old.account_id!==input.account_id||old.method!==input.method||old.revision!==input.revision))throw Error('Atama değişmiş; yeniden açın.');
 if(!old&&!input.is_active)throw Error('Yeni atama etkin olmalı.');
 if(!input.is_active)return c.update(old.id,{is_active:false,revision:old.revision+1,reason});
 const {party,account,bank}=await target(store,input.party_id,input.account_id);
 if((await c.filter({party_id:party.id,account_id:account.id,method:input.method})).some(r=>r.id!==input.id&&r.is_active===true))throw Error('Etkin atama zaten mevcut.');
 const data={party_id:party.id,account_id:account.id,account_code:account.code,account_name:account.name,bank_id:bank.id,bank_name:bank.name,method:input.method,is_active:true,revision:(old?.revision??0)+1,reason};
 return old?c.update(old.id,data):c.create(data);
}
export async function verifyCustomerDbs(store,input){
 if(input.payment_type!=='dbs'||!input.payment_account_id)return;
 const {party,account,bank}=await target(store,input.party_id,input.payment_account_id);
 if(bank.id!==input.bank_id)throw Error('DBS banka hesabı uyuşmuyor.');
 const rows=await store.entities.CustomerBankAssignment.filter({party_id:party.id,account_id:account.id,method:'dbs',is_active:true});
 if(!rows.some(r=>r.party_id===party.id&&r.account_id===account.id&&r.bank_id===bank.id&&r.method==='dbs'&&r.is_active===true))throw Error('Müşterinin etkin DBS hesap ataması yok.');
}

// Restrict the planned DBS guide to the same relationship checked at save time.
export async function customerDbsChoices(store,user,partyId,choices){
 admin(user);
 if(!partyId)return {banks:[],accounts:[]};
 const party=await store.entities.Party.get(partyId);
 if(!validParty(party))throw Error('Etkin müşteri gerekli.');
 const rows=await store.entities.CustomerBankAssignment.filter({party_id:partyId,method:'dbs',is_active:true});
 const allowed=new Set(rows.filter(r=>r.party_id===partyId&&r.method==='dbs'&&r.is_active===true&&r.bank_id).map(r=>JSON.stringify([r.bank_id,r.account_id])));
 const accounts=choices.accounts.filter(r=>allowed.has(JSON.stringify([r.bank_id,r.id])));
 const bankIds=new Set(accounts.map(r=>r.bank_id));
 return {accounts,banks:choices.banks.filter(r=>bankIds.has(r.id))};
}
