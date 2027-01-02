// Full-tab views: editor for .mol/.chemedit/.smi/.rxn/.cdxml/.ket, and a record gallery for .sdf files.
import { TextFileView, TFile, WorkspaceLeaf, debounce, Notice } from "obsidian";
import type ChemEditPlugin from "./main";
import { ChemEditor } from "../editor/editor";
import { parseAny, docToMolfile, docToNative, docToSmiles, formatForExtension, serialize, parseSdf, writeSdf, SdfRecord } from "../chem/index";
import { setSvg } from "../render/dom";
import { errMsg } from "../chem/util";
import { readClip } from "./clipboard";
import { DraftKeeper } from "./drafts";
import { logError } from "./feedback";
import { editCopy } from "./chemfiles";
import { Model3DView } from "./view3d";
import { tab3D } from "./show3d";
import { fileModels, FileModels } from "../chem/coords3d";

export const CHEM_VIEW_TYPE = "chemedit-file-view";

export class ChemFileView extends TextFileView {
  private editor: ChemEditor | null = null;
  private loading = false;
  private records: SdfRecord[] | null = null;
  /** records were added or edited here; until then the file keeps its own text, 3D coordinates included */
  private recordsChanged = false;
  /** a file with real 3D coordinates is shown in 3D and never written */
  private view3d: Model3DView | null = null;
  /** unsaved edits (only when autosave is off for this file) */
  private ceDirty = false;
  private ceSaving = false;
  private ceSaveAction: HTMLElement | null = null;
  private draft: DraftKeeper | null = null;

  constructor(leaf: WorkspaceLeaf, private plugin: ChemEditPlugin) { super(leaf); }

  getViewType() { return CHEM_VIEW_TYPE; }
  getDisplayText() { return (this.ceDirty ? "● " : "") + (this.file?.basename ?? "Structure"); }
  /** Autosave off for this file? (setting "Saving structure files") */
  private get ceManual() {
    const m = this.plugin.settings.fileSave ?? "notChemDraw";
    return m === "manual" || (m === "notChemDraw" && (this.ext === "cdxml" || this.ext === "cdx"));
  }
  private setDirty(v: boolean) {
    if (this.ceDirty === v) return;
    this.ceDirty = v;
    (this.leaf as unknown as { updateHeader?: () => void }).updateHeader?.();
    this.ceSaveAction?.toggleClass("is-active", v);
  }
  /** Write the drawing to the file now (Ctrl/⌘+S, the save button, or the "Save structure file" command). */
  async saveNow() {
    if (!this.editor || this.records || this.view3d) return;
    this.ceSaving = true;
    try { this.data = this.getViewData(); await this.save(); } finally { this.ceSaving = false; }
    this.setDirty(false);
    this.draft?.saved();
  }
  /** True when this view has unsaved edits. */
  get hasUnsaved() { return this.ceDirty; }
  getIcon() { return "hexagon"; }
  private get ext() { return (this.file?.extension ?? "mol").toLowerCase(); }

  getViewData(): string {
    if (this.view3d) return this.data;
    if (this.records) return this.recordsChanged ? writeSdf(this.records) : this.data;
    if (!this.editor) return this.data;
    // autosave off: the file keeps its last saved text until you save explicitly
    if (this.ceManual && !this.ceSaving) return this.data;
    const doc = this.editor.getDoc();
    const f = formatForExtension(this.ext);
    if (f === "chemedit") return docToNative(doc);
    if (f === "smiles") return docToSmiles(doc) + "\n";
    if (f === "mol" || f === "auto") return docToMolfile(doc, this.file?.basename ?? "");
    if (f === "pdb") return this.data; // PDB is read-only (use "Save as" for other formats)
    return serialize(doc, f);
  }

  setViewData(data: string, clear: boolean): void {
    this.data = data;
    this.view3d?.destroy(); this.view3d = null;
    this.contentEl.removeClass("ce-3d-file");
    if (this.ext === "sdf" || this.ext === "sd") { this.recordsChanged = false; this.renderSdf(data); return; }
    if (this.plugin.settings.files3d !== "never") {
      let models: FileModels | null = null;
      try { models = fileModels(data, this.ext); } catch { /* the drawing below says what is wrong */ }
      if (models) {
        this.editor?.destroy(); this.editor = null;
        this.setDirty(false);
        this.view3d = tab3D(this.plugin, this.contentEl, models, () => { if (this.file) void editCopy(this.app, this.file); });
        return;
      }
    }
    this.loading = true;
    if (!this.editor || clear) {
      this.editor?.destroy();
      this.contentEl.empty();
      this.contentEl.addClass("chemedit-fileview");
      const save = debounce(() => { if (!this.loading) this.requestSave(); }, 400, true);
      if (!this.ceSaveAction) {
        this.ceSaveAction = this.addAction("save", "Save (Ctrl/⌘+S)", () => { void this.saveNow(); });
        this.registerDomEvent(this.contentEl, "keydown", (e: KeyboardEvent) => {
          if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "s") { e.preventDefault(); e.stopPropagation(); void this.saveNow(); }
        }, { capture: true });
      }
      this.editor = new ChemEditor(this.contentEl, {
        colorAtoms: this.plugin.settings.colorAtoms,
        simpleTools: this.plugin.settings.editorSimple,
        onSimpleTools: (on) => { this.plugin.settings.editorSimple = on; void this.plugin.saveSettings(); },
        readClipboard: async (e) => (await readClip(e)).doc ?? null,
        resolveName: this.plugin.settings.nameLookup ? (n) => this.plugin.resolveName(n) : undefined,
        saveFile: (n, d) => { void this.plugin.saveExport(n, d); },
        onChange: () => { if (this.loading) return; if (this.ceManual) { this.setDirty(true); this.keepDraft(); } else save(); },
      });
    }
    try {
      if (data.trim()) this.editor.setDoc(parseAny(data, formatForExtension(this.ext)), false);
      this.setDirty(false);
    } catch (e) {
      logError("could not read a structure file", e);
      this.editor.toast("Could not read file: " + errMsg(e));
    }
    this.loading = false;
  }

  /** autosave is off for this file: keep a copy of the unsaved drawing */
  private keepDraft() {
    const ed = this.editor, name = this.file?.name ?? "Drawing";
    if (ed) (this.draft ??= new DraftKeeper(this.app, () => name)).touch(() => ed.getDoc());
  }

  private renderSdf(data: string) {
    this.contentEl.empty();
    this.contentEl.addClass("chemedit-sdfview");
    try { this.records = parseSdf(data); } catch (e) { this.contentEl.createDiv({ cls: "chemedit-error", text: "SDF: " + errMsg(e) }); return; }
    const recs = this.records;
    const head = this.contentEl.createDiv({ cls: "ce-sdf-head" });
    head.createSpan({ text: `${recs.length} record${recs.length === 1 ? "" : "s"}` });
    const search = head.createEl("input", { type: "search", placeholder: "Filter by name or field…" });
    const add = head.createEl("button", { text: "+ Add record" });
    const grid = this.contentEl.createDiv({ cls: "ce-sdf-grid" });
    const cards: Array<{ el: HTMLElement; text: string }> = [];
    recs.forEach((r, i) => {
      const card = grid.createDiv({ cls: "ce-sdf-card" });
      const fig = card.createDiv({ cls: "ce-sdf-fig" });
      try { setSvg(fig, this.plugin.svgFor(r.doc, { maxHeight: 150 })); } catch { fig.setText("?"); }
      card.createDiv({ cls: "ce-sdf-name", text: r.name });
      const fields = card.createDiv({ cls: "ce-sdf-fields" });
      for (const [k, v] of Object.entries(r.fields).slice(0, 6)) fields.createDiv({ text: `${k}: ${v}` });
      card.title = "Double-click to edit · right-click: copy SMILES";
      card.addEventListener("dblclick", () => this.plugin.openEditor(r.doc, (res) => { recs[i] = { ...r, doc: res.doc }; this.recordsChanged = true; this.requestSave(); this.renderSdf(this.getViewData()); }, { title: `Edit ${r.name}` }));
      card.addEventListener("contextmenu", (e) => { e.preventDefault(); void navigator.clipboard.writeText(docToSmiles(r.doc)).then(() => new Notice("SMILES copied")); });
      cards.push({ el: card, text: (r.name + " " + Object.entries(r.fields).map(([k, v]) => k + " " + v).join(" ")).toLowerCase() });
    });
    search.addEventListener("input", () => { const q = search.value.toLowerCase(); for (const c of cards) c.el.toggleClass("ce-hidden", !c.text.includes(q)); });
    add.onclick = () => this.plugin.openEditor(null, (res) => { recs.push({ doc: res.doc, name: `Record ${recs.length + 1}`, fields: {} }); this.recordsChanged = true; this.requestSave(); this.renderSdf(this.getViewData()); }, { title: "New SDF record", saveLabel: "Add" });
  }

  clear(): void { this.records = null; this.view3d?.destroy(); this.view3d = null; this.editor?.setDoc("", false); }

  async onUnloadFile(file: TFile) {
    if (this.ceDirty) {
      const kept = !!this.draft?.closed();
      new Notice(`${file.basename}: your changes were not saved in the file (autosave is off for it).${kept ? " To get them back, run “Recover an unsaved drawing”." : ""}`, 8000);
    }
    this.draft = null;
    this.setDirty(false);
    await super.onUnloadFile(file);
  }

  async onClose() {
    this.view3d?.destroy(); this.view3d = null;
    this.editor?.destroy();
    this.editor = null;
  }
}
