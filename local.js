// Local development only. Never expose this server to the internet.
import {createServer} from "node:http";
import {database} from "./database.js";
import worker from "./dist/local.mjs";
const port=Number(process.argv.includes("--port")?process.argv[process.argv.indexOf("--port")+1]:4173);
const DB=database("greenroots.sqlite");
createServer(async(req,res)=>{
  if(!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host)){
    res.writeHead(403).end();
    return;
  }
  const headers=new Headers(req.headers);
  headers.set("oai-authenticated-user-id","local");
  headers.set("oai-authenticated-user-email","owner@localhost");
  const chunks=[];
  for await(const chunk of req) chunks.push(chunk);
  const request=new Request("http://"+req.headers.host+req.url,{
    method:req.method,headers,body:chunks.length?Buffer.concat(chunks):undefined
  });
  const response=await worker.fetch(request,{DB});
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port,"127.0.0.1",()=>console.log("NutriCura at http://127.0.0.1:"+port));
