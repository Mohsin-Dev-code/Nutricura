// Only trust identity headers set by the Sites gateway.
const ownerHash = "dbbaa5204f7194d998a06a08af33eda52f2398ea0d6fde330edaf8d95c33efeb";
const statuses = ["New","Processing","Dispatched","Delivered","Cancelled"];
async function isOwner(request){
  if(!request.headers.get("oai-authenticated-user-id")) return false;
  const email=request.headers.get("oai-authenticated-user-email")?.trim().toLowerCase();
  if(!email) return false;
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(email));
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,"0")).join("")===ownerHash;
}
function json(data,status=200){
  return Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
}
function check(condition,message,status=400){
  if(!condition) throw json({error:message},status);
}
function field(value,min,max){
  check(typeof value==="string" && value.trim().length>=min && value.length<=max && !/[<>]/.test(value),"Check the text fields and remove angle brackets.");
  return value.trim();
}
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;

// Overlay database edits on the twelve starter products.
async function catalogue(db){
  const list=new Map(products.map(p=>[p.id,{...p,image:p.id,active:true,revision:0}]));
  const {results}=await db.prepare("SELECT * FROM products ORDER BY id").all();
  for(const row of results) list.set(row.id,{...JSON.parse(row.data),id:row.id,revision:row.revision});
  return [...list.values()];
}

async function saveProduct(db,p){
  check(["Seeds","Fruits"].includes(p.category) && integer(p.image,0,11),"Choose a category and picture.");
  check(Array.isArray(p.prices) && p.prices.length===3 && p.prices.every(n=>integer(n,1,1000000)),"Enter three positive whole PKR prices.");
  const data=JSON.stringify({
    name:field(p.name,2,60),description:field(p.description,2,700),
    benefits:field(p.benefits,2,400),life:field(p.life,2,90),
    image:p.image,category:p.category,prices:p.prices,best:p.best===true,active:p.active===true
  });
  if(p.id===null){
    await db.prepare("INSERT INTO products(id,data) SELECT MAX(11,COALESCE(MAX(id),11))+1, ? FROM products").bind(data).run();
  }else{
    check(integer(p.id,0,1e9)&&integer(p.revision,0,1e9),"Invalid product.");
    const result=p.revision===0 && p.id<products.length
      ? await db.prepare("INSERT OR IGNORE INTO products(id,data) VALUES(?,?)").bind(p.id,data).run()
      : await db.prepare("UPDATE products SET data=?,revision=revision+1 WHERE id=? AND revision=?").bind(data,p.id,p.revision).run();
    check(result.meta.changes===1,"Product changed elsewhere. Refresh before editing.",409);
  }
  return json({ok:true});
}

async function placeOrder(db,body){
  const {id,items}=body;
  check(typeof id==="string" && /^[a-f0-9-]{36}$/.test(id),"Invalid order reference.");
  check(Array.isArray(items)&&items.length>0&&items.length<=150,"Check your cart.");
  const customer={
    name:field(body.name,2,100),phone:field(body.phone,11,16),
    address:field(body.address,6,500),city:field(body.city,2,80)
  };
  check(/^(0|\+92)3[0-9]{2}[ -]?[0-9]{7}$/.test(customer.phone),"Enter a valid Pakistani mobile number.");
  check([customer.name,customer.city].every(s=>/\p{L}/u.test(s)&&/^[\p{L}\p{M} .'’\-]+$/u.test(s)),"Check your name and city.");
  const list=await catalogue(db);
  const seen=new Set();
  let subtotal=0;
  const lines=items.map(item=>{
    const p=list.find(p=>p.id===item?.id && p.active);
    check(p && integer(item.size,0,2) && integer(item.qty,1,999),"Check availability and use 1–999 packs per weight.",409);
    const key=p.id+"-"+item.size;
    check(!seen.has(key),"Duplicate cart item.");
    seen.add(key);
    const price=p.prices[item.size];
    check(price===item.price,"Prices changed. Return to the cart to review your new total.",409);
    subtotal+=price*item.qty;
    return {brand:"NutriCura",id:p.id,name:p.name,weight:weights[item.size],price,qty:item.qty};
  });
  const delivery=subtotal>1500?0:200;
  const buyer=JSON.stringify(customer),packed=JSON.stringify(lines);
  // A retry with the same reference cannot create a duplicate.
  const saved=await db.prepare("INSERT OR IGNORE INTO orders(id,customer,items,subtotal,delivery) VALUES(?,?,?,?,?)")
    .bind(id,buyer,packed,subtotal,delivery).run();
  if(!saved.meta.changes){
    const prior=await db.prepare("SELECT customer,items FROM orders WHERE id=?").bind(id).first();
    check(prior?.customer===buyer && prior.items===packed,"Order already submitted. Check your reference.",409);
  }
  return json({id,total:subtotal+delivery},201);
}

async function handle(req,env){
  const url=new URL(req.url);
  let path=url.pathname;
  if(path==="/") path="/index.html";
  if(!path.includes(".") && !path.startsWith("/api/")) path+=".html";
  const db=env.DB;
  const admin=path.startsWith("/api/admin") || path==="/admin.html";
  if(admin) check(await isOwner(req),"Only the signed-in store owner can open this page.",403);
  if(req.method==="POST"){
    check(req.headers.get("origin")===url.origin && req.headers.get("content-type")==="application/json","Invalid request origin or type.",403);
    const raw=await req.text();
    check(raw.length<32000,"Request too large.",413);
    const body=JSON.parse(raw);
    check(body && typeof body==="object","Invalid request.");
    if(path==="/api/orders") return placeOrder(db,body);
    if(path==="/api/admin/product") return saveProduct(db,body);
    if(path==="/api/admin/status"){
      check(statuses.includes(body.status) && typeof body.id==="string" && statuses.includes(body.previous),"Invalid order status.");
      const result=await db.prepare("UPDATE orders SET status=? WHERE id=? AND status=?").bind(body.status,body.id,body.previous).run();
      check(result.meta.changes===1,"Order changed elsewhere. Refresh and retry.",409);
      return json({ok:true});
    }
  }
  check(req.method==="GET"||req.method==="HEAD","Unsupported method.",405);
  if(path==="/api/admin"){
    const {results}=await db.prepare("SELECT * FROM orders ORDER BY placed DESC,rowid DESC").all();
    return json({products:await catalogue(db),statuses,orders:results.map(o=>({...o,items:JSON.parse(o.items),customer:JSON.parse(o.customer)}))});
  }
  if(path==="/js/products.js"){
    const available=(await catalogue(db)).filter(p=>p.active);
    const script="const weights="+JSON.stringify(weights)+";const products="+JSON.stringify(available)+";const owner="+await isOwner(req)+";";
    return new Response(script,{headers:{"Content-Type":"text/javascript; charset=utf-8","Cache-Control":"private, no-store"}});
  }
  check(Object.hasOwn(assets,path),"Page not found.",404);
  const [type,bytes]=assets[path];
  return new Response(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)),{headers:{
    "Content-Type":type,"X-Content-Type-Options":"nosniff","Cache-Control":type==="image/webp"||path.includes("/vendor/")?"private, max-age=86400":"private, no-cache"
  }});
}
export default {
  async fetch(req,env){
    try{return await handle(req,env);}
    catch(error){
      if(error instanceof Response) return error;
      if(error instanceof SyntaxError) return json({error:"Invalid data."},400);
      return json({error:"Could not complete the request. Please try again."},500);
    }
  }
};
