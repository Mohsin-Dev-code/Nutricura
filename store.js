// Shared navigation and cart helpers
const find = selector => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const page = location.pathname.split("/").pop().replace(".html","") || "index";
const money = value => "Rs. " + value.toLocaleString("en-US");
const productById = id => products.find(p => p.id === id);
let cart = JSON.parse(localStorage.getItem("greenroots-cart") || "[]");
const availableCart=cart.filter(item=>productById(item.id));
if(availableCart.length!==cart.length){
  cart=availableCart;
  localStorage.setItem("greenroots-cart",JSON.stringify(cart));
  find("main").insertAdjacentHTML("afterbegin","<p>Unavailable packs were removed from your cart. Please review your order.</p>");
}
const icons = {
  leaf:'<path d="M3 21Q7 12 16 8M6 16C1 3 17 6 21 2Q22 22 6 16Z"/>',
  arrow:'<path d="M3 12H21M14 5L21 12L14 19"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="M15 15L21 21"/>',
  bag:'<path d="M4 7H20L21 22H3ZM9 10V5a3 3 0 016 0v5"/>',
  menu:'<path d="M2 5H22M2 12H22M2 19H22"/>',
  truck:'<path d="M5 17H1V5H15V17H9M15 9H19L23 14V17H21M15 17H17"/><circle cx="7" cy="18" r="2"/><circle cx="19" cy="18" r="2"/>'
};
function icon(key){
  return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>`;
}
const logo = `<a href="index.html" class="logo" aria-label="NutriCura"><svg width="39" height="41" viewBox="0 0 40 42" aria-hidden="true"><path fill="#286138" d="M18 40Q21 21 34 9Q22 17 20 24Q14 7 39 1Q41 26 24 26L21 40Z"/><path fill="#78a53a" d="M18 29Q11 12 0 14Q1 32 16 32L6 20Z"/></svg>Nutri<span>Cura</span></a>`;
const links = Object.entries({index:"Home",shop:"Shop",about:"About",contact:"Contact"})
  .map(([path,title])=>`<a class="${path===page?'active':''}" href="${path}.html">${title}</a>`).join("");
find("header").innerHTML = `<div class="notice">${icon("truck")} Free delivery on orders above Rs. 1,500</div>
<div class="wrap bar"><button class="plain menu" aria-label="Menu" aria-expanded="false">${icon("menu")}</button>
${logo}<nav>${links}</nav><div class="tools">
<a aria-label="Search products" href="shop.html#search">${icon("search")}</a>
<a aria-label="Cart" class="bag" href="cart.html">${icon("bag")}<b id="count"></b></a></div></div>`;
find("footer").innerHTML = `<div class="wrap">${logo}<div>${links}${owner?'<a href="admin.html">Admin</a>':""}</div><div>Islamabad, Pakistan<br>hello@nutricura.example<br>+92 300 0000000</div></div>`;
find(".menu").onclick = event => {
  const open = find("nav").classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded",open);
};
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));

function updateCount(){
  find("#count").textContent = cart.reduce((sum,item)=>sum+item.qty,0);
}
function saveCart(){
  localStorage.setItem("greenroots-cart",JSON.stringify(cart));
  updateCount();
}
updateCount();

function card(p){
  return `<a class="card" href="product.html?id=${p.id}">
    <img src="images/p${p.image}.webp" alt="">
    <h3>${p.name}</h3>From ${money(p.prices[0])}
    <span>View Product ${icon("arrow")}</span></a>`;
}
if(page==="index") find("#best").innerHTML=products.filter(p=>p.best).map(card).join("");

// The cart and checkout use the same totals.
function lineTotal(item){
  return productById(item.id).prices[item.size]*item.qty;
}
function totals(){
  const subtotal = cart.reduce((sum,item)=>sum+lineTotal(item),0);
  const delivery = subtotal>1500 || subtotal===0 ? 0 : 200;
  return {subtotal,delivery,total:subtotal+delivery};
}
function summary(){
  const {subtotal,delivery,total}=totals();
  return `<p class="row">Subtotal <span>${money(subtotal)}</span></p>
  <p class="row">Delivery <span>${delivery?money(delivery):"Free"}</span></p>
  <strong class="row">Total <span>${money(total)}</span></strong>`;
}
function emptyCart(){
  find("main").innerHTML='<h1>Your cart is empty</h1><a class="button" href="shop.html">Shop Now</a>';
}

// Use browser validation and reject blank text fields.
function validate(form){
  form.querySelectorAll("input,textarea").forEach(field=>{
    field.oninput = ()=>{
      const valid = field.value.trim().length >= Math.max(1,field.minLength);
      field.setCustomValidity(valid?"":"Please enter a complete value.");
    };
  });
}

// Refresh totals after using Back or changing another tab.
function syncCart(){
  cart = JSON.parse(localStorage.getItem("greenroots-cart") || "[]");
  updateCount();
  if(page==="cart" || page==="checkout") location.reload();
}
window.addEventListener("pageshow",event=>{if(event.persisted) location.reload();});
window.addEventListener("storage",event=>{if(event.key==="greenroots-cart") syncCart();});
