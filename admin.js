const editor=find("#editor");
const fields=editor.elements;
const dialog=find("dialog");
const query=find("#query");
const filter=find("#filter");
const message=find("#message");
const records=find("#records");
let data, editing, mode="orders";

// Treat all customer and product text as plain text.
function escapeText(text){
  return String(text).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
}
const ref=o=>(o.items[0]?.brand==="NutriCura"?"NC-":"GR-")+o.id.slice(0,8).toUpperCase();
const options=list=>list.map(x=>`<option>${escapeText(x)}</option>`).join("");
async function api(path="",value){
  const response=await fetch("/api/admin"+path,value?{
    method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(value)
  }:{});
  const result=await response.json();
  if(!response.ok) throw new Error(result.error);
  return result;
}
async function refresh(note=""){
  try{
    data=await api();
    const pending=data.orders.filter(o=>o.status==="New").length;
    const delivered=data.orders.filter(o=>o.status==="Delivered").reduce((sum,o)=>sum+o.subtotal+o.delivery,0);
    const active=data.products.filter(p=>p.active).length;
    find("#metrics").innerHTML=`<div>New orders<h3>${pending}</h3></div>
      <div>Live products<h3>${active}</h3></div><div>Delivered value<h3>${money(delivered)}</h3></div>`;
    if(!filter.options.length) switchTab(mode);
    else render();
    message.textContent=note;
  }catch(error){message.textContent=error.message;}
}

function switchTab(tab){
  if(!data) return;
  mode=tab;
  const orders=mode==="orders";
  find("#orders").setAttribute("aria-pressed",orders);
  find("#products").setAttribute("aria-pressed",!orders);
  find("#create").hidden=orders;
  query.value="";
  query.placeholder=orders?"Search order, customer, phone or city":"Search products";
  filter.innerHTML=options(orders?["All statuses",...data.statuses]:["All products","Available","Hidden"]);
  message.textContent="";
  render();
}

function orderRow(o){
  const c=o.customer;
  const date=new Date(o.placed.replace(" ","T")+"Z").toLocaleString("en-PK",{timeZone:"Asia/Karachi"});
  return `<section class="panel">
    <div class="row">
      <div class="line"><strong>${ref(o)}</strong><br><small>${date} PKT</small></div>
      <div class="line">${escapeText(c.name)}<br>${escapeText(c.city)}</div>
      <div class="line"><strong>${money(o.subtotal+o.delivery)}</strong><br><small>Cash on Delivery</small></div>
      <select aria-label="Status for ${ref(o)}" data-order="${o.id}">${data.statuses.map(s=>`<option ${s===o.status?"selected":""}>${s}</option>`).join("")}</select>
    </div>
    <details><summary>Order details</summary>
      <p>${escapeText(c.phone)} · ${escapeText(c.address)}, ${escapeText(c.city)}</p>
      ${o.items.map(i=>`<div class="row">${escapeText(i.name)} · ${i.weight} × ${i.qty}<span>${money(i.price*i.qty)}</span></div>`).join("")}
      <div class="row">Delivery <span>${money(o.delivery)}</span></div>
    </details>
  </section>`;
}
function productRow(p){
  return `<section class="panel row">
    <img src="images/p${p.image}.webp" alt="">
    <div class="line"><strong>${escapeText(p.name)}</strong><br><small>${p.active?"Available":"Hidden"} · ${p.category}</small></div>
    ${weights.map((w,i)=>`<div><small>${w}</small><br>${money(p.prices[i])}</div>`).join("")}
    <button data-product="${p.id}">Edit</button>
  </section>`;
}
function render(){
  if(!data) return;
  const term=query.value.toLowerCase().trim();
  const orders=mode==="orders";
  const matches=data[mode].filter(row=>{
    const text=orders?[ref(row),...Object.values(row.customer)].join(" "):row.name;
    const status=orders?row.status:(row.active?"Available":"Hidden");
    return text.toLowerCase().includes(term) && (!filter.selectedIndex || status===filter.value);
  });
  records.innerHTML=matches.map(orders?orderRow:productRow).join("") ||
    (orders && !data.orders.length?'<div class="panel"><h3>No orders yet</h3><p>Cash on Delivery orders will appear here after checkout.</p><a href="shop.html">Visit shop →</a></div>':"<p>No matching records.</p>");
}

records.onchange=async event=>{
  const select=event.target;
  const order=data.orders.find(o=>o.id===select.dataset.order);
  if(!order) return;
  select.disabled=true;
  try{
    await api("/status",{id:order.id,status:select.value,previous:order.status});
    await refresh(ref(order)+" updated.");
  }catch(error){message.textContent=error.message;select.value=order.status;}
  finally{select.disabled=false;}
};

fields.image.innerHTML=["Chia","Pumpkin","Sunflower","Flax","Sesame","Almonds","Walnuts","Cashews","Pistachios","Raisins","Dates","Apricots"]
  .map((name,i)=>`<option value="${i}">${name}</option>`).join("");
find("#prices").innerHTML=weights.map((w,i)=>`<label>${w} · Rs.<input name="price${i}" type="number" min="1" max="1000000" required></label>`).join("");
function edit(p){
  editing=p;
  editor.reset();
  find("#heading").textContent=p?"Edit product":"Add product";
  find("dialog p").textContent="";
  fields.namedItem("title").value=p?.name||"";
  for(const key of ["description","benefits","life","category","image"]){
    if(p) fields[key].value=p[key];
  }
  weights.forEach((w,i)=>fields["price"+i].value=p?.prices[i]??"");
  fields.active.checked=p?.active??true;
  fields.best.checked=!!p?.best;
  dialog.showModal();
}
editor.onsubmit=async event=>{
  event.preventDefault();
  const p={
    id:editing?.id??null,revision:editing?.revision,
    name:fields.namedItem("title").value,category:fields.category.value,image:Number(fields.image.value),
    description:fields.description.value,benefits:fields.benefits.value,life:fields.life.value,
    prices:weights.map((w,i)=>Number(fields["price"+i].value)),
    active:fields.active.checked,best:fields.best.checked
  };
  find("#save").disabled=true;
  try{
    await api("/product",p);
    dialog.close();
    query.value="";
    filter.selectedIndex=0;
    await refresh("Product saved.");
  }catch(error){find("dialog p").textContent=error.message;}
  finally{find("#save").disabled=false;}
};
records.onclick=event=>{
  if(event.target.dataset.product) edit(data.products.find(p=>p.id===Number(event.target.dataset.product)));
};
query.oninput=filter.onchange=render;
find("#orders").onclick=()=>switchTab("orders");
find("#products").onclick=()=>switchTab("products");
find("#close").onclick=()=>dialog.close();
find("#create").onclick=()=>edit(null);
find("#refresh").onclick=()=>refresh("Store refreshed.");
refresh();
