import { readCodes, logits } from "../../src/attach/ocr"; import fs from "fs";
const R=process.cwd()+"/"; const ref=JSON.parse(fs.readFileSync(R+"ref.json","utf8")); let mx=0; ref.x.forEach((x:number[][],i:number)=>{const y=logits(x.flat()); y.forEach((v,k)=>mx=Math.max(mx,Math.abs(v-ref.y[i][k])))});
const T=JSON.parse(fs.readFileSync(R+"sc/truth.json","utf8")).filter((t:any)=>t.s%4===+process.argv[2]);
(async()=>{ if(process.argv[2]==="0")console.log("network differs from training by at most",mx.toFixed(4)); for(const t of T){const t0=performance.now(); const h=await readCodes({width:1400,height:1050,data:fs.readFileSync(R+`sc/${t.s}.rgba`)},t.pre); console.log(JSON.stringify({...t,ms:Math.round(performance.now()-t0),h:h.map(x=>[x.digits,+x.score.toFixed(2)])}))}})();
