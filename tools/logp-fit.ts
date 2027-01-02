/**
 * Fits the logP coefficients of src/chem/medchem.ts.
 *
 * Run:  npm run fit:logp
 * It prints LOGP_COEF, LOGP_INTERCEPT and LOGP_RMSE ready to paste into src/chem/medchem.ts, and lists
 * the molecules the fit gets worst. Add measured values to REFERENCE below and run it again.
 *
 * The measured values are octanol/water logP of the neutral molecule, from the usual compilations
 * (Hansch, Leo & Hoekman, "Exploring QSAR: Hydrophobic, Electronic and Steric Constants", ACS 1995, and
 * the values quoted for these drugs in DrugBank / PubChem). They are measurements, so ±0.2 is normal.
 */

import { smilesToDoc } from "../src/chem/index";
import { logpParts, LOGP_PARTS } from "../src/chem/medchem";

const REFERENCE: Array<[string, string, number]> = [
  // name, SMILES, measured logP
  ["ethane", "CC", 1.81],
  ["butane", "CCCC", 2.89],
  ["hexane", "CCCCCC", 3.90],
  ["cyclohexane", "C1CCCCC1", 3.44],
  ["benzene", "c1ccccc1", 2.13],
  ["toluene", "Cc1ccccc1", 2.73],
  ["ethylbenzene", "CCc1ccccc1", 3.15],
  ["naphthalene", "c1ccc2ccccc2c1", 3.30],
  ["biphenyl", "c1ccccc1-c1ccccc1", 4.01],
  ["methanol", "CO", -0.77],
  ["ethanol", "CCO", -0.31],
  ["propan-1-ol", "CCCO", 0.25],
  ["butan-1-ol", "CCCCO", 0.88],
  ["cyclohexanol", "OC1CCCCC1", 1.23],
  ["phenol", "Oc1ccccc1", 1.46],
  ["4-cresol", "Cc1ccc(O)cc1", 1.94],
  ["diethyl ether", "CCOCC", 0.89],
  ["tetrahydrofuran", "C1CCOC1", 0.46],
  ["anisole", "COc1ccccc1", 2.11],
  ["acetone", "CC(C)=O", -0.24],
  ["butan-2-one", "CCC(C)=O", 0.29],
  ["cyclohexanone", "O=C1CCCCC1", 0.81],
  ["benzaldehyde", "O=Cc1ccccc1", 1.48],
  ["acetophenone", "CC(=O)c1ccccc1", 1.58],
  ["acetic acid", "CC(O)=O", -0.17],
  ["propanoic acid", "CCC(O)=O", 0.33],
  ["butanoic acid", "CCCC(O)=O", 0.79],
  ["benzoic acid", "OC(=O)c1ccccc1", 1.87],
  ["salicylic acid", "OC(=O)c1ccccc1O", 2.26],
  ["ethyl acetate", "CCOC(C)=O", 0.73],
  ["methyl benzoate", "COC(=O)c1ccccc1", 2.12],
  ["acetamide", "CC(N)=O", -1.26],
  ["benzamide", "NC(=O)c1ccccc1", 0.64],
  ["acetanilide", "CC(=O)Nc1ccccc1", 1.16],
  ["paracetamol", "CC(=O)Nc1ccc(O)cc1", 0.46],
  ["methylamine", "CN", -0.57],
  ["ethylamine", "CCN", -0.13],
  ["butylamine", "CCCCN", 0.97],
  ["diethylamine", "CCNCC", 0.58],
  ["triethylamine", "CCN(CC)CC", 1.45],
  ["piperidine", "C1CCNCC1", 0.84],
  ["morpholine", "C1COCCN1", -0.86],
  ["aniline", "Nc1ccccc1", 0.90],
  ["N-methylaniline", "CNc1ccccc1", 1.66],
  ["pyridine", "c1ccncc1", 0.65],
  ["quinoline", "c1ccc2ncccc2c1", 2.03],
  ["imidazole", "c1c[nH]cn1", -0.08],
  ["acetonitrile", "CC#N", -0.34],
  ["benzonitrile", "N#Cc1ccccc1", 1.56],
  ["nitrobenzene", "[O-][N+](=O)c1ccccc1", 1.85],
  ["fluorobenzene", "Fc1ccccc1", 2.27],
  ["chlorobenzene", "Clc1ccccc1", 2.84],
  ["bromobenzene", "Brc1ccccc1", 2.99],
  ["iodobenzene", "Ic1ccccc1", 3.25],
  ["1,2-dichlorobenzene", "Clc1ccccc1Cl", 3.43],
  ["dichloromethane", "ClCCl", 1.25],
  ["chloroform", "ClC(Cl)Cl", 1.97],
  ["dimethyl sulfide", "CSC", 0.92],
  ["thiophenol", "Sc1ccccc1", 2.52],
  ["thiophene", "c1ccsc1", 1.81],
  ["caffeine", "Cn1cnc2c1c(=O)n(C)c(=O)n2C", -0.07],
  ["theophylline", "Cn1c(=O)c2[nH]cnc2n(C)c1=O", -0.02],
  ["nicotine", "CN1CCC[C@H]1c1cccnc1", 1.17],
  ["aspirin", "CC(=O)Oc1ccccc1C(O)=O", 1.19],
  ["ibuprofen", "CC(C)Cc1ccc(cc1)C(C)C(O)=O", 3.97],
  ["naproxen", "COc1ccc2cc(ccc2c1)C(C)C(O)=O", 3.18],
  ["ketoprofen", "CC(C(O)=O)c1cccc(c1)C(=O)c1ccccc1", 3.12],
  ["diclofenac", "OC(=O)Cc1ccccc1Nc1c(Cl)cccc1Cl", 4.51],
  ["indomethacin", "COc1ccc2c(c1)c(CC(O)=O)c(C)n2C(=O)c1ccc(Cl)cc1", 4.27],
  ["warfarin", "CC(=O)CC(c1ccccc1)c1c(O)c2ccccc2oc1=O", 2.70],
  ["lidocaine", "CCN(CC)CC(=O)Nc1c(C)cccc1C", 2.44],
  ["propranolol", "CC(C)NCC(O)COc1cccc2ccccc12", 3.48],
  ["metoprolol", "COCCc1ccc(OCC(O)CNC(C)C)cc1", 1.88],
  ["atenolol", "CC(C)NCC(O)COc1ccc(CC(N)=O)cc1", 0.16],
  ["diazepam", "CN1c2ccc(Cl)cc2C(=NCC1=O)c1ccccc1", 2.82],
  ["carbamazepine", "NC(=O)N1c2ccccc2C=Cc2ccccc21", 2.45],
  ["phenytoin", "O=C1NC(=O)C(c2ccccc2)(c2ccccc2)N1", 2.47],
  ["metronidazole", "Cc1ncc([N+]([O-])=O)n1CCO", -0.02],
  ["testosterone", "CC12CCC3C(CCC4=CC(=O)CCC34C)C1CCC2O", 3.32],
  ["chlorpromazine", "CN(C)CCCN1c2ccccc2Sc2ccc(Cl)cc21", 5.41],
  ["haloperidol", "OC1(CCN(CCCC(=O)c2ccc(F)cc2)CC1)c1ccc(Cl)cc1", 4.30],
  ["nifedipine", "COC(=O)C1=C(C)NC(C)=C(C1c1ccccc1[N+]([O-])=O)C(=O)OC", 2.20],
  ["sulfamethoxazole", "Cc1cc(NS(=O)(=O)c2ccc(N)cc2)no1", 0.89],
  ["trimethoprim", "COc1cc(Cc2cnc(N)nc2N)cc(OC)c1OC", 0.91],
  ["morphine", "CN1CCC23c4c5ccc(O)c4OC2C(O)C=CC3C1C5", 0.89],
  ["codeine", "CN1CCC23c4c5ccc(OC)c4OC2C(O)C=CC3C1C5", 1.19],
  ["ethylene glycol", "OCCO", -1.36],
  ["glycerol", "OCC(O)CO", -1.76],
  ["glucose", "OC[C@H]1O[C@@H](O)[C@H](O)[C@@H](O)[C@@H]1O", -2.82],
  ["urea", "NC(N)=O", -2.11],
  ["ethanolamine", "OCCN", -1.31],
  ["diethanolamine", "OCCNCCO", -1.43],
  ["metformin", "CN(C)C(=N)NC(N)=N", -1.43],
  ["lactic acid", "CC(O)C(O)=O", -0.72],
  ["ethyl lactate", "CCOC(=O)C(C)O", -0.18],
  ["ascorbic acid", "OCC(O)C1OC(=O)C(O)=C1O", -1.85],
  ["mannitol", "OCC(O)C(O)C(O)C(O)CO", -3.10],
];

function fit(rows: Array<{ x: number[]; y: number }>, n: number) {
  // normal equations with a small ridge, so a part that never appears cannot blow up
  const m = n + 1; // + intercept
  const A: number[][] = Array.from({ length: m }, () => new Array(m).fill(0));
  const b = new Array(m).fill(0);
  for (const r of rows) {
    const x = [...r.x, 1];
    for (let i = 0; i < m; i++) { for (let j = 0; j < m; j++) A[i][j] += x[i] * x[j]; b[i] += x[i] * r.y; }
  }
  for (let i = 0; i < m; i++) A[i][i] += 0.02;
  // Gauss with partial pivoting
  for (let c = 0; c < m; c++) {
    let p = c;
    for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    if (Math.abs(A[c][c]) < 1e-12) continue;
    for (let r = 0; r < m; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < m; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  return b.map((v, i) => (Math.abs(A[i][i]) < 1e-12 ? 0 : v / A[i][i]));
}

const rows = REFERENCE.map(([name, smi, y]) => {
  const x = logpParts(smilesToDoc(smi));
  return { name, x, y };
});
const n = LOGP_PARTS.length;
const sol = fit(rows, n);
const coef = sol.slice(0, n), intercept = sol[n];
const pred = (x: number[]) => x.reduce((s, v, i) => s + v * coef[i], intercept);
const errs = rows.map((r) => ({ name: r.name, y: r.y, p: pred(r.x), e: pred(r.x) - r.y }));
const rmse = Math.sqrt(errs.reduce((s, e) => s + e.e * e.e, 0) / errs.length);
// leave-one-out, so the number we publish is not just the fit to itself
let loo = 0;
for (let k = 0; k < rows.length; k++) {
  const s = fit(rows.filter((_, i) => i !== k), n);
  const p = rows[k].x.reduce((t, v, i) => t + v * s[i], s[n]);
  loo += (p - rows[k].y) ** 2;
}
loo = Math.sqrt(loo / rows.length);

console.log(`export const LOGP_COEF: number[] = [\n  ${coef.map((v) => v.toFixed(4)).join(", ")},\n];`);
console.log(`export const LOGP_INTERCEPT = ${intercept.toFixed(4)};`);
console.log(`export const LOGP_RMSE = ${loo.toFixed(2)};`);
console.log(`\n${rows.length} molecules, fit RMSE ${rmse.toFixed(3)}, leave-one-out RMSE ${loo.toFixed(3)}`);
console.log("\nworst:");
for (const e of errs.sort((a, b) => Math.abs(b.e) - Math.abs(a.e)).slice(0, 10)) {
  console.log(`  ${e.name.padEnd(22)} measured ${e.y.toFixed(2).padStart(6)}  fitted ${e.p.toFixed(2).padStart(6)}  off ${e.e.toFixed(2).padStart(6)}`);
}
console.log("\nparts:");
LOGP_PARTS.forEach((p, i) => console.log(`  ${p.padEnd(26)} ${coef[i].toFixed(3).padStart(8)}   used by ${rows.filter((r) => r.x[i] > 0).length} molecules`));
