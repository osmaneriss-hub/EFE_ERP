import test from 'node:test';
import assert from 'node:assert/strict';
import {paymentDefault,deliveryChoices,deliverySnapshot} from '../src/lib/deposit-draft-header.js';
const p={id:'p',default_payment_method:'card'};
const a={id:'a',party_id:'p',address_type:'delivery',is_active:true,is_default:true,address:'Sokak',district:'Merkez',city:'Konya'};
const store=rows=>({entities:{PartyAddress:{filter:async()=>rows}}});
test('compatible payment defaults only',()=>{assert.equal(paymentDefault(p),'credit_card');assert.equal(paymentDefault({...p,allow_tl_card:false}),'');assert.equal(paymentDefault({default_payment_method:'bank_transfer'}),'transfer');assert.equal(paymentDefault({default_payment_method:'cash'}),'');});
test('scope and active delivery type, unique default',async()=>{const r=await deliveryChoices(store([a,{...a,id:'b',party_id:'other'},{...a,id:'c',is_active:false},{...a,id:'d',address_type:'billing'}]),p);assert.deepEqual(r.rows.map(x=>x.id),['a']);assert.equal(r.default_id,'a');assert.equal((await deliveryChoices(store([a,{...a,id:'b'}]),p)).default_id,'');});
test('canonical snapshot and invalid addresses',async()=>{assert.deepEqual(await deliverySnapshot(store([a]),p,'a'),{delivery_address_id:'a',delivery_address_text:'Sokak, Merkez, Konya'});await assert.rejects(deliverySnapshot(store([{...a,party_id:'other'}]),p,'a'));assert.deepEqual(await deliverySnapshot({},p,''),{delivery_address_id:'',delivery_address_text:''});});
