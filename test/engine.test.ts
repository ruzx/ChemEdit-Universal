import { costs, solventsOf, worstSolvent } from "../src/chem/eln";
import { SOLVENTS as CHEM21, solventInfo, solventsIn } from "../src/chem/solvents";
import { advice, excluded, importance, measured, optCsv, OPT_EXAMPLE, pareto, replay, space, suggest, type OptData } from "../src/chem/optimize";
import { expectedImprovement, fitGP, looPredictions, rmse } from "../src/chem/gp";
import { runCustom, BLANK_CUSTOM, EXAMPLE_CUSTOM } from "../src/chem/customcalc";
import { buildGraph, hydrogenCount, type ChemDoc } from "../src/chem/model";
import { serialize, parseAny, docToSmiles, docToMolfile, computeProperties, parseMolfile, isSubstructure, smilesToDoc, writeRxn, writeSdf, parseSdf, writeCdxml, writeKet, contractAbbreviations, detectFormat } from "../src/chem/index";
import { explainEln, explainMarkdown } from "../src/chem/explain";
import { blockId, blocksOf, locate, replaceBlock } from "../src/chem/block";
import { reseal, sealOf, sealState } from "../src/chem/elnlock";
import { sha256Now } from "../src/chem/sha256";
import { due, stampOf, surplus } from "../src/chem/backupplan";
import { createHash } from "node:crypto";
import { mmffSetup } from "../src/chem/mmff";
import { conformersOf, coordinates, forceFieldOf, optimize, shape3D } from "../src/chem/conformers";
import { findSmarts, fingerprint, parseSmarts, similarity } from "../src/chem/smarts";
import { prepareSearch } from "../src/chem/props";
import { matchTarget, parseLabQuery } from "../src/chem/search";
import mmffRef from "./mmff-ref.json";
import { describeRequest } from "../src/chem/sent";
import { crc32, writeElnFile } from "../src/chem/elnfile";
import { zipEntries } from "../src/spec/mnova";
import { writeFileSync } from "node:fs";
import type { ElnCompound, ElnData } from "../src/chem/eln";
import { isotopeLabel } from "../src/chem/formats";
import { renderSVG } from "../src/render/svg";
import { build3D, modelToXyz, modelToMolfile, MAX_3D_ATOMS, Model3D } from "../src/chem/geom3d";
import { cutMolecule, cutBonds, ionsFor, isotopePattern, massSpectrumSvg, cutTable, matchPeaks } from "../src/chem/masscut";
import { medchemProps, logP, efficiency, chargeAtPh, parsePotency, sarMarkdown } from "../src/chem/medchem";
import { renderModel3D } from "../src/render/model3d";
import { fileModels, kind3D, parseSymOp } from "../src/chem/coords3d";
import { parseCdxml } from "../src/chem/formats";
import { calculateEln, fmtMass } from "../src/chem/eln";
import { parseQty, unitFor, editQty, showMass } from "../src/chem/qty";
import { isCas, casFrom, findReagents, exactReagent, usedReagents, toCompound, looksLikeSmiles, splitVolume, COMMON_SOLVENTS, type Reagent } from "../src/chem/reagents";
import { isLocked, setStatus, unlock, openRanges, allowed } from "../src/chem/elnlock";
import { analyse } from "../src/chem/analysis";
import { predictNmr, acsText, SOLVENTS, spectrumSvg } from "../src/chem/nmr/spectrum";
import { contrastMap, detectLines, detectSpots } from "../src/tlc/image";
import { parseCdx, mdlctToMolfile } from "../src/chem/cdx";
import { parsePlan, layoutPlan, serializePlan, viewGraph, makeFilter, stepReactionSmiles, routeReactionSmiles, normStatus } from "../src/chem/plan";
import { richRuns, plainOf } from "../src/chem/richtext";
import { planToCdxml, planToSvg } from "../src/chem/planexport";
import { cloneDoc, addAtom, addBond } from "../src/chem/model";
import { codeNumbersIn, matchExperiment, attachMarkdown, parseAttachBlock, parseEmbedSize, splitEmbed } from "../src/attach/inbox";
import { rowPasses, yieldColor, findView } from "../src/chem/views";
import { buildSynthesis, contextFor, stepHistory } from "../src/chem/synthesis";
import { parseLabQuery, matchTarget, hillFormula } from "../src/chem/search";
import { expandLink, linkUsable } from "../src/chem/context";
import { parseJcamp } from "../src/attach/jcamp";
import { readDelimited } from "../src/attach/xlsx";
import { JOURNAL_STYLES, setJournalStyle } from "../src/chem/journals";
import { inlineAt, inlineText } from "../src/chem/inline";

import { checkDrawing } from "../src/chem/check";
import { drawingsInOffice, inflateHere } from "../src/chem/office";
import { deflateRawSync, deflateSync, gzipSync, inflateRawSync } from "node:zlib";
import { arrange } from "../src/chem/align";
import { docBBox, components, mergeInto, newId } from "../src/chem/model";
import { issueUrl, reportTitle, scrubPaths } from "../src/chem/report";
import { runCalc } from "../src/units/calc";
import { convert } from "../src/units/units";
import { parseJcampAll } from "../src/spec/parsers";
import { calculateEln as calcE, greenMetrics } from "../src/chem/eln";
import { draft, escapeText, fromLabBook, plain, resolve, unused, withRefs } from "../src/chem/procedure";
import { buildSupportingInfo as si } from "../src/chem/si";
import { readShared, shareLink, sharedNote } from "../src/chem/share";
import { parseIdcode } from "../src/chem/idcode";
import { readStock, repairCas, searchStock, stockDoc, stockReagents } from "../src/chem/stock";
import { docToNative } from "../src/chem/index";
import { addLegend, clearMarks, hasLook, marksIn, setMark } from "../src/chem/marks";
import { turnToMatch } from "../src/chem/match";
import { besideArrow } from "../src/chem/align";
import { changedBonds, totalCharge, unpaired, xtbArgs, xtbProblem } from "../src/chem/xtb";
import { parseLabQuery } from "../src/chem/search";

import { sha256, stampRequest, stampTime } from "../src/chem/timestamp";
import { findReagents as findR } from "../src/chem/reagents";
import { formatCode, lastNumber, matchExperiment as matchE } from "../src/attach/inbox";
import { bodyOf, readCard, setOptions, writeCard } from "../src/chem/card3d";
import { Gfn2 } from "../src/chem/gfn2";
import { qmHessianRows, qmOptimize, thermo } from "../src/chem/gfn2job";
import { parseNmredata, isNmredata } from "../src/spec/mnova";

/** a small CDX file, built in the CDX test and used again in the Office test */
let sampleCdx = new Uint8Array(0);

let fails = 0;
const eq = (name: string, got: any, exp: any) => {
  const ok = JSON.stringify(got) === JSON.stringify(exp);
  if (!ok) { fails++; console.log("FAIL", name, "got", got, "expected", exp); } else console.log("ok  ", name, got);
};
const near = (name: string, got: number, exp: number, tol = 0.02) => {
  const ok = Math.abs(got - exp) <= tol;
  if (!ok) { fails++; console.log("FAIL", name, got, "expected", exp); } else console.log("ok  ", name, got.toFixed(3));
};

const cases: Array<[string, string, number]> = [
  ["ethanol", "CCO", 46.069],
  ["benzene", "c1ccccc1", 78.114],
  ["aspirin", "CC(=O)Oc1ccccc1C(=O)O", 180.159],
  ["caffeine", "Cn1cnc2c1c(=O)n(C)c(=O)n2C", 194.194],
  ["pyrrole", "c1cc[nH]c1", 67.091],
  ["indole", "c1ccc2[nH]ccc2c1", 117.151],
  ["naphthalene", "c1ccc2ccccc2c1", 128.174],
  ["pyridinium", "C[n+]1ccccc1", 94.137],
  ["acetate", "CC(=O)[O-]", 59.044],
  ["NaCl", "[Na+].[Cl-]", 58.44],
  ["thiophene", "c1ccsc1", 84.14],
  ["azulene", "c1ccc2cccc2cc1", 128.174],
  ["ibuprofen", "CC(C)Cc1ccc(cc1)C(C)C(=O)O", 206.285],
  ["cholesterol", "C[C@H](CCCC(C)C)[C@H]1CC[C@@H]2[C@@]1(CC[C@H]3[C@H]2CC=C4[C@@]3(CC[C@@H](C4)O)C)C", 386.664],
  ["adamantane", "C1C2CC3CC1CC(C2)C3", 136.238],
  ["norbornane", "C1CC2CCC1C2", 96.173],
  ["spiro", "C1CCC2(C1)CCCC2", 124.227],
  ["cubane", "C12C3C4C1C5C2C3C45", 104.152],
  ["paclitaxel-core-ish", "CC1=C2C(C(=O)C3(C(CC4C(C3C(C(C2(C)C)(CC1O)O)OC(=O)C5=CC=CC=C5)(CO4)OC(=O)C)O)C)O", 544.597],
];
for (const [name, smi, mw] of cases) {
  const d = parseAny(smi);
  const p = computeProperties(d)!;
  near(`MW ${name} (${p.formula})`, p.mw, mw, 0.05);
  // round trip
  const out = docToSmiles(d);
  const p2 = computeProperties(parseAny(out))!;
  eq(`roundtrip formula ${name} -> ${out}`, p2.formula, p.formula);
  // bonds length sanity
  const bad = d.bonds.filter((b) => { const A = d.atoms.find((a) => a.id === b.a)!, B = d.atoms.find((a) => a.id === b.b)!; const L = Math.hypot(A.x - B.x, A.y - B.y); return L < 0.7 || L > 1.4; });
  if (["adamantane", "cubane", "paclitaxel-core-ish"].includes(name)) { if (bad.length) console.log("   note: distorted bonds in cage", name, bad.length); }
  else eq(`bond lengths ${name}`, bad.length, 0);
  // atom clashes
  let clash = 0;
  for (let i = 0; i < d.atoms.length; i++) for (let j = i + 1; j < d.atoms.length; j++) if (Math.hypot(d.atoms[i].x - d.atoms[j].x, d.atoms[i].y - d.atoms[j].y) < 0.5) clash++;
  if (clash) console.log("   note: clashes", name, clash);
}

// stereo round trips
const stereo: Array<[string, string]> = [
  ["L-Ala", "N[C@@H](C)C(=O)O"],
  ["D-Ala", "N[C@H](C)C(=O)O"],
  ["trans-2-butene", "C/C=C/C"],
  ["cis-2-butene", "C/C=C\\C"],
  ["E-stilbene", "c1ccccc1/C=C/c1ccccc1"],
  ["(R)-CHFClBr", "F[C@H](Cl)Br"],
  ["(S)-CHFClBr", "F[C@@H](Cl)Br"],
  ["quaternary", "C[C@](N)(O)CC"],
];
for (const [name, smi] of stereo) {
  const d = parseAny(smi);
  const out = docToSmiles(d);
  console.log("     ", name, smi, "->", out, " wedges:", d.bonds.filter((b) => b.stereo).length);
}

// Molfile round trip
const mol = docToMolfile(parseAny("CC(=O)Oc1ccccc1C(=O)O"));
const back = parseMolfile(mol);
eq("mol roundtrip formula", computeProperties(back)!.formula, "C9H8O4");
eq("mol charge", computeProperties(parseMolfile(docToMolfile(parseAny("C[N+](C)(C)C.[Cl-]"))))!.formula, "C4H12ClN");

// reaction
const rx = parseAny("CC(=O)O.OCC>>CC(=O)OCC.O");
eq("reaction arrows", rx.arrows.length, 1);
eq("reaction pluses", rx.pluses.length, 2);
eq("reaction smiles", docToSmiles(rx).includes(">"), true);
console.log("     reaction ->", docToSmiles(rx));

// substructure
eq("sub benzene in aspirin", isSubstructure("CC(=O)Oc1ccccc1C(=O)O", "c1ccccc1"), true);
eq("sub kekule benzene", isSubstructure("c1ccc2ccccc2c1", "C1=CC=CC=C1"), true);
eq("sub not N in aspirin", isSubstructure("CC(=O)Oc1ccccc1C(=O)O", "CN"), false);
eq("sub carboxylic", isSubstructure("CC(C)Cc1ccc(cc1)C(C)C(=O)O", "C(=O)O"), true);

// abbreviations
const d = smilesToDoc("CC");
d.atoms[1].label = "OMe"; d.atoms[1].el = "*"; d.atoms[1].expand = "OC";
eq("abbrev expand", docToSmiles(d), "COC");
eq("abbrev formula", computeProperties(d)!.formula, "C2H6O");

// non-stereogenic centre with a wedge must not get @/@@
{
  const d = smilesToDoc("CC(C)(N)C(=O)O");
  const c = d.atoms.find((a) => a.el === "C" && d.bonds.filter((b) => b.a === a.id || b.b === a.id).length === 4)!;
  const nb = d.bonds.find((b) => (b.a === c.id || b.b === c.id) && d.atoms.find((a) => a.id === (b.a === c.id ? b.b : b.a))!.el === "N")!;
  if (nb.a !== c.id) { const t = nb.a; nb.a = nb.b; nb.b = t; }
  nb.stereo = 1;
  eq("no chirality on symmetric centre", docToSmiles(d).includes("@"), false);
}
// stereo idempotence
for (const s of ["N[C@@H](C)C(=O)O", "C[C@H](CCCC(C)C)[C@H]1CC[C@@H]2[C@@]1(CC[C@H]3[C@H]2CC=C4[C@@]3(CC[C@@H](C4)O)C)C", "C/C=C/C=C/C(=O)OC", "CC1(C)S[C@@H]2[C@H](NC(=O)Cc3ccccc3)C(=O)N2[C@H]1C(=O)O"]) {
  const o1 = docToSmiles(parseAny(s)), o2 = docToSmiles(parseAny(o1));
  eq("stereo stable " + s.slice(0, 18), o1, o2);
  eq("stereo count kept " + s.slice(0, 18), (o1.match(/@/g) ?? []).length > 0 || !s.includes("@"), true);
}

// v2.1: canonical aromatic SMILES
eq("aromatic aspirin", docToSmiles(parseAny("CC(Oc1c(C(O)=O)cccc1)=O")), "CC(=O)Oc1ccccc1C(=O)O");
eq("canonical independent of input order", docToSmiles(parseAny("OC(=O)c1ccccc1OC(C)=O")), docToSmiles(parseAny("CC(=O)Oc1ccccc1C(=O)O")));
eq("kekule option", docToSmiles(parseAny("c1ccccc1"), { aromatic: false }), "C1=CC=CC=C1");
// formats
for (const [fmt, w] of [["rxn", writeRxn], ["cdxml", writeCdxml], ["ket", writeKet]] as const) {
  const src = parseAny("CC(=O)O.OCC>>CC(=O)OCC");
  const txt = (w as any)(src);
  eq(`${fmt} detect`, detectFormat(txt), fmt);
  eq(`${fmt} roundtrip`, docToSmiles(parseAny(txt)), docToSmiles(src));
}
{
  const sdf = writeSdf([{ doc: parseAny("CCO"), name: "ethanol", fields: { CAS: "64-17-5" } }, { doc: parseAny("C[C@H](N)C(=O)O"), name: "Ala" }]);
  const r = parseSdf(sdf);
  eq("sdf records", r.map((x) => [x.name, docToSmiles(x.doc)]), [["ethanol", "CCO"], ["Ala", "C[C@H](N)C(=O)O"]]);
  eq("sdf fields", r[0].fields.CAS, "64-17-5");
}
// abbreviations contract/expand
{
  const d = parseAny("CC(C)(C)[Si](C)(C)OCc1ccc([N+](=O)[O-])cc1C(F)(F)F");
  const c = contractAbbreviations(d);
  eq("contract labels", c.atoms.filter((a) => a.label).map((a) => a.label).sort(), ["CF3", "NO2", "OTBS"]);
  eq("contract preserves smiles", docToSmiles(c), docToSmiles(d));
}
// analysis
{
  const an = analyse(parseAny("CC(=O)Oc1ccccc1C(=O)O"))!;
  near("[M+H]+ aspirin", an.adducts[0].mz, 181.0495, 0.0005);
  near("EA C aspirin", an.ea.find((x) => x.el === "C")!.pct, 60.0, 0.01);
  eq("DBE aspirin", an.dbe, 6);
  eq("stereocentres alanine", analyse(parseAny("CC(N)C(=O)O"))!.stereo, 1);
}
// ELN stoichiometry (ChemEdit 1.x format)
{
  const c = calculateEln({ reactants: [{ smiles: "OC(=O)c1ccccc1O", mass: 1380, is_limiting: true }, { smiles: "CC(=O)OC(C)=O", eq: 3, density: 1.08 }], products: [{ smiles: "CC(=O)Oc1ccccc1C(=O)O", mass_isolated: 1530 }] });
  near("eln ref mmol", c.refMmol!, 9.991, 0.01);
  near("eln Ac2O volume", c.rows[1].volume!, 2.833, 0.01);
  near("eln yield", c.products[0].yieldPct!, 85.0, 0.2);
}

// NMR prediction (increment tables; ±0.3 ppm 1H)
{
  const ea = predictNmr(parseAny("CCOC(C)=O"));
  eq("EtOAc 1H signals", ea.h.map((s) => [s.mult, s.n]), [["q", 2], ["s", 3], ["t", 3]]);
  near("EtOAc OCH2", ea.h[0].shift, 4.12, 0.3);
  near("EtOAc C=O", ea.c[0].shift, 171.1, 3);
  const an = predictNmr(parseAny("COc1ccccc1"));
  near("anisole OMe", an.h.find((s) => s.n === 3)!.shift, 3.80, 0.2);
  eq("anisole 13C count", an.c.length, 5);
  eq("ACS text", acsText(ea.h, "1H", 400, SOLVENTS[0]).startsWith("¹H NMR (400 MHz, CDCl₃) δ 4.25 (q, J = 7.0 Hz, 2H)"), true);
  eq("pyridine H2", predictNmr(parseAny("c1ccncc1")).h[0].shift > 8.3, true);
  eq("kekulé pyrrole NH kept", predictNmr(parseAny("C1=CNC=C1")).h.some((s) => s.exch), true);
  eq("spectrum svg", spectrumSvg(an.h, { nucleus: "1H", mhz: 400 }).includes("ce-nmr-sig"), true);
  // fused heteroaromatics: the benzo ring is not symmetric (indole H4 7.65 / H7 7.40 / H6 7.19 / H5 7.12)
  const ind = predictNmr(parseAny("c1ccc2[nH]ccc2c1")).h.filter((s) => !s.exch && s.shift > 7.0).map((s) => s.shift);
  eq("indole benzo H all different", new Set(ind.map((x) => x.toFixed(2))).size, ind.length);
  near("indole H4", Math.max(...ind), 7.65, 0.15);
  const q = predictNmr(parseAny("c1ccc2ncccc2c1")).h.map((s) => s.shift);
  near("quinoline H8", q.sort((a, b) => b - a)[2], 8.11, 0.2);
  near("aryl acetate CH3", predictNmr(parseAny("CC(=O)Oc1ccccc1")).h.find((s) => s.n === 3)!.shift, 2.29, 0.15);
  near("Boc NH", predictNmr(parseAny("CC(C)(C)OC(=O)NCC")).h.find((s) => s.exch)!.shift, 4.7, 0.3);
  near("anilide NH", predictNmr(parseAny("CC(=O)Nc1ccccc1")).h.find((s) => s.exch)!.shift, 7.3, 0.3);
  // 8-aminoquinoline amides: chelated N-H and deshielded H-7
  near("8-AQ benzamide NH", predictNmr(parseAny("O=C(Nc1cccc2cccnc12)c1ccccc1")).h.find((s) => s.exch)!.shift, 10.7, 0.3);
  near("8-AQ acetamide NH", predictNmr(parseAny("CC(=O)Nc1cccc2cccnc12")).h.find((s) => s.exch)!.shift, 9.8, 0.3);
  eq("8-AQ H-7 deshielded", Math.max(...predictNmr(parseAny("CC(=O)Nc1cccc2cccnc12")).h.filter((s) => !s.exch).map((s) => s.shift)) > 8.5, true);
}
// synthesis-plan parser
{
  const g = parsePlan("[[EXP-001]] -> [[EXP-002]] -> [[EXP-003]]\n[[EXP-005]] -> [[EXP-002]]\nC1=CC=CC=C1 -> Intermediate Step -> [[EXP-005]]\nNode A -> Node B\n\nNode B -> Node A\nCCO -[PCC]-> CC=O".split("\n"), (t) => { try { return parseAny(t, "smiles").atoms.length > 0; } catch { return false; } });
  eq("plan nodes", [...g.nodes.values()].map((n) => n.kind[0]).join(""), "llllsttts s".replace(" ", ""));
  eq("plan edges", g.edges.length, 8);
  eq("plan label", g.edges.find((e) => e.label)?.label, "PCC");
  const l = layoutPlan(g);
  eq("plan cycle → back edge", g.edges.filter((e) => e.back).length, 1);
  // round trip: serialise → parse gives the same graph
  g.pos.set("text:Node A", { x: 120, y: 80 });
  const txt = serializePlan(g, { path: "ELN" });
  const g2 = parsePlan(txt.split("\n").filter((l) => !/^path:/.test(l)), (t) => { try { return parseAny(t, "smiles").atoms.length > 0; } catch { return false; } });
  eq("plan round-trip nodes", [...g2.nodes.keys()].sort(), [...g.nodes.keys()].sort());
  eq("plan round-trip edges", g2.edges.map((e) => e.from + ">" + e.to + (e.label ?? "")).sort(), g.edges.map((e) => e.from + ">" + e.to + (e.label ?? "")).sort());
  eq("plan round-trip pos", g2.pos.get("text:Node A"), { x: 120, y: 80 });
  eq("plan quoted label", serializePlan(parsePlan(['"Idea: C–H arylation" ..> [[EXP-3]]']), {}), 'Idea: C–H arylation ..> [[EXP-3]]');
  eq("plan dashed label", serializePlan(parsePlan(["A -[PCC]..> B"]), {}), "A -[PCC]..> B");
  eq("plan EXP-002 after EXP-001", l.pos.get("link:exp-002")!.layer > l.pos.get("link:exp-001")!.layer, true);
}

// rich text + captions + plan exports
{
  const sub = (s: string) => richRuns(s).map((r) => (r.sub ? "_" + r.t : r.sup ? "^" + r.t : r.t)).join("");
  eq("formula subscripts", sub("Cs2CO3, Pd(OAc)2, Et3N"), "Cs_2CO_3, Pd(OAc)_2, Et_3N");
  eq("no false subscripts", sub("Step 2, 4 h, 60 °C"), "Step 2, 4 h, 60 °C");
  eq("tags & shortcuts", sub("<sub>x</sub> CH_{3} Fe^{3+}"), "_x CH_3 Fe^3+");
  eq("plain text", plainOf(richRuns("NiBr<sub>2</sub>·glyme")), "NiBr2·glyme");
  const ok = (t: string) => { try { return parseAny(t, "smiles").atoms.length > 0; } catch { return false; } };
  const g = parsePlan(["CCO|Ethanol -> CC=O|Acetaldehyde", "CCO -> [[EXP-1]]"], ok);
  eq("caption parsed", g.nodes.get("smiles:CCO")?.alias, "Ethanol");
  eq("caption written once", serializePlan(g, {}).split("Ethanol").length - 1, 1);
  const nodes = [{ id: "a", kind: "smiles" as const, x: 20, y: 20, w: 172, h: 140, smiles: "CCO", caption: "Ethanol" }, { id: "b", kind: "text" as const, x: 284, y: 60, w: 172, h: 46, title: "H2SO4" }];
  const cdx = planToCdxml(nodes, [{ from: "a", to: "b", label: "Cs2CO3" }]);
  eq("plan cdxml", cdx.includes("<CDXML") && cdx.includes("<fragment") && cdx.includes("<arrow") && cdx.includes(`face="32"`), true);
  eq("plan svg", planToSvg(nodes, []).startsWith("<svg"), true);
}

// synthesis-plan v1.7: groups, attributes, arrow kinds, fan-out, notes, reaction SMILES
{
  const ok = (t: string) => { try { return parseAny(t, "smiles").atoms.length > 0; } catch { return false; } };
  const src = [
    'group P1 "Core" {',
    '  color: teal',
    '  CCBr|bromide {status: done, prio: A} -[smiles:[Na+].[S-]c1ccccc1 + DMF @92%]-> CCSc1ccccc1|<b>2a</b>',
    '  CCBr -[ArSNa]-> {CCSc1ccc(C)cc1, CCSc1ccc(OC)cc1}',
    "}",
    "CCSc1ccccc1 -[mCPBA]-> CCS(=O)c1ccccc1 <=> \"sulfenate\"",
    "CCS(=O)c1ccccc1 -[Ti, DET]x> \"asym. ox.\"",
    "CCS(=O)c1ccccc1 ==> Idea",
    'note: [[EXP-9]] "check scale"',
  ];
  const g = parsePlan(src, ok);
  eq("v17 no errors", g.errors, []);
  eq("v17 group", [...g.groups.values()].map((x) => [x.id, x.title, x.color]), [["P1", "Core", "teal"]]);
  eq("v17 members", [...g.nodes.values()].filter((n) => n.group === "P1").length, 4);
  eq("v17 attrs", g.nodes.get("smiles:CCBr")?.attrs, { status: "done", prio: "A" });
  const e0 = g.edges[0];
  eq("v17 reagent + yield", [e0.label, e0.yield, e0.reagents], ["DMF", "92%", ["[Na+].[S-]c1ccccc1"]]);
  eq("v17 fan-out", g.edges.filter((e) => e.from === "smiles:CCBr").length, 3);
  eq("v17 kinds", g.edges.map((e) => e.kind), ["normal", "normal", "normal", "normal", "equil", "failed", "retro"]);
  eq("v17 note", g.nodes.get("link:exp-9")?.attrs.note, "check scale");
  const s1 = serializePlan(g, {});
  eq("v17 round-trip", serializePlan(parsePlan(s1.split("\n"), ok), {}), s1);
  eq("v17 fan-out kept on one line", /\{CCSc1ccc\(C\)cc1, CCSc1ccc\(OC\)cc1\}/.test(s1), true);
  eq("status aliases", ["Completed", "workup", "?", "on hold"].map(normStatus), ["done", "running", "idea", "onhold"]);
  const f = makeFilter("prio=A; status!=failed")!;
  eq("filter", [...g.nodes.values()].filter(f).map((n) => n.id), ["smiles:CCBr"]);
  const v = viewGraph(g, { collapsed: new Set(["P1"]) });
  eq("collapsed group → one node", [...v.nodes.values()].filter((n) => n.kind === "group").map((n) => n.members?.length), [4]);
  const sm = (n: { kind: string; text: string }) => n.kind === "smiles" ? n.text : undefined;
  eq("step rxn", stepReactionSmiles(g, "smiles:CCSc1ccccc1", sm), "CCBr>[Na+].[S-]c1ccccc1>CCSc1ccccc1");
  eq("route rxn", routeReactionSmiles(g, "smiles:CCS(=O)c1ccccc1", sm).map((r) => r.rxn), ["CCBr>[Na+].[S-]c1ccccc1>CCSc1ccccc1", "CCSc1ccccc1>>CCS(=O)c1ccccc1"]);
  const L = layoutPlan(g, { rank: "prio" });
  eq("rank columns", L.columns, ["", "A"].slice(L.columns![0] === "" ? 0 : 1));
  const nodes = [...g.nodes.values()].map((n, i) => ({ id: n.id, kind: (n.kind === "link" ? "link" : n.kind) as "smiles", x: 20 + i * 200, y: 40, w: 172, h: 120, smiles: n.kind === "smiles" ? n.text : undefined, title: n.text }));
  const edges = g.edges.map((e) => ({ from: e.from, to: e.to, label: e.label, kind: e.kind, yield: e.yield, reagents: e.reagents }));
  const cdx = planToCdxml(nodes, edges, { groups: [{ id: "P1", title: "P1 Core", color: "teal", x: 10, y: 10, w: 900, h: 200 }], legend: true });
  eq("cdxml arrow kinds", [/NoGo="Cross"/, /HalfLeft/, /Hollow/, /GraphicType="Rectangle"/].map((r) => r.test(cdx)), [true, true, true, true]);
  const svg = planToSvg(nodes, edges, { title: "T", legend: true, style: "elbow", dir: "TB" });
  eq("svg legend + markers", svg.includes("Tried, failed") && svg.includes('id="half"'), true);
}


// TLC: a made-up plate; a strong spot must not get a ring of further "spots" around it
{
  const w = 300, h = 680, data = new Uint8ClampedArray(w * h * 4), want: number[][] = [[75, 220, 18, 110], [150, 220, 17, 120], [150, 390, 14, 150], [225, 222, 9, 165], [225, 392, 24, 50]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = (y * w + x) * 4, light = 0.92 + (0.08 * y) / h; let c = [226, 238, 222];
    for (const [sx, sy, r, v] of want) { const q = Math.hypot(x - sx, (y - sy) / 0.8), f = Math.max(0, Math.min(1, (r + 3 - q) / 6)); c = c.map((o, i) => o * (1 - f) + (v + (i === 2 ? 30 : 0)) * f); }
    if (Math.abs(y - 610) < 2 || Math.abs(y - 60) < 2) c = [120, 125, 120];
    for (let i = 0; i < 3; i++) data[k + i] = c[i] * light;
    data[k + 3] = 255;
  }
  const plate = { width: w, height: h, data }, cm = contrastMap(plate), L = detectLines(plate, cm);
  eq("tlc lines", [Math.round(L.baseline! * h), Math.round(L.front! * h)], [610, 60]);
  eq("tlc spots", detectSpots(plate, 0.5, cm, L).map((s) => [Math.round(s.x / 5) * 5, Math.round(s.y / 10) * 10]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), want.map(([x, y]) => [x, Math.round(y / 10) * 10]));
}
// binary CDX (built from the documented layout) → structure, arrow, text
{
  const bytes: number[] = [];
  const u16 = (v: number) => bytes.push(v & 255, (v >> 8) & 255);
  const u32 = (v: number) => { u16(v & 0xffff); u16((v >>> 16) & 0xffff); };
  const i32 = (v: number) => u32(v >>> 0);
  const prop = (tag: number, data: number[]) => { u16(tag); u16(data.length); bytes.push(...data); };
  const le16 = (v: number) => [v & 255, (v >> 8) & 255];
  const le32 = (v: number) => { const x = v >>> 0; return [x & 255, (x >> 8) & 255, (x >> 16) & 255, (x >>> 24) & 255]; };
  const P = (x: number, y: number) => [...le32(Math.round(y * 65536)), ...le32(Math.round(x * 65536))];
  const obj = (tag: number, id: number, body: () => void) => { u16(tag); u32(id); body(); u16(0); };
  for (const c of "VjCD0100") bytes.push(c.charCodeAt(0));
  bytes.push(4, 3, 2, 1, ...new Array(16).fill(0));
  obj(0x8000, 1, () => {
    prop(0x0805, le32(14.4 * 65536));
    prop(0x0300, [...le16(3), ...[65535, 65535, 65535, 0, 0, 0, 65535, 0, 0].flatMap(le16)]);
    obj(0x8001, 2, () => {
      obj(0x8003, 3, () => {
        obj(0x8004, 10, () => prop(0x0200, P(100, 100)));
        obj(0x8004, 11, () => prop(0x0200, P(114.4, 100)));
        obj(0x8004, 12, () => { prop(0x0200, P(121.6, 112.47)); prop(0x0402, le16(8)); prop(0x0421, [0xff]); });
        obj(0x8005, 20, () => { prop(0x0604, le32(10)); prop(0x0605, le32(11)); prop(0x0600, le16(2)); });
        obj(0x8005, 21, () => { prop(0x0604, le32(11)); prop(0x0605, le32(12)); prop(0x0601, le16(6)); });
      });
      obj(0x8007, 30, () => { prop(0x0a00, le16(1)); prop(0x0a02, le16(2)); prop(0x0204, [...le32(110 * 65536), ...le32(200 * 65536), ...le32(110 * 65536), ...le32(150 * 65536)]); });
      obj(0x8006, 40, () => { prop(0x0200, P(160, 95)); const txt = [..."NaH, THF"].map((c) => c.charCodeAt(0)); prop(0x0700, [...le16(0), ...txt]); });
      // as ChemDraw 22 writes it: arrow object, colours, styled text in UTF-8
      obj(0x8021, 41, () => { prop(0x0204, [...le32(200 * 65536), ...le32(150 * 65536), ...le32(210 * 65536), ...le32(200 * 65536)]); prop(0x0207, [...le32(200 * 65536), ...le32(205 * 65536), ...le32(0)]); prop(0x0208, [...le32(150 * 65536), ...le32(205 * 65536), ...le32(0)]); prop(0x0a35, le16(2)); prop(0x0a2f, le16(1)); prop(0x0301, le16(4)); });
      obj(0x8006, 42, () => { prop(0x0200, P(160, 195)); const a = [...new TextEncoder().encode("25 °C, K")], z = [...new TextEncoder().encode("2CO3")]; prop(0x0709, [...le16(3), ...[0, 3, 0, 144, 0].flatMap(le16), ...[a.length, 3, 32, 144, 0].flatMap(le16), ...[a.length + 1, 3, 1, 144, 4].flatMap(le16), ...a, ...z]); });
    });
  });
  u16(0);
  const d = parseCdx(new Uint8Array(bytes));
  sampleCdx = new Uint8Array(bytes);
  eq("cdx atoms", d.atoms.map((a) => a.el), ["C", "C", "O"]);
  eq("cdx charge", d.atoms[2].charge, -1);
  eq("cdx bonds", d.bonds.map((b) => [b.order, b.stereo]), [[2, 0], [1, 1]]);
  eq("cdx coords (x,y order, bond length)", [Math.round(d.atoms[1].x - d.atoms[0].x), Math.round(d.atoms[0].y)], [1, Math.round(100 / 14.4)]);
  eq("cdx arrow head on the left of the box", d.arrows.length === 2 && d.arrows[0].x2 > d.arrows[0].x1, true);
  eq("cdx text", d.texts.map((t) => plainOf(richRuns(t.text))), ["NaH, THF", "25 °C, K2CO3"]);
  eq("cdx arrow object with colour", [d.arrows[1].kind, d.arrows[1].x2 > d.arrows[1].x1, d.arrows[1].color], ["forward", true, "#ff0000"]);
  eq("cdx subscript, bold and size", [/<sub>2<\/sub>/.test(d.texts[1].text), /<b>/.test(d.texts[1].text), d.texts[1].text], [true, true, d.texts[1].text]);
  const mol = "\n  test\n\n  1  0  0  0  0  0  0  0  0  0999 V2000\n    0.0000    0.0000    0.0000 O   0  0  0  0  0  0  0  0  0  0  0  0\nM  END";
  const ct = mol.split("\n").flatMap((l) => [l.length, ...[...l].map((c) => c.charCodeAt(0))]);
  eq("mdlct → molfile", mdlctToMolfile(new Uint8Array(ct)), mol);
}

// deuterium: Molfile D, CDXML labels, ChemDraw-style drawing
{

  eq("iso label CD3", JSON.stringify(isotopeLabel("CD3")), JSON.stringify({ heavy: [{ el: "C", H: 0, D: 3, T: 0 }], attach: 0, reversed: false }));
  eq("iso label D3CO", isotopeLabel("D3CO")?.heavy.map((h) => h.el + h.D).join(","), "C3,O0");
  eq("iso label D3CO attaches at O", isotopeLabel("D3CO")?.attach, 1);
  eq("no iso label for OMe", isotopeLabel("OMe"), null);
  const mol = "\n  t\n\n  2  1  0  0  0  0  0  0  0  0999 V2000\n    0.0000    0.0000    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0\n    0.8250    0.0000    0.0000 D   0  0  0  0  0  0  0  0  0  0  0  0\n  1  2  1  0\nM  END";
  eq("molfile D keeps isotope", docToSmiles(parseAny(mol)), "[2H]C");
  const cdxml = `<?xml version="1.0"?><CDXML BondLength="14.4"><page><fragment><n id="1" p="100 100" Element="16" Charge="1"/><n id="2" p="114 100" NodeType="Fragment"><t p="114 100"><s>CD</s><s face="32">3</s></t></n><n id="3" p="86 100"><t p="86 100"><s>D</s><s face="32">3</s><s>C</s></t></n><b id="4" B="1" E="2"/><b id="5" B="1" E="3"/></fragment></page></CDXML>`;
  const d = parseAny(cdxml, "cdxml");
  eq("cdxml CD3 labels → [2H]", docToSmiles(d).split("[2H]").length - 1, 6);
  const svg = renderSVG(d);
  eq("drawn as CD3 / D3C, not ²H atoms", /<tspan[^>]*>D<\/tspan>/.test(svg) || svg.includes(">D<"), true);
}
// formula text: smart vs ChemDraw style; long arrows get bend points
{
  const fmt = (t: string, m: boolean | "auto" | "on" | "off" = true) => richRuns(t, m).map((r) => r.sub ? `_${r.t}` : r.sup ? `^${r.t}` : r.t).join("");
  eq("smart: P1 stays a label", fmt("P1 iodide relay (N3)"), "P1 iodide relay (N_3)");
  eq("smart: Ph2S+ charge", fmt("acid-free Ph2S+–OR"), "acid-free Ph_2S^+–OR");
  eq("smart: (CD3)2S+", fmt("(CD3)2S+"), "(CD_3)_2S^+");
  eq("ChemDraw style: P1 → P₁", fmt("P1", "on"), "P_1");
  eq("off: as typed", fmt("CH2Cl2", "off"), "CH2Cl2");
  const g = parsePlan(["A -> B -> C -> D", "A -> D"]);
  const L = layoutPlan(g);
  const ei = g.edges.findIndex((e) => e.from === "text:A" && e.to === "text:D");
  eq("long arrow routed through 2 slots", L.bends?.get(ei)?.length, 2);
}

// ---- faithful CDXML: untouched ChemDraw objects are written back as they were
{
const CDX = `<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE CDXML SYSTEM "http://www.cambridgesoft.com/xml/cdxml.dtd" >
<CDXML CreationProgram="ChemDraw 22.2.0.3300" BondLength="14.40" LabelFont="24" LabelSize="10" CaptionFont="24" color="0" bgcolor="1">
<colortable><color r="1" g="1" b="1"/><color r="0" g="0" b="0"/><color r="0.8" g="0.1" b="0.1"/></colortable>
<fonttable><font id="24" charset="utf-8" name="Arial"/><font id="25" charset="utf-8" name="Times New Roman"/></fonttable>
<page id="2" BoundingBox="0 0 540 720" HeaderPosition="36" FooterPosition="36" PrintTrimMarks="yes" HeightPages="1" WidthPages="1">
<fragment id="10" BoundingBox="90 90 140 110"><n id="11" p="100 100"/><n id="12" p="114.4 100"/><n id="13" p="121.6 112.47" Element="8" NumHydrogens="1"><t p="118 116" LabelJustification="Left"><s font="24" size="10" color="4" face="96">OH</s></t></n><b id="14" B="11" E="12"/><b id="15" B="12" E="13"/></fragment>
<fragment id="20"><n id="21" p="250 100"/><n id="22" p="264.4 100" NodeType="Nickname"><fragment id="23"><n id="24" p="264.4 100" Element="8"/><n id="25" p="278.8 100"/><n id="26" p="264.4 100" NodeType="ExternalConnectionPoint"/><b id="27" B="24" E="25"/></fragment><t p="262 104"><s font="24" size="10" face="96">OMe</s></t></n><b id="28" B="21" E="22"/></fragment>
<t id="30" p="160 80" CaptionJustification="Center"><s font="25" size="12" face="2">NaH, THF</s><s font="25" size="9" face="32">2</s></t>
<arrow id="40" BoundingBox="150 95 230 105" FillType="None" ArrowheadHead="Full" ArrowheadType="Solid" Head3D="230 100 0" Tail3D="150 100 0"/>
<graphic id="41" SupersededBy="40" BoundingBox="230 100 150 100" GraphicType="Line" ArrowType="FullHead"/>
<graphic id="50" BoundingBox="80 70 300 130" GraphicType="Rectangle" RectangleType="RoundEdge Shadow" color="4"/>
<graphic id="51" BoundingBox="85 85 145 115" GraphicType="Bracket" BracketType="RoundPair"/>
<graphic id="52" BoundingBox="240 95 248 103" GraphicType="Symbol" SymbolType="Plus"/>
<scheme id="60"><step id="61" ReactionStepReactants="10" ReactionStepProducts="20" ReactionStepArrows="40"/></scheme>
</page>
</CDXML>`;

  const d = parseAny(CDX, "cdxml");
  eq("cdxml objects tracked", d.cdxmlSource?.objects.map((o) => o.kind).join(","), "tracked,tracked,tracked,tracked,superseded,tracked,tracked,tracked,scheme");
  const same = writeCdxml(cloneDoc(d));
  eq("unchanged: header, styles, shapes, nickname, scheme kept", ["ChemDraw 22.2.0.3300", 'name="Times New Roman"', 'color="4" face="96">OH', 'NodeType="Nickname"', "RoundEdge Shadow", "RoundPair", 'SupersededBy="40"', "<scheme"].every((x) => same.includes(x)), true);
  const d2 = cloneDoc(d); d2.atoms.find((x) => Math.abs(x.x * 14.4 - 250) < 0.1)!.y -= 0.5;
  const o2 = writeCdxml(d2);
  eq("moved atom: its fragment rewritten, others verbatim, scheme dropped", [!o2.includes('<fragment id="20"'), o2.includes('<fragment id="10"'), !o2.includes("<scheme"), o2.includes("RoundEdge Shadow"), o2.includes('<font id="3"')].join(), "true,true,true,true,true");
  const back = parseAny(o2, "cdxml").atoms.find((x) => Math.abs(x.x * 14.4 - 250) < 0.1);
  eq("rewritten fragment stays in place", back && Math.round(back.y * 14.4 * 100) / 100, 92.8);
  const d3 = cloneDoc(d); d3.arrows = [];
  const o3 = writeCdxml(d3);
  eq("deleted arrow takes its legacy twin along", !o3.includes('id="40"') && !o3.includes('SupersededBy="40"'), true);
  const d4 = cloneDoc(d); const c = d4.atoms[0]; const n = addAtom(d4, "N", c.x - 1, c.y + 0.5, {}); addBond(d4, c.id, n.id, 1, 0);
  const o4 = writeCdxml(d4);
  eq("new bond to an old fragment rewrites only that fragment", !o4.includes('<fragment id="10"') && o4.includes('<fragment id="20"') && /Element="7"/.test(o4), true);
}
// ChemDraw fidelity: style, colours, labels, bond displays, styled text, arc arrows, shapes
{
  const cdx = `<?xml version="1.0"?><CDXML BondLength="30" LineWidth="1" BoldWidth="4" HashSpacing="2.7" BondSpacing="12" LabelSize="10" CaptionSize="12">
<colortable><color r="1" g="1" b="1"/><color r="0" g="0" b="0"/><color r="1" g="0" b="0"/></colortable>
<fonttable><font id="3" name="Arial"/></fonttable><page>
<fragment><n id="1" p="100 100"/><n id="2" p="130 100" Element="8" NumHydrogens="1"><t LabelJustification="Right"><s face="96" color="4">HO</s></t></n>
<n id="3" p="70 100" NumHydrogens="3"><t><s face="96">CH3</s></t></n><n id="4" p="100 70" NodeType="Nickname"><t LabelJustification="Right"><s>MeO</s></t></n>
<b id="5" B="1" E="2" Display="Bold"/><b id="6" B="1" E="3" Order="2" DoublePosition="Right"/><b id="7" B="1" E="4" Display="Hash"/></fragment>
<t p="200 100" Justification="Center"><s size="12" face="0">CH</s><s size="12" face="32">2</s><s size="12" face="0">Cl</s><s size="12" face="32">2</s></t>
<arrow Head3D="300 100 0" Tail3D="250 100 0" Center3D="275 120 0" AngularSize="100" ArrowheadHead="Full" ArrowheadType="Solid"/>
<graphic BoundingBox="40 50 160 150" GraphicType="Bracket" BracketType="SquarePair"/></page></CDXML>`;
  const d = parseCdxml(cdx);
  eq("cdxml style", d.style?.bondLength === 30 && d.style.lineWidth === 1 && d.style.bondSpacing === 12, true);
  const O = d.atoms.find((a) => a.el === "O")!;
  eq("cdxml colour + H on the left", [O.color, O.labelSide], ["#ff0000", "r"]);
  eq("cdxml visible carbon", d.atoms.filter((a) => a.showLabel).length, 1);
  eq("cdxml nickname fixed", d.atoms.find((a) => a.label === "MeO")?.labelFixed, true);
  eq("cdxml bond displays", d.bonds.map((b) => b.disp ?? "-").join(","), "bold,-,hash");
  eq("cdxml double position right", d.bonds.find((b) => b.order === 2)?.dbl, 1);
  eq("cdxml styled text", [d.texts[0].text, d.texts[0].align, d.texts[0].size], ["CH<sub>2</sub>Cl<sub>2</sub>", "center", 12]);
  eq("cdxml arc arrow", (d.arrows[0].bend ?? 0) !== 0, true);
  eq("cdxml bracket", d.shapes?.[0]?.kind, "bracket");
  const svg = renderSVG(d);
  eq("cdxml render", svg.includes(`fill="#ff0000"`) && / A[\d.]+ [\d.]+ 0 [01] [01] /.test(svg) && svg.includes("stroke-width=\"4\"") === false, true);
  const back = parseCdxml(writeCdxml(d));
  eq("cdxml round trip", [back.shapes?.length, back.arrows[0].bend !== undefined, back.bonds.map((b) => b.disp ?? "-").join(","), back.style?.bondLength], [1, true, "bold,-,hash", 30]);
}

{
  const d = parseCdxml(`<CDXML BondLength="14.4"><page><fragment><n id="1" p="0 0" Element="8"/><n id="2" p="14.4 0"><t><s face="96">CD3</s></t></n><b B="1" E="2"/></fragment></page></CDXML>`);
  const svg = renderSVG(d);
  eq("cdxml CD3 label", d.atoms.filter((a) => a.isotope === 2).length === 3 && />D<\/tspan><tspan[^>]*>3</.test(svg), true);
}

{
  // faithful saving keeps ChemDraw's XML; an edited fragment is rewritten with its bond styles and colours
  const cdx = `<?xml version="1.0"?><CDXML BondLength="30"><colortable><color r="1" g="1" b="1"/><color r="0" g="0" b="0"/><color r="1" g="0" b="0"/></colortable><page id="1">
<fragment id="10"><n id="1" p="100 100"/><n id="2" p="130 100" Element="8"/><b id="3" B="1" E="2" Display="Bold" color="4"/></fragment>
<graphic id="20" BoundingBox="40 50 160 150" GraphicType="Bracket" BracketType="SquarePair"/></page></CDXML>`;
  const d = parseCdxml(cdx);
  eq("faithful + fidelity: shape tracked", d.cdxmlSource?.objects.map((o) => o.kind).join(","), "tracked,tracked");
  eq("faithful + fidelity: untouched", writeCdxml(d).includes('<b id="3" B="1" E="2" Display="Bold" color="4"/>'), true);
  d.atoms[0].x += 0.5;
  const out = writeCdxml(d);
  eq("faithful + fidelity: edited fragment keeps bold + colour", !out.includes('<fragment id="10"') && /Display="Bold"[^>]*color="4"/.test(out) && out.includes('GraphicType="Bracket"'), true);
}
{
  // ChemDraw highlights: coloured ring areas, label highlight boxes, filled boxes, dots, mixed-colour text, reversed group labels
  const cdx = `<?xml version="1.0"?><CDXML BondLength="14.4" LabelSize="10" CaptionSize="10"><colortable><color r="1" g="1" b="1"/><color r="0" g="0" b="0"/><color r="1" g="0.7804" b="0.7804"/><color r="0" g="0.251" b="0.502"/></colortable><page id="1">
<fragment id="10"><n id="1" p="100 100"/><n id="2" p="114.4 100"/><n id="3" p="107.2 112.5"/><n id="4" p="86 100" NodeType="Fragment"><t p="86 103.5" LabelJustification="Right"><s font="3" size="10" face="96">CF3</s></t></n>
<n id="5" p="128 100" NodeType="Unspecified" color="5"><t color="5"><s font="3" size="10" color="5" face="96">⚫</s></t></n>
<b id="11" B="1" E="2"/><b id="12" B="2" E="3"/><b id="13" B="3" E="1"/><b id="14" B="1" E="4"/><b id="15" B="2" E="5"/><ColoredMolecularArea id="16" bgcolor="4" BasisObjects="11 12 13"/></fragment>
<fragment id="20"><n id="21" p="50 50" highlightColor="4" NodeType="Unspecified"><t p="48 53"><s font="3" size="10" face="1">Title</s></t></n></fragment>
<t id="30" p="200 100"><s font="3" size="10" color="0">DMA</s><s font="3" size="10" color="5"> RVC</s></t>
<graphic id="40" BoundingBox="40 40 160 160" Z="1" color="4" GraphicType="Rectangle" RectangleType="RoundEdge Filled" CornerRadius="600"/>
<graphic id="41" BoundingBox="170 100 172 102" color="5" GraphicType="Orbital" OrbitalType="sFilled" Center3D="171 101 0" MajorAxisEnd3D="173 101 0"/></page></CDXML>`;
  const d = parseCdxml(cdx);
  eq("chemdraw look: ring area", d.areas?.length === 1 && d.areas[0].color === "#ffc7c7" && d.areas[0].bonds.length === 3, true);
  eq("chemdraw look: highlight", d.atoms.find((a) => a.label === "Title")?.highlight, "#ffc7c7");
  eq("chemdraw look: reversed label", d.atoms.find((a) => a.label === "CF3")?.cdLabel?.text, "F<sub>3</sub>C");
  eq("chemdraw look: mixed colour text", d.texts[0].text, 'DMA<font color="#004080"> RVC</font>');
  eq("chemdraw look: filled box + dot", (d.shapes ?? []).filter((s) => s.solid).length, 2);
  const svg = renderSVG(d);
  eq("chemdraw look: svg", /class="ce-bg"/.test(svg) && /<circle[^>]*fill="#004080"/.test(svg) && /<path d="M[^"]*Z" fill="#ffc7c7"/.test(svg) && /<tspan[^>]*fill="#004080"> RVC/.test(svg), true);
  const out = writeCdxml(d);
  eq("chemdraw look: kept on save", out.includes("ColoredMolecularArea") && out.includes("highlightColor"), true);
  d.atoms[0].x += 0.3;
  const out2 = writeCdxml(d);
  eq("chemdraw look: edited fragment keeps area", /<ColoredMolecularArea[^>]*bgcolor="4"/.test(out2), true);
}
{
  // ChemDraw text layout: LineStarts (UTF-8 byte offsets, also wrapped lines), "variable" line height, uncoloured runs are black, H below N
  const cdx = `<?xml version="1.0"?><CDXML BondLength="14.4" LabelSize="10" CaptionSize="10"><colortable><color r="1" g="1" b="1"/><color r="0" g="0" b="0"/><color r="1" g="0" b="0"/></colortable><page id="1">
<t id="1" p="100 100" color="4" CaptionLineHeight="variable" LineStarts="9 15 16 21"><s font="3" size="10" color="4">I2 (red)\n</s><s font="3" size="10">20°C\n\n</s><s font="3" size="10">black</s></t>
<t id="2" p="100 200" LineStarts="6 10"><s font="3" size="10">alpha beta</s></t>
<fragment id="10"><n id="11" p="50 50" Element="7" NumHydrogens="1"><t p="47 53" LabelJustification="Left" LabelAlignment="Below"><s font="3" size="10" face="96">NH</s></t></n><n id="12" p="64.4 50"/><b id="13" B="11" E="12"/></fragment></page></CDXML>`;
  const d = parseCdxml(cdx);
  eq("chemdraw text: variable collapses empty line, runs without colour are black", d.texts[0].text, '<font color="#ff0000">I2 (red)</font>\n20°C\nblack');
  eq("chemdraw text: variable line pitch", d.texts[0].lineHeight, 1.06);
  eq("chemdraw text: wrapped by LineStarts", d.texts[1].text, "alpha\nbeta");
  eq("chemdraw label: H below N", d.atoms.find((a) => a.el === "N")?.labelSide, "d");
}
{
  // second comparison round: stale LineStarts, rotated text, bracket labels, oxidation states, bond highlights, styled aromatic bonds
  const cdx = `<?xml version="1.0"?><CDXML BondLength="14.4" LabelSize="10" CaptionSize="10"><colortable><color r="1" g="1" b="1"/><color r="0" g="0" b="0"/><color r="0" g="1" b="1"/></colortable><page id="1">
<t id="1" p="100 100" LineStarts="8 19"><s font="3" size="10" face="1">14\n</s><s font="3" size="10">(2.0 equiv)</s></t>
<t id="2" p="150 100" RotationAngle="5898240"><s font="3" size="10">SET</s></t>
<t id="3" p="200 100"><s font="3" size="10">LiClO</s><s font="3" size="10" face="96">4 (0.29 M)</s></t>
<graphic id="4" BoundingBox="10 20 10 40" GraphicType="Bracket" BracketType="Round"><objecttag Name="bracketusage"><t p="1 0"><s font="3" size="5">1</s></t></objecttag><objecttag Name="parameterizedBracketLabel" Visible="no"><t p="12 42" Visible="no"><s font="3" size="5">m</s></t></objecttag></graphic>
<fragment id="10"><n id="11" p="50 50" Element="27" NumHydrogens="0"><t p="47 53" LabelJustification="Left"><s font="3" size="10">Co</s><s font="3" size="10" face="64">III</s></t></n><n id="12" p="64.4 50" highlightColor="4"/><n id="14" p="71.6 62.5"/>
<b id="13" B="11" E="12" highlightColor="4"/><b id="15" B="12" E="14" Order="1.5" Display2="Dash"/></fragment></page></CDXML>`;
  const d = parseCdxml(cdx);
  eq("stale LineStarts ignored", d.texts[0].text.replace(/<[^>]+>/g, ""), "14\n(2.0 equiv)");
  eq("rotated text", d.texts[1].rotate, 90);
  eq("leading digits continue a formula", d.texts[2].text, "LiClO<sub>4</sub> (0.29 M)");
  eq("bracket label shown, usage tag hidden", d.texts.map((t) => t.text).filter((t) => t === "m" || t === "1").join(","), "m");
  eq("dashed second line on aromatic bond", d.bonds.find((b) => b.disp2 === "dash")?.order, 2);
  const svg = renderSVG(d);
  eq("oxidation state kept on atom label", /Co<\/tspan><tspan[^>]*>III/.test(svg), true);
  eq("rotation in svg", /rotate\(90 /.test(svg), true);
  eq("bond highlight band", /<line [^>]*stroke="#00ffff" stroke-width/.test(svg), true);
  eq("rotation kept on save", /RotationAngle="5898240"/.test(writeCdxml(parseCdxml(writeCdxml(d)))), true);
}

{
  // binary .cdx with a 22-byte header (the document object starts at byte 22)
  const parts: number[] = [];
  const u16 = (v: number) => parts.push(v & 0xff, (v >> 8) & 0xff);
  const u32 = (v: number) => { u16(v & 0xffff); u16((v >>> 16) & 0xffff); };
  const i32 = (v: number) => u32(v >>> 0);
  const prop = (tag: number, write: () => void, len: number) => { u16(tag); u16(len); write(); };
  for (const ch of "VjCD0100") parts.push(ch.charCodeAt(0));
  parts.push(4, 3, 2, 1); for (let i = 0; i < 10; i++) parts.push(0);
  u16(0x8000); u32(1); prop(0x0805, () => i32(30 * 65536), 4);
  u16(0x8001); u32(2); u16(0x8003); u32(3);
  u16(0x8004); u32(4); prop(0x0200, () => { i32(100 * 65536); i32(100 * 65536); }, 8); u16(0);
  u16(0x8004); u32(5); prop(0x0200, () => { i32(100 * 65536); i32(130 * 65536); }, 8); prop(0x0402, () => u16(8), 2); u16(0);
  u16(0x8005); u32(6); prop(0x0604, () => u32(4), 4); prop(0x0605, () => u32(5), 4); u16(0);
  u16(0); u16(0); u16(0);
  const d = parseCdx(new Uint8Array(parts));
  eq("cdx reads from the document object", [d.atoms.length, d.bonds.length, d.atoms.map((a) => a.el).join(","), d.style?.bondLength], [2, 1, "C,O", 30]);
}

// structures in a line of text
{
  const P = "$smiles=", l = "from $smiles=CCO and `$smiles=c1ccccc1` here";
  eq("inline: under the cursor", [inlineAt(l, 14, P)?.smiles, inlineAt(l, 30, P)?.smiles, inlineAt(l, 1, P), inlineAt(l, l.length, P, true)], ["CCO", "c1ccccc1", null, null]);
  eq("inline: the only one of the line", inlineAt("a $smiles=CC b", 0, P, true)?.smiles, "CC");
  eq("inline: spaces around", [inlineText("ab cd", 2, P, "CC"), inlineText("ab ", 3, P, "CC"), inlineText("", 0, P, "CC\n"), inlineText("abcd", 2, P, "CC")], [" $smiles=CC", "$smiles=CC ", "$smiles=CC ", " $smiles=CC "]);
}

// journal drawing styles (ChemDraw style sheets)
{
  const d = parseAny("CC(=O)Oc1ccccc1C(=O)O");
  eq("default CDXML is ACS 1996", /BondLength="14.40" LineWidth="0.60"/.test(writeCdxml(d)), true);
  const acsSvg = renderSVG(d, { bondLength: 30 });
  setJournalStyle("rsc");
  eq("RSC CDXML header", /BondLength="12.19" LineWidth="0.45" BoldWidth="1.59" HashSpacing="1.76" MarginWidth="1.25" BondSpacing="20"/.test(writeCdxml(d)), true);
  eq("RSC changes the drawing", renderSVG(d, { bondLength: 30 }) !== acsSvg, true);
  eq("RSC CDXML still parses", parseCdxml(writeCdxml(d)).atoms.length, d.atoms.length);
  for (const [id, j] of Object.entries(JOURNAL_STYLES)) {
    setJournalStyle(id);
    const x = writeCdxml(d), n = (k: string) => +(new RegExp(`${k}="([\\d.]+)"`).exec(x)?.[1] ?? 0);
    eq(`style ${id}: CDXML has its values`, [Math.abs(n("BondLength") - j.style.bondLength) < 0.01, Math.abs(n("LineWidth") - j.style.lineWidth) < 0.01, Math.abs(n("BoldWidth") - j.style.boldWidth) < 0.01, parseCdxml(x).bonds.length], [true, true, true, d.bonds.length]);
  }
  setJournalStyle("nonsense");
  eq("unknown style falls back to ACS", renderSVG(d, { bondLength: 30 }), acsSvg);
}

{
  eq("attach: experiment code in file names", [codeNumbersIn("EXP-450_1H.jdx", "EXP"), codeNumbersIn("IMG exp450 tlc.jpg", "EXP"), codeNumbersIn("EXPO-12.jpg", "EXP"), codeNumbersIn("EXP-4501.jpg", "EXP")], [[450], [450], [], [4501]]);
  eq("attach: file matched to experiment by number", matchExperiment("EXP-45_HPLC.csv", "EXP", [{ code: "EXP-450" }, { code: "EXP-045" }])?.code, "EXP-045");
  eq("attach: markdown per file type", [attachMarkdown("a.jpg"), attachMarkdown("b.docx"), attachMarkdown("c.jdx")], ["![[a.jpg]]", "[[b.docx]]", "```chem-attach\nfile: c.jdx\n```"]);
  eq("attach: block options", parseAttachBlock("file: [[x.xlsx]]\ncaption: screen"), { file: "x.xlsx", caption: "screen" });
  const j = parseJcamp("##TITLE=t\n##JCAMP-DX=4.24\n##DATA TYPE=NMR SPECTRUM\n##XUNITS=PPM\n##FIRSTX=10\n##LASTX=0\n##XYDATA=(X++(Y..Y))\n10 1 2 3 4 5 6\n##END=");
  eq("size: 400x300", parseEmbedSize("400x300"), { width: 400, height: 300 });
  eq("size: width only", parseEmbedSize("400"), { width: 400 });
  eq("size: height only", parseEmbedSize("x300"), { height: 300 });
  eq("size: none or text", [parseEmbedSize(""), parseEmbedSize("caption words"), parseEmbedSize(null)], [{}, {}, {}]);
  eq("size: split embed link", splitEmbed("![[EXP-1_1H.jdx|500x240]]"), { file: "EXP-1_1H.jdx", width: 500, height: 240 });
  eq("size: block size line", parseAttachBlock("file: a.csv\nsize: 320x200"), { file: "a.csv", caption: "", height: 200, width: 320 });
  {
    const rows = [{ status: "Completed", project: "A", yieldPct: 82, text: "boc suzuki" }, { status: "Completed", project: "B", yieldPct: 30, text: "amide" }, { status: "Failed", project: "A", yieldPct: null, text: "suzuki ni" }];
    eq("views: status and yield", rows.map((r) => rowPasses({ status: "Completed", minYield: 50 }, r)), [true, false, false]);
    eq("views: project and search", rows.map((r) => rowPasses({ project: "A", search: "suzuki" }, r)), [true, false, true]);
    eq("views: empty view passes all", rows.map((r) => rowPasses({}, r)), [true, true, true]);
    eq("views: colour scale", [yieldColor(null), yieldColor(0), yieldColor(100)], [null, "hsl(5 70% 48%)", "hsl(130 70% 42%)"]);
    eq("views: find by name or id", [findView([{ id: "v1", name: "Good yields" }], "good YIELDS")?.id, findView([{ id: "v1", name: "x" }], "v1")?.name], ["v1", "x"]);
  }
  {
    const mk = (code: string, from: string, to: string, mass: number, status = "Completed") => {
      const data = { code, title: code, status, date: "2026-12-0" + code.slice(-1), reactants: [{ name: "sm " + from, smiles: from, eq: 1, mmol: 1 }], products: [{ name: "p " + to, smiles: to, mass_isolated: mass }] };
      return { path: `ELN/${code}.md`, basename: code, data, calc: calculateEln(data) };
    };
    const g = buildSynthesis([mk("EXP-1", "CCO", "CC=O", 20), mk("EXP-2", "CCO", "CC=O", 40), mk("EXP-3", "CC=O", "CC(=O)O", 50)], (x) => x);
    const c1 = contextFor(g, "ELN/EXP-1.md"), c3 = contextFor(g, "ELN/EXP-3.md");
    eq("context: other attempts at the step", c1?.variants.map((r) => r.code), ["EXP-2"]);
    eq("context: step makes the next one", [c1?.makes.length, c1?.madeFrom.length], [1, 0]);
    eq("context: last step is made from the first", [c3?.madeFrom.length, c3?.makes.length, c3?.variants.length], [1, 0, 0]);
    eq("context: unknown note", contextFor(g, "ELN/none.md"), null);
    const exps = [mk("EXP-1", "CCO", "CC=O", 20), mk("EXP-2", "CCO", "CC=O", 40), mk("EXP-3", "CC=O", "CC(=O)O", 50)];
    eq("history: same step, best yield first", stepHistory(g, exps, "ELN/EXP-1.md").map((r) => [r.code, r.current]), [["EXP-2", false], ["EXP-1", true]]);
    eq("history: none for a single attempt", stepHistory(g, exps, "ELN/EXP-3.md").length, 0);
  }
  {
    const aspirin = { text: "aspirin acetylsalicylic acid 50-78-2", smiles: ["CC(=O)Oc1ccccc1C(=O)O"] };
    const benzene = { text: "benzene", smiles: ["c1ccccc1"] };
    eq("search: text words", [matchTarget(aspirin, parseLabQuery("acetyl acid")), matchTarget(benzene, parseLabQuery("acetyl"))], ["text", null]);
    eq("search: typed SMILES = substructure", [matchTarget(aspirin, parseLabQuery("c1ccccc1")), matchTarget(benzene, parseLabQuery("CC(=O)O"))], ["substructure", null]);
    eq("search: exact structure", [matchTarget(aspirin, parseLabQuery("OC(=O)c1ccccc1OC(C)=O"), "exact"), matchTarget(aspirin, parseLabQuery("c1ccccc1"), "exact")], ["exact", null]);
    eq("search: formula in any order", [hillFormula("O4H8C9"), matchTarget(aspirin, parseLabQuery("C9H8O4"))], ["C9H8O4", "formula"]);
    eq("search: mass", [matchTarget(aspirin, parseLabQuery("180.16")), matchTarget(aspirin, parseLabQuery("mw 180")), matchTarget(benzene, parseLabQuery("180"))], ["mass", "mass", null]);
    eq("search: codes and names still found as text", [matchTarget({ text: "exp-012 suzuki", smiles: [] }, parseLabQuery("EXP-012")), matchTarget({ text: "pcc oxidant", smiles: [] }, parseLabQuery("PCC"))], ["text", "text"]);
  }
  eq("links: fill in a template", expandLink("https://x/?q={{smiles}}&n={{name}}", { smiles: "C(=O)O", name: "formic acid" }), "https://x/?q=C(%3DO)O&n=formic%20acid");
  eq("links: usable only with all values", [linkUsable("https://x/{{smiles}}", { smiles: "CCO" }), linkUsable("https://x/{{inchikey}}", { smiles: "CCO" })], [true, false]);
  eq("attach: JCAMP AFFN read", [j.kind, j.x.length, j.y[0], j.x[0]], ["NMR", 6, 1, 10]);
  eq("attach: CSV with semicolons and quotes", readDelimited('a;b\n1;"x;y"\n'), [["a", "b"], ["1", "x;y"]]);
}

// ---------------------------------------------------------------- drawing check
{
  const msgs = (s: string) => checkDrawing(parseAny(s)).map((p) => p.message);
  for (const s of ["CC(=O)Oc1ccccc1C(=O)O", "C[N+](C)(C)C", "O=S(=O)(O)O", "O=[N+]([O-])c1ccccc1", "F[B-](F)(F)F", "c1ccc(cc1)B(O)O", "CC(C)(C)OC(=O)N[C@@H](C)C(=O)O", "CCBr.[Na+].[I-]>>CCI.[Na+].[Br-]"]) eq("check: nothing to report for " + s, msgs(s), []);
  const five = smilesToDoc("CC(C)(C)C"); addBond(five, 2, addAtom(five, "C", 9, 9).id, 1);
  const p = checkDrawing(five);
  eq("check: five bonds to carbon", [p[0]?.level, p[0]?.message, p[0]?.atoms], ["error", "Carbon has 5 bonds, the most is 4.", [2]]);
  const over = smilesToDoc("CCO"); addAtom(over, "C", over.atoms[0].x + 0.02, over.atoms[0].y);
  eq("check: atoms on top of each other", checkDrawing(over).map((x) => x.message), ["Two atoms lie on top of each other but are not joined."]);
  {
    const nick = (t: string) => { const x = parseCdxml(`<CDXML BondLength="14.4"><page><fragment id="1"><n id="2" p="10 10"/><n id="3" p="20 10" NodeType="Nickname"><t p="18 12"><s font="3" size="10" face="96">${t}</s></t></n><b id="4" B="2" E="3"/></fragment></page></CDXML>`); return computeProperties(x)?.formula; };
    eq("cdxml: elements and reversed groups stored as nicknames count in the formula", ["Cl", "H", "MeO", "MeO2S", "PhthN", "CO2nBu"].map(nick), ["CH3Cl", "CH4", "C2H6O", "C2H6O2S", "C9H7NO2", "C6H12O2"]);
  }
  {
    // group labels survive saving as CDXML, with their atoms inside
    const d = smilesToDoc("Cc1ccccc1"), me = d.atoms[0]; Object.assign(me, { el: "*", label: "CO2Me", expand: "C(=O)OC" });
    const xml = writeCdxml(d), back = parseCdxml(xml);
    eq("cdxml: a group stays a label and keeps its atoms", [back.atoms.length, back.atoms.filter((a) => a.label === "CO2Me").length, /ExternalConnectionPoint/.test(xml), computeProperties(back)?.formula], [7, 1, true, "C8H8O2"]);
  }
  eq("check: one of two stereocentres open", msgs("C[C@H](O)C(F)Cl"), ["1 of 2 stereocentres in this structure has no wedge or hash."]);
  eq("check: no stereocentre drawn is fine", msgs("CC(O)C(F)Cl"), []);
  eq("check: charge lost over the arrow", msgs("CC[O-]>>CCO"), ["The charge is −1 before the arrow and 0 after it."]);
}
// ---------------------------------------------------------------- problem report
{
  eq("report: title", reportTitle("bug", "\n  Ring tool fails \nsecond line"), "[Bug] Ring tool fails");
  const long = issueUrl("https://github.com/a/b", "Bug: x", "é ".repeat(5000), 1900);
  eq("report: link stays within the limit", [long.url.length <= 1900, long.truncated, decodeURIComponent(long.url).includes("\ufffd")], [true, true, false]);
  const short = issueUrl("https://github.com/a/b", "Bug: x & y", "text #1", 1900);
  eq("report: short text is complete", [short.truncated, new URL(short.url).searchParams.get("body"), new URL(short.url).searchParams.get("title")], [false, "text #1", "Bug: x & y"]);
  const s = scrubPaths("ENOENT C:\\Users\\someone\\Documents\\secret plan.cdxml and /home/someone/x.mol");
  eq("report: no folder or user names", [/someone|secret/.test(s), s.includes("ENOENT")], [false, true]);
  const leak = ["Cannot read \"CC(=O)Oc1ccccc1C(=O)O\"", "Bad SMILES: CC(=O)Oc1ccccc1C(=O)O", "Unknown name “secret compound 7”", "no atom in [Na+].[S-]c1ccccc1", "InChI=1S/CH4/h1H4 failed"].map(scrubPaths);
  eq("report: no structures or quoted text", leak.map((x) => /c1cc|secret|1S/.test(x)), [false, false, false, false, false]);
  eq("report: ordinary messages stay readable", ["Cannot read properties of undefined (reading 'atoms')", "Failed to execute 'put' on 'IDBObjectStore'", "x.foo is not a function"].map(scrubPaths), ["Cannot read properties of undefined (reading 'atoms')", "Failed to execute 'put' on 'IDBObjectStore'", "x.foo is not a function"]);
}
// ---------------------------------------------------------------- unpacking on phones without DecompressionStream
{
  const raw = new TextEncoder().encode("ChemDraw ".repeat(3000) + Array.from({ length: 4000 }, (_, i) => String.fromCharCode(33 + (i * 7919) % 90)).join(""));
  const same = (b: Uint8Array) => b.length === raw.length && b.every((v, i) => v === raw[i]);
  eq("inflate without the browser", [same(inflateHere(deflateRawSync(raw), "deflate-raw")), same(inflateHere(deflateSync(raw), "deflate")), same(inflateHere(gzipSync(raw), "gzip"))], [true, true, true]);
}
// ---------------------------------------------------------------- units
{
  const r = runCalc("m = 125.3 ± 0.2 mg\nM1 = 328.18 g/mol\nn = m/M1 -> µmol\nV = 2.00 ± 0.02 mL\nc = n/V -> mM\nx = m + V\nr = m/m");
  near("units: mmol/L from mass and volume", r[4].v!, 125.3 / 328.18 * 1000 / 2, 1e-6);
  near("units: error propagates", r[4].u! / r[4].v!, Math.hypot(0.2 / 125.3, 0.01), 1e-6);
  eq("units: adding mass to volume is refused, m/m has no error", [r[5].kind, r[6].u], ["error", 0]);
  near("units: molar", convert(50, "mM", "mol/L"), 0.05, 1e-9);
  near("units: kcal to kJ", convert(1, "kcal", "kJ"), 4.184, 1e-9);
}
// ---------------------------------------------------------------- spectra files
{
  const one = (t: string, n: string) => `##TITLE=${t}\n##JCAMP-DX=4.24\n##DATA TYPE=${n}\n##XUNITS=1/CM\n##YUNITS=ABSORBANCE\n##FIRSTX=400\n##LASTX=404\n##NPOINTS=5\n##XFACTOR=1\n##YFACTOR=1\n##XYDATA=(X++(Y..Y))\n400 1 2 3 4 5\n##END=\n`;
  const both = parseJcampAll(`##TITLE=both\n##JCAMP-DX=4.24\n##DATA TYPE=LINK\n##BLOCKS=2\n${one("a", "INFRARED SPECTRUM")}${one("b", "INFRARED SPECTRUM")}##END=\n`);
  eq("spectra: every spectrum of a JCAMP file", both.map((s) => [s.title, s.x.length, s.y[4]]), [["a", 5, 5], ["b", 5, 5]]);
  const nd = "\n  t\n\n  1  0  0  0  0  0            999 V2000\n    0.0000    0.0000    0.0000 C   0  0\nM  END\n> <NMREDATA_VERSION>\n1.1\\\n\n> <NMREDATA_ASSIGNMENT>\na, 7.26, 1\\\n\n> <NMREDATA_1D_1H>\nLarmor=400.13\\\n7.26, S=s, E=1, L=a\\\n\n$$$$\n";
  const p = parseNmredata(nd);
  eq("spectra: NMReDATA", [isNmredata(nd), p.spectra[0]?.larmor, p.spectra[0]?.signals[0]?.shift], [true, 400.13, 7.26]);
}

// ---------------------------------------------------------------- line up
{
  const make = () => {
    const d = smilesToDoc("CCO.c1ccccc1.CC(C)C");
    components(d).forEach((c, i) => { for (const id of c) { const a = d.atoms.find((x) => x.id === id)!; a.x += [0, 9, 31][i]; a.y += [0, 3, -2][i]; } });
    const ring = docBBox(d, new Set(components(d)[1]));
    d.texts.push({ id: newId(d), x: (ring.minX + ring.maxX) / 2, y: ring.maxY + 0.9, text: "2a" });
    return d;
  };
  const boxes = (d: ReturnType<typeof make>) => components(d).map((c) => docBBox(d, new Set(c)));
  const r = make(), before = r.texts[0].y - boxes(r)[1].maxY; arrange(r, "row");
  const mids = boxes(r).map((b) => (b.minY + b.maxY) / 2);
  near("line up: same height", Math.max(...mids) - Math.min(...mids), 0, 1e-6);
  near("line up: the number stays under its structure", r.texts[0].y - boxes(r)[1].maxY, before, 1e-6);
  const w = make(), tb = boxes(w)[2]; w.texts.push({ id: newId(w), x: tb.maxX + 6, y: 9, text: "R–C≡C–R" }, { id: newId(w), x: tb.maxX + 6, y: 10, text: "2b" }); arrange(w, "row");
  near("line up: a number stays under a formula written as text", w.texts[2].y - w.texts[1].y, 1, 1e-6);
  const g = make(); arrange(g, "gapX"); const b = boxes(g);
  near("line up: equal gaps", (b[1].minX - b[0].maxX) - (b[2].minX - b[1].maxX), 0, 1e-6);
  const l = make(); arrange(l, "left", new Set([components(l)[0][0], components(l)[2][0]])); const x = boxes(l);
  eq("line up: only what is selected", [Math.abs(x[0].minX - x[2].minX) < 1e-6, x[1].minX === boxes(make())[1].minX], [true, true]);
}

// ---------------------------------------------------------------- ChemDraw drawings in Office files
/** A compound file with streams in the root; streams under 4096 bytes go to the mini stream, as Office writes them. */
function makeOle(streams: Array<[string, Uint8Array]>): Uint8Array {
  const S = 512, up = (n: number, u: number) => Math.ceil(n / u);
  const minis = streams.filter(([, d]) => d.length < 4096), bigs = streams.filter(([, d]) => d.length >= 4096);
  const miniFat: number[] = [], start = new Map<string, number>();
  for (const [n, d] of minis) { start.set(n, miniFat.length); const k = up(d.length, 64); for (let i = 1; i <= k; i++) miniFat.push(i < k ? miniFat.length + 1 : 0xfffffffe); }
  const mini = new Uint8Array(miniFat.length * 64);
  for (const [n, d] of minis) mini.set(d, start.get(n)! * 64);
  const parts: Uint8Array[] = [], fat: number[] = [];
  const put = (d: Uint8Array) => { const at = fat.length, k = up(d.length, S); for (let i = 1; i <= k; i++) fat.push(i < k ? fat.length + 1 : 0xfffffffe); const p = new Uint8Array(k * S); p.set(d); parts.push(p); return k ? at : 0xfffffffe; };
  const words = (a: number[], fill: number) => { const o = new Uint8Array(up(a.length * 4, S) * S), v = new DataView(o.buffer); for (let i = 0; i < o.length / 4; i++) v.setUint32(i * 4, a[i] ?? fill, true); return o; };
  const miniAt = put(mini), miniFatAt = put(words(miniFat, 0xffffffff));
  for (const [n, d] of bigs) start.set(n, put(d));
  const dir = new Uint8Array(up((streams.length + 1) * 128, S) * S), dv = new DataView(dir.buffer);
  [["Root Entry", mini] as [string, Uint8Array], ...streams].forEach(([n, d], i) => {
    [...n].forEach((c, k) => dv.setUint16(i * 128 + k * 2, c.charCodeAt(0), true));
    dv.setUint16(i * 128 + 64, n.length * 2 + 2, true); dir[i * 128 + 66] = i ? 2 : 5;
    dv.setUint32(i * 128 + 116, i ? start.get(n)! : miniAt, true); dv.setUint32(i * 128 + 120, d.length, true);
  });
  const dirAt = put(dir), fatAt = fat.length; fat.push(0xfffffffd); parts.push(words(fat, 0xffffffff));
  const head = new Uint8Array(S), hv = new DataView(head.buffer);
  head.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  ([[26, 3], [28, 0xfffe], [30, 9], [32, 6]] as const).forEach(([p, v]) => hv.setUint16(p, v, true));
  ([[44, 1], [48, dirAt], [56, 4096], [60, miniFatAt], [64, 1], [68, 0xfffffffe]] as const).forEach(([p, v]) => hv.setUint32(p, v, true));
  for (let i = 0; i < 109; i++) hv.setUint32(76 + i * 4, i ? 0xffffffff : fatAt, true);
  return new Uint8Array(Buffer.concat([head, ...parts]));
}
function makeZip(files: Record<string, string | Uint8Array>): Uint8Array {
  const local: Buffer[] = [], central: Buffer[] = [];
  let at = 0;
  Object.entries(files).forEach(([name, d], i) => {
    const raw = Buffer.from(d as string), body = i % 2 ? raw : deflateRawSync(raw), n = Buffer.from(name);
    const l = Buffer.alloc(30), c = Buffer.alloc(46);
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(i % 2 ? 0 : 8, 10); c.writeUInt32LE(body.length, 20); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42);
    local.push(l, n, body); central.push(c, n); at += 30 + n.length + body.length;
  });
  const cd = Buffer.concat(central), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(central.length / 2, 10); e.writeUInt32LE(at, 16);
  return new Uint8Array(Buffer.concat([...local, cd, e]));
}
async function officeTests() {
  const rel = (o: Record<string, string>) => `<Relationships>${Object.entries(o).map(([id, t]) => `<Relationship Id="${id}" Type="x" Target="${t}"/>`).join("")}</Relationships>`;
  const small = makeOle([["CONTENTS", sampleCdx], ["\x01CompObj", new Uint8Array(90)]]);
  const large = makeOle([["\x01CompObj", new Uint8Array(90)], ["CONTENTS", new Uint8Array([...sampleCdx, ...new Uint8Array(6000)])]]);
  const show = async (b: Uint8Array) => { const r = await drawingsInOffice(b); return [...r.drawings.map((d) => `${d.place}:${d.doc.atoms.length}/${d.doc.arrows.length}/${d.doc.texts.length}`), ...(r.failed ? ["failed " + r.failed] : [])]; };
  // slide order comes from presentation.xml, not from the file names; the preview picture adds nothing twice
  eq("office: pptx", await show(makeZip({
    "ppt/presentation.xml": '<p:sldIdLst><p:sldId id="256" r:id="rId2"/><p:sldId id="257" r:id="rId1"/></p:sldIdLst>',
    "ppt/_rels/presentation.xml.rels": rel({ rId1: "slides/slide1.xml", rId2: "slides/slide2.xml" }),
    "ppt/slides/slide1.xml": '<a><mc:Choice><p:oleObj r:id="rId5"/></mc:Choice><mc:Fallback><p:oleObj r:id="rId5"/><a:blip r:embed="rId6"/></mc:Fallback></a>',
    "ppt/slides/_rels/slide1.xml.rels": rel({ rId5: "../embeddings/oleObject1.bin", rId6: "../media/image1.emf" }),
    "ppt/slides/slide2.xml": '<p:oleObj r:id="rId1"/>', "ppt/slides/_rels/slide2.xml.rels": rel({ rId1: "/ppt/embeddings/oleObject2.bin" }),
    "ppt/embeddings/oleObject1.bin": small, "ppt/embeddings/oleObject2.bin": large, "ppt/media/image1.emf": new Uint8Array([1, 0, 0, 0, ...sampleCdx]),
  })), ["Slide 1:3/2/2", "Slide 2:3/2/2"]);
  eq("office: docx, also a drawing kept only in a picture", await show(makeZip({
    "word/document.xml": '<o:OLEObject r:id="rId2"/><v:imagedata r:id="rId1"/>', "word/_rels/document.xml.rels": rel({ rId1: "media/image1.pdf", rId2: "embeddings/oleObject1.bin" }),
    "word/embeddings/oleObject1.bin": makeOle([["CONTENTS", new TextEncoder().encode("no chemistry")]]),
    "word/media/image1.pdf": new Uint8Array(Buffer.concat([Buffer.from("%PDF-1.4 1 0 obj<<>>\nstream\n"), deflateSync(Buffer.concat([Buffer.from("xx"), sampleCdx])), Buffer.from("\nendstream endobj")])),
  })), [":3/2/2"]);
  eq("office: xlsx", await show(makeZip({
    "xl/workbook.xml": '<sheets><sheet name="A" sheetId="1" r:id="rId1"/><sheet name="R &amp; D" sheetId="2" r:id="rId2"/></sheets>',
    "xl/_rels/workbook.xml.rels": rel({ rId1: "worksheets/sheet1.xml", rId2: "worksheets/sheet2.xml" }), "xl/worksheets/sheet1.xml": "<w/>",
    "xl/worksheets/sheet2.xml": '<oleObject r:id="rId3"/>', "xl/worksheets/_rels/sheet2.xml.rels": rel({ rId3: "../embeddings/oleObject1.bin" }), "xl/embeddings/oleObject1.bin": small,
  })), ["R & D:3/2/2"]);
  eq("office: old Word", await show(large), [":3/2/2"]);
  const packed = deflateSync(small), recs = Buffer.alloc(24 + packed.length);
  recs.writeUInt16LE(0x0f, 0); recs.writeUInt16LE(0x03e8, 2); recs.writeUInt32LE(16 + packed.length - 4, 4); // a container around it
  recs.writeUInt16LE(0x10, 8); recs.writeUInt16LE(0x1011, 10); recs.writeUInt32LE(packed.length + 4, 12); recs.writeUInt32LE(small.length, 16); packed.copy(recs, 20);
  eq("office: old PowerPoint", await show(makeOle([["PowerPoint Document", new Uint8Array(recs)]])), [":3/2/2"]);
  const err = async (b: Uint8Array) => drawingsInOffice(b).then(() => "", (e: Error) => e.message);
  eq("office: password, wrong and cut files", [await err(makeOle([["EncryptedPackage", new Uint8Array(100)]])), await err(new Uint8Array(100)), await err(makeZip({ "word/document.xml": "x" }).subarray(0, 60))],
    ["the file is protected with a password", "this is not a Word, PowerPoint or Excel file", "the file is damaged"]);
  eq("office: nothing inside", await show(makeZip({ "word/document.xml": "<w/>" })), []);
}

// ---- ELN amounts, reagent search, CAS, locking (GitHub issue 6)
{
  eq("qty g", parseQty("2.5 g", "mass"), 2500);
  eq("qty comma", parseQty("0,25", "volume"), 0.25);
  eq("qty shown unit", parseQty("3", "mass", "g"), 3000);
  eq("qty kg", parseQty("1.2kg", "mass"), 1200000);
  eq("qty micro", [parseQty("250 µL", "volume"), parseQty("250 uL", "volume"), parseQty("250 μl", "volume")], [0.25, 0.25, 0.25]);
  eq("qty refuses", [parseQty("1,250.5", "mass"), parseQty("5 mL", "mass"), parseQty("abc", "mass"), parseQty("", "mass"), parseQty("-5", "mass")], [null, null, null, null, null]);
  eq("qty unit", [unitFor(2500, "mass"), unitFor(50, "mass"), unitFor(2e6, "mass"), unitFor(50, "mass", "g"), unitFor(null, "mass"), unitFor(0.25, "volume")], ["g", "mg", "kg", "g", "mg", "µL"]);
  eq("qty edit", [editQty(2500, "mass", "g"), editQty(0.25, "volume", "µL"), editQty(null, "mass", "mg")], ["2.5 g", "250 µL", ""]);
  eq("mass fixed unit", [showMass(50, "g"), showMass(1.5, "kg"), showMass(2500, "mg")], ["0.05 g", "0.0000015 kg", "2500.0 mg"]);
  // the unit in the table and the unit a new number gets must be the same one
  for (const mg of [0.05, 0.5, 5, 50, 999.9, 1000, 12345, 2.5e6]) eq("unit agrees " + mg, fmtMass(mg).split(" ")[1], unitFor(mg, "mass"));

  eq("cas ok", [isCas("64-17-5"), isCas("7732-18-5"), isCas("109-99-9"), isCas("64-17-6"), isCas("2024-01-1")], [true, true, true, false, false]);
  eq("cas from", casFrom(["ethanol", "64-17-6", "64-17-5"]), "64-17-5");
  const list: Reagent[] = [
    { name: "Benzaldehyde", src: "Inventory", smiles: "O=Cc1ccccc1", cas: "100-52-7", lot: "A1" }, { name: "Benzaldehyde", src: "Inventory", smiles: "O=Cc1ccccc1", cas: "100-52-7", lot: "B2" },
    { name: "4-Bromobenzaldehyde", src: "Library", smiles: "O=Cc1ccc(Br)cc1" }, { name: "benzaldehyde", src: "Used before" }, { name: "n-BuLi", src: "Used before", molarity: 2.5 }, ...COMMON_SOLVENTS];
  eq("find: both bottles first, used-before copy hidden", findReagents(list, "benzal").map((r) => r.lot ?? r.name), ["A1", "B2", "4-Bromobenzaldehyde"]);
  eq("find: cas", findReagents(list, "100-52-7")[0].name, "Benzaldehyde");
  eq("find: punctuation", findReagents(list, "nbuli")[0]?.name, "n-BuLi");
  eq("find: solvents only for the solvent role", [findReagents(list, "thf").length, findReagents(list, "tetrahydrofuran", "solvent")[0].name, findReagents(list, "et2o", "solvent")[0].name], [0, "THF", "Et₂O"]);
  eq("exact only", [exactReagent(list, "benzal"), exactReagent(list, "BENZALDEHYDE")?.lot], [null, "A1"]);
  eq("to row", toCompound(list[0], "catalyst"), { name: "Benzaldehyde", smiles: "O=Cc1ccccc1", cas: "100-52-7", lot: "A1", eq: 1, role: "catalyst" });
  const used = usedReagents([{ data: { reactants: [{ name: "n-BuLi", molarity: 2.5, lot: "x", purity: 90 }] } }, { data: { reactants: [{ name: "nBuLi", molarity: 1.6 }, { name: "" }] } }]);
  eq("used before", used.map((u) => [u.name, u.molarity ?? null, u.lot ?? null, u.extra]), [["n-BuLi", null, null, "in 2 experiments"]]);
  eq("names are not SMILES", ["NBS", "NCS", "DCC", "CO", "Pd2(dba)3", "PPh3", "K2CO3", "Cs2CO3", "64-17-5", "HOBt", "1,2-DCE", "BINOL", "CuI"].filter(looksLikeSmiles), []);
  eq("SMILES", ["CC(=O)O", "c1ccccc1", "CCCCO", "[Na+].[Cl-]", "C#N"].filter(looksLikeSmiles).length, 5);
  eq("solvent volume", [splitVolume("THF, 5 mL"), splitVolume("1,4-Dioxane 250 µL"), splitVolume("1,4-Dioxane")], [{ name: "THF", volume: "5 mL" }, { name: "1,4-Dioxane", volume: "250 µL" }, { name: "1,4-Dioxane", volume: "" }]);

  const d: any = { status: "Running" };
  setStatus(d, "Completed", "2026-01-01 10:00", false); eq("no lock when off", isLocked(d), false);
  d.status = "Running"; setStatus(d, "Completed", "2026-01-01 10:00", true); eq("lock", isLocked(d), true);
  unlock(d, "2026-01-02 09:00", "typo"); eq("unlock log", [isLocked(d), d.changes], [false, ["2026-01-01 10:00 locked", "2026-01-02 09:00 unlocked: typo"]]);
  setStatus(d, "Completed", "x", true); eq("unlocked stays unlocked", isLocked(d), false);
  const note = "---\nstatus: Completed\n---\n\n```eln\ncode: A\nlocked: true\n```\n\n## Experimental\nstep\n\n## Analytical Data\nnmr\n```\n## not a heading\n```\n\n## Conclusion\nend\n";
  const R = openRanges(note)!; const can = (s: string) => { const i = note.indexOf(s); return allowed(R, i, i + s.length); };
  eq("open ranges", ["status: C", "code: A", "locked", "step", "## Analytical", "nmr", "not a heading", "## Conclusion", "end"].map(can), [true, false, false, false, false, true, true, false, true]);
  eq("end of note open", allowed(R, note.length, note.length), true);
  eq("unlocked note", openRanges(note.replace("locked: true", "locked: false")), null);
}

// ---- procedure that follows the table
{
  const make = (): any => ({ temperature: "25", duration: "2h", atmosphere: "N2", reactants: [
    { name: "4-nitrobenzaldehyde", smiles: "O=Cc1ccc(cc1)[N+](=O)[O-]", eq: 1, mass: 151.12, is_limiting: true },
    { name: "n-BuLi", smiles: "[Li]CCCC", eq: 1.1, molarity: 2.5 }, { name: "Pd(PPh3)4", mw: 1155.6, eq: 0.05, role: "catalyst" }, { name: "THF", role: "solvent", volume: 5 }],
    products: [{ name: "alcohol", smiles: "OCc1ccc(cc1)[N+](=O)[O-]", mass_isolated: 120 }] });
  const show = (d: any, t: string = d.procedure) => plain(resolve(t, d, calcE(d)));
  const d = make();
  eq("procedure draft", show(d, draft(d, calcE(d))), "To a solution of 4-nitrobenzaldehyde (151 mg, 1.00 mmol, 1.0 equiv) in THF (5 mL) under N₂ were added n-BuLi (2.5 M, 0.440 mL, 1.10 mmol, 1.1 equiv) and Pd(PPh3)4 (57.8 mg, 0.0500 mmol, 5 mol %). The mixture was stirred at 25 °C for 2 h. The reaction gave alcohol (120 mg, 0.784 mmol, 78%).");
  d.procedure = "{N-BULI|volume} of {n-BuLi|name} {{x} and {THF}, {temperature}";
  eq("procedure parts", show(d), "0.440 mL of n-BuLi {x} and THF (5 mL), 25 °C");
  d.reactants[0].mass = 302.24; eq("procedure follows the table", show(d).slice(0, 8), "0.880 mL");
  withRefs(d, (x: any) => { x.reactants[1].name = "sec-BuLi"; }); eq("rename keeps the link", d.procedure, "{sec-BuLi|volume} of {sec-BuLi|name} {{x} and {THF}, {temperature}");
  withRefs(d, (x: any) => { x.reactants.push({ name: "THF", role: "solvent", volume: 2 }); x.reactants.splice(3, 1); });
  eq("removed row is not taken for its namesake", show(d).includes("[THF (removed): not in the table]"), true);
  withRefs(d, (x: any) => { x.reactants.splice(1, 1); }); eq("removed row is said", show(d).startsWith("[sec-BuLi: not in the table]"), true);
  eq("not mentioned", unused(resolve(d.procedure, d, calcE(d)), calcE(d)).map((t) => t.key), ["4-nitrobenzaldehyde", "Pd(PPh3)4", "THF", "alcohol"]);
  const e: any = { reactants: [{ name: "A", smiles: "CCO", mass: 999.7 }], products: [{ name: "A" }] };
  eq("gaps are shown", show(e, draft(e, calcE(e))), "A (1.00 g, 21.7 mmol, 1.0 equiv) was stirred at [temperature] for [time]. The reaction gave A ([mass], [yield]).");
  eq("braces survive", show(e, escapeText("{A} {{b")), "{A} {{b");
  const sv = (solvent: string) => draft({ solvent, reactants: [{ name: "A" }, { name: "water", role: "solvent" }] }, calcE({ reactants: [{ name: "A" }, { name: "water", role: "solvent" }] }));
  eq("no solvent is lost", [sv("MeOH"), sv("Water"), sv("MeOH/water")].map((x) => x.includes("{solvent} and {water}")), [true, false, true]);
  eq("empty table", draft({ reactants: [], products: [] }, calcE({ reactants: [], products: [] })), "");
  eq("lab book", fromLabBook("A (1.0 g) and A (2 g) were mixed.", calcE(e), () => "A (1.0 g)"), "{A} and A (2 g) were mixed.");
  const g = greenMetrics(calcE({ reactants: [{ name: "a", mw: 100, mmol: 1 }, { name: "THF", role: "solvent", volume: 5 }], products: [{ name: "p", mw: 100, mass_isolated: 50 }] }))!;
  eq("green metrics", [g.pmi, g.eFactor, greenMetrics(calcE({ reactants: [{ name: "a", mw: 100, mmol: 1 }, { name: "b" }], products: [{ mw: 100, mass_isolated: 50 }] }))], [2, 1, null]);
  const s = make(); s.procedure = "{4-nitrobenzaldehyde} was reduced. {alcohol} was obtained as a solid.";
  const doc = si([{ code: "E1", data: s, body: "\n## Experimental\nnotes\n\n## Work-up\n1. Extracted twice\n" }]);
  eq("SI uses the procedure", [doc.includes("1.0 equiv) was reduced. Extracted twice. alcohol (120 mg, 0.784 mmol, 78%) was obtained as a solid."), doc.includes("notes"), doc.includes("obtained as [ ]"), doc.includes("{alcohol")], [true, false, false, false]);
}

// ---- experiment codes
{
  eq("code like its neighbours", [formatCode(253, "RS", ["RS252", "RS9"]), formatCode(7, "EXP", ["EXP-006"]), formatCode(121, "EXP", ["EXP-120", "EXP-001"]), formatCode(1, "EXP", []), formatCode(3, "RS-", []), formatCode(253, "RS", ["RS 252 Suzuki"])],
    ["RS253", "EXP-007", "EXP-121", "EXP-001", "RS-003", "RS 253"]);
  eq("last number", [lastNumber(["RS252", "RS9", "Photos RS300", "XRS400"], "RS"), lastNumber([], "RS")], [252, 0]);
  const E = [{ code: "RS253 Suzuki" }, { code: "RS25" }, { code: "RS2530" }, { code: "RS254b" }];
  eq("code with a title", [matchE("RS253", "RS", E)?.code, matchE("rs-0025.jpg", "RS", E)?.code, matchE("RS254", "RS", E)?.code, matchE("RS253", "RS", [...E, { code: "RS253" }])?.code], ["RS253 Suzuki", "RS25", undefined, "RS253"]);
}

// ---- share link
{
  const d: any = { code: "RS1", title: 'A "β" test', temperature: "80 °C", procedure: "{A} was heated.", reactants: [{ name: "A", smiles: "F/C=C\\Cl", mass: 100, purity: 90 }, { name: "B", eq: 2, mw: 50, role: "reagent" }, { name: "THF", role: "solvent", volume: 5 }], products: [{ name: "P", smiles: "CCO", mass_isolated: 20 }] };
  const a = calcE(d), b = readShared("https://x/#" + shareLink(d).split("#")[1]), c = calcE(b);
  eq("share link keeps the amounts", [c.rows.map((r) => [r.role, r.mass?.toFixed(2), r.volume]), c.products[0].yieldPct?.toFixed(1)], [a.rows.map((r) => [r.role, r.mass?.toFixed(2), r.volume]), a.products[0].yieldPct?.toFixed(1)]);
  eq("share link keeps the text", [b.code, b.title, b.temperature, b.reactants![0].smiles, b.procedure!.startsWith("A (") && b.procedure!.endsWith("was heated.")], ["RS1", 'A "β" test', "80 °C", "F/C=C\\Cl", true]);
  eq("shared note", [sharedNote(b).includes('smiles: "F/C=C\\\\Cl"'), sharedNote(b).includes("RS1")], [true, false]);
  const old = readShared("#eln=" + Buffer.from(JSON.stringify({ reactants: [{ id: "x", smiles: "CCO", name: "EtOH", mw: 46.07, eq: 1, mmol: 2, mass: 92.1 }, { id: "y", name: "B", mw: 100, eq: 1.5, mmol: 3, mass: 300 }], products: [{ smiles: "CC=O", name: "P", eq: 1, mass_isolated: 44, yield: "49.9" }] })).toString("base64"));
  eq("link of ChemEdit 1.x", calcE(old).rows.map((r) => r.mmol), [2, 3]);
  let m = ""; try { readShared("#eln=abc"); } catch (e) { m = (e as Error).message.slice(0, 25); } eq("cut link", m, "This link is not complete");
}

// ---- DataWarrior structures (codes written by OpenChemLib)
for (const [smi, code, xy] of [
  ["C[C@H](N)C(=O)O", "gGX`BDdwMUM@@", "!B?g~H?[_}?g~w@`"], ["C[C@@H](N)C(=O)O", "gGX`BDdwMUL`@", "!B?g~H?[_}?g~w@`"],
  ["F/C=C/Cl", "gC`DADZPRVXRP", "!B_vq?Dw}l"], ["F/C=C\\Cl", "gC`DADZPRVXRH", "!Bm?rw?_y?"],
  ["c1ccc2[nH]ccc2c1", "diV@@@RfU|kahDB@@", "!B?`@_YQ|ZaEQSFIg@f\\BDU@"], ["[Na+].[O-]C(=O)c1ccccc1", "dedDaHpM@IsdEnUFV`@@@", "!BVUgUXCPx_yYKQ}U`_yY?emU`"],
  ["[2H]C(Cl)(Cl)Cl", "gJPBADJHtPXAIjj@XaP@", "!B?g?~_xc}m?t"],
]) {
  const want = docToSmiles(parseAny(smi, "smiles"));
  eq(`idcode ${smi}`, [docToSmiles(parseIdcode(code)), docToSmiles(parseIdcode(code, xy))], [want, want]);
}

async function listTests(): Promise<void> {
  const buf = (t: string) => new TextEncoder().encode(t).buffer as ArrayBuffer;
  eq("CAS that Excel took for a date", [repairCas("7440-05-03"), repairCas("121-44-8")], ["7440-05-3", "121-44-8"]);
  const csv = await readStock("lab.csv", buf('Name,CAS,SMILES,Amount,Location\n"Benzoic acid, dry",65-85-0,OC(=O)c1ccccc1,100 g,A1\nEthanol,64-17-5,CCO,1 L,B2\nPhenylboronic acid,98-80-6,OB(O)c1ccccc1,5 g,A1\nMystery,,,1 g,B2\n'));
  eq("csv rows", [csv.rows.length, csv.structures, csv.rows[0].name, csv.rows[0].cas], [4, 3, "Benzoic acid, dry", "65-85-0"]);
  const find = async (smi: string, place?: string) => { const q = parseLabQuery("", parseAny(smi, "smiles")); return (await searchStock(csv, q, "substructure", { place }))!.rows.map((r) => r.name); };
  eq("substructure search in a list", [(await find("c1ccccc1")).sort(), await find("OB(O)c1ccccc1")], [["Benzoic acid, dry", "Phenylboronic acid"], ["Phenylboronic acid"]]);
  eq("inventory suggestions", findR(stockReagents(csv), "64-17-5").map((r) => r.name), ["Ethanol"]);
  const dwar = await readStock("x.dwar", buf('<datawarrior-fileinfo>\n<version="3.2">\n<rowcount="1">\n</datawarrior-fileinfo>\n<column properties>\n<columnName="Structure">\n<columnProperty="specialType\tidcode">\n</column properties>\nStructure\tName\nggX`BDdwMUM@@\tnot a code\ngGX`BDdwMUM@@\talanine<NL>L\n<datawarrior properties>\n</datawarrior properties>\n'));
  eq("dwar", [dwar.rows.length, docToSmiles(stockDoc(dwar.rows[1])!)], [2, docToSmiles(parseAny("C[C@H](N)C(=O)O", "smiles"))]);
  const h = await sha256("abc"); eq("SHA-256", h, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  const rq = stampRequest(h, new Uint8Array(8)); eq("time stamp request", [rq.length, rq[1], Array.from(rq.slice(24, 56), (x) => x.toString(16).padStart(2, "0")).join("")], [69, 67, h]);
  const hash = Array.from(rq.slice(24, 56)), time = [...new TextEncoder().encode("20261228214500Z")];
  const inner = [0x30, 3, 2, 1, 0, 0x04, 32, ...hash, 2, 1, 7, 0x18, 15, ...time, ...new Array<number>(16).fill(0)];
  eq("time stamp answer", stampTime(Uint8Array.from([0x30, inner.length, ...inner]), h).toISOString(), "2026-12-28T21:45:00.000Z");
  let said = ""; try { stampTime(Uint8Array.from([0x30, inner.length, ...inner]), await sha256("other")); } catch (e) { said = (e as Error).message; }
  eq("stamp of another file", said, "The time stamp does not belong to this file");
}

// --- stereo that used to be lost or changed (found by comparing with RDKit)
{
  const back = (smi: string) => docToSmiles(smilesToDoc(smi));
  for (const [cis, trans] of [["O[C@H]1CC[C@@H](O)CC1", "O[C@H]1CC[C@H](O)CC1"], ["C1CCCCC/C=C/CCCC1", "C1CCCCC/C=C\\CCCC1"], ["CN(C)CC\\C=C\\1/c2ccccc2Sc3ccc(Cl)cc13", "CN(C)CC\\C=C/1\\c2ccccc2Sc3ccc(Cl)cc13"]]) {
    eq("two forms stay different " + cis, back(cis) !== back(trans), true);
    eq("stable " + cis, back(back(cis)), back(cis));
    eq("through a Molfile " + cis, docToSmiles(parseMolfile(docToMolfile(smilesToDoc(cis)))), back(cis));
  }
  eq("no centre where two groups are the same", back("CC[C@H](CC)O").includes("@"), false);
  eq("NaH keeps its hydrogen in a Molfile", docToSmiles(parseMolfile(docToMolfile(smilesToDoc("[NaH]")))), "[NaH]");
  eq("NaH keeps its hydrogen in KET", docToSmiles(parseAny(writeKet(smilesToDoc("[NaH]")), "ket")), "[NaH]");
}

// --- "Show the calculation": the second calculation must agree with the table, in every way of entering amounts
{
  const base: ElnCompound = { name: "A", smiles: "OB(O)c1ccccc1" };
  const lims: ElnCompound[] = [{ mmol: 2 }, { mass: 122, purity: 97 }, { volume: 1.5, molarity: 1.6 }, { volume: 0.4, density: 1.2, purity: 95, eq: 2 }, { eq: 1.5, mass: 80 }, { mw: 130, mass: 50 }, { smiles: "[2H]C([2H])([2H])O", mass: 40 }];
  let n = 0, bad = 0;
  for (const l of lims) for (const iso of [{ mass_isolated: 150, purity: 98 }, { mmol_isolated: 0.7 }, { yield: 81 }, {}]) {
    const d: ElnData = { reactants: [{ ...base, ...l, is_limiting: true }, { smiles: "Brc1ccccc1", eq: 1.2, density: 1.49 }, { name: "Pd", role: "catalyst", mw: 1155.6, eq: 0.03 }, { name: "base", role: "reagent", eq: 2, molarity: 2, mw: 138.2 }, { name: "THF", role: "solvent", volume: 5 }, { name: "water", role: "solvent", volume: 1 }], products: [{ smiles: "c1ccc(-c2ccccc2)cc1", ...iso }] };
    const x = explainEln(d, calculateEln(d)).flatMap((g) => g.steps); n += x.length; bad += x.filter((s) => !s.ok || !isFinite(s.value)).length;
  }
  eq("explained numbers agree with the table", [n > 400, bad], [true, 0]);
  const d: ElnData = { reactants: [{ name: "Aspirin", smiles: "CC(=O)Oc1ccccc1C(=O)O", mass: 180.159 }] }, c = calculateEln(d), md = explainMarkdown(explainEln(d, c), "T");
  eq("mass is explained by its atoms", md.includes("9 × 12.011 (C) + 8 × 1.008 (H) + 4 × 15.999 (O)") && md.includes("180.159 mg / 180.159 g/mol"), true);
  c.rows[0].mass = 5; eq("a difference is shown", explainEln(d, c).flatMap((g) => g.steps).filter((s) => !s.ok).map((s) => s.what), ["Mass"]);
}

// --- what was sent online, in words
{
  const pc = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/", e = encodeURIComponent;
  const w = (url: string, o = {}) => { const r = describeRequest(url, o); return [r.why, r.what]; };
  eq("sent: name", w(`${pc}name/${e("4-methoxyphenol")}/property/SMILES/TXT`), ["Structure for a name", "4-methoxyphenol"]);
  eq("sent: OPSIN", w(`https://opsin.ch.cam.ac.uk/opsin/${e("2-chloro/x")}.smi`), ["Structure for a name", "2-chloro/x"]);
  eq("sent: structure", w(`${pc}smiles/${e("C/C=C/C#N")}/property/IUPACName/JSON`), ["Name of a structure", "C/C=C/C#N"]);
  eq("sent: in the body", w(`${pc}smiles/synonyms/JSON`, { body: "smiles=" + e("[Na+].[Cl-]") }), ["CAS number", "[Na+].[Cl-]"]);
  eq("sent: hazard", w(`https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/702/JSON?heading=GHS+Classification`), ["Hazard symbols", "702"]);
  eq("sent: page", w(`https://pubchem.ncbi.nlm.nih.gov/#query=${e("CCO")}`, { browser: true }), ["Page opened in the browser", "/#query=CCO"]);
  eq("sent: unknown is shown whole", w("https://example.org/a?b=c d"), ["Other", "/a?b=c d"]);
}

// ---- locked text and its checksum, backups
{
  const node = (t: string) => createHash("sha256").update(t, "utf8").digest("hex");
  let bad = 0; for (let n = 0; n < 300; n++) { const t = "aé反\n".repeat(n).slice(0, n); if (sha256Now(t) !== node(t)) bad++; }
  eq("SHA-256 agrees with Node", [bad, sha256Now("x".repeat(1e6)) === node("x".repeat(1e6))], [0, true]);
  const F = "```", open = `---\nstatus: Running\n---\n\n${F}eln\ncode: $& A\nreactants:\n  - mass: 1\n${F}\n\n## Experimental\nstep\n\n## Analytical Data\nnmr\n\n## Conclusion\nend\n`;
  const now = open.replace("  - mass: 1\n", "  - mass: 1\nlocked: true\nchanges:\n  - 2026-01-01 locked\n"), t = reseal(now, open);
  eq("seal: set once", [/^seal: [0-9a-f]{64}$/m.test(t), t.replace(/^seal:.*\n/m, "") === now, sealState(t), sealState(now), sealState(open)], [true, true, "ok", null, null]);
  const st = (a: string, b: string) => { const x = t.replace(a, () => b); return x === t ? "same" : sealState(x); };
  eq("seal: open parts, properties, empty lines", [st("nmr", "nmr 2"), st("end", "done"), st("status: Running", "status: Completed\ntags: [x]"), st("step\n", "step  \n\n\n"), sealState(t.replace(/\n/g, "\r\n"))], ["ok", "ok", "ok", "ok", "ok"]);
  eq("seal: locked parts", [st("step", "stop"), st("mass: 1", "mass: 2"), st("2026-01-01 locked", "2025-01-01 locked"), st("code: $& A", "code: $& B"), st("## Experimental", "## Experiment"), st("## Analytical Data\n", "new\n## Analytical Data\n")], Array(6).fill("changed"));
  const log = (x: string) => x.replace("  - 2026-01-01 locked\n", "  - 2026-01-01 locked\n  - final record\n");
  eq("seal: renewed by ChemEdit, a broken one stays broken", [sealState(reseal(log(t), t)), sealState(reseal(log(t.replace("step", "stop")), t.replace("step", "stop"))), reseal(log(now), now) === log(now), sealOf(open)], ["ok", "changed", true, null]);
  const at = (d: string, h = 9) => new Date(`${d}T${String(h).padStart(2, "0")}:00:00`).getTime(), nm = (d: string) => `ChemEdit backup ${d} 0900.eln`;
  eq("backup: due", [due("day", null, 1, 2), due("day", null, 0, 2), due("day", at("2026-12-01"), at("2026-12-01", 10), at("2026-12-01", 23)), due("day", at("2026-12-01", 23), at("2026-12-02", 1), at("2026-12-02", 2)), due("day", at("2026-12-01"), at("2026-11-30"), at("2026-12-09")), due("week", at("2026-12-01"), at("2026-12-02"), at("2026-12-07")), due("week", at("2026-12-01"), at("2026-12-02"), at("2026-12-08"))], [true, false, false, true, false, false, true]);
  eq("backup: only old backups go", surplus(["mine.eln", nm("2026-12-03"), nm("2026-12-01"), "ChemEdit backup old.eln", nm("2026-12-02")], 2), [nm("2026-12-01")]);
  eq("backup: name", [stampOf(nm("2026-12-03")), stampOf("ChemEdit backup 2026-12-03 0900_1.eln") === at("2026-12-03"), stampOf("x.eln")], [at("2026-12-03"), true, null]);
}

// ---- a change must reach its own block, or nothing, however the note changed meanwhile
{
  const F = "```", eln = (c: string) => `${F}eln\ncode: ${c}\nreactants:\n  - name: A\n    mass: 1\n${F}`;
  const at = (text: string, n = 0) => { const b = blocksOf(text)[n]; return { text, lineStart: b.start, lineEnd: b.end }; };
  const drawn = `# Title\n${eln("X1")}\n\n## Notes\ntext\n${eln("X2")}\n`;
  const put = (now: string, a = at(drawn), src?: string, last?: string) => { const b = locate(now, a, src, last); return b ? replaceBlock(now, b, { body: "NEW" }) : null; };
  eq("block: same place", put(drawn), drawn.replace(eln("X1"), `${F}eln\nNEW\n${F}`));
  eq("block: text added above", put("one\ntwo\n" + drawn), "one\ntwo\n" + drawn.replace(eln("X1"), `${F}eln\nNEW\n${F}`));
  eq("block: changed elsewhere, nothing written", [put(drawn.replace("mass: 1", "mass: 2")), put("deleted"), put("")], [null, null, null]);
  eq("block: drawn from older text", locate(drawn, at(drawn), "code: OLD"), null);
  eq("block: second click before it is drawn again", put(put(drawn)!, at(drawn), "code: X1", blockId({ open: F + "eln", body: "NEW" })), put(drawn));
  const twice = `${eln("X")}\n${eln("X")}\n`;
  eq("block: twice, the right one", put(twice, at(twice, 1)), `${eln("X")}\n${F}eln\nNEW\n${F}\n`);
  eq("block: twice and moved, nothing written", put(`${eln("X")}\n${twice}`, at(twice, 1)), null);
  const quote = `> [!note]- Exp\n> ${eln("Q").split("\n").join("\n> ")}\n\nafter`;
  eq("block: in a callout", put(quote, { text: quote, lineStart: 0, lineEnd: 7 }, eln("Q").split("\n").slice(1, -1).join("\n")), `> [!note]- Exp\n> ${F}eln\n> NEW\n> ${F}\n\nafter`);
  const crlf = drawn.replace(/\n/g, "\r\n");
  eq("block: Windows line ends stay", put(crlf), put(drawn)!.replace(/\n/g, "\r\n"));
  eq("block: not closed", put(`a\n${F}eln\ncode: Z`, at(`a\n${F}eln\ncode: Z`)), `a\n${F}eln\nNEW\n${F}`);
  // random edits around the block: every other line stays as it was, or nothing is written at all
  let seed = 7; const rnd = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  let bad = 0, wrote = 0;
  for (let k = 0; k < 5000; k++) {
    const L = drawn.split("\n");
    for (let e = rnd(4); e >= 0; e--) { const i = rnd(L.length); if (rnd(2)) L.splice(i, 0, ["new", F, "> q", "", eln("X" + rnd(4))][rnd(5)]); else L.splice(i, 1); }
    const now = L.join("\n"), b = locate(now, at(drawn));
    if (!b) continue;
    wrote++;
    const N = now.split("\n"), out = replaceBlock(now, b, { body: "NEW" }).split("\n");
    if (b.body.trim() !== blocksOf(drawn)[0].body.trim() && blockId(b) !== blockId(blocksOf(drawn)[0])) bad++;
    else if (out.slice(0, b.start + 1).join() !== N.slice(0, b.start + 1).join() || (b.end < N.length && out.slice(b.start + 2).join() !== N.slice(b.end).join())) bad++;
  }
  eq("block: 5000 random changes", [bad, wrote > 500], [0, true]);
}

async function openExportTests() {
  eq("CRC-32", crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
  const t = (s: string) => new TextEncoder().encode(s), item = (id: string) => ({ id, name: `${id} · Suzuki`, html: "<p>5 &lt; 6 µL</p>", created: new Date(2026, 11, 1, 9), modified: new Date(2026, 11, 2, 9), keywords: ["cross, coupling", "Completed"], values: [{ id: "reagents.0.mass", name: "A: mass", value: 122.5, unit: "mg" }, { id: "status", name: "status", value: "Completed" }],
    files: [{ name: `${id}.md`, data: t("# note\n".repeat(200)), type: "text/markdown" }, { name: "Photo 1.jpg", data: Uint8Array.from([255, 216, 1, 2]), type: "image/jpeg" }, { name: "photo 1.jpg", data: t("other"), type: "image/jpeg" }, { name: "反応 ü.csv", data: t("a,b"), type: "text/csv" }] });
  const z = await writeElnFile("Test export 2026-12-29.eln", [item("EXP-001"), item("EXP-002"), item("EXP-002")], { author: "Ada Example", program: "ChemEdit Universal", version: "1.5.0", url: "https://github.com/ruzx/ChemEdit-Universal" });
  const buf = z.buffer.slice(z.byteOffset, z.byteOffset + z.length) as ArrayBuffer, es = zipEntries(buf), names = es.map((e) => e.name);
  eq("eln: files", [names.length, names[0], names.includes("Test export 2026-12-29.eln/EXP-002 (2)/photo 1 (2).jpg")], [13, "Test export 2026-12-29.eln/ro-crate-metadata.json", true]);
  const meta = JSON.parse((es[0].method === 8 ? inflateRawSync(z.subarray(es[0].offset, es[0].offset + es[0].csize)) : Buffer.from(z.subarray(es[0].offset, es[0].offset + es[0].csize))).toString("utf8")) as { "@graph": Array<Record<string, unknown>> }, ids = meta["@graph"].map((x) => x["@id"]);
  eq("eln: every id once, every file described", [new Set(ids).size === ids.length, names.slice(1).every((n) => ids.includes("./" + n.split("/").slice(1).join("/")))], [true, true]);
  if (process.env.ELN_OUT) writeFileSync(process.env.ELN_OUT, z);
}


// ---------------------------------------------------------------- 3D geometry from the drawing
function model3d(smiles: string): Model3D {
  return build3D(smilesToDoc(smiles)); // smilesToDoc lays the drawing out, cis/trans included
}
function m3dist(m: Model3D, i: number, j: number) {
  const a = m.atoms[i], b = m.atoms[j];
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}
function neighbours(m: Model3D) {
  const nb: number[][] = m.atoms.map(() => []);
  for (const b of m.bonds) { nb[b.a].push(b.b); nb[b.b].push(b.a); }
  return nb;
}
function signedVolume(m: Model3D, o: number, a: number, b: number, c: number) {
  const O = m.atoms[o];
  const u = [m.atoms[a].x - O.x, m.atoms[a].y - O.y, m.atoms[a].z - O.z];
  const v = [m.atoms[b].x - O.x, m.atoms[b].y - O.y, m.atoms[b].z - O.z];
  const w = [m.atoms[c].x - O.x, m.atoms[c].y - O.y, m.atoms[c].z - O.z];
  return u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0]);
}
function geom3dTests() {
  const benzene = model3d("c1ccccc1");
  const ringBonds = benzene.bonds.filter((b) => benzene.atoms[b.a].el === "C" && benzene.atoms[b.b].el === "C");
  const worstRing = Math.max(...ringBonds.map((b) => Math.abs(m3dist(benzene, b.a, b.b) - 1.39)));
  const flat = Math.max(...benzene.atoms.map((a) => Math.abs(a.z)));
  eq("3D: benzene", [benzene.atoms.length, benzene.quality, worstRing < 0.05, flat < 0.05], [12, "ok", true, true]);

  // a saturated six-ring must come out as a chair: six torsions near +/-55 degrees, alternating in sign
  const cy = model3d("C1CCCCC1");
  const nb = neighbours(cy);
  const ring = cy.atoms.map((_, i) => i).filter((i) => cy.atoms[i].el === "C");
  const order: number[] = [ring[0]];
  while (order.length < 6) {
    const last = order[order.length - 1];
    const next = nb[last].find((j) => ring.includes(j) && !order.includes(j));
    if (next === undefined) break;
    order.push(next);
  }
  const torsion = (a: number, b: number, c: number, d: number) => {
    const P = (i: number) => [cy.atoms[i].x, cy.atoms[i].y, cy.atoms[i].z];
    const [p0, p1, p2, p3] = [P(a), P(b), P(c), P(d)];
    const b1 = p1.map((v, i) => v - p0[i]), b2 = p2.map((v, i) => v - p1[i]), b3 = p3.map((v, i) => v - p2[i]);
    const cross = (u: number[], v: number[]) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    const n1 = cross(b1, b2), n2 = cross(b2, b3), L = Math.hypot(b2[0], b2[1], b2[2]);
    return (Math.atan2(dot(cross(n1, n2), b2.map((v) => v / L)), dot(n1, n2)) * 180) / Math.PI;
  };
  const tors = order.length === 6 ? order.map((_, k) => torsion(order[k], order[(k + 1) % 6], order[(k + 2) % 6], order[(k + 3) % 6])) : [];
  eq("3D: cyclohexane is a chair", [
    tors.length,
    tors.every((t) => Math.abs(Math.abs(t) - 55) < 18),
    tors.every((t, i) => Math.sign(t) !== Math.sign(tors[(i + 1) % 6])),
  ], [6, true, true]);

  // the wedges decide the hand: L- and D-alanine must come out as mirror images
  const hand = (m: Model3D) => {
    const n = neighbours(m);
    for (let i = 0; i < m.atoms.length; i++) {
      if (m.atoms[i].el !== "C" || n[i].length !== 4) continue;
      if (n[i].map((j) => m.atoms[j].el).sort().join("") === "CCHN") return Math.sign(signedVolume(m, i, n[i][0], n[i][1], n[i][2]));
    }
    return 0;
  };
  const hl = hand(model3d("C[C@@H](N)C(O)=O")), hd = hand(model3d("C[C@H](N)C(O)=O"));
  eq("3D: L- and D-alanine are mirror images", [hl !== 0, hl === -hd], [true, true]);
  // … and the right one of the two. SMILES: seen from the first neighbour the others run clockwise for @@
  const clockwise = (smi: string) => {
    const m = model3d(smi), n = neighbours(m), c = m.atoms.findIndex((a, i) => a.el === "C" && n[i].length === 4 && n[i].some((j) => m.atoms[j].el === "N"));
    const el = (x: string) => n[c].find((j) => m.atoms[j].el === x)!, acid = n[c].find((j) => m.atoms[j].el === "C" && n[j].some((k) => m.atoms[k].el === "O"))!;
    const me = n[c].find((j) => m.atoms[j].el === "C" && j !== acid)!;
    const p = (i: number) => [m.atoms[i].x - m.atoms[c].x, m.atoms[i].y - m.atoms[c].y, m.atoms[i].z - m.atoms[c].z];
    const [u, v, w] = [p(el("H")), p(me), p(acid)];
    return u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0]) > 0;
  };
  eq("3D: L-alanine is L and D-alanine is D", [clockwise("N[C@@H](C)C(=O)O"), clockwise("N[C@H](C)C(=O)O")], [true, false]);

  // a drawn cis or trans double bond must stay that way
  const meMe = (smi: string) => {
    const m = model3d(smi), n = neighbours(m);
    const me = m.atoms.map((_, i) => i).filter((i) => m.atoms[i].el === "C" && n[i].filter((j) => m.atoms[j].el === "H").length === 3);
    return me.length === 2 ? m3dist(m, me[0], me[1]) : NaN;
  };
  const cis = meMe("C/C=C\\C"), trans = meMe("C/C=C/C");
  eq("3D: cis and trans 2-butene", [cis > 2.3 && cis < 3.4, trans > 3.4, trans - cis > 0.6], [true, true, true]);

  // same drawing, same numbers, every time
  const one = model3d("CC(=O)Oc1ccccc1C(O)=O"), two = model3d("CC(=O)Oc1ccccc1C(O)=O");
  eq("3D: the same drawing gives the same shape", [
    one.atoms.length,
    one.quality,
    one.atoms.every((a, i) => Math.abs(a.x - two.atoms[i].x) < 1e-9 && Math.abs(a.y - two.atoms[i].y) < 1e-9 && Math.abs(a.z - two.atoms[i].z) < 1e-9),
  ], [21, "ok", true]);

  // nothing overlaps: no two atoms that are not bonded come closer than 1.6 A
  const ibu = model3d("CC(C)Cc1ccc(cc1)C(C)C(O)=O");
  const bonded = new Set(ibu.bonds.map((b) => `${Math.min(b.a, b.b)},${Math.max(b.a, b.b)}`));
  const nbi = neighbours(ibu);
  let tooClose = 0;
  for (let i = 0; i < ibu.atoms.length; i++) for (let j = i + 1; j < ibu.atoms.length; j++) {
    if (bonded.has(`${i},${j}`) || nbi[i].some((x) => nbi[j].includes(x))) continue;
    if (m3dist(ibu, i, j) < 1.6) tooClose++;
  }
  eq("3D: ibuprofen has no overlaps", [ibu.quality, tooClose], ["ok", 0]);

  // handing the model on
  const xyz = modelToXyz(benzene).split("\n");
  const mol = modelToMolfile(benzene).split("\n");
  eq("3D: xyz and molfile", [
    Number(xyz[0]), xyz.length >= 14, xyz[2].split(/\s+/)[0],
    mol[3].trim().startsWith("12 12"), mol.includes("M  END"),
  ], [12, true, "C", true, true]);

  const svg = renderModel3D(benzene, { width: 200, height: 200, style: "ball" });
  eq("3D: picture", [svg.startsWith("<svg"), svg.includes("radialGradient"), svg.endsWith("</svg>")], [true, true, true]);

  let tooBig = "";
  try { build3D({ ...smilesToDoc("C"), atoms: Array.from({ length: MAX_3D_ATOMS + 1 }, (_, i) => ({ id: i, el: "C", x: i, y: 0, charge: 0 })), bonds: [] }); }
  catch (e) { tooBig = String((e as Error).message).slice(0, 13); }
  eq("3D: refuses a huge structure", tooBig, "Too large for");
}


// ---------------------------------------------------------------- 3D coordinates from files
/** MMFF94 against RDKit (test/mmff-ref.json: 40 molecules of the official test set), the optimizer, the search, SMARTS and similarity. */
function forceFieldTests() {
  let types = 0, charges = 0, energies = 0, worst = 0;
  for (const r of mmffRef as Array<{ name: string; el: string; charge: number[]; bonds: number[][]; x: number[]; type: number[]; q: number[]; e: number }>) {
    const f = mmffSetup({ el: r.el.split(" "), charge: r.charge, bonds: r.bonds as Array<[number, number, number]> }, { apart: true });
    if (typeof f === "string") { console.log(r.name, f); continue; }
    if (r.type.every((t, i) => t === f.type[i])) types++;
    if (r.q.every((q, i) => Math.abs(q - f.charge[i]) < 1e-3)) charges++;
    if (Math.abs(f.energy(r.x) - r.e) < 1e-3) energies++;
    // forces against a numerical derivative
    const x = Float64Array.from(r.x), g = new Float64Array(x.length);
    f.energy(x, g);
    for (let i = 0; i < x.length; i += 5) { const v = x[i]; x[i] = v + 1e-5; const a = f.energy(x); x[i] = v - 1e-5; const b = f.energy(x); x[i] = v; worst = Math.max(worst, Math.abs((a - b) / 2e-5 - g[i]) / (1 + Math.abs(g[i]))); }
  }
  eq("MMFF94: atom types, charges and energies as in RDKit", [types, charges, energies], [mmffRef.length, mmffRef.length, mmffRef.length]);
  eq("MMFF94: forces are the slope of the energy", worst < 1e-5, true);

  const no = (smi: string) => { const f = forceFieldOf(build3D(smilesToDoc(smi))); return typeof f === "string" ? f : "ok"; };
  eq("MMFF94: says what it does not know", [no("OB(O)c1ccccc1"), no("CCO")], ["MMFF94 has no parameters for B in this structure.", "ok"]);
  eq("no force field: the estimate stays", shape3D(smilesToDoc("OB(O)c1ccccc1")).model.energy, undefined);

  // the optimizer: a minimum, with every stereocentre as it was drawn
  const hands = ["C[C@H](N)C(=O)O", "C[C@@H](N)C(=O)O", "CC1(C)S[C@@H]2[C@H](NC(=O)Cc3ccccc3)C(=O)N2[C@H]1C(=O)O", "CN1CC[C@]23c4c5ccc(O)c4O[C@H]2[C@@H](O)C=C[C@H]3[C@H]1C5", "C/C=C\\C", "Nc1ccc(/N=N\\c2ccccc2)cc1"];
  eq("optimized shapes keep their stereo", hands.map((h) => { const r = shape3D(smilesToDoc(h)).model; return r.energy !== undefined && docToSmiles(fileModelsToDoc(r)) === docToSmiles(smilesToDoc(h)); }), hands.map(() => true));
  const was = shape3D(smilesToDoc("CCCCO")), again = optimize(was.model)!;
  eq("optimizing a minimum again changes nothing", Math.abs(again.energy.total - was.energy!.total) < 1e-3, true);

  // the search: what is known of butane and cyclohexane
  const confs = (smi: string) => { const r = conformersOf(shape3D(smilesToDoc(smi)).model); return typeof r === "string" ? [] : r.list; };
  const butane = confs("CCCC");
  eq("butane: anti, and gauche about 0.8 kcal/mol higher", [butane.length, Math.round(butane[1].rel * 10) / 10], [2, 0.8]);
  const meCy = confs("CC1CCCCC1");
  eq("methylcyclohexane: axial 1.4 kcal/mol above equatorial", Math.round(meCy[1].rel * 10) / 10, 1.4);
  eq("a stiff molecule has one shape", confs("c1ccccc1").length, 1);
  const two = [confs("OCCO"), confs("OCCO")];
  eq("the search gives the same answer every time", two[0].map((c) => c.energy), two[1].map((c) => c.energy));
  eq("coordinates are numbers", coordinates(shape3D(smilesToDoc("CC(=O)Oc1ccccc1C(=O)O")).model).every(Number.isFinite), true);

  const n = (smi: string, q: string) => findSmarts(smilesToDoc(smi), q).length;
  eq("SMARTS", [n("CC(=O)Oc1ccccc1C(=O)O", "[CX3](=O)[OX2H1]"), n("CC(=O)Oc1ccccc1C(=O)O", "c:c"), n("NCC(=O)NC", "[NX3;H2,H1;!$(NC=O)]"), n("Clc1ccc(F)cc1", "c-[F,Cl,Br,I]"), n("Clc1ccc(F)cc1", "c-[F,Cl;!F]"), n("C1CC1CC", "[R]"), n("C1CC1CC", "[CX4;!r3]"), n("[NH4+].[Cl-]", "[+].[-]"), n("CCO", "[#6]~[#8]"), n("c1ccc2ccccc2c1", "[R2]")], [1, 6, 1, 2, 1, 3, 2, 1, 1, 2]);
  const wrong = (q: string) => { try { parseSmarts(q); return ""; } catch (e) { return (e as Error).message; } };
  eq("SMARTS: mistakes are named", [wrong("[CX3"), wrong("C(C"), wrong("C1CC")].map((w) => w.startsWith("SMARTS: ")), [true, true, true]);
  const fp = (smi: string) => fingerprint(prepareSearch(smilesToDoc(smi))), sim = (a: string, b: string) => Math.round(similarity(fp(a), fp(b)) * 1000) / 1000;
  // RDKit, Morgan radius 2, sparse: 1, 0.467, 0.333
  eq("similarity as in RDKit", [sim("CC(=O)Oc1ccccc1C(=O)O", "OC(=O)c1ccccc1OC(C)=O"), sim("CC(=O)Oc1ccccc1C(=O)O", "O=C(O)c1ccccc1O"), sim("CCO", "CCN")], [1, 0.467, 0.333]);
  const t = { text: "salicylic acid", smiles: ["O=C(O)c1ccccc1O"] };
  eq("lab search: pattern and similar", [matchTarget(t, parseLabQuery("smarts:[OX2H]c1ccccc1")), matchTarget(t, parseLabQuery("smarts:[NX3]")), matchTarget(t, parseLabQuery("", smilesToDoc("CC(=O)Oc1ccccc1C(=O)O")), "similar"), matchTarget(t, parseLabQuery("", smilesToDoc("CCN")), "similar"), parseLabQuery("smarts:[C").problem !== ""], ["pattern", null, "similar", null, true]);
}
/** A 3D model written as a file and read back as a drawing. */
const fileModelsToDoc = (m: Model3D) => parseAny(modelToMolfile(m), "mol");

function convertTests() {
  // donor bonds in SMILES
  const give = (d: ChemDoc) => d.bonds.filter((b) => b.disp === "dative").map((b) => d.atoms.find((a) => a.id === b.a)!.el + d.atoms.find((a) => a.id === b.b)!.el).join(" ");
  const nH = (d: ChemDoc, el: string) => { const g = buildGraph(d); return d.atoms.filter((a) => a.el === el).map((a) => hydrogenCount(g, a)).join(" "); };
  const a = smilesToDoc("c1ccn(->[Pd])cc1"), b = smilesToDoc("[Pd]<-n1ccccc1");
  eq("donor bond: -> and <- give the same", [give(a), give(b), docToSmiles(a) === docToSmiles(b), docToSmiles(a)], ["NPd", "NPd", true, "[Pd]<-n1ccccc1"]);
  eq("donor bond: no hydrogen lost or gained", [nH(smilesToDoc("N->[Cu+2]"), "N"), nH(smilesToDoc("[NH3]->[BH3]"), "B"), nH(smilesToDoc("CN(C)(C)->[O]"), "O")], ["3", "3", "0"]);
  const ring = "Cl[Pd]1(Cl)<-NCCN->1", rd = smilesToDoc(ring), rs = docToSmiles(rd);
  eq("donor bond: as a ring closure", [give(rd), docToSmiles(smilesToDoc(rs)) === rs], ["NPd NPd", true]);
  const rx = parseAny("c1ccn(->[Pd])cc1.CC>>CO");
  eq("donor bond: in a reaction", [rx.arrows.length, give(rx), rx.atoms.length, /->|<-/.test(docToSmiles(rx))], [1, "NPd", 11, true]);
  for (const f of ["mol", "cdxml", "ket", "chemedit"] as const) eq(`donor bond: kept in .${f}`, docToSmiles(parseAny(serialize(rd, f), f)), rs);

  // stereo that the flat drawing used to lose
  eq("sulfoxide keeps its hand", [docToSmiles(smilesToDoc("C[S@](=O)c1ccccc1")) === docToSmiles(smilesToDoc("C[S@@](=O)c1ccccc1")), /@/.test(docToSmiles(smilesToDoc("C[S@](=O)c1ccccc1")))], [false, true]);
  eq("an open double bond is drawn trans", docToSmiles(smilesToDoc("OC(=O)C=Cc1ccccc1")), docToSmiles(smilesToDoc("OC(=O)/C=C/c1ccccc1")));

  // drawing -> 3D .xyz -> drawing: the same molecule, stereo and charge included
  const same = (smi: string) => { const d = smilesToDoc(smi); return docToSmiles(parseAny(modelToXyz(build3D(d)), "xyz")) === docToSmiles(d); };
  const list = ["C[C@H](N)C(=O)O", "C[C@@H](N)C(=O)O", "Cc1ccccc1[N+](=O)[O-]", "CS(=O)(=O)Nc1ccccc1", "C[S@](=O)c1ccccc1", "[NH3+][C@@H](C)C(=O)[O-]", "CN=[N+]=[N-]", "COP(=O)(OC)OC", "C[n+]1ccccc1",
    "C/C=C/C(=O)O", "C/C=C\\C(=O)O", "O[C@H]1CC[C@@H](C)CC1", "C[C@]12CC[C@H]3[C@@H](CCc4cc(O)ccc43)[C@@H]1CC[C@@H]2O", "CC1(C)S[C@@H]2[C@H](NC(=O)Cc3ccccc3)C(=O)N2[C@H]1C(=O)O", "Cl[Pd]1(Cl)<-NCCN->1", "Cn1ccn(C)c1=[Pd](Cl)Cl"];
  eq("drawing to .xyz and back", list.filter((x) => !same(x)), []);
  const back3 = (smi: string) => { const d = smilesToDoc(smi); return docToSmiles(parseAny(modelToMolfile(build3D(d)))) === docToSmiles(d); };
  eq("drawing to 3D .mol and back", list.filter((x) => !back3(x)), []);
}

function coords3dTests() {
  const dist = (m: Model3D, i: number, j: number) => m3dist(m, i, j);
  const count = (m: Model3D, el: string) => m.atoms.filter((a) => a.el === el).length;
  const orders = (m: Model3D) => m.bonds.map((b) => b.order).sort().join(" ");

  // the numbers of the file stay as they are
  const formal = "4\nformaldehyde\nC 0.000 0.000 -0.530\nO 0.000 0.000 0.675\nH 0.000 0.940 -1.115\nH 0.000 -0.940 -1.115\n";
  const f = fileModels(formal + formal.replace("0.675", "0.700"), "xyz")!, h2co = f.get(0);
  eq("3D file: xyz keeps its coordinates", [f.count, h2co.given, h2co.atoms[1].z, f.get(1).atoms[1].z, orders(h2co)], [2, true, 0.675, 0.7, "1 1 2"]);
  eq("3D file: xyz without the extension", [kind3D(formal), fileModels("CCO"), fileModels("CC(=O)O", "smi")], ["xyz", null, null]);
  let short = ""; try { fileModels("9\n\nC 0 0 0\n", "xyz"); } catch (e) { short = String((e as Error).message).slice(0, 4); }
  eq("3D file: xyz with lines missing says so", short, "XYZ:");

  // our own 3D Molfile goes out and comes back
  const asp = build3D(smilesToDoc("CC(=O)Oc1ccccc1C(=O)[O-]")), back = fileModels(modelToMolfile(asp), "mol")!.get(0);
  eq("3D file: molfile round trip", [
    back.atoms.length, back.bonds.length, back.bonds.filter((b) => b.order === 1.5).length, back.atoms.reduce((t, a) => t + a.charge, 0),
    Math.max(...asp.bonds.map((b) => Math.abs(dist(asp, b.a, b.b) - dist(back, b.a, b.b)))) < 0.001,
  ], [asp.atoms.length, asp.bonds.length, 6, -1, true]);
  eq("3D file: a flat molfile is a drawing", fileModels(docToMolfile(smilesToDoc("c1ccccc1")), "mol"), null);
  const v3 = "x\n\n\n  0  0  0     0  0            999 V3000\nM  V30 BEGIN CTAB\nM  V30 COUNTS 2 1 0 0 0\nM  V30 BEGIN ATOM\nM  V30 1 N 0 0 0 0 CHG=1\nM  V30 2 C 0 0 1.5 0\nM  V30 END ATOM\nM  V30 BEGIN BOND\nM  V30 1 1 1 2\nM  V30 END BOND\nM  V30 END CTAB\nM  END\n";
  eq("3D file: V3000", [fileModels(v3, "mol")!.get(0).atoms[0].charge, fileModels(v3, "mol")!.get(0).bonds.length], [1, 1]);

  // PDB: element from the atom name, one of two positions, water
  const pdb = (n: number, name: string, alt: string, res: string, x: number, el = "  ") => `HETATM${String(n).padStart(5)} ${name}${alt}${res} A   1    ${x.toFixed(3).padStart(8)}${(0).toFixed(3).padStart(8)}${(0).toFixed(3).padStart(8)}  1.00 10.00          ${el}`;
  const p = fileModels([pdb(1, " CA ", " ", "LIG", 0), pdb(2, " O1 ", "A", "LIG", 1.4), pdb(3, " O1 ", "B", "LIG", 1.5), pdb(4, "CL  ", " ", "LIG", -1.77, "CL"), pdb(5, " O  ", " ", "HOH", 9)].join("\n"), "pdb")!.get(0);
  eq("3D file: pdb", [p.atoms.map((a) => a.el).join(" "), p.bonds.length, p.notes!.length], ["C O Cl", 2, 2]);

  // crystals
  const op = parseSymOp("-x+1/2, y, z-0.25")!;
  eq("3D file: symmetry operation", [op.r.map((v) => v + 0).join(" "), op.t.join(" "), parseSymOp("x,y"), parseSymOp("x,y,q")], ["-1 0 0 0 1 0 0 0 1", "0.5 0 -0.25", null, null]);
  const cif = (cell: string, ops: string[], sites: string[], extra = "") => `data_x\n_cell_length_a ${cell.split(" ")[0]}\n_cell_length_b ${cell.split(" ")[1]}\n_cell_length_c ${cell.split(" ")[2]}\n_cell_angle_alpha 90\n_cell_angle_beta ${cell.split(" ")[3]}\n_cell_angle_gamma 90\nloop_\n_symmetry_equiv_pos_as_xyz\n${ops.map((o) => `'${o}'`).join("\n")}\nloop_\n_atom_site_label\n_atom_site_type_symbol\n_atom_site_fract_x\n_atom_site_fract_y\n_atom_site_fract_z\n${extra}${sites.join("\n")}\n`;
  // half an ethane on an inversion centre at a cell edge: the other half is a symmetry copy in the next cell
  const half = fileModels(cif("10.0(1) 10 10 90", ["x,y,z", "-x,-y,-z"], ["C1 C 0.0765(2) 0 0", "H1 H 0.112 0.103 0", "H2 H 0.112 -0.051 0.089", "H3 H 0.112 -0.051 -0.089"]), "cif")!.get(0);
  const cc = half.bonds.filter((b) => half.atoms[b.a].el === "C" && half.atoms[b.b].el === "C");
  eq("3D file: cif completes a molecule by symmetry", [count(half, "C"), count(half, "H"), cc.length, Math.abs(dist(half, cc[0].a, cc[0].b) - 1.53) < 0.01, half.notes!.length], [2, 6, 1, true, 0]);
  const mono = fileModels(cif("5 6 7 120", ["x,y,z"], ["O1 O 0 0 0", "H1 H 0 0 0.137"]), "cif")!.get(0);
  eq("3D file: cif with an oblique cell", Math.abs(dist(mono, 0, 1) - 0.959) < 0.002, true);
  const salt = fileModels(cif("5.64 5.64 5.64 90", ["x,y,z", "x,y+1/2,z+1/2", "x+1/2,y,z+1/2", "x+1/2,y+1/2,z"], ["Na Na+ 0 0 0", "Cl Cl- 0.5 0.5 0.5"]), "cif")!.get(0);
  eq("3D file: cif of a salt stops and says so", [count(salt, "Na"), count(salt, "Cl"), salt.notes![0].startsWith("This structure repeats")], [4, 4, true]);
  const split = fileModels(cif("10 10 10 90", ["x,y,z"], ["C1 C 0 0 0 .", "O1A O 0.143 0 0 1", "O1B O 0 0.143 0 2"], "_atom_site_disorder_group\n"), "cif")!.get(0);
  eq("3D file: cif with disorder", [split.atoms.length, split.notes!.length], [2, 1]);
  const mm = "data_1\nloop_\n_atom_site.group_PDB\n_atom_site.type_symbol\n_atom_site.label_comp_id\n_atom_site.Cartn_x\n_atom_site.Cartn_y\n_atom_site.Cartn_z\nHETATM C \"A'B\" 0 0 0\nHETATM FE X 0 0 1.9\nHETATM O HOH 5 5 5\n#\n";
  eq("3D file: mmCIF", [fileModels(mm, "cif")!.get(0).atoms.map((a) => a.el).join(" "), kind3D(mm)], ["C Fe", "cif"]);

  // a nitrogen on a metal is still part of an aromatic ring
  const py = build3D(smilesToDoc("c1ccncc1")), n = py.atoms.findIndex((a) => a.el === "N");
  const L = Math.hypot(py.atoms[n].x, py.atoms[n].y, py.atoms[n].z), far = (v: number) => (v * (L + 2.05)) / L;
  const withPd = fileModels(`${py.atoms.length + 1}\n\n${py.atoms.map((a) => `${a.el} ${a.x} ${a.y} ${a.z}`).join("\n")}\nPd ${far(py.atoms[n].x)} ${far(py.atoms[n].y)} ${far(py.atoms[n].z)}\n`, "xyz")!.get(0);
  eq("3D file: pyridine on palladium", [withPd.bonds.filter((b) => b.order === 1.5).length, withPd.bonds.filter((b) => withPd.atoms[b.b].el === "Pd" || withPd.atoms[b.a].el === "Pd").length], [6, 1]);

  // the picture: one shading for each element and depth step, not one for each atom; both colour sets
  const big = renderModel3D(build3D(smilesToDoc("CCCCCCCCCCCCCCCCCCCC")), { width: 300, height: 200 });
  eq("3D: an SVG stays small", [big.length < 60000, (big.match(/<radialGradient/g) ?? []).length <= 36], [true, true]);
  eq("3D: colours", [renderModel3D(h2co, { palette: "cpk" }) !== renderModel3D(h2co, { palette: "soft" })], [true]);
}

// ---------------------------------------------------------------- mass cuts
function formulaCounts(f: string): Map<string, number> {
  const m = new Map<string, number>();
  for (const hit of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) if (hit[1]) m.set(hit[1], (m.get(hit[1]) ?? 0) + parseInt(hit[2] || "1"));
  return m;
}
/** A line across the middle of one bond, at right angles to it. */
function cutAcross(doc: ReturnType<typeof smilesToDoc>, bondIndex: number) {
  const b = doc.bonds[bondIndex];
  const A = doc.atoms.find((a) => a.id === b.a)!, B = doc.atoms.find((a) => a.id === b.b)!;
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
  return { x1: mx - dy / L, y1: my + dx / L, x2: mx + dy / L, y2: my - dx / L };
}
function massCutTests() {
  // isotope patterns against the values every chemist knows
  const at = (p: Array<{ mz: number; rel: number }>, d: number) => {
    const base = p[0].mz;
    const hit = p.find((q) => Math.abs(q.mz - base - d) < 0.05);
    return hit ? Math.round(hit.rel * 1000) / 10 : 0;
  };
  const tol = isotopePattern(formulaCounts("C7H8"), 1, 0.002);
  const clb = isotopePattern(formulaCounts("C6H5Cl"), 1, 0.002);
  const brb = isotopePattern(formulaCounts("C6H5Br"), 1, 0.002);
  const br2 = isotopePattern(formulaCounts("C6H4Br2"), 1, 0.002);
  eq("mass: isotope patterns", [
    Math.abs(tol[0].mz - 92.0621) < 0.001,
    Math.abs(at(tol, 1) - 7.7) < 0.4,      // 7 carbons, 1.1% each
    Math.abs(at(clb, 2) - 32.0) < 0.6,     // chlorine 3 : 1
    Math.abs(at(brb, 2) - 97.3) < 0.6,     // bromine 1 : 1
    Math.abs(at(br2, 0) - 51.4) < 1 && Math.abs(at(br2, 2) - 100) < 1 && Math.abs(at(br2, 4) - 48.6) < 1, // two bromines 1 : 2 : 1
  ], [true, true, true, true, true]);

  // caffeine, the molecular ion in positive mode
  const caf = smilesToDoc("Cn1cnc2c1c(=O)n(C)c(=O)n2C");
  const whole = cutMolecule(caf, { x1: -99, y1: -99, x2: -98, y2: -98 });
  const cafIon = ionsFor(whole, { mode: "esi+", only: ["[M+H]+"] })[0];
  eq("mass: caffeine [M+H]+", [whole.bonds.length, Math.abs(cafIon.mz - 195.0877) < 0.001, cafIon.label], [0, true, "[C8H10N4O2+H]+"]);

  // toluene: cut the methyl off
  const tolDoc = smilesToDoc("Cc1ccccc1");
  const cut = cutMolecule(tolDoc, cutAcross(tolDoc, 0));
  const pieces = cut.pieces.map((p) => p.formula);
  const ei = ionsFor(cut, { mode: "ei" });
  const phenyl = ei.find((l) => l.label === "C6H5+•");
  eq("mass: toluene cut at the methyl", [
    cut.bonds.length, pieces, Math.abs(cut.pieces[0].exactMass - 77.0391) < 0.001,
    phenyl ? Math.abs(phenyl.mz - 77.0386) < 0.001 : false,
  ], [1, ["C6H5", "CH3"], true, true]);

  // one cut through a ring does not separate anything; two cuts do
  const benzene = smilesToDoc("c1ccccc1");
  const once = cutMolecule(benzene, cutAcross(benzene, 0));
  const cx = benzene.atoms.reduce((t, a) => t + a.x, 0) / benzene.atoms.length;
  const cy = benzene.atoms.reduce((t, a) => t + a.y, 0) / benzene.atoms.length;
  const twice = cutMolecule(benzene, { x1: cx - 9, y1: cy + 0.02, x2: cx + 9, y2: cy + 0.02 });
  eq("mass: cutting a ring", [
    once.bonds.length, once.pieces.length, once.notes.length > 0,
    twice.bonds.length, twice.pieces.length, twice.pieces.map((p) => p.formula),
  ], [1, 1, true, 2, 2, ["C4H4", "C2H2"]]);

  // the line must really cross: a line beside the molecule cuts nothing
  eq("mass: a line that misses", cutBonds(tolDoc, { x1: -5, y1: -5, x2: -5, y2: 5 }).length, 0);

  // matching measured peaks
  const hits = matchPeaks([77.0386, 77.2, 15.0229], ei, 10);
  eq("mass: matching measured peaks", [hits[0].line?.label, hits[1].line, Math.abs(hits[0].error) < 1, hits[2].line?.label], ["C6H5+•", null, true, "CH3+•"]);

  const svg = massSpectrumSvg(ei, { width: 400, height: 200, measured: [{ mz: 77.0386 }] });
  eq("mass: table and picture", [
    cutTable(cut, ei).split("\n").length, svg.startsWith("<svg"), svg.includes("m/z"),
  ], [ei.length + 2, true, true]);
}


// ---------------------------------------------------------------- medicinal-chemistry properties
function medchemTests() {
  // polar surface area against the published values (Ertl 2000; the same numbers PubChem shows)
  const psa = (smi: string) => medchemProps(smilesToDoc(smi))!.tpsa;
  eq("medchem: polar surface area", [
    Math.abs(psa("CC(=O)Oc1ccccc1C(O)=O") - 63.6) < 0.2,                 // aspirin
    Math.abs(psa("CC(=O)Nc1ccc(O)cc1") - 49.3) < 0.2,                    // paracetamol
    Math.abs(psa("CC(C)Cc1ccc(cc1)C(C)C(O)=O") - 37.3) < 0.2,            // ibuprofen
    Math.abs(psa("OC[C@H]1O[C@@H](O)[C@H](O)[C@@H](O)[C@@H]1O") - 110.4) < 0.2, // glucose
    Math.abs(psa("Cc1ncc([N+]([O-])=O)n1CCO") - 83.9) < 0.2,             // metronidazole, nitro drawn with charges
    Math.abs(psa("CN1c2ccc(Cl)cc2C(=NCC1=O)c1ccccc1") - 32.7) < 0.2,     // diazepam
  ], [true, true, true, true, true, true]);
  // sulfur counts only in the second number
  const sulfa = medchemProps(smilesToDoc("Cc1cc(NS(=O)(=O)c2ccc(N)cc2)no1"))!;
  eq("medchem: sulfur in the polar surface", [Math.abs(sulfa.tpsa - 98.2) < 0.2, Math.abs(sulfa.tpsaSP - 106.6) < 0.2], [true, true]);

  // logP against measured values: a rough model, so the test only asks for about one log unit
  const off = (smi: string, measured: number) => Math.abs(logP(smilesToDoc(smi)) - measured);
  eq("medchem: logP is close to measured", [
    off("c1ccccc1", 2.13) < 1,
    off("CCO", -0.31) < 1,
    off("CC(=O)Oc1ccccc1C(O)=O", 1.19) < 1,
    off("CC(C)Cc1ccc(cc1)C(C)C(O)=O", 3.97) < 1,
    off("Cn1cnc2c1c(=O)n(C)c(=O)n2C", -0.07) < 1,
    off("CN1c2ccc(Cl)cc2C(=NCC1=O)c1ccccc1", 2.82) < 1,
    off("OC[C@H]1O[C@@H](O)[C@H](O)[C@@H](O)[C@@H]1O", -2.82) < 1,
  ], [true, true, true, true, true, true, true]);

  // which group carries the charge at pH 7.4
  const asp = medchemProps(smilesToDoc("CC(=O)Oc1ccccc1C(O)=O"))!;
  const nic = medchemProps(smilesToDoc("CN1CCC[C@H]1c1cccnc1"))!;
  const met = medchemProps(smilesToDoc("CN(C)C(=N)NC(N)=N"))!;   // metformin: one guanidine, not five amines
  eq("medchem: acids, bases and the charge at pH 7.4", [
    asp.acids[0]?.name.startsWith("carboxylic acid"), Math.round(asp.chargeAt74 * 100) / 100,
    nic.bases[0]?.name, Math.round(nic.chargeAt74 * 100) / 100,
    met.bases.length, met.bases[0]?.name, Math.round(met.chargeAt74),
  ], [true, -1, "tertiary amine", 1, 1, "guanidine", 1]);

  // the counting rules
  const ibu = medchemProps(smilesToDoc("CC(C)Cc1ccc(cc1)C(C)C(O)=O"))!;
  const big = medchemProps(smilesToDoc("OC[C@H]1O[C@@H](O)[C@H](O)[C@@H](O)[C@@H]1OC1O[C@H](CO)[C@@H](O)[C@H](O)[C@H]1O"))!;
  eq("medchem: rules and counts", [
    ibu.rules[0].pass, ibu.hbd, ibu.hba, ibu.rotb, ibu.aromaticRings, Math.round(ibu.fsp3 * 100) / 100,
    big.rules[0].pass,
  ], [true, 1, 2, 4, 1, 0.46, false]);

  // efficiency, and reading an activity
  const e = efficiency(1e-7, 20, 2.5)!;      // 100 nM, 20 heavy atoms, logP 2.5
  eq("medchem: ligand efficiency", [Math.round(e.p * 100) / 100, Math.round(e.le * 1000) / 1000, Math.round(e.lle * 100) / 100], [7, 0.48, 4.5]);
  eq("medchem: reading an activity", [
    Math.round((parsePotency("120 nM")?.molar ?? 0) * 1e10) / 1e10, Math.round((parsePotency("0.12 uM")?.molar ?? 0) * 1e10) / 1e10,
    Math.round((parsePotency("pIC50 7.9")?.molar ?? 0) * 1e10) / 1e10, parsePotency("rubbish"),
  ], [1.2e-7, 1.2e-7, Math.round(Math.pow(10, -7.9) * 1e10) / 1e10, null]);

  // charge at another pH, and the analogue table as Markdown
  eq("medchem: charge follows the pH", [
    Math.round(chargeAtPh(asp.acids.concat(asp.bases), 2) * 100) / 100 > -0.2,
    Math.round(chargeAtPh(asp.acids.concat(asp.bases), 9) * 100) / 100,
  ], [true, -1]);
  const md = sarMarkdown("A | CC(=O)Oc1ccccc1C(O)=O | 120 nM\nB | CC(C)Cc1ccc(cc1)C(C)C(O)=O | 3 uM\n# a comment");
  eq("medchem: analogue table", [md.split("\n").length, md.includes("| A |"), md.includes("| B |"), /\| 6\.92 \|/.test(md)], [4, true, true, true]);
}

function marksTests() {
  const all = (d: ChemDoc) => new Set(d.atoms.map((a) => a.id)), pick = (d: ChemDoc, ...i: number[]) => new Set(i.map((k) => d.atoms[k].id));
  // marks: a look only
  const d = parseAny("Cc1ccc(-c2ccccc2-c2ccccn2)cc1"), smi = docToSmiles(d);
  eq("marks: set", [setMark(d, pick(d, 11, 12, 13, 14, 15, 16), "directing"), setMark(d, pick(d, 0, 1, 2, 3, 4, 17, 18), "partner"), setMark(d, pick(d, 4, 5), "new"), setMark(d, pick(d, 6, 16), "next"), setMark(d, pick(d, 5, 6), "ring")], ["", "", "", "", ""]);
  eq("marks: refused", [setMark(d, pick(d, 0), "metal") !== "", setMark(d, pick(d, 0, 1), "next") !== "", setMark(d, pick(d, 0, 9), "new") !== ""], [true, true, true]);
  const five = ["new", "next", "ring", "directing", "partner"];
  eq("marks: same molecule", [docToSmiles(d), marksIn(d)], [smi, five]);
  eq("marks: through CDXML and the own format", [marksIn(parseAny(writeCdxml(d))), marksIn(parseAny(docToNative(d))), docToSmiles(parseAny(docToNative(d)))], [five, five, smi]);
  eq("marks: legend once", [addLegend(d), addLegend(d), d.texts.length], [5, 5, 5]);
  const bonds = d.bonds.length; clearMarks(d, all(d));
  eq("marks: gone", [marksIn(d), d.bonds.length, hasLook(d), docToSmiles(d)], [[], bonds - 1, false, smi]);
  // oxidation state
  const o = parseAny("CC(=O)O[Pd]OC(C)=O"), pd = o.atoms.find((a) => a.el === "Pd")!, f = computeProperties(o)!.formula; pd.oxid = "II";
  const back = parseAny(writeCdxml(o)), pd2 = back.atoms.find((a) => a.el === "Pd")!;
  eq("oxidation state", [computeProperties(o)!.formula === f, pd2.oxid, pd2.charge, docToSmiles(back) === docToSmiles(o), parseAny(docToNative(o)).atoms.find((a) => a.el === "Pd")!.oxid, renderSVG(back).includes(">II</tspan>")], [true, "II", 0, true, "II", true]);
  // turn to match, also turned over: the stereocentre stays what it is
  for (const mirror of [1, -1]) {
    const a = parseAny("C[C@H](N)C(=O)OCc1ccccc1"), b = parseAny("C[C@H](N)C(=O)OCc1ccc(Cl)cc1");
    for (const t of b.atoms) { const x = t.x * mirror, y = t.y; t.x = x * Math.cos(2) - y * Math.sin(2) + 20; t.y = x * Math.sin(2) + y * Math.cos(2); }
    if (mirror < 0) for (const q of b.bonds) q.stereo = q.stereo === 1 ? 6 : q.stereo === 6 ? 1 : q.stereo;
    mergeInto(a, b); const before = docToSmiles(a), r = turnToMatch(a, all(a)), again = turnToMatch(a, all(a));
    eq(`match: turned ${mirror}`, [r.turned, docToSmiles(a) === before, again.turned], [1, true, 0]);
    const n = a.atoms.find((t) => t.el === "N")!, c1 = a.atoms[1], ns = a.atoms.filter((t) => t.el === "N")[1], c2 = a.atoms[a.atoms.indexOf(ns) - 1];
    eq(`match: same direction ${mirror}`, Math.hypot(n.x - c1.x - (ns.x - c2.x), n.y - c1.y - (ns.y - c2.y)) < 0.05, true);
  }
  // an arrow goes to the middle of the structure beside it
  const e = parseAny("c1ccccc1"), bb = docBBox(e), mid = (bb.minY + bb.maxY) / 2, ar = (dy: number) => ({ x1: bb.maxX + 0.5, x2: bb.maxX + 3, y1: mid + dy, y2: mid + dy });
  eq("arrow snaps", [Math.round(1000 * (besideArrow(e, ar(0.2))?.y ?? 0)), besideArrow(e, ar(0.6)), besideArrow(e, { ...ar(0.2), y2: mid + 1 })], [-200, null, null]);
}

function keptTests() {
  // a scheme from another program: filled and arrow-headed curves with CurveType as a number, and a right-justified label given by its left end
  const x = `<?xml version="1.0"?><CDXML BondLength="14.4" LabelSize="10"><colortable><color r="1" g="1" b="1"/><color r="0" g="0" b="0"/><color r="0.8" g="0.9" b="1"/></colortable><page id="1"><fragment id="2"><n id="3" p="100 100" NodeType="GenericNickname" GenericNickname="DG"><t p="86 103" LabelJustification="Right"><s font="3" size="10" face="0">DG</s></t></n><n id="4" p="114 100"/><b id="5" B="3" E="4"/></fragment><graphic id="6" Z="2" GraphicType="Rectangle" RectangleType="Filled" color="4" BoundingBox="200 200 20 20"/><curve id="7" Z="5" CurveType="129" color="4" CurvePoints="30 30 30 30 30 30 60 30 60 30 60 30 60 60 60 60 60 60"/><curve id="8" Z="6" CurveType="0" ArrowheadHead="Full" CurvePoints="30 150 30 150 30 150 90 150 90 150 90 150"/></page></CDXML>`;
  const d = parseAny(x), svg = renderSVG(d), at = (re: RegExp) => svg.search(re);
  eq("kept curves: filled, over the panel, with a head", [/<path d="[^"]*Z" fill="#cce6ff" stroke="none"/.test(svg), at(/<rect[^>]*fill="#cce6ff"/) < at(/<path d="[^"]*Z" fill="#cce6ff"/), /<polygon points="[^"]*"/.test(svg) && !/NaN/.test(svg)], [true, true, true]);
  eq("label given by its left end", d.atoms[0].cdLabel?.align, "left");
}

function xtbTests() {
  const m = build3D(parseAny("[c]1ccccc1")), q = build3D(parseAny("[NH3+]CC(=O)O")), z = build3D(parseAny("[NH3+]CC(=O)[O-]"));
  eq("xtb: charge and unpaired electrons", [totalCharge(m), unpaired(m), totalCharge(q), unpaired(q), totalCharge(z), unpaired(z)], [0, 1, 1, 0, 0, 0]);
  eq("xtb: arguments", xtbArgs("in.xyz", q, "water", "free"), ["in.xyz", "--gfn", "2", "--chrg", "1", "--uhf", "0", "--alpb", "water", "--ohess", "--norestart"]);
  eq("xtb: no solvent", xtbArgs("a", m, "none", "opt").includes("--alpb"), false);
  eq("xtb: what it cannot take", [xtbProblem(m), xtbProblem(build3D(parseAny("*CC"))) !== ""], ["", true]);
  const x = coordinates(z), h = z.atoms.findIndex((a) => a.el === "H" && z.bonds.some((b) => (z.atoms[b.a].el === "N" && z.atoms[b.b] === a) || (z.atoms[b.b].el === "N" && z.atoms[b.a] === a)));
  const same = changedBonds(z, x).length, y = Float64Array.from(x); y[3 * h] += 9;
  eq("xtb: changed bonds", [same, changedBonds(z, y)[0].startsWith("H–N broken") || changedBonds(z, y)[0].startsWith("N–H broken")], [0, true]);
}

marksTests();
keptTests();
xtbTests();
medchemTests();
massCutTests();
geom3dTests();
convertTests();
forceFieldTests();
coords3dTests();

// ---- own GFN2-xTB against tblite 0.5 (reference energies and largest force, Hartree and bohr)
{
  const ref: Array<[string, number[], number[], number, number, number, number]> = [
    ["H2O", [8, 1, 1], [0.0, 0.0, 0.224877, 0.0, 1.441861, -0.901399, 0.0, -1.441861, -0.901399], 0, 0, -5.07023327, 0.014191],
    ["HCONH2", [6, 8, 7, 1, 1, 1], [0.188973, 0.0, 0.0, 2.267671, 0.75589, 0.094486, -1.700754, 1.700754, 0.0, -0.377945, -1.984212, 0.188973, -3.401507, 0.944863, 0.188973, -1.417295, 3.59048, -0.094486], 0, 0, -10.63586575, 0.072503],
    ["CH3Br+Cl-", [6, 35, 1, 1, 1, 17], [0.0, 0.0, 0.0, 0.0, 0.0, 3.684966, 1.889726, 0.0, -0.661404, -0.944863, 1.644062, -0.661404, -0.944863, -1.644062, -0.661404, 0.188973, 0.0, -5.480206], -1, 0, -12.55254942, 0.016253],
    ["CH3.", [6, 1, 1, 1], [0.0, 0.0, 0.0, 2.040904, 0.0, 0.188973, -1.020452, 1.757445, 0.0, -1.020452, -1.757445, 0.0], 0, 1, -3.56265529, 0.011344],
    ["Me3SiB(OH)2", [14, 5, 8, 8, 1, 1, 6, 6, 6, 1, 1, 1, 1, 1, 1, 1, 1, 1], [0.0, 0.0, 0.0, 3.779452, 0.0, 0.0, 5.102261, 2.173185, 0.0, 5.102261, -2.173185, 0.188973, 6.803014, 1.889726, 0.0, 6.803014, -1.889726, 0.0, -1.133836, 3.307021, 0.0, -1.133836, -1.644062, 2.834589, -1.133836, -1.644062, -2.834589, -3.212534, 3.307021, 0.0, -0.472432, 4.34637, 1.700754, -0.472432, 4.34637, -1.700754, -3.212534, -1.644062, 2.834589, -0.472432, -3.59048, 2.929075, -0.472432, -0.661404, 4.535343, -3.212534, -1.644062, -2.834589, -0.472432, -3.59048, -2.929075, -0.472432, -0.661404, -4.535343], 0, 0, -23.16163835, 0.053311],
    ["Fe(CO)5", [26, 6, 6, 6, 6, 6, 8, 8, 8, 8, 8], [0.0, 0.0, 0.0, 0.0, 0.0, 3.401507, 0.0, 0.0, -3.401507, 3.401507, 0.0, 0.0, -1.700754, 2.947973, 0.0, -1.700754, -2.947973, 0.0, 0.0, 0.0, 5.574692, 0.0, 0.0, -5.574692, 5.574692, 0.0, 0.0, -2.787346, 4.82825, 0.0, -2.787346, -4.82825, 0.0], 0, 0, -34.08619112, 0.019189],
    ["I2", [53, 53], [0.0, 0.0, 0.0, 0.0, 0.0, 5.102261], 0, 0, -7.65209476, 0.009523],
  ];
  for (const [name, z, x, q, u, e, f] of ref) {
    const r = new Gfn2(z, q, u).run(x, true);
    if (typeof r === "string") { eq(`GFN2-xTB ${name}`, r, "a result"); continue; }
    eq(`GFN2-xTB ${name}: energy`, Math.abs(r.energy - e) < 5e-6, true);
    eq(`GFN2-xTB ${name}: force`, Math.abs(Math.max(...Array.from(r.gradient!, Math.abs)) - f) < 2e-5, true);
  }
  const el = ["O", "H", "H"], w = qmOptimize({ el, charge: 0, unpaired: 0, x: Float64Array.from([0, 0, 0, 0.9, 0, 0.2, -0.3, 0.9, 0]) }, { tight: true });
  if (typeof w === "string") eq("GFN2-xTB optimizes water", w, "a shape");
  else {
    eq("GFN2-xTB water: energy of the program xtb 6.7", Math.abs(w.energy / 627.509474 + 5.070544) < 2e-5, true);
    const h = qmHessianRows({ el, charge: 0, unpaired: 0, x: w.x }, 0, 9), t = typeof h === "string" ? null : thermo(el, w.x, h);
    eq("GFN2-xTB water: vibrations", t?.freq.map((v) => Math.round(v / 10)).join(" "), "154 364 365");
    eq("GFN2-xTB water: two turns", t?.sigma, 2);
  }
  eq("GFN2-xTB knows its limits", qmOptimize({ el: ["U"], charge: 0, unpaired: 0, x: new Float64Array(3) }), "GFN2-xTB has no parameters for U.");
}

// ---- 3D cards on the Canvas
{
  const c = readCard("```chem3d\nstyle: stick\nzoom: 1.5\nC=C\n```");
  eq("card: options and structure", JSON.stringify(c), JSON.stringify({ lang: "chem3d", options: ["style: stick", "zoom: 1.5"], body: "C=C" }));
  eq("card: written back the same", writeCard(c!.options, c!.body), "```chem3d\nstyle: stick\nzoom: 1.5\nC=C\n```");
  eq("card: an option is replaced, others stay", setOptions(c!.options, { zoom: "2", turn: "1 2" }).join("|"), "style: stick|zoom: 2|turn: 1 2");
  eq("card: text beside the block is a note", readCard("Look:\n```chem3d\nCC\n```"), null);
  eq("card: two blocks are a note", readCard("```chem3d\nCC\n```\n```chem3d\nCC\n```"), null);
  for (const smi of ["C[C@H](N)C(=O)O", "F/C=C/F", "C[N+](C)(C)C", "[2H]C([2H])([2H])O", "c1ccc2[nH]ccc2c1", "[CH3]", "Cl[Pd]1(Cl)<-NCCN->1"]) {
    const d = parseAny(smi, "smiles"), back = parseAny(readCard(writeCard([], bodyOf(d)))!.body.trim());
    eq(`card keeps ${smi}`, computeProperties(back)?.formula + " " + back.atoms.length, computeProperties(d)?.formula + " " + d.atoms.length);
  }
  eq("card keeps the stereocentre", docToSmiles(parseAny(bodyOf(parseAny("C[C@H](N)C(=O)O")))), docToSmiles(parseAny("C[C@H](N)C(=O)O")));
}

// Add to test/engine.test.ts, with:
// import { runCustom, BLANK_CUSTOM, EXAMPLE_CUSTOM } from "../src/chem/customcalc";

// ---------------------------------------------------------------- your own calculator
{
  const c = runCustom(EXAMPLE_CUSTOM);
  eq("own calculator: tiles", c.tiles.map((t) => [t.k, t.text, t.unit, t.grade]), [["load", "0.5506", "mmol/g", "good"], ["n", "155", "\u00b5mol", undefined]]);
  eq("own calculator: nothing missing", [c.missing, c.problem], [[], undefined]);
  const blank = runCustom({ ...BLANK_CUSTOM });
  eq("own calculator: asks for the empty boxes", [blank.missing, blank.tiles.map((t) => t.text)], [["m", "M", "V"], ["\u2013", "\u2013"]]);
  const typo = runCustom({ inputs: [{ k: "m", u: "mg", v: 10 }], lines: "n = m / Mw -> mmol", show: ["n"] });
  eq("own calculator: a name that is nowhere", typo.problem, "Line 1: \u201cMw\u201d is not an input and not calculated above.");
  const bad = runCustom({ inputs: [{ k: "m", u: "mg", v: 10 }, { k: "V", u: "mL", v: 2 }], lines: "x = m + V", show: ["x"] });
  eq("own calculator: mass plus volume is refused", !!bad.problem, true);
  const txt = runCustom({ inputs: [{ k: "who", t: "text", v: "Ann" }, { k: "m", u: "g", v: 2 }], lines: "mg = m -> mg", show: ["mg"] });
  eq("own calculator: text input stays out of the formulas", [txt.problem, txt.tiles[0].text], [undefined, "2000"]);
  eq("own calculator: one line per formula line", runCustom(EXAMPLE_CUSTOM).rows.map((r) => r.line), [1, 2, 3, 4]);
}

// ---------------------------------------------------------------- optimisation (any table of experiments)
{
  // the model reproduces what it was trained on, and is unsure far away from it
  const X = [[0], [1], [2], [3]], y = [-1.2, -0.4, 0.4, 1.2];
  const g = fitGP(X, y, [false]);
  eq("GP: fits", !!g, true);
  if (g) {
    const here = g.predict([0]), far = g.predict([9]);
    eq("GP: close to a training point", Math.abs(here.mean - y[0]) < 0.5, true);
    eq("GP: unknown level is uncertain", far.sd > here.sd, true);
    eq("GP: a level it has never seen sits near the average", Math.abs(far.mean) < 0.6, true);
  }
  eq("GP: no improvement expected below the best", expectedImprovement(0, 0, 1) === 0, true);
  eq("GP: improvement grows with uncertainty", expectedImprovement(0, 1, 0) > expectedImprovement(0, 0.5, 0), true);
  eq("GP: leave-one-out", (looPredictions(X, y, [false]) ?? []).length, 4);
  eq("GP: rmse", rmse([1, 2], [1, 3]), Math.sqrt(0.5));

  eq("optimise: the whole space", space(OPT_EXAMPLE.factors ?? []).total, 36);
  eq("optimise: a combination that cannot be run", !!excluded({ "Coupling agent": "EDC/HOBt", Base: "none", Temperature: "25" }, OPT_EXAMPLE.exclude), true);
  eq("optimise: != also works", !!excluded({ T: "80" }, ["T!=120"]), true);
  eq("optimise: results read from the table", measured(OPT_EXAMPLE).length, 6);

  const s4 = suggest(OPT_EXAMPLE, 4);
  eq("optimise: four suggestions", s4.picks.length, 4);
  eq("optimise: two goals give the trade-off", s4.mode, "pareto");
  const tried = new Set((OPT_EXAMPLE.runs ?? []).map((r) => JSON.stringify(r.f)));
  eq("optimise: nothing already run is suggested", s4.picks.some((p) => tried.has(JSON.stringify(p.f))), false);
  eq("optimise: nothing forbidden is suggested", s4.picks.some((p) => !!excluded(p.f, OPT_EXAMPLE.exclude)), false);
  eq("optimise: cost of a suggestion is added up from the levels", s4.picks.every((p) => p.cost !== null), true);
  eq("optimise: the trade-off front", pareto(OPT_EXAMPLE).filter((p) => p.front).length >= 2, true);

  // a cost-type goal is known exactly, never guessed
  const exact: OptData = { ...OPT_EXAMPLE, objectives: [{ name: "yield", goal: "max", unit: "%" }, { name: "cost", goal: "min", unit: "EUR/mmol", from: "cost" }] };
  const se = suggest(exact, 3);
  eq("optimise: a cost goal is exact", se.picks.every((p) => p.pred.cost && p.pred.cost.sd === 0 && Math.abs(p.pred.cost.mean - (p.cost ?? -1)) < 1e-9), true);

  // fewer than three results: spread out, not guessed
  const early = suggest({ ...OPT_EXAMPLE, runs: (OPT_EXAMPLE.runs ?? []).slice(0, 2) }, 4);
  eq("optimise: the first runs are spread out", [early.mode, early.picks.length], ["explore", 4]);

  // a made-up reaction where the ligand decides and the base does nothing
  const mk = (): OptData => {
    const ligs = ["none", "dppf", "XPhos", "BINAP"], bases = ["K2CO3", "Cs2CO3"], temps = ["60", "80", "100"];
    const effect: Record<string, number> = { none: 5, dppf: 45, XPhos: 80, BINAP: 30 };
    const runs = [];
    let seed = 7;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (const l of ligs) for (const b of bases) for (const t of temps) {
      runs.push({ f: { Ligand: l, Base: b, Temperature: t }, y: { yield: Math.max(0, effect[l] + (Number(t) - 80) * 0.15 + (rnd() - 0.5) * 6) } });
    }
    return { type: "optimize", factors: [{ name: "Ligand", levels: ligs }, { name: "Base", levels: bases }, { name: "Temperature", unit: "C", levels: temps }], objectives: [{ name: "yield", goal: "max", unit: "%" }], runs };
  };
  const made = mk();
  const imp = importance(made);
  eq("optimise: what mattered can be judged", imp.ok, true);
  const top = [...imp.list].sort((a, b) => b.share - a.share)[0];
  eq("optimise: the factor that decides is found", top.factor, "Ligand");
  eq("optimise: the factor that does nothing is last", [...imp.list].sort((a, b) => a.share - b.share)[0].factor, "Base");
  eq("optimise: the best level of that factor", [...top.levels].sort((a, b) => (b.mean ?? -1) - (a.mean ?? -1))[0].name, "XPhos");
  eq("optimise: the model's own error is reported", (imp.baseError ?? 9) < 20, true);

  const rp = replay(made);
  eq("optimise: the check against random orders runs", !!rp, true);
  if (rp) {
    eq("optimise: the curve has one point per experiment", [rp.bo.length, rp.random.length], [24, 24]);
    eq("optimise: best so far never falls", rp.bo.every((v, i) => i === 0 || v >= rp.bo[i - 1] - 1e-9), true);
    eq("optimise: on this made-up reaction the model beats random", rp.ahead > 0, true);
    eq("optimise: the verdict is written out", rp.verdict.length > 20, true);
  }

  eq("optimise: a small space is better screened than optimised", advice({ type: "optimize", factors: [{ name: "Base", levels: ["a", "b"] }, { name: "T", levels: ["1", "2"] }], runs: [] }).some((a) => a.k === "warn" && /screen/i.test(a.t)), true);
  eq("optimise: asks for a repeat", advice(made).some((a) => /twice/i.test(a.t)), true);
  eq("optimise: the table can be exported", optCsv(OPT_EXAMPLE).split("\n").length, 7);
  eq("optimise: an empty block only asks for the factors", suggest({ type: "optimize" }, 3).picks.length, 0);
}

// ---------------------------------------------------------------- notebook: cost and solvents
{
  eq("solvent guide: by abbreviation", [solventInfo("DCM")?.name, solventInfo("DCM")?.rank], ["Dichloromethane", "hazardous"]);
  eq("solvent guide: written with a note", solventInfo("THF (anhydrous)")?.name, "THF");
  eq("solvent guide: dry DMF", solventInfo("dry DMF")?.rank, "hazardous");
  eq("solvent guide: a good one", solventInfo("EtOAc")?.rank, "recommended");
  eq("solvent guide: not in the guide", solventInfo("ionic liquid X"), null);
  eq("solvent guide: a mixture", solventsIn("EtOAc / hexane").map((x) => x.info?.name), ["Ethyl acetate", "Hexane"]);
  eq("solvent guide: every entry has its three scores", CHEM21.every((x) => x.s >= 1 && x.s <= 10 && x.h >= 1 && x.h <= 10 && x.e >= 1 && x.e <= 10), true);
  eq("solvent guide: four rankings only", [...new Set(CHEM21.map((x) => x.rank))].sort().join(","), "hazardous,highly hazardous,problematic,recommended");

  const exp: ElnData = {
    solvent: "DCM",
    reactants: [
      { name: "alcohol", smiles: "CC(O)c1ccccc1", mmol: 1, eq: 1, is_limiting: true, price: 2 },
      { name: "TsCl", smiles: "Cc1ccc(S(Cl)(=O)=O)cc1", eq: 1.2, price: 0.5 },
      { name: "DCM", role: "solvent", volume: 5, price_ml: 0.04 },
      { name: "pyridine", eq: 2, mw: 79.1, density: 0.98 },
    ],
    products: [{ name: "tosylate", smiles: "CC(OS(=O)(=O)c1ccc(C)cc1)c1ccccc1", mass_isolated: 200 }],
  };
  const c = calculateEln(exp);
  const money = costs(exp, c);
  // alcohol 122.17 mg -> 0.244 ; TsCl 228.7 mg -> 0.114 ; DCM 5 mL -> 0.20
  eq("notebook: what the experiment cost", Math.abs((money.total ?? 0) - (0.12217 * 2 + 0.22875 * 0.5 + 0.2)) < 0.01, true);
  eq("notebook: cost per gram of product", Math.abs((money.perGram ?? 0) - (money.total ?? 0) / 0.2) < 1e-6, true);
  eq("notebook: says which price is missing", money.missing, ["pyridine"]);
  eq("notebook: no prices, no number", costs({ reactants: [{ name: "x", mmol: 1, mw: 100 }] }, calculateEln({ reactants: [{ name: "x", mmol: 1, mw: 100 }] })).total, null);
  eq("notebook: the solvent worth replacing", [worstSolvent(exp)?.name, worstSolvent(exp)?.rank], ["Dichloromethane", "hazardous"]);
  eq("notebook: and what to use instead", !!worstSolvent(exp)?.better, true);
  eq("notebook: the solvents of the experiment", solventsOf(exp).map((x) => x.info?.name ?? x.written), ["Dichloromethane"]);
  eq("notebook: a clean experiment has no warning", worstSolvent({ solvent: "water" })?.rank, "recommended");
}

void openExportTests().catch((e) => { fails++; console.log("FAIL open export", e); }).then(officeTests).catch((e) => { fails++; console.log("FAIL office", e); }).then(listTests).catch((e) => { fails++; console.log("FAIL lists", e); }).then(() => {
  console.log(fails ? `\n${fails} FAILURES` : "\nALL OK");
  process.exit(fails ? 1 : 0);
});
