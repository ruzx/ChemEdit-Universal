// The page behind "Share link" (https://ruzx.github.io/elnviewer.html). Build: npm run viewer, see README.md here.
import { CalcProduct, CalcRow, ElnData, calculateEln, fmtEq, fmtMass, fmtMmol, fmtVol } from "../../src/chem/eln";
import { parseAny } from "../../src/chem/index";
import { readShared, sharedNote } from "../../src/chem/share";
import { renderSVG } from "../../src/render/svg";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const el = (tag: string, cls = "", text = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

/** The drawing as a picture, so nothing in a link can run as code; null when the SMILES cannot be read. */
function picture(smiles: string | undefined, name: string, bondLength: number): HTMLImageElement | null {
  if (!smiles) return null;
  try {
    const doc = parseAny(smiles, "smiles");
    if (!doc.atoms.length) return null;
    const img = document.createElement("img"); img.alt = name || smiles;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(renderSVG(doc, { bondLength, colorAtoms: true, color: "#000000", padding: 4 }));
    return img;
  } catch { return null; }
}

function scheme(d: ElnData, rows: CalcRow[], products: CalcProduct[]) {
  const host = $("scheme"); host.replaceChildren();
  const group = (list: Array<CalcRow | CalcProduct>) => list.forEach((r, i) => {
    if (i) host.append(el("span", "pl", "+"));
    host.append(picture(r.src.smiles, r.src.name ?? "", 26) ?? el("span", "nm", r.src.name || "?"));
  });
  group(rows.filter((r) => r.role === "reactant"));
  const above = rows.filter((r) => r.role === "reagent" || r.role === "catalyst").map((r) => r.src.name).filter(Boolean).join(", ");
  const solvents = rows.filter((r) => r.role === "solvent").map((r) => r.src.name).filter(Boolean).join(", ") || d.solvent;
  const below = [solvents, d.temperature, d.duration, d.atmosphere, d.conditions].filter(Boolean).join(", ");
  const a = el("div", "arrow"); a.append(el("span", "", above), el("i"), el("span", "", below)); host.append(a);
  group(products);
}

function table(id: string, head: string[], numeric: number, lines: Array<Array<string | HTMLElement | null>>) {
  const t = $(id); t.replaceChildren();
  const h = el("tr"); head.forEach((x, i) => h.append(el("th", i >= numeric ? "n" : "", x))); t.append(h);
  for (const l of lines) { const r = el("tr"); l.forEach((x, i) => { const c = el("td", i >= numeric ? "n" : ""); if (x) c.append(x); r.append(c); }); t.append(r); }
}
const named = (name: string | undefined, sub: string) => { const s = el("span"); s.append(el("b", "", name || "?")); if (sub) s.append(el("div", "sub", sub)); return s; };
const say = (text: string) => { const m = $("msg"); m.textContent = text; m.hidden = !text; };
async function copy(b: HTMLElement, text: string) {
  const was = b.textContent;
  try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; } catch { say("The browser did not allow copying."); return; }
  window.setTimeout(() => { b.textContent = was; }, 1500);
}

function show() {
  let d: ElnData;
  try { d = readShared(location.hash); } catch (e) { $("view").hidden = true; say((e as Error).message); return; }
  say(""); $("view").hidden = false;
  $("title").textContent = [d.code, d.title].filter(Boolean).join(" · ") || "Shared experiment";
  document.title = $("title").textContent + " · ChemEdit";
  $("meta").textContent = [d.date, d.status].filter(Boolean).join(" · ");
  const first = calculateEln(d), input = $<HTMLInputElement>("scale"), start = first.refMmol;
  $("scalebox").hidden = start === null;
  input.value = start === null ? "" : String(+start.toPrecision(4));
  let now = d;
  const draw = () => {
    const c = calculateEln(now);
    scheme(now, c.rows, c.products);
    table("rows", ["Compound", "Structure", "MW", "Equiv", "mmol", "Mass", "Volume"], 2, c.rows.map((r) => [named(r.src.name, [r.role === "reactant" ? "" : r.role, r.src.molarity ? `${r.src.molarity} M` : "", r.src.purity && r.src.purity < 100 ? `${r.src.purity}% pure` : ""].filter(Boolean).join(", ")),
      picture(r.src.smiles, r.src.name ?? "", 14), r.mw ? r.mw.toFixed(2) : "", r.role === "solvent" ? "" : fmtEq(r), r.role === "solvent" ? "" : fmtMmol(r.mmol), r.role === "solvent" ? "" : fmtMass(r.mass), r.volume ? fmtVol(r.volume) : ""]));
    table("products", ["Compound", "Structure", "MW", "Theory", "Isolated", "Yield"], 2, c.products.map((p) => [named(p.src.name, p.formula), picture(p.src.smiles, p.src.name ?? "", 14), p.mw ? p.mw.toFixed(2) : "", p.theoryMass ? `${fmtMass(p.theoryMass)} (${fmtMmol(p.theoryMmol)})` : "", p.isoMass ? fmtMass(p.isoMass) : "", p.yieldPct === null ? "" : `${p.yieldPct.toFixed(0)}%`]));
    $("procnote").hidden = now === d;
  };
  draw();
  $("procbox").hidden = !d.procedure; $("proc").textContent = (d.procedure ?? "").replace(/\{\{/g, "{");
  input.oninput = () => {
    const v = Number(input.value.replace(",", ".")), i = first.rows.findIndex((r) => r.limiting);
    if (!(v > 0) || start === null || i < 0) return;
    const same = Math.abs(v / start - 1) < 1e-3, f = same ? 1 : v / start;
    now = same ? d : { ...d, reactants: d.reactants!.map((c, k) => (k === i ? { ...c, mass: undefined, mmol: +((first.rows[i].mmol ?? 0) * f).toPrecision(5) } : c.role === "solvent" && c.volume ? { ...c, volume: +(c.volume * f).toPrecision(4) } : c)), products: d.products!.map((p) => ({ ...p, mass_isolated: undefined, yield: undefined })) };
    draw();
  };
  $("note").onclick = () => void copy($("note"), sharedNote(now));
  $("table").onclick = () => void copy($("table"), [...document.querySelectorAll("#rows tr, #products tr")].map((r) => [...r.children].filter((_, i) => i !== 1).map((c) => (c.querySelector("b") ?? c).textContent).join("\t")).join("\n"));
  $("print").onclick = () => window.print();
  $<HTMLAnchorElement>("edit").href = "/app.html" + location.hash;
}
window.addEventListener("hashchange", show);
show();
