import assert from "node:assert/strict";
import {database} from "./database.js";
import worker from "./dist/local.mjs";
const DB=database();
const origin="https://store.test";
async function call(path,body,expected=200,owner=true){
  const headers={origin,"content-type":"application/json"};
  if(owner){
    headers["oai-authenticated-user-id"]="local";
    headers["oai-authenticated-user-email"]="owner@localhost";
  }
  const req=new Request(origin+path,{headers,method:body?"POST":"GET",body:JSON.stringify(body)});
  const response=await worker.fetch(req,{DB});
  const data=await response.text();
  assert.equal(response.status,expected,path+" "+data.slice(0,150));
  return response.headers.get("content-type").includes("json")?JSON.parse(data):data;
}
const admin="/api/admin",orders="/api/orders";
await call(admin,undefined,403,false);
await call(admin+"/product",{},403,false);
await call("/admin.html",undefined,403,false);
const list=(await call(admin)).products;
assert.equal(list.length,12);
const order={id:crypto.randomUUID(),name:"Test Buyer",address:"Sample Street",city:"Lahore",phone:"03000000000",
  items:[{id:6,size:0,qty:2,price:750}]};
await call(orders,{...order,phone:"123"},400);
await call(orders,{...order,items:[{...order.items[0],price:1}]},409);
assert.equal((await call(orders,order,201,false)).total,1700);
await call(orders,order,201,false);
assert.equal((await call(admin)).orders.length,1);
order.id=crypto.randomUUID();
order.items.push({id:6,size:1,qty:1,price:1450});
assert.equal((await call(orders,order,201)).total,2950);
await call(admin+"/status",{id:order.id,status:"Delivered",previous:"New"});
const edit={...list[6],prices:[900,1600,3000]};
await call(admin+"/product",edit);
await call(admin+"/product",edit,409);
await call(orders,{...order,id:crypto.randomUUID()},409);
const newList=await call(admin);
assert.equal(newList.products[6].prices[0],900);
assert.equal(newList.orders[0].status,"Delivered");
assert.equal(newList.orders[0].items[0].price,750);
await call(admin+"/product",{...edit,id:null,name:"Test mix"});
assert.equal((await call(admin)).products.length,13);
await call(admin+"/product",{...newList.products[6],active:false});
assert(!(await call("/js/products.js")).includes("Walnuts"));
for(const page of ["index","shop","product","cart","checkout","contact","about","admin"])await call("/"+page+".html");
console.log("Passed access, prices, delivery, checkout, retry, order history, product and page tests.");
