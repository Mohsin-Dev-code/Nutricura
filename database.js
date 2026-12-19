// Local adapter for the same SQL statements used by hosted D1.
import {DatabaseSync} from "node:sqlite";
import fs from "node:fs";
export function database(file=":memory:"){
  const db=new DatabaseSync(file);
  for(const file of fs.readdirSync("./drizzle").sort()) db.exec(fs.readFileSync("./drizzle/"+file,"utf8"));
  return {
    prepare(sql){
      const stmt=db.prepare(sql);
      let args=[];
      return {
        bind(...values){args=values;return this;},
        run(){return {meta:stmt.run(...args)};},
        first(){return stmt.get(...args);},
        all(){return {results:stmt.all(...args)};}
      };
    }
  };
}
