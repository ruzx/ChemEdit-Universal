// Export every structure in a note (smiles / mol / chemedit blocks, ELN reaction schemes,
// embedded structure files) to one ChemDraw CDXML document, laid out in a captioned grid.

import { App, TFile } from "obsidian";
import { ChemDoc, emptyDoc, docBBox, stripCarbonHydrogens } from "../chem/model";
import { parseAny, serialize } from "../chem/index";
import { mergeDoc } from "../chem/planexport";
import { BLOCK_LANGS } from "./render";
import { parseElnYaml, schemeDoc } from "./eln";

const STRUCT_EXT = /\.(mol|sdf|cdxml|ket|cml|xyz|mol2|smi|chemedit)$/i;
export interface NoteStructure { caption: string; doc: ChemDoc }

/** Structures in note order, captioned by the nearest heading (or the block's `name:` / file name). */
export async function collectNoteStructures(app: App, file: TFile): Promise<NoteStructure[]> {
  const txt = await app.vault.cachedRead(file);
  const L = txt.split("\n");
  const out: NoteStructure[] = [];
  let heading = "";
  for (let i = 0; i < L.length; i++) {
    const h = /^#{1,6}\s+(.*)$/.exec(L[i]);
    if (h) { heading = h[1].trim(); continue; }
    const f = /^\s*(`{3,}|~{3,})\s*([\w-]+)/.exec(L[i]);
    if (f) {
      const end = L.findIndex((l, j) => j > i && l.trim().startsWith(f[1]));
      if (end < 0) break;
      const body = L.slice(i + 1, end).join("\n");
      const lang = f[2].toLowerCase();
      try {
        if (BLOCK_LANGS[lang]) {
          const name = /^\s*name:\s*(.+)$/m.exec(body)?.[1]?.trim();
          const src = body.replace(/^\s*(name|width|height|caption):.*$/gm, "").trim();
          if (src) out.push({ caption: name ?? heading, doc: parseAny(src, BLOCK_LANGS[lang] === "smiles" ? "smiles" : "auto") });
        } else if (lang === "eln") {
          const d = parseElnYaml(body); const sch = schemeDoc(d);
          if (sch) out.push({ caption: [d.code, d.title].filter(Boolean).join(" · ") || heading, doc: sch });
        }
      } catch { /* skip unreadable block */ }
      i = end;
      continue;
    }
    for (const m of L[i].matchAll(/!\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)) {
      if (!STRUCT_EXT.test(m[1])) continue;
      const tf = app.metadataCache.getFirstLinkpathDest(m[1], file.path);
      if (!tf) continue;
      try { out.push({ caption: tf.basename, doc: parseAny(await app.vault.cachedRead(tf), "auto") }); } catch { /* skip */ }
    }
  }
  return out.filter((s) => s.doc.atoms.length || s.doc.arrows.length);
}

/** Grid layout (reactions get a full row) → CDXML. */
export function structuresToCdxml(items: NoteStructure[], cols = 3): string {
  const doc = emptyDoc();
  const GAP = 2.2, CAP = 1.4;
  let x = 0, y = 0, rowH = 0, col = 0;
  const widths = items.map((s) => { const bb = docBBox(s.doc); return bb.maxX - bb.minX; });
  const cellW = Math.max(6, ...widths.filter((_, i) => !items[i].doc.arrows.length));
  for (const it of items) {
    const d = stripCarbonHydrogens(it.doc);
    const bb = docBBox(d);
    const w = bb.maxX - bb.minX, h = bb.maxY - bb.minY;
    const wide = d.arrows.length > 0;
    if ((wide && col > 0) || col >= cols) { x = 0; y += rowH + CAP + GAP; rowH = 0; col = 0; }
    const cw = wide ? Math.max(w, cellW) : cellW;
    mergeDoc(doc, d, x + (cw - w) / 2 - bb.minX, y - bb.minY);
    if (it.caption) doc.texts.push({ id: doc.nextId++, x: x + cw / 2, y: y + h + CAP, text: it.caption, rich: true });
    rowH = Math.max(rowH, h);
    x += cw + GAP; col++;
    if (wide) col = cols;
  }
  return serialize(doc, "cdxml");
}
