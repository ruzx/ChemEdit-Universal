// Makes src/chem/mmffdata.ts from the published MMFF94 parameter tables, as they stand in RDKit's Params.cpp.
//   node tools/mmff-params.mjs path/to/Params.cpp
// Params.cpp: https://github.com/rdkit/rdkit/blob/master/Code/ForceField/MMFF/Params.cpp (BSD 3-Clause)
// Every number is kept exactly. Numbers become integers (times 1000) in base 36; a field that repeats the line above is left empty.
import { readFileSync, writeFileSync } from "node:fs";
const src = readFileSync(process.argv[2], "utf8");
function table(name) {
  const i = src.indexOf(`defaultMMFF${name}${name === "AngleData" ? "[]" : ""} =`);
  const end = name === "AngleData" ? "};" : ";\n\n";
  let j = src.indexOf(end, i); if (j < 0) j = src.length;
  if (i < 0) throw new Error("no table " + name);
  const text = [...src.slice(i, j).matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).join("").replaceAll("\\n", "\n").replaceAll("\\t", "\t");
  return text.split("\n").filter((l) => l && l !== "EOS" && !/^[*$]/.test(l)).map((l) => l.split(/\t+/));
}
/** keys as they are, values times `f` */
function pack(rows, nKey, nVal, f = 1000) {
  const out = [], last = [];
  const all = rows.map((r) => {
    const v = r.slice(0, nKey + nVal).map(Number).map((x, i) => (i < nKey ? x : Math.round(x * f)));
    if (v.length !== nKey + nVal || v.some((x) => !Number.isFinite(x))) throw new Error("bad line " + r.join(" "));
    r.slice(nKey, nKey + nVal).forEach((x, i) => { if (Math.abs(Number(x) * f - v[nKey + i]) > 1e-6) throw new Error("digits lost " + r.join(" ")); });
    return v;
  });
  for (const v of all) { out.push(v.map((x, i) => (last[i] === x && v.length > 2 ? "" : x.toString(36))).join(" ")); v.forEach((x, i) => { last[i] = x; }); }
  return out.join(",");
}
const def = new Map(table("Def").map((r) => [r[1], r.slice(2, 6)]));
const prop = table("Prop").map((r) => [...r.slice(0, 9), ...(def.get(r[0]) ?? (() => { throw new Error("no levels for " + r[0]); })())]);
const vdw = table("VdW").slice(1);
const T = {
  PROP: pack(prop, 13, 0),
  PBCI: pack(table("PBCI").map((r) => r.slice(1)), 1, 2),
  CHG: pack(table("Chg"), 3, 1, 10000),
  BOND: pack(table("Bond"), 3, 2),
  BNDK: pack(table("Bndk"), 2, 2),
  HL: pack(table("HerschbachLaurie"), 2, 2),
  COV: pack(table("CovRadPauEle"), 1, 2),
  ANGLE: pack(table("AngleData"), 4, 2),
  STBN: pack(table("Stbn"), 4, 2),
  DFSB: pack(table("Dfsb"), 3, 2),
  OOP: pack(table("Oop").slice(0, src.includes("defaultMMFFsOop") ? 117 : undefined), 4, 1),
  TOR: pack(table("Tor").slice(0, 926), 5, 3),
  VDW: pack(vdw.map((r) => [...r.slice(0, 5), { "-": 0, D: 1, A: 2 }[r[5]]]).map((r) => [r[0], r[5], ...r.slice(1, 5)]), 2, 4),
};
const head = `// Made by tools/mmff-params.mjs — do not edit by hand.
//
// The parameters of the Merck molecular force field MMFF94:
//   T. A. Halgren, J. Comput. Chem. 1996, 17, 490-519, 520-552, 553-586, 587-615 (with R. B. Nachbar) and 616-641.
//   Copyright (c) Merck and Co., Inc., 1994, 1995, 1996. All Rights Reserved.
// Taken from RDKit (Code/ForceField/MMFF/Params.cpp, Copyright (C) 2013-2025 Paolo Tosco and other RDKit contributors,
// BSD 3-Clause License; the licence text is in docs/third-party.md).
`;
const body = Object.entries(T).map(([k, v]) => `export const ${k} = "${v}";`).join("\n");
writeFileSync(new URL("../src/chem/mmffdata.ts", import.meta.url), head + "\n" + body + "\n");
console.log(Object.entries(T).map(([k, v]) => `${k} ${v.split(",").length} lines, ${v.length} characters`).join("\n"));
