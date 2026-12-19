const category = find("#category");
const search = find("#search");
const sort = find("#sort");
category.value = params.get("category") || "";
if(location.hash==="#search") search.focus();

function showProducts(){
  const term = search.value.trim().toLowerCase();
  const matches = products.filter(p =>
    (!category.value || p.category===category.value) && p.name.toLowerCase().includes(term)
  );
  if(sort.value) matches.sort((a,b)=>Number(sort.value)*(a.prices[0]-b.prices[0]));
  find("#results").innerHTML = matches.map(card).join("") || "<p>No products found. Try another search or category.</p>";
}
find(".filters").oninput = showProducts;
showProducts();
