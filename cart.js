function renderCart(){
  if(!cart.length) return emptyCart();
  find("#items").innerHTML = cart.map((item,index)=>{
    const p = productById(item.id);
    return `<div class="row item">
      <img src="images/p${p.image}.webp" alt="">
      <div><strong>${p.name}</strong><br>${weights[item.size]} · ${money(p.prices[item.size])}
        <br><button class="plain" data-action="remove" data-index="${index}">Remove</button>
      </div>
      <div class="step">
        <button aria-label="Decrease" data-action="less" data-index="${index}">−</button>
        ${item.qty}
        <button aria-label="Increase" data-action="more" data-index="${index}">+</button>
      </div>
      <strong>${money(lineTotal(item))}</strong>
    </div>`;
  }).join("");
  find("#summary").innerHTML = summary();
}
find("#items").onclick = event=>{
  const {action,index} = event.target.dataset;
  if(!action) return;
  if(action==="remove") cart.splice(index,1);
  if(action==="less" && cart[index].qty>1) cart[index].qty--;
  if(action==="more") cart[index].qty++;
  saveCart();
  renderCart();
};
renderCart();
