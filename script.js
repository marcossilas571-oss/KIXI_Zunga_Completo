'use strict';
const STORAGE_KEY = 'kixi-zunga-data-v1';
const emptyData = () => ({products:[], sales:[], expenses:[]});
let data = loadData();

function loadData(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return emptyData();
    const parsed = JSON.parse(raw);
    return {
      products:Array.isArray(parsed.products)?parsed.products:[],
      sales:Array.isArray(parsed.sales)?parsed.sales:[],
      expenses:Array.isArray(parsed.expenses)?parsed.expenses:[]
    };
  } catch(e){ return emptyData(); }
}
function saveData(){
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch(e){ toast('Não foi possível guardar. Exporta uma cópia de segurança.'); }
}
function money(value){
  return new Intl.NumberFormat('pt-AO',{maximumFractionDigits:2}).format(Number(value)||0)+' Kz';
}
function numberField(id){
  const el=document.getElementById(id);
  return el.value.trim()===''?NaN:Number(el.value);
}
function toast(message){
  const el=document.getElementById('toast');
  el.textContent=message;el.classList.add('show');
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600);
}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
function safeText(value){
  return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function dateText(value){
  return new Intl.DateTimeFormat('pt-AO',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(value));
}
function totals(){
  const revenue=data.sales.reduce((s,x)=>s+x.total,0);
  const cost=data.sales.reduce((s,x)=>s+x.costTotal,0);
  const expenses=data.expenses.reduce((s,x)=>s+x.amount,0);
  return {revenue,cost,expenses,profit:revenue-cost-expenses};
}
function render(){
  const t=totals();
  document.getElementById('statSales').textContent=data.sales.length;
  document.getElementById('statProfit').textContent=money(t.profit);
  document.getElementById('statProfit').className=t.profit<0?'negative':'positive';
  document.getElementById('statRevenue').textContent=money(t.revenue);
  document.getElementById('statExpenses').textContent=money(t.expenses);
  document.getElementById('todayLabel').textContent=new Intl.DateTimeFormat('pt-AO',{weekday:'short',day:'numeric',month:'short'}).format(new Date());
  renderSales();renderProducts();renderExpenses();renderRecent();populateProductSelect();
}
function renderSales(){
  const el=document.getElementById('salesList');
  if(!data.sales.length){el.className='list-card empty';el.textContent='Ainda não registaste vendas.';return;}
  el.className='list-card';el.innerHTML=[...data.sales].reverse().map(x=>`<div class="item-row"><div><div class="item-title">${safeText(x.name)} × ${x.qty}</div><div class="item-sub">${dateText(x.date)} · Custo ${money(x.costTotal)}</div></div><div><span class="item-value">${money(x.total)}<br><small class="${x.profit>=0?'positive':'negative'}">Lucro ${money(x.profit)}</small></span><button class="delete-btn" data-delete="sales" data-id="${x.id}" aria-label="Apagar venda">Apagar</button></div></div>`).join('');
}
function renderProducts(){
  const el=document.getElementById('productsList');
  if(!data.products.length){el.className='list-card empty';el.textContent='Ainda não adicionaste produtos.';return;}
  el.className='list-card';el.innerHTML=data.products.map(x=>`<div class="item-row"><div><div class="item-title">${safeText(x.name)}</div><div class="item-sub">Custo ${money(x.cost)} · Venda ${money(x.price)}</div></div><button class="delete-btn" data-delete="products" data-id="${x.id}">Apagar</button></div>`).join('');
}
function renderExpenses(){
  const el=document.getElementById('expensesList');
  if(!data.expenses.length){el.className='list-card empty';el.textContent='Ainda não registaste despesas.';return;}
  el.className='list-card';el.innerHTML=[...data.expenses].reverse().map(x=>`<div class="item-row"><div><div class="item-title">${safeText(x.name)}</div><div class="item-sub">${dateText(x.date)}</div></div><div class="item-value negative">− ${money(x.amount)}<button class="delete-btn" data-delete="expenses" data-id="${x.id}">Apagar</button></div></div>`).join('');
}
function renderRecent(){
  const el=document.getElementById('recentList');
  const rows=[...data.sales.map(x=>({...x,kind:'Venda',amount:x.total})),...data.expenses.map(x=>({...x,kind:'Despesa',amount:-x.amount}))].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5);
  if(!rows.length){el.className='list-card empty';el.textContent='Ainda não existem movimentos. Regista a tua primeira venda.';return;}
  el.className='list-card';el.innerHTML=rows.map(x=>`<div class="item-row"><div><div class="item-title">${x.kind}: ${safeText(x.name)}</div><div class="item-sub">${dateText(x.date)}</div></div><div class="item-value ${x.amount<0?'negative':'positive'}">${x.amount<0?'− ':''}${money(Math.abs(x.amount))}</div></div>`).join('');
}
function populateProductSelect(){
  const select=document.getElementById('saleProduct');
  const current=select.value;
  select.innerHTML='<option value="">Escolher produto ou escrever abaixo</option>'+data.products.map(x=>`<option value="${x.id}">${safeText(x.name)}</option>`).join('');
  if(data.products.some(x=>x.id===current))select.value=current;
}
function openDialog(name){document.getElementById(name+'Dialog').showModal();}
function showView(name){
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id==='view-'+name));
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.dataset.view===name));
  if(name==='calculator')document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));
  window.scrollTo({top:0,behavior:'smooth'});
}
document.addEventListener('click',e=>{
  const open=e.target.closest('[data-open]');if(open){const name=open.dataset.open;if(name==='calculator'){showView('calculator');return;}openDialog(name);return;}
  const go=e.target.closest('[data-go]');if(go){showView(go.dataset.go);return;}
  const tab=e.target.closest('[data-view]');if(tab){showView(tab.dataset.view);return;}
  const close=e.target.closest('[data-close]');if(close){close.closest('dialog').close();return;}
  const del=e.target.closest('[data-delete]');if(del){if(confirm('Tens a certeza de que queres apagar este registo?')){data[del.dataset.delete]=data[del.dataset.delete].filter(x=>x.id!==del.dataset.id);saveData();render();toast('Registo apagado.');}return;}
});
document.getElementById('saleProduct').addEventListener('change',e=>{
  const p=data.products.find(x=>x.id===e.target.value);if(!p)return;
  document.getElementById('saleName').value=p.name;document.getElementById('salePrice').value=p.price;document.getElementById('saleCost').value=p.cost;updateSalePreview();
});
['saleQty','salePrice'].forEach(id=>document.getElementById(id).addEventListener('input',updateSalePreview));
function updateSalePreview(){
  const q=Number(document.getElementById('saleQty').value)||0,p=Number(document.getElementById('salePrice').value)||0;
  document.getElementById('salePreview').textContent='Total da venda: '+money(q*p);
}
document.getElementById('saleForm').addEventListener('submit',e=>{
  e.preventDefault();
  const name=document.getElementById('saleName').value.trim(),qty=numberField('saleQty'),price=numberField('salePrice'),cost=numberField('saleCost');
  if(!name||!Number.isInteger(qty)||qty<1||!Number.isFinite(price)||price<0||!Number.isFinite(cost)||cost<0){toast('Confere os dados da venda.');return;}
  const total=qty*price,costTotal=qty*cost;
  data.sales.push({id:id(),name,qty,price,cost,total,costTotal,profit:total-costTotal,date:new Date().toISOString()});
  saveData();render();e.target.closest('dialog').close();e.target.reset();document.getElementById('saleQty').value=1;updateSalePreview();toast('Venda guardada com sucesso!');
});
document.getElementById('productForm').addEventListener('submit',e=>{
  e.preventDefault();const name=document.getElementById('productName').value.trim(),cost=numberField('productCost'),price=numberField('productPrice');
  if(!name||!Number.isFinite(cost)||cost<0||!Number.isFinite(price)||price<0){toast('Confere os dados do produto.');return;}
  data.products.push({id:id(),name,cost,price});saveData();render();e.target.closest('dialog').close();e.target.reset();toast('Produto guardado!');
});
document.getElementById('expenseForm').addEventListener('submit',e=>{
  e.preventDefault();const name=document.getElementById('expenseName').value.trim(),amount=numberField('expenseAmount');
  if(!name||!Number.isFinite(amount)||amount<=0){toast('Introduz uma descrição e um valor válido.');return;}
  data.expenses.push({id:id(),name,amount,date:new Date().toISOString()});saveData();render();e.target.closest('dialog').close();e.target.reset();toast('Despesa guardada!');
});
document.getElementById('calculatorForm').addEventListener('submit',e=>{
  e.preventDefault();const c=numberField('calcCost'),p=numberField('calcPrice'),el=document.getElementById('calcResult');
  if(!Number.isFinite(c)||c<0||!Number.isFinite(p)||p<0){el.textContent='Introduz valores válidos.';return;}
  const profit=p-c;el.innerHTML=`${profit>=0?'Lucro':'Prejuízo'}: <strong class="${profit>=0?'positive':'negative'}">${money(Math.abs(profit))}</strong><br>Margem sobre o custo: ${c>0?(profit/c*100).toFixed(1):'—'}%`;
});
document.getElementById('targetForm').addEventListener('submit',e=>{
  e.preventDefault();const c=numberField('targetCost'),p=numberField('targetProfit'),el=document.getElementById('targetResult');
  if(!Number.isFinite(c)||c<0||!Number.isFinite(p)||p<0){el.textContent='Introduz valores válidos.';return;}
  el.textContent='Preço de venda sugerido: '+money(c+p);
});
document.getElementById('exportBtn').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify({app:'KIXI Zunga',version:1,exportedAt:new Date().toISOString(),data},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='kixi-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(url);toast('Cópia de segurança exportada.');
});
if('serviceWorker' in navigator && location.protocol.startsWith('http')){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
render();
