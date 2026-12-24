// Structure files of the vault: reading (also ChemDraw's binary .cdx), writing each kind back in its own format,
// and the ChemDraw drawings inside Word, PowerPoint and Excel files. .cdx and Office files are only read, never changed.
import { App, Editor, FileView, MarkdownView, Modal, Notice, Setting, TFile, WorkspaceLeaf, normalizePath } from "obsidian";
import type ChemEditPlugin from "./main";
import type { ChemDoc } from "../chem/model";
import { parseAny, formatForExtension, serialize, docToSmiles } from "../chem/index";
import { parseCdx } from "../chem/cdx";
import { drawingsInOffice, OFFICE_EXT, type OfficeDrawing } from "../chem/office";
import { setSvg } from "../render/dom";
import { errMsg } from "../chem/util";
import { logError } from "./feedback";

export const CDX_VIEW_TYPE = "chemedit-cdx-view";
export const isOfficeFile = (name: string) => OFFICE_EXT.includes((name.split(".").pop() ?? "").toLowerCase());
const isCdxFile = (f: TFile) => f.extension.toLowerCase() === "cdx";

/** The drawing in a structure file. */
export async function readDrawing(app: App, file: TFile): Promise<ChemDoc> {
  return isCdxFile(file) ? parseCdx(await app.vault.readBinary(file)) : parseAny(await app.vault.read(file), formatForExtension(file.extension));
}
/** The same as text: a .cdx file as the CDXML it stands for. */
export async function readStructureText(app: App, file: TFile): Promise<string> {
  return isCdxFile(file) ? serialize(parseCdx(await app.vault.readBinary(file)), "cdxml") : app.vault.cachedRead(file);
}

/** Why an edited drawing cannot be written back into this kind of file; null when it can. */
export function readOnlyReason(ext: string): string | null {
  const e = ext.toLowerCase();
  if (e === "cdx") return ".cdx files are only read";
  if (e === "pdb" || e === "ent") return ".pdb files are only read";
  return null;
}
/** The text of a drawing for a file with this extension. */
export function textForFile(doc: ChemDoc, ext: string): string {
  const f = formatForExtension(ext);
  return f === "smiles" ? docToSmiles(doc) + "\n" : serialize(doc, f === "auto" ? "mol" : f);
}

/** A path that does not exist yet: "a.cdxml", "a 2.cdxml", … */
export function freePath(app: App, folder: string, stem: string, ext: string): string {
  const base = (folder && folder !== "/" ? folder.replace(/\/+$/, "") + "/" : "") + stem;
  let path = normalizePath(`${base}.${ext}`);
  for (let n = 2; app.vault.getAbstractFileByPath(path); n++) path = normalizePath(`${base} ${n}.${ext}`);
  return path;
}
/** Edit a file that is only read: a .cdxml copy next to it is made and opened. */
export async function editCopy(app: App, file: TFile): Promise<void> {
  try {
    const text = serialize(await readDrawing(app, file), "cdxml");
    const copy = await app.vault.create(freePath(app, file.parent?.path ?? "", file.basename, "cdxml"), text);
    new Notice(`Saved an editable copy as ${copy.name}. ${file.name} is unchanged.`);
    await app.workspace.getLeaf("tab").openFile(copy);
  } catch (e) { logError("could not make an editable copy", e); new Notice(`Could not read ${file.name}: ${errMsg(e)}`, 8000); }
}

export class CdxFileView extends FileView {
  constructor(leaf: WorkspaceLeaf, private plugin: ChemEditPlugin) { super(leaf); }
  getViewType() { return CDX_VIEW_TYPE; }
  getDisplayText() { return this.file?.basename ?? "ChemDraw file"; }
  getIcon() { return "hexagon"; }
  canAcceptExtension(ext: string) { return ext.toLowerCase() === "cdx"; }
  async onLoadFile(file: TFile) {
    const el = this.contentEl;
    el.empty();
    const bar = el.createDiv({ cls: "ce-cdx-bar" });
    bar.createSpan({ cls: "ce-lab-muted", text: "ChemDraw .cdx files are shown here and never changed." });
    const edit = bar.createEl("button", { text: "Edit a copy (.cdxml)" });
    edit.onclick = () => { void editCopy(this.app, file); };
    const body = el.createDiv({ cls: "ce-cdx-body" });
    try {
      const doc = await readDrawing(this.app, file);
      if (this.file !== file) return;
      setSvg(body, this.plugin.svgFor(doc, { maxHeight: 2000 }));
    } catch (e) {
      logError("could not read a .cdx file", e);
      body.createDiv({ cls: "chemedit-error", text: `⚠ ${file.name}: ${errMsg(e)}` });
      edit.disabled = true;
    }
  }
  async onUnloadFile() { this.contentEl.empty(); }
}

// ---------------------------------------------------------------- Word, PowerPoint, Excel
/** Choose an Office file on this device. It is only read. */
export function pickOfficeFile(plugin: ChemEditPlugin): void {
  const editor = plugin.app.workspace.getActiveViewOfType(MarkdownView)?.editor ?? null;
  const inp = createEl("input", { type: "file", attr: { accept: OFFICE_EXT.map((e) => "." + e).join(",") } });
  inp.onchange = () => {
    const f = inp.files?.[0];
    if (f) void f.arrayBuffer().then((d) => openOffice(plugin, f.name, d, plugin.settings.svgFolder || "", editor));
  };
  inp.click();
}

/** Show the drawings of an Office file. Chosen ones are saved in `folder`, and shown in the note of `editor` if there is one. */
export async function openOffice(plugin: ChemEditPlugin, name: string, data: ArrayBuffer, folder: string, editor: Editor | null): Promise<void> {
  try {
    const { drawings, failed } = await drawingsInOffice(new Uint8Array(data));
    if (!drawings.length) {
      new Notice(failed ? `${name} contains ChemDraw data, but it could not be read.` : `${name} has no editable ChemDraw drawing. Drawings pasted as pictures cannot be opened.`, 8000);
      return;
    }
    new OfficeModal(plugin, name, drawings, failed, folder, editor).open();
  } catch (e) { logError("could not open an Office file", e); new Notice(`Could not open ${name}: ${errMsg(e)}`, 8000); }
}

/** "Slide 3", "Slide 3, drawing 2", "Drawing 1" */
export function drawingLabels(drawings: Array<{ place: string }>): string[] {
  const total = new Map<string, number>(), seen = new Map<string, number>();
  for (const d of drawings) total.set(d.place, (total.get(d.place) ?? 0) + 1);
  return drawings.map((d) => {
    const n = (seen.get(d.place) ?? 0) + 1;
    seen.set(d.place, n);
    return !d.place ? `Drawing ${n}` : total.get(d.place)! > 1 ? `${d.place}, drawing ${n}` : d.place;
  });
}
const safeName = (s: string) => s.replace(/[\\/:*?"<>|#^[\]]+/g, "-");

class OfficeModal extends Modal {
  constructor(private plugin: ChemEditPlugin, private name: string, private drawings: OfficeDrawing[], private failed: number, private folder: string, private editor: Editor | null) { super(plugin.app); }
  onOpen() {
    this.modalEl.addClass("ce-office-modal");
    const n = this.drawings.length, labels = drawingLabels(this.drawings);
    this.titleEl.setText(`${n} ChemDraw drawing${n === 1 ? "" : "s"} in ${this.name}`);
    this.contentEl.createDiv({ cls: "ce-lab-muted", text: `Click a drawing to save it as .cdxml${this.editor ? " and show it in your note" : " and open it"}. The Office file is not changed.${this.failed ? ` ${this.failed} more could not be read.` : ""}` });
    const grid = this.contentEl.createDiv({ cls: "ce-office-grid" });
    this.drawings.forEach((d, i) => {
      const b = grid.createEl("button", { cls: "ce-office-item" });
      try { setSvg(b.createDiv({ cls: "ce-office-fig" }), this.plugin.svgFor(d.doc, { maxHeight: 150 })); } catch { /* the label is enough */ }
      b.createDiv({ text: labels[i] });
      b.onclick = () => { void this.take([i], labels); };
    });
    if (n > 1) new Setting(this.contentEl).addButton((b) => b.setButtonText(`Save all ${n}`).onClick(() => { void this.take(this.drawings.map((_, i) => i), labels); }));
  }
  onClose() { this.contentEl.empty(); }

  private async take(which: number[], labels: string[]) {
    this.close();
    const { vault, workspace } = this.app;
    const dir = normalizePath(this.folder || "/");
    try {
      if (dir !== "/" && !vault.getAbstractFileByPath(dir)) await vault.createFolder(dir);
      const stem = safeName(this.name.replace(/\.[^.]+$/, ""));
      const files: TFile[] = [];
      for (const i of which) files.push(await vault.create(freePath(this.app, dir, `${stem} ${safeName(labels[i].replace(",", "")).toLowerCase()}`, "cdxml"), serialize(this.drawings[i].doc, "cdxml")));
      if (this.editor) this.editor.replaceSelection(files.map((f) => `\n![[${f.path}]]\n`).join(""));
      else if (files.length === 1) await workspace.getLeaf("tab").openFile(files[0]);
      new Notice(files.length === 1 ? `Saved ${files[0].path}` : `Saved ${files.length} drawings in ${dir === "/" ? "the vault" : dir}`);
    } catch (e) { logError("could not save a drawing from an Office file", e); new Notice(`Could not save: ${errMsg(e)}`, 8000); }
  }
}
