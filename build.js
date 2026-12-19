// Package the static files and API in one Worker module.
import fs from "node:fs";
import path from "node:path";
const assets={};
const types={".js":"text/javascript",".css":"text/css",".html":"text/html",".webp":"image/webp"};
for(const name of fs.readdirSync("public",{recursive:true})){
  const type=types[path.extname(name)];
  if(!type || name==="js/products.js") continue;
  assets["/"+name.split(path.sep).join("/")]=[type,fs.readFileSync("public/"+name,"base64")];
}
fs.mkdirSync("dist/server",{recursive:true});
fs.cpSync(".openai","dist/.openai",{recursive:true});
fs.cpSync("drizzle","dist/drizzle",{recursive:true});
fs.writeFileSync("dist/server/index.js",[
  fs.readFileSync("public/js/products.js","utf8"),
  fs.readFileSync("worker/index.js","utf8"),
  "const assets="+JSON.stringify(assets)+";"
].join("\n"));
// Generate a local-only copy with a development identity outside the hosted bundle.
if(process.argv.includes("--local")){
  const {createHash}=await import("node:crypto");
  const hash=createHash("sha256").update("owner@localhost").digest("hex");
  fs.writeFileSync("dist/local.mjs",fs.readFileSync("dist/server/index.js","utf8")
    .replace(/const ownerHash = "[a-f0-9]+";/,'const ownerHash = "'+hash+'";'));
}
