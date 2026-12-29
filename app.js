"use strict";
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const wholeMoney = new Intl.NumberFormat("en-US", {style:"currency",currency:"USD",maximumFractionDigits:0});
const fullMoney = new Intl.NumberFormat("en-US", {style:"currency",currency:"USD"});
// Keep whole-dollar amounts compact, but never hide cents entered in the order form.
const money = value => { const cents = Math.round(value * 100); return (cents % 100 === 0 ? wholeMoney : fullMoney).format(cents / 100); };
const number = new Intl.NumberFormat("en-US");
const stock = [
  {name:"Steel profiles",units:420,sku:"ST-101",capacity:600,color:"#356c56"},
  {name:"Pipe & tubing",units:300,sku:"PT-204",capacity:460,color:"#81a696"},
  {name:"Sheets & plates",units:220,sku:"SP-305",capacity:360,color:"#c4a16e"},
  {name:"Fittings",units:140,sku:"FT-412",capacity:240,color:"#d8ddd1"}
];
const seed = [
  ["FG-1084","Northline Works","Steel profiles",48,8400,"Processing","2026-12-29"],
  ["FG-1083","Aster Foundry","Pipe & tubing",32,5760,"Delivered","2026-12-28"],
  ["FG-1082","Cedar Contracting","Sheets & plates",18,3240,"Pending","2026-12-28"],
  ["FG-1081","Horizon Build","Fittings",120,2640,"Delivered","2026-12-27"],
  ["FG-1080","Meridian Assembly","Steel profiles",64,11200,"Processing","2026-12-26"],
  ["FG-1079","Northline Works","Pipe & tubing",26,4680,"Delivered","2026-12-25"],
  ["FG-1078","Aster Foundry","Sheets & plates",40,7200,"Delivered","2026-12-23"],
  ["FG-1077","Cedar Contracting","Fittings",72,1584,"Pending","2026-12-22"],
  ["FG-1076","Horizon Build","Steel profiles",24,4200,"Delivered","2026-12-20"],
  ["FG-1075","Meridian Assembly","Pipe & tubing",16,2880,"Delivered","2026-12-18"],
  ["FG-1074","Cedar Contracting","Steel profiles",36,6300,"Processing","2026-12-16"],
  ["FG-1073","Northline Works","Sheets & plates",12,2160,"Delivered","2026-12-12"]
].map(([id,customer,product,quantity,amount,status,date])=>({id,customer,product,quantity,amount,status,date}));
const dateLabel = value => new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"}).format(new Date(value+"T00:00:00Z"));
const safe = value => String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const isValidOrder = o => o && typeof o.id==="string" && typeof o.customer==="string" && stock.some(s=>s.name===o.product) && Number.isFinite(o.quantity) && o.quantity>0 && Number.isFinite(o.amount) && o.amount>0 && ["Pending","Processing","Delivered"].includes(o.status) && /^\d{4}-\d{2}-\d{2}$/.test(o.date) && Number.isFinite(Date.parse(o.date));
let orders = seed.map(o=>({...o}));
try { const stored=JSON.parse(localStorage.getItem("forge-orders-v1")||"null"); if(Array.isArray(stored)&&stored.every(isValidOrder)) orders=stored; } catch { /* use seed when browser storage is unavailable */ }
const persist=()=>{try{localStorage.setItem("forge-orders-v1",JSON.stringify(orders));return true;}catch{return false;}};
const sum=(values)=>values.reduce((total,x)=>total+x,0);
let toastTimer;
function notify(message){const toast=$("#toast"); toast.textContent=message;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,3200);}
function metric(label,value,icon,detail,description){return '<article class="metric"><div class="metric-top">'+safe(label)+'<span class="metric-icon" aria-hidden="true">'+icon+'</span></div><div class="metric-value">'+safe(value)+'</div><div class="metric-foot"><span class="trend">'+safe(detail)+'</span><span>'+safe(description)+'</span></div></article>'}
function renderMetrics(){
 const active=orders.filter(o=>o.status!=="Delivered").length;
 const delivered=orders.filter(o=>o.status==="Delivered").length;
 const revenue=sum(orders.filter(o=>o.status==="Delivered").map(o=>o.amount));
 const customers=new Set(orders.map(o=>o.customer.toLowerCase())).size;
 const units=sum(stock.map(x=>x.units));
 $("#metrics").innerHTML=[
  metric("Delivered revenue",money(revenue),"＄",number.format(delivered)+" delivered","all demo orders"),
  metric("Open orders",number.format(active),"▤",number.format(orders.length)+" total","including delivered"),
  metric("Inventory units",number.format(units),"▥",stock.length+" categories","sample stock"),
  metric("Customers",number.format(customers),"◎",number.format(customers)+" accounts","in demo records")
 ].join("");
 $("#nav-count").textContent=active;
}
const chartData={
 week:{labels:["Wed","Thu","Fri","Sat","Sun","Mon","Tue"],current:[4200,7800,4680,11200,2640,9000,8400],prior:[3400,5700,4100,7400,2200,6400,5150]},
 month:{labels:["Dec 1","Dec 5","Dec 9","Dec 13","Dec 17","Dec 21","Dec 25","Dec 29"],current:[4200,6300,5800,7200,5200,9600,8900,12600],prior:[3100,4300,3650,6200,4950,7200,5600,8700]},
 quarter:{labels:["Oct 1","Oct 15","Nov 1","Nov 15","Dec 1","Dec 15","Dec 29"],current:[19000,22200,16400,27800,25000,34600,40500],prior:[15000,19800,14100,20500,21900,25900,31000]}
};
function renderChart(period="month"){
 const d=chartData[period];const total=sum(d.current),prior=sum(d.prior);
 const max=Math.ceil(Math.max(...d.current,...d.prior)/10000)*10000;
 $("#chart-total").textContent=money(total);$("#chart-delta").textContent="↑ "+((total/prior-1)*100).toFixed(1)+"%";
 $("#chart").innerHTML='<div class="axis" aria-hidden="true">'+[max,max*.75,max*.5,max*.25,0].map(x=>'<span>'+ (x?"$"+(x/1000).toLocaleString("en-US")+"k":"$0")+'</span>').join("")+'</div><div class="plot"><div class="plot-grid" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="bar-columns" style="grid-template-columns:repeat('+d.labels.length+',minmax(0,1fr))">'+d.labels.map((label,i)=>'<div class="bar-column"><div class="bars"><span tabindex="0" class="bar primary-bar" role="img" aria-label="'+safe(label)+', current '+money(d.current[i])+'" title="'+safe(label)+': '+money(d.current[i])+'" style="height:'+(d.current[i]/max*100)+'%"></span><span tabindex="0" class="bar prior-bar" role="img" aria-label="'+safe(label)+', previous '+money(d.prior[i])+'" title="'+safe(label)+' previous: '+money(d.prior[i])+'" style="height:'+(d.prior[i]/max*100)+'%"></span></div><div class="bar-label">'+safe(label)+'</div></div>').join("")+'</div></div>';
 $$(".segmented button").forEach(b=>{const selected=b.dataset.period===period;b.classList.toggle("selected",selected);b.setAttribute("aria-pressed",String(selected));});
}
function renderStock(){
 const total=sum(stock.map(s=>s.units));let offset=0;
 const segments=stock.map(s=>{const start=offset;offset+=s.units/total*100;return s.color+" "+start+"% "+offset+"%";});
 $("#donut").style.background="conic-gradient("+segments.join(",")+")";
 $("#donut").setAttribute("aria-label",stock.map(s=>s.name+": "+number.format(s.units)+" units").join("; "));
 $("#stock-total").textContent=number.format(total);
 $("#stock-legend").innerHTML=stock.map(s=>'<div><i class="swatch" style="background:'+s.color+'"></i><span>'+safe(s.name)+'</span><strong>'+Math.round(s.units/total*100)+'%</strong></div>').join("");
 $("#inventory-grid").innerHTML=stock.map(s=>'<article class="card inventory-item" style="--bar-color:'+s.color+'"><h2>'+safe(s.name)+'</h2><strong>'+number.format(s.units)+'</strong><p class="muted">units in sample stock</p></article>').join("");
 $("#inventory-table").innerHTML='<table><thead><tr><th>SKU</th><th>Material</th><th>Availability</th><th>Warehouse capacity</th><th>Utilization</th></tr></thead><tbody>'+stock.map(s=>'<tr><td><strong>'+s.sku+'</strong></td><td>'+safe(s.name)+'</td><td>'+number.format(s.units)+' units</td><td>'+number.format(s.capacity)+' units</td><td>'+Math.round(100*s.units/s.capacity)+'%</td></tr>').join("")+'</tbody></table>';
}
function orderTable(data){
 if(!data.length)return '<p class="empty">No orders match your filters.</p>';
 return '<table><thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Date</th><th>Amount</th><th>Status</th><th><span class="sr-only">Action</span></th></tr></thead><tbody>'+data.map(o=>'<tr><td><strong>#'+safe(o.id)+'</strong></td><td>'+safe(o.customer)+'</td><td>'+safe(o.product)+'</td><td>'+safe(dateLabel(o.date))+'</td><td><strong>'+money(o.amount)+'</strong></td><td><span class="status '+o.status.toLowerCase()+'">'+safe(o.status)+'</span></td><td><button class="table-action" data-order="'+safe(o.id)+'" aria-label="View order '+safe(o.id)+'">Details ↗</button></td></tr>').join("")+'</tbody></table>';
}
function filteredOrders(){
 const search=$("#search").value.trim().toLowerCase();const status=$("#status-filter").value;
 return orders.filter(o=>(status==="all"||o.status===status)&&(!search||[o.id,o.customer,o.product,o.status].some(v=>v.toLowerCase().includes(search))));
}
function renderOrders(){
 $("#recent-table").innerHTML=orderTable(orders.slice(0,5));
 const filtered=filteredOrders();$("#orders-table").innerHTML=orderTable(filtered);$("#results-count").textContent=filtered.length+" of "+orders.length+" orders";
 const grouped=new Map();
 orders.forEach(o=>{const key=o.customer.toLowerCase();if(!grouped.has(key))grouped.set(key,{name:o.customer,count:0,amount:0});const g=grouped.get(key);g.count++;g.amount+=o.amount;});
 $("#customer-table").innerHTML='<table><thead><tr><th>Account</th><th>Orders</th><th>Total order value</th></tr></thead><tbody>'+Array.from(grouped.values()).sort((a,b)=>b.amount-a.amount).map(c=>'<tr><td><strong>'+safe(c.name)+'</strong></td><td>'+c.count+'</td><td>'+money(c.amount)+'</td></tr>').join("")+'</tbody></table>';
}
function renderAll(){renderMetrics();renderStock();renderOrders();}
const viewNames={overview:"Overview",orders:"Orders",inventory:"Inventory",customers:"Customers"};
function closeMenu(){ $("#sidebar").classList.remove("open");$("#backdrop").hidden=true;$("#menu-button").setAttribute("aria-expanded","false");}
function renderView(){
 let view=location.hash.slice(1);if(!Object.hasOwn(viewNames,view))view="overview";
 $$(".view").forEach(section=>section.hidden=section.id!==view);
 $$(".nav a").forEach(a=>{const active=a.dataset.view===view;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
 $("#breadcrumb").textContent=viewNames[view];document.title="Forge — "+viewNames[view];closeMenu();window.scrollTo({top:0,behavior:"instant"});
}
window.addEventListener("hashchange",renderView);
$("#menu-button").addEventListener("click",()=>{const open=$("#sidebar").classList.toggle("open");$("#backdrop").hidden=!open;$("#menu-button").setAttribute("aria-expanded",String(open));});
$("#backdrop").addEventListener("click",closeMenu);
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&$("#sidebar").classList.contains("open")){closeMenu();$("#menu-button").focus();}});
$("#search").addEventListener("input",renderOrders);$("#status-filter").addEventListener("change",renderOrders);
$$(".segmented button").forEach(b=>b.addEventListener("click",()=>renderChart(b.dataset.period)));
const dialog=$("#order-dialog"),form=$("#order-form");let editing=null;
form.elements.product.innerHTML=stock.map(s=>'<option>'+safe(s.name)+'</option>').join("");
function openOrder(id=null){
 editing=id?orders.find(o=>o.id===id):null;form.reset();$("#dialog-title").textContent=editing?"Edit order #"+editing.id:"New order";
 if(editing)for(const key of ["customer","product","quantity","amount","status"])form.elements[key].value=editing[key];
 dialog.showModal();
}
$("#new-order").addEventListener("click",()=>openOrder());$("#new-order-alt").addEventListener("click",()=>openOrder());
document.addEventListener("click",event=>{const button=event.target.closest("[data-order]");if(button)openOrder(button.dataset.order);});
$("#close-dialog").addEventListener("click",()=>dialog.close());$("#cancel-dialog").addEventListener("click",()=>dialog.close());
form.addEventListener("submit",event=>{
 event.preventDefault();const f=new FormData(form);const customer=String(f.get("customer")).trim();if(!customer){form.elements.customer.setCustomValidity("Enter a customer name.");form.elements.customer.reportValidity();return;}
 const data={customer,product:String(f.get("product")),quantity:Number(f.get("quantity")),amount:Number(f.get("amount")),status:String(f.get("status"))};
 if(editing)Object.assign(editing,data);
 else{
  const max=Math.max(1084,...orders.map(o=>Number(o.id.replace("FG-",""))).filter(Number.isFinite));
  orders.unshift({id:"FG-"+(max+1),...data,date:new Date().toISOString().slice(0,10)});
 }
 const saved=persist();dialog.close();renderAll();notify(saved?"Demo order saved.":"Order saved for this session only.");
});
form.elements.customer.addEventListener("input",()=>form.elements.customer.setCustomValidity(""));
function csvCell(value){let text=String(value);if(/^[=+\-@\t\r]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';}
$("#export").addEventListener("click",()=>{
 const data=location.hash==="#orders"?filteredOrders():orders;
 const rows=[["Order","Customer","Product","Quantity","Amount USD","Status","Date"],...data.map(o=>[o.id,o.customer,o.product,o.quantity,o.amount,o.status,o.date])];
 const blob=new Blob([rows.map(row=>row.map(csvCell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});
 const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="forge-demo-orders.csv";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);notify("Demo orders exported.");
});
renderAll();renderChart();renderView();
