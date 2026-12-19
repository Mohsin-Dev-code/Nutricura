const product = productById(Number(params.get("id")));
if(!product) {
  find("main").innerHTML='<h1>Product unavailable</h1><a class="button" href="shop.html">Back to shop</a>';
} else {
document.title = product.name + " | NutriCura";
find("#photo").src = "images/p"+product.image+".webp";
find("#photo").alt = product.name;
for(const field of ["name","description","benefits","life"]){
  find("#"+field).textContent = product[field];
}
const weight = find("#weight");
weight.innerHTML = weights.map((w,i)=>`<option value="${i}">${w} — ${money(product.prices[i])}</option>`).join("");
let qty = 1;
function refresh(){
  find("output").value = qty;
  find("#price").textContent = money(product.prices[weight.value]*qty);
  find("#added").textContent = "";
}
weight.onchange = refresh;
find("#less").onclick = ()=>{qty=Math.max(1,qty-1); refresh();};
find("#more").onclick = ()=>{qty++; refresh();};
refresh();

find("#add").onclick = ()=>{
  // Only merge packs of the same product and weight.
  const size = Number(weight.value);
  const item = cart.find(row=>row.id===product.id && row.size===size);
  if(item) item.qty+=qty;
  else cart.push({id:product.id,size,qty});
  saveCart();
  find("#added").innerHTML = `Added ${qty} × ${weights[size]}. <a href="cart.html"><u>View cart →</u></a>`;
};
}
