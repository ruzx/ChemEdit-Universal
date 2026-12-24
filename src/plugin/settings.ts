import { App, Notice, PluginSettingTab, Setting } from "obsidian";
import { JOURNAL_STYLES, setJournalStyle } from "../chem/journals";
import { openFeedback } from "./feedback";
import { moveExperimentsToFolders } from "./eln";
import { fileInbox, askConfirm } from "./attachments";
import type ChemEditPlugin from "./main";

export type BlockFormat = "smiles" | "mol" | "chemedit" | "svg";

export interface ChemEditSettings {
  /** look-up links in the context panel, "Label | https://…{{smiles}}" (also {{name}}, {{inchikey}}) */
  contextLinks?: Array<{ label: string; url: string }>;
  /** saved filter combinations of the experiment list */
  savedViews?: Array<{ id: string; name: string; status?: string; project?: string; minYield?: number; search?: string; colorBy?: "yield" }>;
  bondLength: number;
  colorAtoms: boolean;
  maxWidth: number;
  maxHeight: number;
  inlineHeight: number;
  inlineSmilesPrefix: string;
  newBlockFormat: BlockFormat;
  showFormula: boolean;
  svgFolder: string;
  svgInk: "black" | "currentColor";
  nameLookup: boolean;
  enableCanvasBridge: boolean;
  enableExcalidrawBridge: boolean;
  enableFileView: boolean;
  /** drawing style for structures without their own ChemDraw style */
  journalStyle: string;
  /** structure files opened in a tab: "auto" saves every edit, "notChemDraw" asks for .cdxml/.cdx, "manual" asks for all */
  fileSave: "auto" | "notChemDraw" | "manual";
  /** settings migration marker: 2 = ChemDraw files no longer autosave by default */
  fileSaveRev?: number;
  abbreviateInNotes: boolean;
  elnFolder: string;
  elnPrefix: string;
  elnSections: string;
  elnMediaFolder: string;
  /** new experiments as folder notes ELN/EXP-001/EXP-001.md; their photos and files go into that folder */
  elnFolderNotes: boolean;
  /** files whose name holds an experiment code are moved from here into that experiment */
  elnInboxFolder: string;
  elnInboxAuto: boolean;
  photoMaxPx: number;
  elnTemplate: "classic" | "electro" | "legacy";
  userName: string;
  labFolders: Record<string, string>;
  charMetrics: string;
  pngScale: number;
  /** defaults for every ```synthesis-plan (a block's own options win) */
  plan: { skin: string; edges: string; density: string; formula: string; layout: string };
  lastSystem?: { phase: string; a: string; b: string; ratio: string; additive: string };
}

export const DEFAULT_SETTINGS: ChemEditSettings = {
  plan: { skin: "auto", edges: "curved", density: "comfortable", formula: "auto", layout: "LR" },
  bondLength: 22,
  colorAtoms: true,
  maxWidth: 640,
  maxHeight: 420,
  inlineHeight: 70,
  inlineSmilesPrefix: "$smiles=",
  newBlockFormat: "smiles",
  showFormula: false,
  svgFolder: "Assets/Chemistry",
  svgInk: "black",
  nameLookup: true,
  enableCanvasBridge: true,
  enableExcalidrawBridge: true,
  enableFileView: true,
  journalStyle: "acs1996",
  fileSave: "notChemDraw",
  fileSaveRev: 2,
  abbreviateInNotes: false,
  elnFolder: "ELN",
  elnPrefix: "EXP",
  elnSections: "1H NMR, 13C NMR, HRMS, IR",
  elnMediaFolder: "Assets/ELN",
  elnFolderNotes: false,
  elnInboxFolder: "ELN/Inbox",
  elnInboxAuto: true,
  photoMaxPx: 1600,
  elnTemplate: "classic",
  userName: "",
  labFolders: {},
  charMetrics: "hnmr, cnmr, hrms, ir, mp",
  pngScale: 4,
};

export class ChemEditSettingTab extends PluginSettingTab {
  constructor(app: App, private plugin: ChemEditPlugin) { super(app, plugin); }

  display(): void {
    const el = this.containerEl;
    el.empty();
    const s = this.plugin.settings;
    const save = async () => { await this.plugin.saveSettings(); this.plugin.refreshAll(); };
    const p = el.createEl("p", { cls: "setting-item-description" });
    p.setText("Draw with the hexagon ribbon icon or the 'Insert chemical structure' command. Double-click any rendered structure to edit it. Code blocks: smiles, mol, chemedit, eln, eln-list.");

    new Setting(el).setName("Insert new structures as").setDesc("SMILES is portable and readable; 'ChemEdit drawing' keeps your exact layout, arrows and text; SVG saves an image file with editable data inside.")
      .addDropdown((d) => d.addOptions({ smiles: "SMILES code block", chemedit: "ChemEdit drawing block (exact layout)", mol: "Molfile code block", svg: "SVG image file" }).setValue(s.newBlockFormat).onChange(async (v) => { s.newBlockFormat = v as BlockFormat; await save(); }));
    new Setting(el).setName("Drawing style").setDesc("Line widths, wedges, hash and double-bond spacing of the journal style sheets. Used in notes, exports and CDXML for structures that do not come from a ChemDraw file; ChemDraw files keep their own style.")
      .addDropdown((d) => {
        for (const [id, j] of Object.entries(JOURNAL_STYLES)) d.addOption(id, j.label);
        d.setValue(s.journalStyle).onChange(async (v) => { s.journalStyle = v; setJournalStyle(v); await save(); });
      });
    new Setting(el).setName("Bond length (px)").setDesc("Drawing scale in notes (proportions follow the drawing style).")
      .addSlider((sl) => sl.setLimits(12, 40, 1).setValue(s.bondLength).onChange(async (v) => { s.bondLength = v; await save(); }));
    new Setting(el).setName("Colour heteroatoms").addToggle((t) => t.setValue(s.colorAtoms).onChange(async (v) => { s.colorAtoms = v; await save(); }));
    new Setting(el).setName("Abbreviate common groups in notes").setDesc("Display OAc, CO₂Me, Boc, TBS, NO₂, CF₃… as labels (the stored structure is unchanged).")
      .addToggle((t) => t.setValue(s.abbreviateInNotes).onChange(async (v) => { s.abbreviateInNotes = v; await save(); }));
    new Setting(el).setName("Show formula & MW under structures").addToggle((t) => t.setValue(s.showFormula).onChange(async (v) => { s.showFormula = v; await save(); }));
    new Setting(el).setName("Maximum size (px)").setDesc("Width × height limit for rendered blocks.")
      .addText((t) => t.setValue(String(s.maxWidth)).onChange(async (v) => { s.maxWidth = parseInt(v) || 640; await save(); }))
      .addText((t) => t.setValue(String(s.maxHeight)).onChange(async (v) => { s.maxHeight = parseInt(v) || 420; await save(); }));
    new Setting(el).setName("Inline SMILES prefix").setDesc("Text like $smiles=CCO renders inline in reading view.")
      .addText((t) => t.setValue(s.inlineSmilesPrefix).onChange(async (v) => { s.inlineSmilesPrefix = v || "$smiles="; await save(); }))
      .addText((t) => t.setPlaceholder("height").setValue(String(s.inlineHeight)).onChange(async (v) => { s.inlineHeight = parseInt(v) || 70; await save(); }));
    new Setting(el).setName("SVG folder").setDesc("Where SVG structure files are created.")
      .addText((t) => t.setValue(s.svgFolder).onChange(async (v) => { s.svgFolder = v; await save(); }));
    new Setting(el).setName("SVG ink colour").setDesc("'black' for publication-style files; 'currentColor' follows the theme when embedded inline.")
      .addDropdown((d) => d.addOptions({ black: "Black", currentColor: "Theme (currentColor)" }).setValue(s.svgInk).onChange(async (v) => { s.svgInk = v === "black" ? "black" : "currentColor"; await save(); }));
    new Setting(el).setName("PNG export resolution").setDesc("Copy image / Save as PNG from the editor and spectra. 4× ≈ 300 dpi at journal size; 8× for posters.")
      .addDropdown((d) => d.addOptions({ "2": "2× (screen)", "4": "4× (≈300 dpi, default)", "6": "6× (≈450 dpi)", "8": "8× (≈600 dpi, posters)" }).setValue(String(s.pngScale ?? 4)).onChange(async (v) => { s.pngScale = +v; await save(); }));
    new Setting(el).setName("Online name lookup").setDesc("Resolve names (e.g. 'aspirin') via OPSIN / PubChem when typed into the editor's import box, and look up names for the Canvas and Excalidraw toolbars (Properties there sends the structure to PubChem to get its IUPAC name). Off: nothing is looked up.")
      .addToggle((t) => t.setValue(s.nameLookup).onChange(async (v) => { s.nameLookup = v; await save(); }));
    new Setting(el).setName("ELN").setHeading();
    new Setting(el).setName("Experiments folder").addText((t) => t.setValue(s.elnFolder).onChange(async (v) => { s.elnFolder = v.replace(/\/$/, ""); await save(); }));
    new Setting(el).setName("Experiment code prefix").setDesc("New experiments are numbered EXP-001, EXP-002…").addText((t) => t.setValue(s.elnPrefix).onChange(async (v) => { s.elnPrefix = v || "EXP"; await save(); }));
    new Setting(el).setName("Characterization sections").setDesc("Used when the product has no structure yet.").addText((t) => t.setValue(s.elnSections).onChange(async (v) => { s.elnSections = v; await save(); }));
    new Setting(el).setName("Context panel: look-up links").setDesc("One per line as Label | address. {{smiles}}, {{name}} and {{inchikey}} are filled in. Nothing is sent until you click a link.")
      .addTextArea((t) => { t.setPlaceholder("PubChem | https://pubchem.ncbi.nlm.nih.gov/#query={{smiles}}").setValue((s.contextLinks ?? []).map((l) => `${l.label} | ${l.url}`).join("\n")).onChange(async (v) => {
        const links = v.split(/\r?\n/).map((l) => l.split("|")).filter((p) => p.length >= 2 && p[0].trim() && p.slice(1).join("|").trim()).map((p) => ({ label: p[0].trim(), url: p.slice(1).join("|").trim() }));
        if (links.length) s.contextLinks = links; else delete s.contextLinks;
        await save();
      }); t.inputEl.rows = 3; t.inputEl.addClass("ce-full-width"); });
    new Setting(el).setName("One folder per experiment").setDesc("New experiments become EXP-001/EXP-001.md, a folder note as in the Folder Notes plugin. Their photos, TLC images, spectra and attachments are kept in that folder.")
      .addToggle((t) => t.setValue(!!s.elnFolderNotes).onChange(async (v) => { s.elnFolderNotes = v; await save(); }))
      .addButton((b) => b.setButtonText("Move existing…").setTooltip("Move every single-note experiment into its own folder, with the files only it uses").onClick(async () => {
        if (!(await askConfirm(this.app, "Move every experiment note into its own folder (EXP-001.md → EXP-001/EXP-001.md)? Photos and files used only by that note move with it. Obsidian updates all links.", "Move"))) return;
        b.setDisabled(true);
        try { const r = await moveExperimentsToFolders(this.app, s.elnFolder); new Notice(`Moved ${r.moved} experiments and ${r.files} files` + (r.skipped ? `; ${r.skipped} skipped (folder already there)` : "")); }
        catch (e) { new Notice("Could not move: " + (e instanceof Error ? e.message : String(e))); }
        b.setDisabled(false);
      }));
    new Setting(el).setName("Inbox folder").setDesc("Drop photos, spectra (JCAMP-DX), Excel files … here (or point your NMR/HPLC export or phone upload here). A file whose name holds an experiment code, e.g. EXP-012_1H.jdx or IMG EXP-012.jpg, is moved into that experiment and shown in its note. Notes and files without a code stay.")
      .addText((t) => t.setValue(s.elnInboxFolder).onChange(async (v) => { s.elnInboxFolder = v.replace(/^\/|\/$/g, ""); await save(); }))
      .addButton((b) => b.setButtonText("File now").onClick(() => { void fileInbox(this.plugin, false); }));
    new Setting(el).setName("File the inbox automatically").setDesc("As soon as a file appears in the inbox folder.")
      .addToggle((t) => t.setValue(!!s.elnInboxAuto).onChange(async (v) => { s.elnInboxAuto = v; await save(); }));
    new Setting(el).setName("Photo & TLC folder").setDesc("Where lab-book photos and annotated TLC images are saved (unless the experiment has its own folder).").addText((t) => t.setValue(s.elnMediaFolder).onChange(async (v) => { s.elnMediaFolder = v.replace(/\/$/, ""); await save(); }));
    new Setting(el).setName("Photo size (px)").setDesc("Photos are downscaled to this longest side (JPEG) to keep the vault small.").addText((t) => t.setValue(String(s.photoMaxPx)).onChange(async (v) => { s.photoMaxPx = parseInt(v) || 1600; await save(); }));
    new Setting(el).setName("New experiment template").setDesc("MBook lab-book layout (General Remarks → Conclusion), its electrochemistry variant, or the 1.x layout.")
      .addDropdown((d) => d.addOptions({ classic: "Lab book (MBook)", electro: "Lab book — electrochemistry", legacy: "Simple (1.x)" }).setValue(s.elnTemplate).onChange(async (v) => { s.elnTemplate = v === "electro" || v === "legacy" ? v : "classic"; await save(); }));
    new Setting(el).setName("Synthesis plans").setHeading();
    const pl = (s.plan ??= { ...DEFAULT_SETTINGS.plan });
    new Setting(el).setName("Skin").setDesc("Default look of every synthesis plan. A block's own skin: line, or the view panel, still wins.")
      .addDropdown((d) => d.addOptions({ auto: "Obsidian (follows the theme)", paper: "Paper", dark: "Night (dark)", blueprint: "Blueprint", chalk: "Chalkboard", print: "Print (black on white)" }).setValue(pl.skin).onChange(async (v) => { pl.skin = v; await save(); }));
    new Setting(el).setName("Arrows").addDropdown((d) => d.addOptions({ curved: "Curved", elbow: "Elbow", straight: "Straight" }).setValue(pl.edges).onChange(async (v) => { pl.edges = v; await save(); }));
    new Setting(el).setName("Direction").addDropdown((d) => d.addOptions({ LR: "Left → right", TB: "Top ↓ down" }).setValue(pl.layout).onChange(async (v) => { pl.layout = v; await save(); }));
    new Setting(el).setName("Density").addDropdown((d) => d.addOptions({ comfortable: "Roomy", compact: "Compact" }).setValue(pl.density).onChange(async (v) => { pl.density = v; await save(); }));
    new Setting(el).setName("Formula text").setDesc("Smart: H2SO4, CH2Cl2 and Ph2S+ get sub/superscripts; labels such as P1 or 3a do not. ChemDraw: every number after a letter is a subscript. Off: as typed.")
      .addDropdown((d) => d.addOptions({ auto: "Smart (default)", on: "ChemDraw formula style", off: "Off" }).setValue(pl.formula).onChange(async (v) => { pl.formula = v; await save(); }));
    new Setting(el).setName("Lab workspace").setHeading();
    new Setting(el).setName("Your name").setDesc("Used for bookings, check-outs, order requests and protocol reviews.").addText((t) => t.setValue(s.userName).onChange(async (v) => { s.userName = v.trim(); await save(); }));
    for (const [id, label, def] of [["compounds", "Compounds folder", "Library"], ["inventory", "Inventory folder", "Inventory"], ["orders", "Orders folder", "Orders"], ["equipment", "Equipment folder", "Equipment"], ["protocols", "Protocols folder", "Protocols"], ["analytics", "Characterisation folder", "Characterization"]] as const)
      new Setting(el).setName(label).setDesc("Notes here (or with the matching tag) appear in the Lab workspace.").addText((t) => t.setPlaceholder(def).setValue(s.labFolders[id] ?? "").onChange(async (v) => { if (v.trim()) s.labFolders[id] = v.trim().replace(/\/$/, ""); else delete s.labFolders[id]; await save(); }));
    new Setting(el).setName("Tracked analyses").setDesc("Front-matter keys shown as columns on the Analytics page.").addText((t) => t.setValue(s.charMetrics).onChange(async (v) => { s.charMetrics = v; await save(); }));
    new Setting(el).setName("Feedback").setHeading();
    new Setting(el).setName("Report a problem or suggestion").setDesc("Prepares a GitHub issue, or text to copy. Nothing is sent until you send it yourself.")
      .addButton((b) => b.setButtonText("Report…").onClick(() => openFeedback(this.plugin)));
    new Setting(el).setName("Integrations (restart Obsidian to apply)").setHeading();
    new Setting(el).setName("Canvas toolbar").addToggle((t) => t.setValue(s.enableCanvasBridge).onChange(async (v) => { s.enableCanvasBridge = v; await save(); }));
    new Setting(el).setName("Excalidraw toolbar").addToggle((t) => t.setValue(s.enableExcalidrawBridge).onChange(async (v) => { s.enableExcalidrawBridge = v; await save(); }));
    new Setting(el).setName("Open .mol / .chemedit files in the editor").addToggle((t) => t.setValue(s.enableFileView).onChange(async (v) => { s.enableFileView = v; await save(); }));
    new Setting(el).setName("Saving structure files").setDesc("When a .cdxml, .mol, .chemedit… file is open in a tab. Without autosave, edits are kept until you press Ctrl/⌘+S or the save button; the tab shows ● while there are unsaved changes.")
      .addDropdown((d) => d.addOptions({ auto: "Save every change automatically", notChemDraw: "Automatically, except ChemDraw files (.cdxml, .cdx): save those with Ctrl/⌘+S", manual: "Only when I save (Ctrl/⌘+S)" }).setValue(s.fileSave ?? "notChemDraw").onChange(async (v) => { s.fileSave = v as ChemEditSettings["fileSave"]; await save(); }));
  }
}
