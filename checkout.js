if(!cart.length) emptyCart();
else {
  find("#order").innerHTML = cart.map(item=>
    `<p class="row">${productById(item.id).name} · ${weights[item.size]} × ${item.qty}<span>${money(lineTotal(item))}</span></p>`
  ).join("") + summary();
  validate(find("form"));
  const form=find("form");
  const reference=crypto.randomUUID();
  const button=find("form button");
  form.onsubmit=async event=>{
    event.preventDefault();
    if(button.disabled) return;
    button.disabled=true;
    button.textContent="Saving order…";
    const [name,phone,address,city]=form.elements;
    const order={
      id:reference,name:name.value,phone:phone.value,address:address.value,city:city.value,
      items:cart.map(item=>({...item,price:productById(item.id).prices[item.size]}))
    };
    try{
      const response=await fetch("/api/orders",{
        method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(order)
      });
      const result=await response.json();
      if(!response.ok) throw new Error(result.error);
      find("main").innerHTML=`<h1>Order confirmed</h1>
        <h3>NC-${reference.slice(0,8).toUpperCase()}</h3>
        <p>Keep this reference for your records. Pay ${money(result.total)} on delivery.</p>
        <a class="button" href="shop.html">Continue shopping</a>`;
      cart=[];
      saveCart();
    }catch(error){
      find("#error").textContent=error.message+" Your cart is still saved.";
      button.disabled=false;
      button.textContent="Place Order";
    }
  };
}
