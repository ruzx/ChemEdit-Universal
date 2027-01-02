// ChemEdit (new) — lightweight chemical structure editor for Obsidian.
import { simpleCommand } from "./simple";
import { headerButtons, noteWith, StartModal } from "./start";
import { App, Command, Editor, MarkdownPostProcessorContext, MarkdownView, Menu, Notice, Plugin, TFile, normalizePath, debounce } from "obsidian";
import { obsidianLanguage, setLanguage } from "../i18n/i18n";
import { markFrame } from "./frame";
import { ChemEditSettings, ChemEditSettingTab, DEFAULT_SETTINGS, BlockFormat } from "./settings";
import { ChemEditorModal, EditorModalOptions, EditorResult } from "./modal";
import { StructureView, ChemFileEmbed, BLOCK_LANGS, contentFor, BlockLang } from "./render";
import { ChemFileView, CHEM_VIEW_TYPE } from "./fileview";
import { buildChemEditAPI, ChemEditAPI, HeadlessShim, SaveCallback } from "./api";
import { metadataXml, embedDataInSvg, extractDataFromSvg } from "./svgmeta";
import { resolveName } from "./names";
import { Structure3DModal } from "./view3d";
import { registerStructureTools, FILE_EXTS_3D } from "./structcommands";
import { Model3DFileView, MODEL_VIEW_TYPE } from "./show3d";
import { initCanvasBridge } from "./bridges/canvas";
import { initExcalidrawBridge } from "./bridges/excalidraw";
import { ChemDoc } from "../chem/model";
import { parseAny, docToSmiles, docToNative, looksLikeSmiles, computeProperties, serialize } from "../chem/index";
import { dumpClipboard } from "./clipboard";
import { pasteStructure, registerChemPaste } from "./chempaste";
import { LabPhotoModal } from "./photocode";
import { renderSVG, RenderOptions } from "../render/svg";
import { contractAbbreviations } from "../chem/abbrev";
import { STOCK_VIEW, StockFileView, stockMenu } from "./stockview";
import { LabView, LAB_VIEW, PageId } from "./lab";
import { CalcRenderer, LEGACY_DEFAULT, insertCalc, calcBlock } from "./calcview";
import { registerMyCalcs } from "./mycalcs";
import { SynthesisMapBlock, invalidateSharedSynthesis } from "./synthmap";
import { SynthesisPlanBlock, PlanView, PLAN_VIEW } from "./synthplan";
import { LabEmbedBlock } from "./embeds";
import { NmrBlock, nmrBlock } from "./nmrview";
import { BlockPicker } from "./inserts";
import { openFeedback } from "./feedback";
import { CDX_VIEW_TYPE, CdxFileView, editCopy, isOfficeFile, openOffice, pickOfficeFile, textForFile, freePath } from "./chemfiles";
import { CheckModal, checkNote } from "./checknote";
import { DraftPicker, announceDrafts, dropDraft, loadDrafts, type Draft } from "./drafts";
import { UNITS_BLOCK, renderUnits } from "../units/block";
import { setJournalStyle } from "../chem/journals";
import { inlineAt, inlineText } from "../chem/inline";
import { collectNoteStructures, structuresToCdxml } from "./noteexport";
import { CALCS } from "../chem/calcs";
import { TlcModal } from "./tlc";
import { PhotoModal, StepModal, elnCtxForFile } from "./labbook";
import { SiProjectModal } from "./sinote";
import { ContextView, CONTEXT_VIEW } from "./contextpanel";
import { AttachBlock, AnnotateModal, upgradeEmbeds, fileInbox, PhotoToExperimentModal } from "./attachments";
import { elnGuard } from "./elnguard";
import { ElnRenderer, PromptModal, experimentTemplate, createExperimentFile, nextExperimentCode, elnFromDoc, readEln, hasExperiment, toggleLock, redrawNotes } from "./eln";
import { RecordModal, checkRecords } from "./record";
import { setupOnline, SentModal } from "./net";
import { explainFile } from "./explainview";
import { exportEln, exportAll } from "./openexport";
import { backupIfDue, backupNow } from "./backup";
import { isLocked } from "../chem/elnlock";
import { ElnData } from "../chem/eln";
import { setSvg } from "../render/dom";
import { fileStamp, isoDate } from "./dates";

export { embedDataInSvg, extractDataFromSvg, ChemFileView };

const FILE_EXTS = ["mol", "chemedit", "smi", "sdf", "rxn", "cdxml", "ket", "cml", "xyz", "mol2", "pdb"];

export default class ChemEditPlugin extends Plugin {
  settings: ChemEditSettings = { ...DEFAULT_SETTINGS };
  api!: ChemEditAPI;
  view!: StructureView;
  /** where "Report a problem" opens an issue */
  readonly repoUrl = "https://github.com/ruzx/ChemEdit-Universal";
  private headless: HeadlessShim | null = null;
  private registeredEmbeds: string[] = [];
  private firstRun = false;
  private contextRibbonEl: HTMLElement | null = null;
  updateHeaderButtons: () => void = () => {};

  async onload() {
    await this.loadSettings();
    setLanguage(this.settings.language, obsidianLanguage());
    setJournalStyle(this.settings.journalStyle);
    // experiments changed → the optimisation history shown in ELN blocks is rebuilt on the next render
    this.registerEvent(this.app.metadataCache.on("changed", () => invalidateSharedSynthesis()));
    this.registerEvent(this.app.vault.on("delete", () => invalidateSharedSynthesis()));
    this.registerEvent(this.app.vault.on("rename", () => invalidateSharedSynthesis()));
    setupOnline(this.app, () => this.settings.nameLookup);
    this.view = new StructureView(this);
    this.api = buildChemEditAPI(this);
    window.ChemEditAPI = this.api;
    this.register(() => { if (window.ChemEditAPI === this.api) delete window.ChemEditAPI; });

    this.addSettingTab(new ChemEditSettingTab(this.app, this));

    // code blocks
    for (const [tag, lang] of Object.entries(BLOCK_LANGS)) {
      try { this.registerMarkdownCodeBlockProcessor(tag, (src, el, ctx) => this.view.codeBlock(lang, src, el, ctx)); }
      catch { console.warn(`ChemEdit: \`\`\`${tag} blocks are already handled by another plugin (disable the old ChemEdit).`); }
    }
    for (const tag of ["sdf", "idcode", "chemprops"]) {
      try { this.registerMarkdownCodeBlockProcessor(tag, (src, el, ctx) => { void this.view.oldBlock(tag, src, el, ctx); }); } catch { /* another plugin shows them */ }
    }
    this.registerMarkdownPostProcessor((el, ctx) => this.view.inline(el, ctx));
    registerStructureTools(this, this, { langs: Object.keys(BLOCK_LANGS), files: [...FILE_EXTS, "cdx"], chem3d: (menu, doc, real) => this.view.populateMenu(menu, doc, real) });
    const eln = new ElnRenderer(this);
    this.registerEditorExtension(elnGuard());
    for (const [tag, fn] of [["eln", (s: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => eln.render(s, el, ctx)], ["eln-list", (s: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => eln.renderList(s, el, ctx)]] as const) {
      try { this.registerMarkdownCodeBlockProcessor(tag, fn); } catch { console.warn(`ChemEdit: \`\`\`${tag} already handled by another plugin.`); }
    }

    // ribbon & commands
    this.updateHeaderButtons = headerButtons(this);
    this.addCommand({ id: "simple-mode", name: "Simple mode on or off", callback: async () => { await this.setSimple(!this.settings.simpleMode); new Notice(this.settings.simpleMode ? "Simple mode is on: only the everyday commands and settings are shown." : "Simple mode is off: all commands and settings are shown."); } });
    this.addCommand({ id: "open-start", name: "Start: what would you like to do?", callback: () => this.openStart() });
    this.addRibbonIcon("hexagon", "Draw chemical structure", () => this.drawNew());
    this.addCommand({ id: "insert-structure", name: "Insert chemical structure", callback: () => this.drawNew() });
    this.addCommand({ id: "dump-clipboard", name: "Save clipboard for troubleshooting (ChemDraw paste)", callback: async () => {
      const got = await dumpClipboard(this.app);
      new Notice(got.length ? `Saved ${got.length} clipboard formats: ${got.join(", ")}` : "Nothing saved (desktop app only, or the clipboard is empty).", 10000);
    } });
    this.addCommand({ id: "paste-structure", name: "Paste structure from clipboard (ChemDraw, Molfile, SMILES)", editorCallback: (ed) => { void this.pasteStructure(ed); } });
    this.addCommand({ id: "insert-structure-svg", name: "Insert chemical structure as SVG file", callback: () => this.drawNew("svg") });
    this.addCommand({ id: "insert-structure-drawing", name: "Insert chemical drawing (exact layout, arrows & text)", callback: () => this.drawNew("chemedit") });
    this.addCommand({ id: "insert-inline-structure", name: "Insert structure in the line of text", editorCallback: (ed) => this.drawInline(ed) });
    this.addCommand({ id: "edit-structure-at-cursor", name: "Edit structure at cursor", editorCallback: (ed) => this.editAtCursor(ed) });
    this.addCommand({ id: "selection-to-structure", name: "Convert selected SMILES / name to structure", editorCallback: (ed) => this.selectionToStructure(ed) });
    this.addCommand({ id: "open-editor", name: "Open structure editor (copy result)", callback: () => this.openEditor(null, async (r) => { await navigator.clipboard.writeText(r.smiles); new Notice("SMILES copied to clipboard"); }) });
    this.addCommand({ id: "report-problem", name: "Report a problem or suggestion", callback: () => openFeedback(this) });
    this.addCommand({ id: "open-office-drawings", name: "Open ChemDraw drawings from a Word, PowerPoint or Excel file", callback: () => pickOfficeFile(this) });
    this.addCommand({ id: "check-structures", name: "Check structures in this note", checkCallback: (checking) => {
      const f = this.app.workspace.getActiveFile();
      if (!f || f.extension !== "md") return false;
      if (!checking) void checkNote(this.app, f).then((r) => {
        const v = this.app.workspace.getActiveViewOfType(MarkdownView);
        new CheckModal(this.app, r, v?.getMode?.() === "source" ? (line) => { v.editor.setCursor({ line, ch: 0 }); v.editor.focus(); } : undefined).open();
      });
      return true;
    } });
    this.addCommand({ id: "recover-drawing", name: "Recover an unsaved drawing", callback: () => this.recoverDrawing() });
    this.addCommand({ id: "insert-units", name: "Insert units and uncertainty calculator", editorCallback: (ed) => ed.replaceSelection(UNITS_BLOCK) });
    this.addCommand({ id: "new-experiment", name: "New experiment (ELN)", callback: () => this.newExperiment() });
    this.addCommand({ id: "new-experiment-from-drawing", name: "New experiment from a drawn reaction", callback: () => this.openEditor(null, (r) => this.newExperiment(undefined, elnFromDoc(r.doc)), { title: "Draw the reaction", saveLabel: "Create experiment" }) });
    this.addCommand({ id: "insert-experiment-index", name: "Insert experiments index (ELN)", editorCallback: (ed) => ed.replaceSelection("```eln-list\nfolder: " + this.settings.elnFolder + "\n```\n") });
    this.registerView(LAB_VIEW, (leaf) => new LabView(leaf, this));
    this.registerView(STOCK_VIEW, (leaf) => new StockFileView(leaf, this));
    try { this.registerExtensions(["dwar"], STOCK_VIEW); } catch { console.warn("ChemEdit: .dwar already handled by another plugin"); }
    this.addCommand({ id: "search-inventory-structure", name: "Search the inventory by structure (draw a substructure)", icon: "search", callback: () => void this.openLab("inventory", "structure") });
    this.registerView(PLAN_VIEW, (leaf) => new PlanView(leaf, this));
    this.registerView(CONTEXT_VIEW, (leaf) => new ContextView(leaf, this));
    this.addCommand({ id: "open-chem-context", name: "Open chem context (side pane that follows the experiment or compound)", callback: () => void this.openContext() });
    this.addRibbonIcon("flask-conical", "ChemEdit Lab", () => this.openLab("overview"));
    this.addRibbonIcon("camera", "Lab photo or TLC", () => new LabPhotoModal(this, "photo").open());
    this.contextRibbonEl = this.addRibbonIcon("microscope", "Chem context", () => void this.openContext());
    this.contextRibbonEl.toggleClass("chemedit-hidden", this.settings.simpleMode);
    this.addCommand({ id: "open-lab", name: "Open ChemEdit Lab (overview)", callback: () => this.openLab("overview") });
    this.addCommand({ id: "open-eln-dashboard", name: "Open experiments (ELN dashboard)", callback: () => this.openLab("experiments") });
    for (const [id, nm] of [["compounds", "compounds library"], ["inventory", "inventory"], ["orders", "orders"], ["equipment", "equipment"], ["protocols", "protocols"], ["analytics", "analytics / characterisation"], ["gallery", "structure gallery"], ["calculators", "calculators"]] as const)
      this.addCommand({ id: `open-lab-${id}`, name: `Open ${nm}`, callback: () => this.openLab(id) });
    this.addCommand({ id: "insert-calculator", name: "Insert lab calculator…", editorCallback: (ed) => insertCalc(this.app, ed, this) });
    this.addCommand({ id: "insert-optimizer", name: "Insert optimisation (suggest the next experiments)", editorCallback: (ed) => ed.replaceSelection(calcBlock("optimize")) });
    this.addCommand({ id: "calc-custom", name: "Insert calculator: my own formulas", editorCallback: (ed) => ed.replaceSelection(calcBlock("custom")) });
    for (const c of [...CALCS.map((x) => ({ id: x.id, title: x.title })), { id: "hte", title: "HTE planner" }])
      this.addCommand({ id: `calc-${c.id}`, name: `Insert calculator: ${c.title}`, editorCallback: (ed) => ed.replaceSelection(calcBlock(c.id)) });
    this.addCommand({ id: "open-lab-synthesis", name: "Open synthesis map", callback: () => this.openLab("synthesis") });
    this.addCommand({ id: "insert-synthesis-map", name: "Insert synthesis map", editorCallback: (ed) => ed.replaceSelection("```synthesis-map\nview: sequences\nheight: 520\n```\n") });
    this.registerMarkdownCodeBlockProcessor("synthesis-map", (src, el, ctx) => ctx.addChild(new SynthesisMapBlock(this, el, src, ctx.sourcePath)));
    const reg = (tag: string, fn: (src: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => void) => { try { this.registerMarkdownCodeBlockProcessor(tag, fn); } catch { console.warn(`ChemEdit: \`\`\`${tag} already handled by another plugin.`); } };
    reg("synthesis-plan", (src, el, ctx) => ctx.addChild(new SynthesisPlanBlock(this, el, src, ctx)));
    for (const k of ["chem-gallery", "eln-gallery", "eln-board", "chem-db"] as const) reg(k, (src, el, ctx) => ctx.addChild(new LabEmbedBlock(this, el, src, ctx, k)));
    reg("chem-nmr", (src, el, ctx) => ctx.addChild(new NmrBlock(this, el, src, ctx)));
    reg("chem-units", (src, el) => renderUnits(el, src));
    reg("chem-attach", (src, el, ctx) => ctx.addChild(new AttachBlock(this, el, src, ctx)));
    this.registerMarkdownPostProcessor((el, ctx) => upgradeEmbeds(this, el, ctx));
    this.addCommand({ id: "insert-block", name: "Insert ChemEdit block (gallery, inventory, plan, NMR…)", editorCallback: (ed) => new BlockPicker(this.app, this, ed).open() });
    this.addCommand({ id: "insert-nmr-prediction", name: "Insert NMR prediction (selected SMILES or draw)", editorCallback: (ed) => {
      const sel = ed.getSelection().trim();
      if (sel && !/\s/.test(sel)) { try { parseAny(sel, "smiles"); ed.replaceSelection(nmrBlock(sel)); return; } catch { /* draw instead */ } }
      this.openEditor(null, (r) => ed.replaceSelection(nmrBlock(r.smiles)), { title: "Structure for NMR prediction", saveLabel: "Predict" });
    } });
    this.registerEvent(this.app.workspace.on("file-menu", (menu: Menu, file: unknown) => {
      stockMenu(this, menu, file);
      if (file instanceof TFile && /^(png|jpe?g|webp|gif|bmp)$/i.test(file.extension)) menu.addItem((i) => i.setTitle("Annotate a copy (arrows, circles, labels)").setIcon("pencil").onClick(() => new AnnotateModal(this.app, file, this.app.workspace.getActiveFile()?.path).open()));
      if (file instanceof TFile && isOfficeFile(file.name)) menu.addItem((i) => i.setTitle("Open ChemDraw drawings inside").setIcon("hexagon").onClick(() => {
        void this.app.vault.readBinary(file).then((d) => openOffice(this, file.name, d, file.parent?.path ?? "", this.activeEditor()));
      }));
      if (file instanceof TFile && file.extension.toLowerCase() === "cdx") menu.addItem((i) => i.setTitle("Edit a copy (.cdxml)").setIcon("hexagon").onClick(() => { void editCopy(this.app, file); }));
      if (file instanceof TFile && file.extension === "md") menu.addItem((i) => i.setTitle("Export structures to ChemDraw (.cdxml)").setIcon("file-output").onClick(() => { void this.exportNoteCdxml(file); }));
    }));
    this.addCommand({ id: "export-note-cdxml", name: "Export all structures in this note to ChemDraw (CDXML)", checkCallback: (checking) => {
      const f = this.app.workspace.getActiveFile();
      if (!f || f.extension !== "md") return false;
      if (!checking) void this.exportNoteCdxml(f);
      return true;
    } });
    this.addCommand({ id: "insert-synthesis-plan", name: "Insert synthesis plan (mind map)", editorCallback: (ed) => ed.replaceSelection("```synthesis-plan\npath: " + this.settings.elnFolder + "\n[[EXP-001]] -> [[EXP-002]]\n```\n") });
    const calc = new CalcRenderer(this);
    for (const tag of ["chem-calc", ...Object.keys(LEGACY_DEFAULT)]) {
      try { this.registerMarkdownCodeBlockProcessor(tag, (s, el, ctx) => calc.render(tag, s, el, ctx)); } catch { console.warn(`ChemEdit: \`\`\`${tag} already handled by another plugin.`); }
    }
    const withNote = (fn: (c: Awaited<ReturnType<typeof elnCtxForFile>>) => void) => (checking: boolean) => {
      const f = this.app.workspace.getActiveFile();
      if (!f || f.extension !== "md") return false;
      if (!checking) void elnCtxForFile(this, f).then(fn);
      return true;
    };
    this.addCommand({ id: "eln-tlc", name: "Lab book: TLC from photo", checkCallback: withNote((c) => new TlcModal(c).open()) });
    this.addCommand({ id: "eln-photo", name: "Lab book: add photo", checkCallback: withNote((c) => new PhotoModal(c).open()) });
    this.addCommand({ id: "eln-photo-to-experiment", name: "Photo to experiment… (pick the experiment, then take the photo)", callback: () => new PhotoToExperimentModal(this, (f) => { void elnCtxForFile(this, f).then((c) => new PhotoModal(c).open()); }).open() });
    this.addCommand({ id: "lab-photo", name: "Lab photo (goes to the experiment whose code is in the picture)", icon: "camera", callback: () => new LabPhotoModal(this, "photo").open() });
    this.addCommand({ id: "lab-photo-tlc", name: "TLC photo (goes to the experiment whose code is in the picture)", icon: "scan-line", callback: () => new LabPhotoModal(this, "tlc").open() });
    this.addCommand({ id: "eln-supporting-info", name: "Supporting Information draft from a project's experiments", callback: () => { void new SiProjectModal(this).load(); } });
    this.addCommand({ id: "eln-file-inbox", name: "File the ELN inbox now (files named with an experiment code)", callback: () => { void fileInbox(this, false); } });
    registerMyCalcs(this);
    // inbox: file new arrivals by the experiment code in their name
    this.app.workspace.onLayoutReady(() => {
      const run = debounce(() => { if (this.settings.elnInboxAuto) void fileInbox(this, true); }, 4000, true);
      run();
      this.registerEvent(this.app.vault.on("create", (f) => { const d = (this.settings.elnInboxFolder || "").replace(/^\/|\/$/g, ""); if (d && f.path.startsWith(d + "/")) run(); }));
    });
    // for the experiment that is open
    const withExperiment = (run: (f: TFile, locked: boolean) => void) => (checking: boolean) => {
      const f = this.app.workspace.getActiveFile();
      if (!f || f.extension !== "md" || !hasExperiment(this.app, f)) return false;
      if (!checking) void readEln(this.app, f).then((d) => { if (d) run(f, isLocked(d)); else new Notice("This note has no experiment table"); });
      return true;
    };
    this.addCommand({ id: "eln-final-record", name: "Make the final record (PDF) of this experiment", icon: "file-check", checkCallback: withExperiment((f) => new RecordModal(this, f).open()) });
    this.addCommand({ id: "eln-check-record", name: "Check the final records of this experiment against their checksums", icon: "shield-check", checkCallback: withExperiment((f) => { void checkRecords(this, f).then((t) => { new Notice(t, 12000); }); }) });
    this.addCommand({ id: "eln-explain", name: "Show how the numbers of this experiment were calculated", icon: "calculator", checkCallback: withExperiment((f) => { void explainFile(this.app, f); }) });
    this.addCommand({ id: "eln-open-export", name: "Open export of this experiment (.eln)", icon: "package-open", checkCallback: withExperiment((f) => { void exportEln(this, [f]); }) });
    this.addCommand({ id: "eln-open-export-all", name: "Open export of all experiments (.eln)", icon: "package-open", callback: () => { void exportAll(this); } });
    this.addCommand({ id: "eln-backup", name: "Back up all experiments now", icon: "archive", callback: () => { void backupNow(this); } });
    this.app.workspace.onLayoutReady(() => {
      const t = window.setTimeout(() => { void backupIfDue(this); }, 90000);
      this.register(() => window.clearTimeout(t));
      this.registerInterval(window.setInterval(() => { void backupIfDue(this); }, 36e5));
    });
    this.addCommand({ id: "sent-online", name: "Show what was sent online", icon: "globe", callback: () => new SentModal(this.app).open() });
    this.addCommand({ id: "eln-lock", name: "Lock or unlock this experiment", icon: "lock", checkCallback: withExperiment((f, locked) => { toggleLock(this.app, f, locked); }) });
    this.addCommand({ id: "eln-simple", name: "Switch the simple ELN view on or off", icon: "minimize-2", callback: async () => { this.settings.elnSimple = !this.settings.elnSimple; await this.saveSettings(); redrawNotes(this.app); new Notice(`Simple ELN view ${this.settings.elnSimple ? "on" : "off"}`); } });
    this.addCommand({ id: "eln-step", name: "Lab book: add experimental step", checkCallback: withNote((c) => new StepModal(c, "experimental").open()) });
    this.addCommand({
      id: "save-structure-file", name: "Save structure file (when autosave is off)",
      checkCallback: (checking) => {
        const v = this.app.workspace.getActiveViewOfType(ChemFileView);
        if (!v) return false;
        if (!checking) void v.saveNow();
        return true;
      },
    });
    this.addCommand({ id: "new-chem-file", name: "Create new .chemedit drawing file", callback: () => this.createFile() });

    // file view & embeds for .mol / .chemedit / .smi
    if (this.settings.enableFileView) {
      this.registerView(CHEM_VIEW_TYPE, (leaf) => new ChemFileView(leaf, this));
      for (const ext of FILE_EXTS) {
        try { this.registerExtensions([ext], CHEM_VIEW_TYPE); } catch { console.warn(`ChemEdit: .${ext} already handled by another plugin`); }
      }
      this.registerView(CDX_VIEW_TYPE, (leaf) => new CdxFileView(leaf, this));
      try { this.registerExtensions(["cdx"], CDX_VIEW_TYPE); } catch { console.warn("ChemEdit: .cdx already handled by another plugin"); }
      // crystal structures and proteins: only shown, in 3D
      this.registerView(MODEL_VIEW_TYPE, (leaf) => new Model3DFileView(leaf, this));
      for (const ext of FILE_EXTS_3D) try { this.registerExtensions([ext], MODEL_VIEW_TYPE); } catch { console.warn(`ChemEdit: .${ext} already handled by another plugin`); }
      this.registerEmbeds();
    }

    // double-click on an embedded ChemEdit SVG image → edit
    this.registerDomEvent(activeDocument, "dblclick", (e) => { void this.onDocDblClick(e); }, true);
    registerChemPaste(this, () => this.settings.chemPaste, (d) => this.saveSvgFile(d));
    // editor context menu
    this.registerEvent(this.app.workspace.on("editor-menu", (menu: Menu, editor: Editor) => {
      menu.addItem((i) => i.setTitle("Insert chemical structure").setIcon("hexagon").onClick(() => this.drawNew()));
      menu.addItem((i) => i.setTitle("Paste structure (ChemDraw, Molfile, SMILES)").setIcon("clipboard-paste").onClick(() => { void this.pasteStructure(editor); }));
      if (this.settings.simpleMode) { if (editor.getSelection().trim()) menu.addItem((i) => i.setTitle("Convert selection to structure").setIcon("hexagon").onClick(() => this.selectionToStructure(editor))); return; }
      menu.addItem((i) => i.setTitle("Insert lab calculator…").setIcon("calculator").onClick(() => insertCalc(this.app, editor, this)));
      const f = this.app.workspace.getActiveFile();
      if (f && f.extension === "md") {
        menu.addItem((i) => i.setTitle("Lab book: add step…").setIcon("list-plus").onClick(() => elnCtxForFile(this, f).then((c) => new StepModal(c, "experimental").open())));
        menu.addItem((i) => i.setTitle("Lab book: TLC from photo…").setIcon("scan-line").onClick(() => elnCtxForFile(this, f).then((c) => new TlcModal(c).open())));
        menu.addItem((i) => i.setTitle("Lab book: add photo…").setIcon("camera").onClick(() => elnCtxForFile(this, f).then((c) => new PhotoModal(c).open())));
      }
      menu.addItem((i) => i.setTitle("Insert ChemEdit block…").setIcon("layout-grid").onClick(() => new BlockPicker(this.app, this, editor).open()));
      if (editor.getSelection().trim()) menu.addItem((i) => i.setTitle("Convert selection to structure").setIcon("hexagon").onClick(() => this.selectionToStructure(editor)));
    }));

    this.app.workspace.onLayoutReady(() => {
      this.checkStylesheet();
      announceDrafts(this.app);
      if (this.firstRun) { void this.saveSettings(); this.openStart(); }
      if (this.settings.enableCanvasBridge) initCanvasBridge(this);
      if (this.settings.enableExcalidrawBridge) initExcalidrawBridge(this);
    });
  }

  onunload() {
    const reg = embedRegistry(this.app);
    for (const ext of this.registeredEmbeds) try { reg?.unregisterExtension?.(ext); } catch { /* */ }
  }

  async loadSettings() { const saved = (await this.loadData()) as Partial<ChemEditSettings> | null; this.firstRun = !saved; this.settings = Object.assign({}, DEFAULT_SETTINGS, saved ?? { simpleMode: true, elnSimple: true }); this.settings.labFolders = { ...(this.settings.labFolders ?? {}) }; this.settings.plan = { ...DEFAULT_SETTINGS.plan, ...(this.settings.plan ?? {}) };
    // ChemDraw files (.cdxml/.cdx) are no longer saved automatically unless you choose so again
    if ((this.settings.fileSaveRev ?? 0) < 2) { if (this.settings.fileSave === "auto") this.settings.fileSave = "notChemDraw"; this.settings.fileSaveRev = 2; await this.saveSettings(); } }
  async saveSettings() { await this.saveData(this.settings); }
  refreshAll() { /* force the current note to re-render */ this.app.workspace.getActiveViewOfType(MarkdownView)?.previewMode?.rerender(true); }

  private registerEmbeds() {
    const reg = embedRegistry(this.app);
    if (!reg?.registerExtension) return;
    for (const ext of [...FILE_EXTS, "cdx", ...FILE_EXTS_3D]) {
      try {
        reg.registerExtension(ext, (ctx: { containerEl: HTMLElement }, file: TFile) => new ChemFileEmbed(this, ctx.containerEl, file));
        this.registeredEmbeds.push(ext);
      } catch { /* another plugin owns it */ }
    }
  }

  // ------------------------------------------------------------------ rendering helpers
  svgFor(doc: ChemDoc, o: { forFile?: boolean; withMeta?: boolean; maxHeight?: number; padding?: number } = {}): string {
    const s = this.settings;
    const shown = s.abbreviateInNotes ? safeContract(doc) : doc;
    const opts: RenderOptions = {
      bondLength: s.bondLength,
      colorAtoms: s.colorAtoms,
      color: o.forFile && s.svgInk === "black" ? "#000000" : "currentColor",
      maxWidth: o.forFile ? undefined : s.maxWidth,
      maxHeight: o.maxHeight ?? (o.forFile ? undefined : s.maxHeight),
      padding: o.padding ?? (o.forFile ? 6 : 6),
    };
    if (o.withMeta || o.forFile) opts.metadata = metadataXml(docToNative(doc), "chemedit", safeSmiles(doc));
    return renderSVG(shown, opts);
  }

  async resolveName(n: string) { return resolveName(n); }

  /** Editor "Save as…" → file in the SVG folder of the vault. */
  async saveExport(name: string, data: string | Blob) {
    const folder = normalizePath(this.settings.svgFolder || "/");
    if (folder !== "/" && !this.app.vault.getAbstractFileByPath(folder)) await this.app.vault.createFolder(folder).catch(() => {});
    const stamp = fileStamp();
    const ext = name.split(".").pop();
    let path = normalizePath(`${folder === "/" ? "" : folder + "/"}${name.replace(/\.[^.]+$/, "")}_${stamp}.${ext}`);
    if (typeof data === "string") await this.app.vault.create(path, data);
    else await this.app.vault.createBinary(path, await data.arrayBuffer());
    new Notice(`Saved ${path}`);
  }

  async openDashboard() { return this.openLab("experiments"); }

  /** the context side pane, in the right side bar */
  async openContext() {
    let leaf = this.app.workspace.getLeavesOfType(CONTEXT_VIEW)[0];
    if (!leaf) {
      const r = this.app.workspace.getRightLeaf(false);
      if (!r) return;
      await r.setViewState({ type: CONTEXT_VIEW, active: true });
      leaf = r;
    }
    await this.app.workspace.revealLeaf(leaf);
  }

  async openLab(page: PageId = "overview", focus?: string) {
    const ex = this.app.workspace.getLeavesOfType(LAB_VIEW)[0];
    const leaf = ex ?? this.app.workspace.getLeaf("tab");
    if (ex) await ex.loadIfDeferred();
    const v = leaf.view as unknown;
    if (ex && v instanceof LabView) v.go(page, focus);
    else await leaf.setViewState({ type: LAB_VIEW, active: true, state: { page, focus } });
    await this.app.workspace.revealLeaf(leaf);
  }

  newExperiment(folder?: string, data: ElnData = { reactants: [], products: [] }) {
    const dir = folder ?? this.settings.elnFolder;
    const suggestion = nextExperimentCode(this.app, dir, this.settings.elnPrefix || "EXP");
    new PromptModal(this.app, "New experiment", "Experiment code", suggestion, async (code) => {
      const f = await this.createExperiment(data, dir, code);
      await this.app.workspace.getLeaf(false).openFile(f);
      new Notice(`Created ${f.basename}`);
    }).open();
  }

  async exportNoteCdxml(f: TFile) {
    const items = await collectNoteStructures(this.app, f);
    if (!items.length) { new Notice("No structures found in this note"); return; }
    await this.saveExport(`${f.basename}.cdxml`, structuresToCdxml(items));
  }

  /** Create an experiment note without asking (next free code in the folder unless given). */
  async createExperiment(data: ElnData, folder?: string, code?: string): Promise<TFile> {
    const dir = folder ?? this.settings.elnFolder;
    const c = code ?? nextExperimentCode(this.app, dir, this.settings.elnPrefix || "EXP");
    const sections = this.settings.elnSections.split(",").map((x) => x.trim()).filter(Boolean);
    return createExperimentFile(this.app, dir, c, experimentTemplate(c, isoDate(), data, sections, this.settings.elnSimple ? "simple" : this.settings.elnTemplate), this.settings.elnFolderNotes);
  }

  // ------------------------------------------------------------------ editor entry points
  openEditor(initial: string | ChemDoc | null, onSave: (r: EditorResult) => void | Promise<void>, o: EditorModalOptions = {}) {
    new ChemEditorModal(this.app, initial, onSave, {
      colorAtoms: this.settings.colorAtoms,
      pngScale: this.settings.pngScale ?? 4,
      simpleTools: this.settings.editorSimple,
      onSimpleTools: (on) => { this.settings.editorSimple = on; void this.saveSettings(); },
      resolveName: this.settings.nameLookup ? (n) => this.resolveName(n) : undefined,
      saveFile: (name, data) => { void this.saveExport(name, data); },
      ...o,
      extraButtons: [
        { label: "3D", onClick: (r: EditorResult) => new Structure3DModal(this.app, r.doc, this.view.look3D()).open(), closes: false },
        ...(o.extraButtons ?? []),
      ],
    }).open();
  }

  /** Open a drawing that was not saved. Saving puts it in the current note, or in a new file. */
  private recoverDrawing() {
    const all = loadDrafts(this.app);
    if (!all.length) { new Notice("There is no unsaved drawing."); return; }
    const open = (d: Draft) => {
      const ed = this.activeEditor();
      this.openEditor(d.data, async (r) => {
        if (ed) await this.insertResult(ed, r, "chemedit");
        else await this.app.workspace.getLeaf("tab").openFile(await this.app.vault.create(freePath(this.app, "", "Recovered drawing", "chemedit"), r.native));
        dropDraft(this.app, d.id);
      }, { title: `Unsaved: ${d.title}`, saveLabel: ed ? "Insert" : "Save as new file" });
    };
    if (all.length === 1) open(all[0]); else new DraftPicker(this.app, all, open).open();
  }

  private activeEditor(): Editor | null {
    return this.app.workspace.getActiveViewOfType(MarkdownView)?.editor ?? null;
  }

  addCommand(c: Command): Command { return super.addCommand(simpleCommand(this, c)); }

  /** One switch: commands, menus, lab pages, settings and the experiment view. */
  async setSimple(on: boolean) {
    this.settings.simpleMode = on; this.settings.elnSimple = on;
    await this.saveSettings();
    this.app.workspace.getLeavesOfType(LAB_VIEW).forEach((l) => { if (l.view instanceof LabView) l.view.core.refreshAll(); });
    redrawNotes(this.app);
    this.contextRibbonEl?.toggleClass("chemedit-hidden", on);
  }

  openStart() {
    new StartModal(this, [
      { icon: "hexagon", title: "Draw a structure", text: "It goes into the open note, or into a new one. Double-click it later to change it.", run: () => this.drawNew() },
      { icon: "flask-conical", title: "New experiment", text: "A note with a reaction table that calculates amounts and yield.", run: () => this.newExperiment() },
      { icon: "layout-dashboard", title: "Open the lab", text: "All experiments, chemicals, orders and protocols in one place.", run: () => { void this.openLab("overview"); } },
    ]).open();
  }

  /** Drawings in open notes follow the position setting at once. */
  placeDrawings() {
    const c = this.settings.drawingPosition === "center";
    activeDocument.querySelectorAll(".chemedit-block").forEach((el) => { el.toggleClass("is-center", c); el.toggleClass("is-left", !c); markFrame(el as HTMLElement, !c); });
  }

  drawNew(format?: BlockFormat) {
    const ed = this.activeEditor();
    this.openEditor(null, async (r) => {
      if (!ed) {
        const f = format ?? this.settings.newBlockFormat;
        if (f === "svg") { const file = await this.saveSvgFile(r.doc); if (file) await noteWith(this.app, `![[${file.path}]]\n`); return; }
        const out = contentFor(f, r);
        await noteWith(this.app, `\`\`\`${out.lang}\n${out.content}\n\`\`\`\n`);
        return;
      }
      await this.insertResult(ed, r, format ?? this.settings.newBlockFormat);
    }, { title: "New structure", saveLabel: "Insert" });
  }

  /** Draw a structure and put it into the text as $smiles=… */
  private drawInline(ed: Editor) {
    const sel = ed.getSelection().trim();
    let start: string | null = null;
    if (sel && !/\s/.test(sel)) { try { parseAny(sel, "smiles"); start = sel; } catch { /* not a SMILES: draw a new one */ } }
    this.openEditor(start, (r) => {
      if (!r.smiles) return;
      const at = ed.getCursor("from"), end = start && ed.getSelection().trim() === start ? ed.getCursor("to") : at;
      const line = ed.getLine(at.line);
      const text = inlineText(line.slice(0, at.ch) + (end.line === at.line ? line.slice(end.ch) : ""), at.ch, this.settings.inlineSmilesPrefix, r.smiles);
      ed.replaceRange(text, at, end);
      ed.setCursor({ line: at.line, ch: at.ch + text.length });
    }, { title: "Structure in the line of text", saveLabel: "Insert" });
  }

  async insertResult(ed: Editor, r: EditorResult, format: BlockFormat) {
    if (format === "svg") {
      const f = await this.saveSvgFile(r.doc);
      if (f) ed.replaceSelection(`![[${f.path}]]\n`);
      return;
    }
    const out = contentFor(format, r);
    const cur = ed.getCursor();
    const needsNl = ed.getLine(cur.line).trim().length > 0 && cur.ch > 0;
    ed.replaceSelection(`${needsNl ? "\n" : ""}\`\`\`${out.lang}\n${out.content}\n\`\`\`\n`);
    if (out.note) new Notice(out.note);
  }

  /** styles.css must come from the same build as main.js; an old one hides frames, badges, full-size views… */
  // Obsidian adds styles.css only after onload has finished (and later still when the plugin is
  // re-enabled), so look again a few times before warning; otherwise the warning shows on every start.
  private checkStylesheet(tries = 0) {
    const probe = activeDocument.body.createDiv({ cls: "ce-css-probe" });
    const id = getComputedStyle(probe).getPropertyValue("--ce-css-id").trim().replace(/"/g, "");
    probe.remove();
    if (id === __CE_CSS_ID__) return;
    if (tries < 6) { const t = window.setTimeout(() => this.checkStylesheet(tries + 1), 500 * (tries + 1)); this.register(() => window.clearTimeout(t)); return; }
    new Notice(`ChemEdit: styles.css ${id ? "does not match this main.js (it is from another build)" : "is missing"}. Copy styles.css and main.js from the same build into ${this.app.vault.configDir}/plugins/${this.manifest.id}/ and reload the plugin.`, 15000);
  }

  pasteStructure(ed: Editor) { return pasteStructure(ed, (d) => this.saveSvgFile(d)); }

  async saveSvgFile(doc: ChemDoc, existing?: TFile): Promise<TFile | null> {
    const svg = this.svgFor(doc, { forFile: true });
    if (existing) { await this.app.vault.modify(existing, svg); return existing; }
    let folder = normalizePath(this.settings.svgFolder || "/");
    if (folder !== "/" && !this.app.vault.getAbstractFileByPath(folder)) await this.app.vault.createFolder(folder).catch(() => {});
    const stamp = fileStamp();
    let path = normalizePath(`${folder === "/" ? "" : folder + "/"}Structure_${stamp}.svg`);
    let n = 1;
    while (this.app.vault.getAbstractFileByPath(path)) path = path.replace(/(_\d+)?\.svg$/, `_${n++}.svg`);
    return this.app.vault.create(path, svg);
  }

  private editAtCursor(ed: Editor) {
    const cur = ed.getCursor().line;
    let start = -1, end = -1, lang: BlockLang | null = null;
    for (let i = cur; i >= 0; i--) {
      const m = /^\s*(?:>\s*)*(`{3,}|~{3,})\s*([\w-]*)/.exec(ed.getLine(i));
      if (m) { if (BLOCK_LANGS[m[2]]) { start = i; lang = BLOCK_LANGS[m[2]]; } break; }
    }
    if (start >= 0) {
      for (let i = Math.max(cur, start + 1); i < ed.lineCount(); i++) if (/^\s*(?:>\s*)*(`{3,}|~{3,})\s*$/.test(ed.getLine(i))) { end = i; break; }
    }
    if (start < 0 || end < 0 || !lang) {
      // inline $smiles= on the current line?
      const hit = inlineAt(ed.getLine(cur), ed.getCursor().ch, this.settings.inlineSmilesPrefix, true);
      if (hit) {
        this.openEditor(hit.smiles, (r) => {
          if (ed.getLine(cur).slice(hit.from, hit.to) !== hit.smiles) { new Notice("The note changed at the same time, so nothing was written. Please try again."); return; }
          ed.replaceRange(r.smiles, { line: cur, ch: hit.from }, { line: cur, ch: hit.to });
        });
        return;
      }
      new Notice("Place the cursor inside a ```smiles, ```mol or ```chemedit block.");
      return;
    }
    const src = ed.getRange({ line: start + 1, ch: 0 }, { line: end, ch: 0 });
    const l = lang;
    this.openEditor(src.trim() ? src : null, (r) => {
      const out = contentFor(l, r);
      ed.replaceRange(`\`\`\`${out.lang}\n${out.content}\n\`\`\``, { line: start, ch: 0 }, { line: end, ch: ed.getLine(end).length });
    }, { title: "Edit structure" });
  }

  private async selectionToStructure(ed: Editor) {
    const sel = ed.getSelection().trim();
    if (!sel) { new Notice("Select a SMILES string or a chemical name first."); return; }
    let smi: string | null = looksLikeSmiles(sel) ? sel : null;
    if (!smi && this.settings.nameLookup) { new Notice("Looking up name…"); smi = await this.resolveName(sel); }
    if (!smi) { new Notice(`Could not resolve “${sel}”.`); return; }
    const doc = parseAny(smi);
    const r: EditorResult = { doc, smiles: docToSmiles(doc), molfile: "", native: docToNative(doc), hasText: false };
    ed.replaceSelection(`\`\`\`smiles\n${r.smiles}\n\`\`\`\n`);
  }

  private async createFile() {
    const folder = this.app.workspace.getActiveFile()?.parent?.path ?? "";
    let path = normalizePath(`${folder ? folder + "/" : ""}Structure.chemedit`);
    let n = 1;
    while (this.app.vault.getAbstractFileByPath(path)) path = normalizePath(`${folder ? folder + "/" : ""}Structure ${n++}.chemedit`);
    const f = await this.app.vault.create(path, "");
    await this.app.workspace.getLeaf(true).openFile(f);
  }

  private async onDocDblClick(e: MouseEvent) {
    const img = e.target as HTMLElement;
    if (!img || img.tagName !== "IMG") return;
    const embed = img.closest(".internal-embed, .image-embed");
    const src = embed?.getAttribute("src") ?? img.getAttribute("alt") ?? "";
    if (!/\.svg(\||#|$)/i.test(src) && !/\.svg(\?|$)/i.test(img.getAttribute("src") ?? "")) return;
    const link = src.split("|")[0].split("#")[0];
    const from = this.app.workspace.getActiveFile()?.path ?? "";
    const file = link ? this.app.metadataCache.getFirstLinkpathDest(link, from) : null;
    if (!file) return;
    const text = await this.app.vault.read(file);
    const meta = extractDataFromSvg(text);
    if (!meta) return;
    e.preventDefault(); e.stopPropagation();
    this.openEditor(meta.data, async (r) => { await this.saveSvgFile(r.doc, file); new Notice("Structure updated"); }, { title: `Edit ${file.name}` });
  }

  // ------------------------------------------------------------------ backward-compatible surface (old ChemEdit modules)
  openKetcherModal(initialData: string, format: string, onSave: SaveCallback) {
    this.openEditor(initialData || null, (r) => {
      const f = (format || "smiles").toLowerCase();
      let data: string;
      if (f === "svg") data = this.svgFor(r.doc, { forFile: true });
      else if (f === "mol" || f === "molfile") data = r.molfile;
      else if (f === "rxn" || f === "cdxml") data = serialize(r.doc, f);
      else if (f === "ket" || f === "chemedit") data = r.native;
      else data = r.smiles;
      void onSave(data, false, f);
    });
  }

  async renderMoleculeToPreview(data: string, format: string, _isInline = false, width?: number, height?: number): Promise<HTMLElement | null> {
    try {
      const doc = parseAny(data, format === "mol" ? "mol" : format === "chemedit" ? "chemedit" : "auto");
      const el = createDiv({ cls: "chemedit-preview" });
      setSvg(el, renderSVG(doc, {
        bondLength: this.settings.bondLength, colorAtoms: this.settings.colorAtoms, color: "currentColor",
        maxWidth: width ?? this.settings.maxWidth, maxHeight: height ?? this.settings.maxHeight, padding: 4,
      }));
      return el;
    } catch { return null; }
  }

  get headlessKetcher() { return (this.headless ??= new HeadlessShim(this)); }
  bootHeadlessKetcher() { this.headless ??= new HeadlessShim(this); }
  openKetcherForFile(file: TFile, data: string, format: string, preview?: HTMLElement) {
    this.openEditor(data, async (r) => {
      const out = textForFile(r.doc, file.extension);
      await this.app.vault.modify(file, out);
      if (preview) { const el = await this.renderMoleculeToPreview(out, format); preview.empty(); if (el) preview.appendChild(el); }
    });
  }
  properties(data: string) { try { return computeProperties(parseAny(data), "products"); } catch { return null; } }
}

function safeContract(doc: ChemDoc) { try { return contractAbbreviations(doc); } catch { return doc; } }
function safeSmiles(doc: ChemDoc) { try { return docToSmiles(doc); } catch { return ""; } }

declare global {
  interface Window { ChemEditAPI?: ChemEditAPI }
}

interface EmbedRegistry { registerExtension?: (ext: string, fn: (ctx: { containerEl: HTMLElement }, file: TFile) => unknown) => void; unregisterExtension?: (ext: string) => void }
/** Obsidian's (private) embed registry, if present. */
function embedRegistry(app: App): EmbedRegistry | undefined { return (app as unknown as { embedRegistry?: EmbedRegistry }).embedRegistry; }
