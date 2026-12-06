export const movementKind='deposit_return_movement';
export function accountKind(payment){
 if(payment==='transfer'||payment==='dbs')return 'bank';
 if(payment==='credit_card')return 'pos';
 return '';
}
function admin(user){if(user?.role!=='admin'||!user.company_id)throw Error('Yetki gerekli.');}
const activeMovement=r=>r.kind===movementKind&&r.is_active===true;
const validAccount=(r,payment)=>!!accountKind(payment)&&r.kind===accountKind(payment)&&r.is_active===true&&(r.currency??'TRY')==='TRY';
export async function draftFinanceChoices(store,user,payment){
 admin(user);
 const movements=(await store.entities.CatalogDefinition.filter({kind:movementKind,is_active:true})).filter(activeMovement).map(({id,code,name})=>({id,code,name}));
 const accounts=accountKind(payment)?(await store.entities.CashAccount.filter({kind:accountKind(payment),is_active:true})).filter(r=>validAccount(r,payment)).map(({id,code,name})=>({id,code,name})):[];
 return {movements,accounts};
}
export async function movementSnapshot(store,input,old){
 if(input.movement_type_id){
  const r=await store.entities.CatalogDefinition.get(input.movement_type_id);
  if(!activeMovement(r))throw Error('Etkin depozito iade hareket tipi gerekli.');
  if(typeof r.name!=='string'||!r.name.trim()||r.name.trim().length>200)throw Error('Hareket tipi adı geçersiz.');
  return {movement_type_id:r.id,movement_type:r.name,movement_type_code:r.code};
 }
 if(old?.movement_type_id)throw Error('Tanımlı hareket tipi kaldırılamaz.');
 const choices=(await store.entities.CatalogDefinition.filter({kind:movementKind,is_active:true})).filter(activeMovement);
 if(choices.length&&(!old||input.movement_type!==old.movement_type))throw Error('Hareket tipini tanımlardan seçin.');
 if(typeof input.movement_type!=='string'||!input.movement_type.trim()||input.movement_type.trim().length>80)throw Error('Belge alanı geçersiz.');
 return {movement_type_id:'',movement_type:input.movement_type.trim(),movement_type_code:''};
}
export async function accountSnapshot(store,input){
 if(!input.payment_account_id)return {payment_account_id:'',payment_account_code:'',payment_account_name:''};
 const r=await store.entities.CashAccount.get(input.payment_account_id);
 if(!validAccount(r,input.payment_type))throw Error('Ödeme tipine uygun etkin TL hesabı gerekli.');
 return {payment_account_id:r.id,payment_account_code:r.code,payment_account_name:r.name};
}
