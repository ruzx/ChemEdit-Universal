import { readFileSync } from "node:fs"; import { performance as P } from "node:perf_hooks";
import { smilesToDoc } from "ENGINE/src/chem/index"; import { prepareSearch, matchPrepared } from "ENGINE/src/chem/props";
const { T, Q, hits } = JSON.parse(readFileSync("sub.json", "utf8"));
let a = P.now(); const t = T.map((s: string) => prepareSearch(smilesToDoc(s))); console.log("prepare", ((P.now() - a) / T.length).toFixed(2), "ms per molecule (once)");
let same = 0, miss = 0, extra = 0; const times: number[] = [], bad: any[] = [];
Q.forEach((q: string, k: number) => { const s = P.now(); const m = prepareSearch(smilesToDoc(q)); const h = new Set(t.flatMap((x: any, i: number) => matchPrepared(x, m) ? [i] : [])); times.push(P.now() - s);
  const w = new Set<number>(hits[k]); const mi = [...w].filter((i) => !h.has(i)), ex = [...h].filter((i) => !w.has(i as number)); miss += mi.length; extra += ex.length; if (mi.length || ex.length) bad.push([q, mi.length, ex.length, T[(mi[0] ?? ex[0]) as number]]); else same++; });
times.sort((x, y) => x - y); console.log({ same, miss, extra, median_ms: times[100].toFixed(1), p95: times[190].toFixed(1), max: times[199].toFixed(1) }); bad.slice(0, 25).forEach((b) => console.log(...b));
