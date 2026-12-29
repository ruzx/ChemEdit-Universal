// Runs the ChemEdit engine alone (no Obsidian, no other library) on the same molecules.
import { readFileSync, writeFileSync } from "node:fs";
import { performance as P } from "node:perf_hooks";
import { smilesToDoc, docToSmiles, docToMolfile, parseMolfile, parseAny, computeProperties, writeCdxml, writeKet } from "ENGINE/src/chem/index";
const S = process.argv[2];
const ref = JSON.parse(readFileSync(`ref${S}.json`, "utf8"));
const out: any[] = []; const T: Record<string, number> = {};
const t = <X,>(k: string, f: () => X): X => { const a = P.now(); try { return f(); } finally { T[k] = (T[k] ?? 0) + P.now() - a; } };
for (const r of ref) {
  const o: any = {};
  const safe = (k: string, f: () => any) => { try { o[k] = f(); } catch (e: any) { o[k] = null; (o.err ??= {})[k] = String(e.message ?? e).slice(0, 120); } };
  let doc: any; safe("ok", () => { doc = t("read SMILES + 2D layout", () => smilesToDoc(r.smiles)); return 1; });
  if (doc) {
    safe("smi", () => t("write SMILES", () => docToSmiles(doc)));
    safe("mol", () => docToMolfile(doc)); safe("cdxml", () => writeCdxml(doc)); safe("ket", () => writeKet(doc));
    safe("p", () => { const p = t("formula and masses", () => computeProperties(doc))!; return [p.formula, p.mw, p.exactMass]; });
    if (o.mol) safe("mol_rt", () => docToSmiles(parseMolfile(o.mol)));
    if (o.cdxml) safe("cdxml_rt", () => docToSmiles(parseAny(o.cdxml, "cdxml")));
    if (o.ket) safe("ket_rt", () => docToSmiles(parseAny(o.ket, "ket")));
  }
  safe("rdmol", () => docToSmiles(t("read Molfile", () => parseMolfile(r.mol))));
  delete o.ket; out.push(o);
}
writeFileSync(`engine${S}.json`, JSON.stringify(out));
console.log("ms per molecule", Object.fromEntries(Object.entries(T).map(([k, v]) => [k, +(v / ref.length).toFixed(3)])));
