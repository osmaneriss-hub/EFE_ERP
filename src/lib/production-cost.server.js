import {materialCostThrough,verifyMaterialTranches,verifyMaterialWipJournal} from "./operations.server.js";
import {scaled,fmt,divRound} from './money.server.js';
import {istanbulToday} from './stock.server.js';
import {productionExpensePool,verifyProductionCarry} from './production-allocation.server.js';
const dateOk=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function exact(value,precision){if(typeof value!=='number'||!Number.isFinite(value)||fmt(scaled(value,precision),precision)!==value)throw new Error('Eksik veya geçersiz sayısal değer.');return scaled(value,precision);}
function groupBy(rows,key){const map=new Map();for(const row of rows){const k=key(row);if(!map.has(k))map.set(k,[]);map.get(k).push(row);}return map;}
// Read-only stock and ledger reconciliation.
export async function productionCostOverview(store,{from,to},today=istanbulToday(),includeSourcePool=false){
  if(!dateOk(from)||!dateOk(to)||!dateOk(today)||from>to||to>today)throw new Error('Üretim tarih aralığı geçersiz.');
  const [orders,moves,journals,allocations]=await Promise.all([store.entities.WorkOrder.filter(),store.entities.StockMovement.filter({doc_type:{$in:['work_order','work_order_batch_reversal','work_order_material_reversal']}}),store.entities.JournalEntry.filter({source:{$in:['work_order_abnormal_loss','work_order_cost_allocation','work_order_cost_carry','work_order_material_wip','work_order_material_release','work_order_batch_release','work_order_batch_reversal','work_order_material_reversal']},status:'posted'}),store.entities.ProductionCostAllocation.filter()]);
  const boms=new Map((await store.entities.BillOfMaterials.filter()).map(bom=>[bom.id,bom]));
  const byDoc=groupBy(moves,m=>m.doc_no),docOrders=groupBy(orders,o=>o.doc_no),byJournal=groupBy(journals,j=>j.source_id);
  const ledgerById=new Map(journals.map(journal=>[journal.id,journal]));
  const allocatedByOrder=groupBy(allocations.filter(row=>row.status==="posted"),row=>row.order_id);
  const rows=[],details=[],issues=[],products=new Map();
  let total=0n,additional=0n,inventory=0n,waste=0n;
  for(const o of orders){
    if(o.status!=='completed')continue;
    if(dateOk(o.completed_date)&&(o.completed_date<from||o.completed_date>to))continue;
    const batched=o.production_batches?.length>0;
    const row={id:o.id,doc_no:o.doc_no,product_id:o.product_id,product:o.product_name,warehouse:o.warehouse_name,date:o.completed_date,planned:o.qty,accepted:null,yield_rate:null,rejected:null,material:null,inventory:null,waste:null,unit_cost:null,loss_type:o.loss_type??'—',status:'İnceleme'};
    try{
      if(!o.doc_no||docOrders.get(o.doc_no).length!==1||!dateOk(o.completed_date)||!o.product_id||!o.warehouse_id)throw new Error('İş emri numarası, tarihi veya bağlantısı geçersiz.');
      const planned=exact(o.qty,3),accepted=exact(o.accepted_qty,3),rejected=exact(o.rejected_qty,3),material=exact(o.total_material_cost,2),finished=exact(o.finished_cost,2),scrap=exact(o.scrap_cost,2);
      const extra=exact(o.additional_cost??0,2),extraWaste=exact(o.additional_scrap_cost??0,2);
      if(extra<0n||extraWaste<0n||extraWaste>extra||extraWaste>scrap)throw new Error('Fiili ek maliyet dengesi tutarsız.');
      if(planned<=0n||accepted<0n||rejected<0n||accepted+rejected!==planned||material<0n||finished<0n||scrap<0n||material+extra!==finished+scrap||(!accepted&&finished!==0n)||(!rejected&&scrap!==0n))throw new Error('İş emri miktar veya maliyet dengesi tutarsız.');
      if(o.loss_type!=='abnormal'&&scrap!==0n)throw new Error('Fire maliyeti sınıflandırması tutarsız.');
      let issued=0n,received=0n,produced=0n,receiptCount=0,issueCount=0;
      const lines=[];
      const outputSerials=new Set();
      const reversedReceipts=new Set((o.production_batches??[]).flatMap(batch=>batch.reversal?[batch.reversal.source_movement_id]:[]));
      const reversedIssues=new Set((o.material_wip?.tranches??[]).flatMap(row=>row.reversal?.movements.map(move=>move.source_id)??[]));
      for(const m of byDoc.get(o.doc_no)??[]){
        if (reversedIssues.has(m.id)||m.doc_type==="work_order_material_reversal") continue;
        if (reversedReceipts.has(m.id)||m.doc_type==="work_order_batch_reversal") continue;
        const q=exact(m.qty,3),cost=exact(m.total_cost,2);
        if(m.movement_date!==(m.movement_type==='production_issue'?(o.material_wip?.tranches?m.movement_date:o.material_wip?.date??o.completed_date):batched?m.movement_date:o.completed_date)||m.warehouse_id!==o.warehouse_id||!m.product_id)throw new Error('Stok hareketi tarih veya depo bağlantısı tutarsız.');
        if(m.movement_type==='production_issue'&&q<0n&&cost<=0n&&m.product_id!==o.product_id){issued-=cost;issueCount++;}
        else if(m.movement_type==='production_receipt'&&q>0n&&cost>=0n&&m.product_id===o.product_id){received+=cost;produced+=q;receiptCount++;
          if (m.serial_no) {
            if (q!==1000n || outputSerials.has(m.serial_no)) throw new Error('Mamul seri kaydı tutarsız.');
            outputSerials.add(m.serial_no);
          }}
        else throw new Error('Üretim hareketi yönü veya türü geçersiz.');
        lines.push({id:m.id,order_id:o.id,doc_no:o.doc_no,product:m.product_name,warehouse:m.warehouse_name,location:m.location_code,lot:m.lot_no,date:m.movement_date,type:m.movement_type==='production_issue'?'Sarf':'Mamul girişi',qty:fmt(q,3),cost:fmt(cost)});
      }
      if(!issueCount||(accepted>0n ? receiptCount<1 || (!batched && receiptCount>1 && outputSerials.size!==receiptCount) : receiptCount!==0)||produced!==accepted||issued!==material||received!==finished)throw new Error('Stok hareketleri iş emri maliyet ve miktarlarıyla uyuşmuyor.');
      if (batched) {
        verifyProductionBatches(o,byDoc.get(o.doc_no)??[],ledgerById,allocatedByOrder.get(o.id)??[],material,extra,o.completed_date,undefined,boms.get(o.bom_id));
      } else if (o.material_wip) {
        const stage=ledgerById.get(o.material_wip.journal_id), release=ledgerById.get(o.material_wip.release_journal_id);
        verifyMaterialWipJournal(o,stage,material);
        verifyMaterialWipJournal(o,release,material,true);
        if (o.material_wip.amount!==o.total_material_cost || stage.entry_date!==o.material_wip.date ||
            o.material_wip.date>o.completed_date || release.entry_date!==o.completed_date) {
          throw new Error("Malzeme yarı mamul tarihleri mutabakat gerektiriyor.");
        }
      }
      const entries=byJournal.get(o.id+'-loss')??[];
      const materialWaste=batched?0n:scrap-extraWaste;
      if(materialWaste>0n){
        if(entries.length!==1||entries[0].entry_date!==o.completed_date||!o.expense_code||o.expense_code==='153')throw new Error('Anormal fire fişi eksik veya bağlantısı geçersiz.');
        const j=entries[0];let d=0n,c=0n;
        if(!Array.isArray(j.lines)||j.lines.length!==2)throw new Error('Anormal fire fiş satırları tutarsız.');
        for(const l of j.lines){const debit=exact(l.debit,2),credit=exact(l.credit,2);if(l.account_code===o.expense_code&&debit>0n&&credit===0n)d+=debit;else if(l.account_code==='153'&&credit>0n&&debit===0n)c+=credit;else throw new Error('Anormal fire fiş hesabı tutarsız.');}
        if(d!==materialWaste||c!==materialWaste||exact(j.total_debit,2)!==materialWaste||exact(j.total_credit,2)!==materialWaste)throw new Error('Anormal fire fişi maliyetle uyuşmuyor.');
      }else if(entries.length)throw new Error('Beklenmeyen anormal fire fişi.');
      if (!batched) verifyCapitalization(o, byJournal.get(o.id)??[], allocatedByOrder.get(o.id)??[], extra, extraWaste, ledgerById);
      Object.assign(row,{accepted:fmt(accepted,3),rejected:fmt(rejected,3),yield_rate:fmt(divRound(accepted*10000n,planned)),material:fmt(material),additional:fmt(extra),inventory:fmt(finished),waste:fmt(scrap),unit_cost:accepted?fmt(divRound(finished*10000000n,accepted),6):null,status:'Mutabık'});
      const p=products.get(o.product_id)??{id:o.product_id,product:row.product,orders:0,accepted:0n,rejected:0n,material:0n,additional:0n,inventory:0n,waste:0n};
      p.orders++;p.accepted+=accepted;p.rejected+=rejected;p.material+=material;p.additional+=extra;p.inventory+=finished;p.waste+=scrap;products.set(o.product_id,p);
      total+=material;additional+=extra;inventory+=finished;waste+=scrap;details.push(...lines);
    }catch(e){issues.push({id:o.id,doc_no:o.doc_no,product:row.product,reason:e.message});}
    rows.push(row);
  }
  const batchOrders = new Set(orders.filter(order=>order.production_batches?.[0]?.date<=to).map(order=>order.id));
  const wip = includeSourcePool ? allocations.filter(row => !batchOrders.has(row.order_id) && row.carry_journal_id && row.carry_date<=to &&
    (!row.posting_date || row.posting_date>to)).map(row => {
    let status = "Mutabık";
    let amount = row.amount;
    try { verifyProductionCarry(row, ledgerById.get(row.carry_journal_id)); }
    catch (error) { status = error.message; amount = null; }
    return { id:row.id, order_no:row.order_no, expense_no:row.expense_no, carry_date:row.carry_date,
      carry_doc_no:row.carry_doc_no, amount, status };
  }) : undefined;
  const batches=includeSourcePool?[]:undefined;
  if (wip) for (const order of orders) {
    const staged=order.material_wip;
    if (batchOrders.has(order.id) && staged && staged.date<=to) {
      const costs=allocations.filter(row=>row.order_id===order.id&&row.carry_journal_id&&row.carry_date<=to);
      let amount=null,status="Mutabık";
      try {
        const extra=costs.reduce((sum,row)=>sum+exact(row.amount,2),0n);
        const verified=[];
        const balance=verifyProductionBatches(order,byDoc.get(order.doc_no)??[],ledgerById,costs,exact(staged.amount,2),extra,to,verified,boms.get(order.bom_id));
        batches.push(...verified.filter(row=>row.date>=from));
        amount=fmt(balance);
      } catch(error) {
        status=error.message;
        batches.push({id:order.id,order_no:order.doc_no,status});
      }
      if (!staged.release_date || staged.release_date>to) {
        wip.push({id:order.id,order_no:order.doc_no,expense_no:"Partili iş emri",carry_date:staged.date,carry_doc_no:staged.doc_no,amount,status});
      }
      continue;
    }
    if (!staged || staged.date>to || (staged.release_date && staged.release_date<=to)) continue;
    let amount=staged.amount,status="Mutabık";
    try {
      const materialMoves=(byDoc.get(order.doc_no)??[]).filter(move=>move.movement_type==="production_issue");
      if (staged.tranches) {
        verifyMaterialTranches(order,boms.get(order.bom_id),materialMoves,ledgerById,today,
          (byDoc.get(order.doc_no)??[]).filter(move=>move.doc_type==="work_order_material_reversal"));
        amount=fmt(staged.tranches.filter(row=>row.date<=to&&!(row.reversal?.date<=to)).reduce((sum,row)=>sum+exact(row.amount,2),0n));
      } else {
        const journal=ledgerById.get(staged.journal_id);
        verifyMaterialWipJournal(order,journal,exact(amount,2));
        if (journal.entry_date!==staged.date || !materialMoves.length || materialMoves.some(move=>
          move.movement_date!==staged.date || move.warehouse_id!==order.warehouse_id || move.qty>=0 || move.total_cost>0) ||
          materialMoves.reduce((sum,move)=>sum-exact(move.total_cost,2),0n)!==exact(amount,2)) {
          throw new Error("151 malzeme sarfı stok hareketleriyle uyuşmuyor.");
        }
      }

    } catch (error) { status=error.message; amount=null; }
    wip.push({id:order.id,order_no:order.doc_no,expense_no:"Malzeme sarfı",carry_date:staged.date,
      carry_doc_no:staged.doc_no,amount,status});
  }
  const materialStages=includeSourcePool?orders.flatMap(order=>{
    const tranches=order.material_wip?.tranches??[];
    const staged_qty=fmt(tranches.filter(row=>row.date<=to&&!(row.reversal?.date<=to))
      .reduce((sum,row)=>sum+scaled(row.qty,3),0n),3);
    return tranches.filter(row=>row.date<=to&&(row.date>=from||row.reversal?.date>=from&&row.reversal.date<=to))
      .map(row=>({id:`${order.id}-material-${row.number}`,order_no:order.doc_no,number:row.number,
        date:row.date,qty:row.qty,amount:row.amount,journal_no:row.doc_no,reason:row.reason,staged_qty,
        reversal_date:row.reversal?.date<=to?row.reversal.date:undefined,
        reversal_doc_no:row.reversal?.date<=to?ledgerById.get(row.reversal.journal_id)?.doc_no:undefined}));
  }):undefined;
  return {from,to,wip,batches,materialStages,sourcePool:includeSourcePool?await productionExpensePool(store,today):undefined,totals:{orders:rows.length,verified:rows.length-issues.length,review:issues.length,material:fmt(total),additional:fmt(additional),inventory:fmt(inventory),waste:fmt(waste)},rows,details,issues,allocations:allocations.filter(row=>row.status==="pending"||
    (row.status==="cancelled"?row.updated_date?.slice(0,10)>=from&&row.updated_date?.slice(0,10)<=to:
      row.posting_date>=from&&row.posting_date<=to)),products:[...products.values()].map(p=>({...p,accepted:fmt(p.accepted,3),rejected:fmt(p.rejected,3),material:fmt(p.material),additional:fmt(p.additional),inventory:fmt(p.inventory),waste:fmt(p.waste),unit_cost:p.accepted?fmt(divRound(p.inventory*10000000n,p.accepted),6):null}))};
}

function verifyProductionBatches(order,moves,ledger,allocations,material,extra,asOf,verified,bom) {
  const staged=order.material_wip;
  const issues=moves.filter(move=>move.movement_type==="production_issue");
  if (staged.tranches) {
    verifyMaterialTranches(order,bom,issues,ledger,istanbulToday(),moves.filter(move=>move.doc_type==="work_order_material_reversal"));
  } else {
    const stage=ledger.get(staged.journal_id);
    verifyMaterialWipJournal(order,stage,material);
    if (stage.entry_date!==staged.date || !issues.length || issues.some(move=>
      move.movement_date!==stage.entry_date || move.warehouse_id!==order.warehouse_id ||
      exact(move.qty,3)>=0n || exact(move.total_cost,2)>0n) ||
      issues.reduce((sum,move)=>sum-exact(move.total_cost,2),0n)!==material) {
      throw new Error("151 sarfı stok hareketleriyle uyuşmuyor.");
    }
  }
  const available=date=>staged.tranches?staged.tranches.filter(row=>row.date<=date&&!(row.reversal?.date<=date))
    .reduce((sum,row)=>sum+exact(row.amount,2),0n):material;
  for (const row of allocations) verifyProductionCarry(row,ledger.get(row.carry_journal_id));
  const receipts=moves.filter(move=>move.movement_type==="production_receipt"&&move.movement_date<=asOf);
  const reversals=moves.filter(move=>move.doc_type==="work_order_batch_reversal"&&move.movement_date<=asOf);
  let reversed=0;
  const planned=exact(order.qty,3);
  let processed=0n,released=0n,matched=0,totalWaste=0n,totalAccepted=0n,lastDate=staged.date;
  for (const [index,batch] of order.production_batches.entries()) {
    if (batch.date>asOf) break;
    const qty=exact(batch.qty,3);
    const rejected=exact(batch.rejected_qty??0,3), units=qty+rejected;
    if (planned<=0n||qty<0n||rejected<0n||units<=0n||processed+units>planned||batch.number!==index+1||batch.date<lastDate||
      allocations.some(row=>row.carry_date>batch.date)) throw new Error("Üretim partisi miktar veya tarih mutabakatı gerekli.");
    const slice=value=>divRound(value*(processed+units),planned)-divRound(value*processed,planned);
    if (staged.tranches && (!Array.isArray(batch.material_stages) ||
      batch.material_stages.some((number,index)=>number<=0||number>(staged.tranches.length)||
        index>0&&batch.material_stages[index-1]>=number))) throw new Error("Parti sarf sırası uyuşmuyor.");
    const materialPart=staged.tranches?materialCostThrough(order,processed+units,batch.date,batch.material_stages)-
      materialCostThrough(order,processed,batch.date,batch.material_stages):slice(material);
    const value=materialPart+slice(extra);
    if (exact(batch.material,2)!==materialPart||exact(batch.extra,2)!==slice(extra)) throw new Error("Üretim partisi maliyeti uyuşmuyor.");
    const waste=batch.loss_type==="abnormal"?divRound(value*rejected,units):0n;
    const inventory=value-waste;
    if (exact(batch.waste??0,2)!==waste || (rejected>0n&&(!["normal","abnormal"].includes(batch.loss_type)||
      (batch.loss_type==="normal"&&!qty)))) throw new Error("Üretim partisi firesi uyuşmuyor.");
    const journal=ledger.get(batch.journal_id);
    const expected=[["151",0n,value],...(inventory?[["153",inventory,0n]]:[]),...(waste?[[batch.expense_code,waste,0n]]:[])];
    if (value>0n&&(journal?.source!=="work_order_batch_release"||journal.source_id!==`${order.id}-batch-${batch.number}`||
      journal.entry_date!==batch.date||journal.lines.length!==expected.length||
      expected.some(([code,d,c])=>!journal.lines.some(line=>line.account_code===code&&exact(line.debit,2)===d&&exact(line.credit,2)===c))||
      exact(journal.total_debit,2)!==value||exact(journal.total_credit,2)!==value)) throw new Error("Üretim partisi fişi uyuşmuyor.");
    if (!value&&batch.journal_id) throw new Error("Sıfır maliyetli partide beklenmeyen fiş.");
    const output=receipts.filter(row=>(row.source_lot_no??row.lot_no)===batch.lot);
    if ((qty>0n&&!output.length)||output.some(row=>row.movement_date!==batch.date||row.product_id!==order.product_id||row.warehouse_id!==order.warehouse_id||
      exact(row.qty,3)<=0n||exact(row.total_cost,2)<0n)||
      output.reduce((sum,row)=>sum+exact(row.qty,3),0n)!==qty||output.reduce((sum,row)=>sum+exact(row.total_cost,2),0n)!==inventory) {
      throw new Error("Üretim partisi stok girişi uyuşmuyor.");
    }
    const availableAtBatch=staged.tranches?staged.tranches.filter(row=>batch.material_stages.includes(row.number))
      .reduce((sum,row)=>sum+exact(row.amount,2),0n):material;
    matched+=output.length;
    processed+=units;released+=value;totalWaste+=waste;totalAccepted+=qty;lastDate=batch.date;
    verified?.push({id:`${order.id}-${batch.number}`,order_no:order.doc_no,number:batch.number,date:batch.date,lot:batch.lot,
      accepted:fmt(qty,3),rejected:fmt(rejected,3),opening:fmt(availableAtBatch+extra-released+value),released:fmt(value),
      inventory:fmt(inventory),waste:fmt(waste),closing:fmt(availableAtBatch+extra-released),journal_no:journal?.doc_no,status:"Mutabık"});
    if (batch.reversal?.date<=asOf) {
      const ref=batch.reversal, entry=ledger.get(ref.journal_id);
      const movement=reversals.find(row=>row.id===ref.movement_id);
      if (ref.date<batch.date || waste || rejected || output.length!==1 || output[0].id!==ref.source_movement_id ||
          movement?.source_movement_id!==ref.source_movement_id || movement.movement_date!==ref.date || movement.movement_type!=="production_receipt_reversal" ||
          movement.product_id!==order.product_id || movement.warehouse_id!==order.warehouse_id ||
          movement.lot_no!==batch.lot || exact(movement.qty,3)!==-qty || exact(movement.total_cost,2)!==-inventory ||
          entry?.source!=="work_order_batch_reversal" || entry.source_id!==`${order.id}-batch-reversal-${batch.number}` ||
          entry.entry_date!==ref.date || entry.lines.length!==2 ||
          !entry.lines.some(line=>line.account_code==="151"&&exact(line.debit,2)===value&&!line.credit) ||
          !entry.lines.some(line=>line.account_code==="153"&&exact(line.credit,2)===value&&!line.debit)) {
        throw new Error("Üretim parti ters kaydı mutabakat gerektiriyor.");
      }
      processed-=units;released-=value;totalAccepted-=qty;lastDate=ref.date;reversed++;
      const opening=exact(ref.opening_wip,2);
      if (opening<0n) throw new Error("Ters kayıt açılış bakiyesi geçersiz.");
      verified?.push({id:`${order.id}-reversal-${batch.number}`,order_no:order.doc_no,number:batch.number,date:ref.date,
        lot:batch.lot,accepted:fmt(-qty,3),rejected:0,opening:fmt(opening),
        released:fmt(-value),inventory:fmt(-inventory),waste:0,closing:fmt(opening+value),
        journal_no:entry.doc_no,status:"Ters kayıt mutabık"});
    }
  }
  if (matched!==receipts.length || reversed!==reversals.length || (order.completed_date&&order.completed_date<=asOf&&
    (processed!==planned||lastDate!==order.completed_date||released!==material+extra||
      totalWaste!==exact(order.scrap_cost,2)||totalAccepted!==exact(order.accepted_qty,3)))) throw new Error("Üretim partisi kapanışı mutabakat gerektiriyor.");
  return available(asOf)+extra-released;
}

function verifyCapitalization(order, journals, allocations, amount, waste, ledgerById) {
  if (!amount && !journals.length && !allocations.length) return;
  const [journal] = journals;
  const fail = () => { throw new Error('Fiili üretim gideri yevmiye ile uyuşmuyor.'); };
  if (!amount || journals.length !== 1 || journal.entry_date !== order.completed_date ||
      exact(journal.total_debit, 2) !== amount || exact(journal.total_credit, 2) !== amount) fail();
  const credits = new Map();
  let allocated = 0n;
  for (const line of allocations) {
    if (line.posting_journal_id !== journal.id) fail();
    const cents = exact(line.amount, 2);
    allocated += cents;
    if (line.carry_journal_id) {
      verifyProductionCarry(line, ledgerById.get(line.carry_journal_id));
      if (line.carry_date > journal.entry_date) fail();
    }
    const code = line.carry_journal_id ? "151" : line.account_code;
    credits.set(code, (credits.get(code) ?? 0n) + cents);
  }
  const total = (code, side) => journal.lines.filter(line => line.account_code === code)
    .reduce((sum, line) => sum + exact(line[side], 2), 0n);
  if (allocated !== amount || total('153', 'debit') !== amount - waste ||
      (waste > 0n && total(order.expense_code, 'debit') !== waste) ||
      [...credits].some(([code, cents]) => total(code, 'credit') !== cents)) fail();
}

// Explicit additional costs for accepted output only; never a posted cost allocation.
export async function productionCostScenario(store,{id,from,to,labor,machine,overhead},today=istanbulToday()){
  const values=[labor,machine,overhead].map(v=>exact(v,2));
  if(values.some(v=>v<0n))throw new Error('İlave maliyetler negatif olamaz.');
  const report=await productionCostOverview(store,{from,to},today),row=report.rows.find(r=>r.id===id);
  if(!row||row.status!=='Mutabık'||!row.accepted)throw new Error('Mutabık ve pozitif kabul miktarlı iş emri gerekli.');
  const material=exact(row.inventory,2),qty=exact(row.accepted,3),additional=values.reduce((a,b)=>a+b,0n),total=material+additional;
  return {id:row.id,doc_no:row.doc_no,product:row.product,accepted:row.accepted,material:row.inventory,labor:fmt(values[0]),machine:fmt(values[1]),overhead:fmt(values[2]),additional:fmt(additional),total:fmt(total),unit_cost:fmt(divRound(total*10000000n,qty),6),material_unit_cost:row.unit_cost};
}
