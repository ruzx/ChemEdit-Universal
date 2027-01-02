import { settingShown } from "./simple";
import { App, Notice, Platform, PluginSettingTab, Setting, type SettingDefinitionItem } from "obsidian";
import { BACKUPS, backupIfDue, backupNow } from "./backup";
import { languageChoices, obsidianLanguage, setLanguage, t } from "../i18n/i18n";
import { JOURNAL_STYLES, setJournalStyle } from "../chem/journals";
import { openFeedback } from "./feedback";
import { moveExperimentsToFolders, redrawNotes } from "./eln";
import { fileInbox, askConfirm } from "./attachments";
import { CHEM_PASTE, type ChemPaste } from "./clipboard";
import { STAMP_SERVICES } from "../chem/timestamp";
import { findXtb } from "./xtbrun";
import { XTB_SOLVENTS } from "../chem/xtb";
import { SentModal } from "./net";
import type ChemEditPlugin from "./main";

export type BlockFormat = "smiles" | "mol" | "chemedit" | "svg";

export interface ChemEditSettings {
  /** language of buttons, menus and messages: "auto" (as Obsidian) or a code from i18n/languages.ts */
  language: string;
  /** look-up links in the context panel, "Label | https://…{{smiles}}" (also {{name}}, {{inchikey}}) */
  contextLinks?: Array<{ label: string; url: string }>;
  /** saved filter combinations of the experiment list */
  savedViews?: Array<{ id: string; name: string; status?: string; project?: string; minYield?: number; search?: string; colorBy?: "yield" }>;
  bondLength: number;
  colorAtoms: boolean;
  maxWidth: number;
  maxHeight: number;
  inlineHeight: number;
  /** 3D preview: default look, hydrogens and height in a note */
  model3dStyle: "ball" | "stick" | "space" | "wire";
  model3dHydrogens: boolean;
  model3dHeight: number;
  /** 3D shapes of drawings are optimized with the MMFF94 force field */
  optimize3d: boolean;
  /** the xtb program or its folder; empty: look in the usual places */
  xtbPath: string;
  xtbSolvent: string;
  model3dColours: "soft" | "cpk";
  /** files with 3D coordinates: "auto" shows them in 3D, "never" as a drawing */
  files3d: "auto" | "never";
  inlineSmilesPrefix: string;
  newBlockFormat: BlockFormat;
  showFormula: boolean;
  svgFolder: string;
  svgInk: "black" | "currentColor";
  /** short toolbar of the structure editor with the everyday tools */
  editorSimple: boolean;
  nameLookup: boolean;
  enableCanvasBridge: boolean;
  enableExcalidrawBridge: boolean;
  enableFileView: boolean;
  /** drawing style for structures without their own ChemDraw style */
  journalStyle: string;
  drawingPosition: "left" | "center";
  /** only the everyday commands, menus and settings; on for new users */
  simpleMode: boolean;
  headerButton: boolean;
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
  /** read the experiment code from a lab photo (on the device) */
  elnPhotoOcr: boolean;
  /** list the files of the experiment's folder under its table */
  elnShowFiles: boolean;
  /** the procedure that follows the table */
  elnProcedure: boolean;
  /** what Ctrl+V does with a ChemDraw drawing in a note */
  chemPaste: ChemPaste;
  photoMaxPx: number;
  elnTemplate: "classic" | "electro" | "legacy";
  /** setting an experiment to Completed locks it */
  elnLockCompleted: boolean;
  /** short experiment table with the everyday buttons only */
  elnSimple: boolean;
  /** offer the final record (PDF) of a finished experiment, and the service that time-stamps its checksum */
  elnRecord: boolean;
  recordStamp: string;
  recordStampUrl: string;
  /** dated copies of all experiments (.eln) */
  backupEvery: "off" | "day" | "week";
  backupFolder: string;
  userName: string;
  labFolders: Record<string, string>;
  charMetrics: string;
  /** CSV, Excel and .dwar files in the inventory and library folders are shown and searched as lists */
  stockLists: boolean;
  pngScale: number;
  /** defaults for every ```synthesis-plan (a block's own options win) */
  plan: { skin: string; edges: string; density: string; formula: string; layout: string };
  lastSystem?: { phase: string; a: string; b: string; ratio: string; additive: string };
}

export const DEFAULT_SETTINGS: ChemEditSettings = {
  language: "auto",
  plan: { skin: "auto", edges: "curved", density: "comfortable", formula: "auto", layout: "LR" },
  bondLength: 22,
  colorAtoms: true,
  maxWidth: 640,
  maxHeight: 420,
  inlineHeight: 70,
  model3dStyle: "ball",
  model3dHydrogens: true,
  model3dHeight: 300,
  optimize3d: true,
  xtbPath: "",
  xtbSolvent: "water",
  model3dColours: "soft",
  files3d: "auto",
  inlineSmilesPrefix: "$smiles=",
  newBlockFormat: "smiles",
  showFormula: false,
  svgFolder: "Assets/Chemistry",
  svgInk: "black",
  editorSimple: true,
  nameLookup: true,
  enableCanvasBridge: true,
  enableExcalidrawBridge: true,
  enableFileView: true,
  journalStyle: "acs1996",
  drawingPosition: "left",
  simpleMode: false,
  headerButton: true,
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
  elnPhotoOcr: true,
  elnShowFiles: true,
  elnProcedure: true,
  chemPaste: "auto",
  photoMaxPx: 1600,
  elnTemplate: "classic",
  elnLockCompleted: true,
  elnSimple: false,
  elnRecord: true,
  recordStamp: "",
  recordStampUrl: "",
  backupEvery: "off",
  backupFolder: "",
  userName: "",
  labFolders: {},
  charMetrics: "hnmr, cnmr, hrms, ir, mp",
  stockLists: true,
  pngScale: 4,
};

interface Row { name: string; desc: string; draw?: (x: Setting) => void }
interface Group { heading: string; rows: Row[] }

export class ChemEditSettingTab extends PluginSettingTab {
  constructor(app: App, private plugin: ChemEditPlugin) { super(app, plugin); }

  /** Every setting once: display() draws them, getSettingDefinitions() lets Obsidian 1.13 and later search them. */
  private groups(): Group[] {
    const s = this.plugin.settings, groups: Group[] = [{ heading: "", rows: [] }];
    const save = async () => { await this.plugin.saveSettings(); this.plugin.refreshAll(); };
    const head = (heading: string) => { groups.push({ heading, rows: [] }); };
    const row = (name: string, desc: string, draw?: Row["draw"]) => { groups[groups.length - 1].rows.push({ name, desc, draw }); };
    row("Simple mode", "Shows only the everyday commands, menus, lab pages and settings. Turn it off to see everything. Your notes and data stay the same.", (x) => { x.addToggle((t) => t.setValue(s.simpleMode).onChange(async (v) => { await this.plugin.setSimple(v); this.redraw(); })); });
    row("Language", "Language of buttons, menus and messages. Notes, structures and data are never translated. Command names and icons follow after a restart of Obsidian.", (x) => { x.addDropdown((d) => { for (const [id, name] of Object.entries(languageChoices())) d.addOption(id, name); d.setValue(s.language).onChange(async (v) => { s.language = v; setLanguage(v, obsidianLanguage()); await save(); this.redraw(); }); }); });
    row("How to draw", "Click the hexagon at the top right of a note or use the 'Insert chemical structure' command. Double-click any rendered structure to edit it. Code blocks: smiles, mol, chemedit, eln, eln-list.");
    row("Insert new structures as", "SMILES is portable and readable; 'ChemEdit drawing' keeps your exact layout, arrows and text; SVG saves an image file with editable data inside.", (x) => { x.addDropdown((d) => d.addOptions({ smiles: "SMILES code block", chemedit: "ChemEdit drawing block (exact layout)", mol: "Molfile code block", svg: "SVG image file" }).setValue(s.newBlockFormat).onChange(async (v) => { s.newBlockFormat = v as BlockFormat; await save(); })); });
    row("Drawing style", "Line widths, wedges, hash and double-bond spacing of the journal style sheets. Used in notes, exports and CDXML for structures that do not come from a ChemDraw file; ChemDraw files keep their own style.", (x) => { x.addDropdown((d) => {
        for (const [id, j] of Object.entries(JOURNAL_STYLES)) d.addOption(id, j.label);
        d.setValue(s.journalStyle).onChange(async (v) => { s.journalStyle = v; setJournalStyle(v); await save(); });
      }); });
    row("Bond length (px)", "Drawing scale in notes (proportions follow the drawing style).", (x) => { x.addSlider((sl) => sl.setLimits(12, 40, 1).setValue(s.bondLength).onChange(async (v) => { s.bondLength = v; await save(); })); });
    row("Position of drawings", "Where a drawing stands in a note.", (x) => { x.addDropdown((d) => d.addOptions({ left: "Left", center: "Centre" }).setValue(s.drawingPosition).onChange(async (v) => { s.drawingPosition = v as "left" | "center"; await save(); this.plugin.placeDrawings(); })); });
    row("Draw button in notes", "A hexagon at the top right of every note. Useful when the left bar of Obsidian is hidden.", (x) => { x.addToggle((t) => t.setValue(s.headerButton).onChange(async (v) => { s.headerButton = v; await save(); this.plugin.updateHeaderButtons(); })); });
    row("Colour heteroatoms", "", (x) => { x.addToggle((t) => t.setValue(s.colorAtoms).onChange(async (v) => { s.colorAtoms = v; await save(); })); });
    row("Abbreviate common groups in notes", "Display OAc, CO₂Me, Boc, TBS, NO₂, CF₃… as labels (the stored structure is unchanged).", (x) => { x.addToggle((t) => t.setValue(s.abbreviateInNotes).onChange(async (v) => { s.abbreviateInNotes = v; await save(); })); });
    row("Show formula & MW under structures", "", (x) => { x.addToggle((t) => t.setValue(s.showFormula).onChange(async (v) => { s.showFormula = v; await save(); })); });
    row("3D preview look", "How a structure looks in a ```chem3d block and in the 3D window.", (x) => { x.addDropdown((d) => d.addOptions({ ball: "Ball and stick", stick: "Sticks", space: "Space filling", wire: "Wire" }).setValue(s.model3dStyle).onChange(async (v) => { s.model3dStyle = v as typeof s.model3dStyle; await save(); })); });
    row("3D colours", "Soft: calmer versions of the usual element colours. Classic: the standard CPK set of Jmol.", (x) => { x.addDropdown((d) => d.addOptions({ soft: "Soft", cpk: "Classic (CPK)" }).setValue(s.model3dColours).onChange(async (v) => { s.model3dColours = v as typeof s.model3dColours; await save(); })); });
    row("Files with 3D coordinates", "How ![[file.xyz]] and an opened file look. One file: ![[file.xyz|2d]] or ![[file.mol|3d]].", (x) => { x.addDropdown((d) => d.addOptions({ auto: "In 3D", never: "As a flat drawing" }).setValue(s.files3d).onChange(async (v) => { s.files3d = v as typeof s.files3d; await save(); })); });
    row("3D preview: hydrogens", "Show the hydrogens the 3D shape adds.", (x) => { x.addToggle((t) => t.setValue(s.model3dHydrogens).onChange(async (v) => { s.model3dHydrogens = v; await save(); })); });
    row("Optimize 3D shapes", "Relaxes the 3D shape of a drawing with the MMFF94 force field. Off: a quick estimate.", (x) => { x.addToggle((t) => t.setValue(s.optimize3d).onChange(async (v) => { s.optimize3d = v; await save(); })); });
    if (Platform.isDesktopApp) {
      row("xtb program", "Optional, for solvents. ChemEdit has its own GFN2-xTB for molecules in vacuum. With the free program xtb on this computer, the 3D view can also calculate in a solvent. Paste its folder or the program; empty: look in the usual places. ChemEdit starts it only when you choose such an entry.", (x) => {
        const say = (v: string) => { const p = findXtb(v); return p ? `Found: ${p}` : v.trim() ? "Not found there" : "Not found"; };
        const state = x.controlEl.createSpan({ cls: "ce-xtb-state", text: say(s.xtbPath) });
        x.addText((t) => t.setPlaceholder("C:\\…\\xtb").setValue(s.xtbPath).onChange(async (v) => { s.xtbPath = v.trim(); state.setText(say(v)); await save(); }));
      });
      row("xtb solvent", "The solvent model is ALPB.", (x) => { x.addDropdown((d) => d.addOptions(XTB_SOLVENTS).setValue(s.xtbSolvent).onChange(async (v) => { s.xtbSolvent = v; await save(); })); });
    }
    row("3D preview height (px)", "Height of a ```chem3d block or a 3D file in a note.", (x) => { x.addText((t) => t.setValue(String(s.model3dHeight)).onChange(async (v) => { s.model3dHeight = parseInt(v) || 300; await save(); })); });
    row("Maximum size (px)", "Width × height limit for rendered blocks.", (x) => { x.addText((t) => t.setValue(String(s.maxWidth)).onChange(async (v) => { s.maxWidth = parseInt(v) || 640; await save(); }))
      .addText((t) => t.setValue(String(s.maxHeight)).onChange(async (v) => { s.maxHeight = parseInt(v) || 420; await save(); })); });
    row("Inline SMILES prefix", "Text like $smiles=CCO renders inline in reading view.", (x) => { x.addText((t) => t.setValue(s.inlineSmilesPrefix).onChange(async (v) => { s.inlineSmilesPrefix = v || "$smiles="; await save(); }))
      .addText((t) => t.setPlaceholder("height").setValue(String(s.inlineHeight)).onChange(async (v) => { s.inlineHeight = parseInt(v) || 70; await save(); })); });
    row("SVG folder", "Where SVG structure files are created.", (x) => { x.addText((t) => t.setValue(s.svgFolder).onChange(async (v) => { s.svgFolder = v; await save(); })); });
    row("SVG ink colour", "'black' for publication-style files; 'currentColor' follows the theme when embedded inline.", (x) => { x.addDropdown((d) => d.addOptions({ black: "Black", currentColor: "Theme (currentColor)" }).setValue(s.svgInk).onChange(async (v) => { s.svgInk = v === "black" ? "black" : "currentColor"; await save(); })); });
    row("PNG export resolution", "Copy image / Save as PNG from the editor and spectra. 4× ≈ 300 dpi at journal size; 8× for posters.", (x) => { x.addDropdown((d) => d.addOptions({ "2": "2× (screen)", "4": "4× (≈300 dpi, default)", "6": "6× (≈450 dpi)", "8": "8× (≈600 dpi, posters)" }).setValue(String(s.pngScale ?? 4)).onChange(async (v) => { s.pngScale = +v; await save(); })); });
    row("Simple editor toolbar", "Everyday tools with one click each; the rest is in the “…” menu, on the right-click panel and on the keyboard. Off: every tool has a button. You can also switch in the “…” menu of the editor.", (x) => { x.addToggle((t) => t.setValue(s.editorSimple).onChange(async (v) => { s.editorSimple = v; await save(); })); });
    row("Online name lookup", "Structures for names, names for structures, CAS numbers and hazard symbols from OPSIN and PubChem, when you ask for them. The name or the structure is sent. Off: ChemEdit refuses every such request. Links that you click still open your browser.", (x) => { x.addToggle((t) => t.setValue(s.nameLookup).onChange(async (v) => { s.nameLookup = v; await save(); })); });
    row("What was sent online", "Every request that ChemEdit made, with the time, the service and the text that was sent. The list stays on this device.", (x) => { x.addButton((b) => b.setButtonText("Show…").onClick(() => new SentModal(this.app).open())); });
    row("Paste from ChemDraw", "What Ctrl+V does in a note when a ChemDraw drawing is on the clipboard (desktop app). Choose “Do nothing special” to get the picture as before.", (x) => { x.addDropdown((d) => d.addOptions(CHEM_PASTE).setValue(s.chemPaste).onChange(async (v) => { s.chemPaste = v as ChemPaste; await save(); })); });
    head("ELN");
    row("Simple ELN", "For less on the screen: scheme, table, products and the everyday buttons (Step, Photo, TLC, Attach). New experiments start with a short note. “More” in an experiment shows the rest; nothing is deleted.", (x) => { x.addToggle((t) => t.setValue(s.elnSimple).onChange(async (v) => { s.elnSimple = v; await save(); redrawNotes(this.app); })); });
    row("Experiments folder", "", (x) => { x.addText((t) => t.setValue(s.elnFolder).onChange(async (v) => { s.elnFolder = v.replace(/\/$/, ""); await save(); })); });
    row("Experiment code prefix", "New experiments are numbered EXP-001, EXP-002…", (x) => { x.addText((t) => t.setValue(s.elnPrefix).onChange(async (v) => { s.elnPrefix = v || "EXP"; await save(); })); });
    row("Characterization sections", "Used when the product has no structure yet.", (x) => { x.addText((t) => t.setValue(s.elnSections).onChange(async (v) => { s.elnSections = v; await save(); })); });
    row("Context panel: look-up links", "One per line as Label | address. {{smiles}}, {{name}} and {{inchikey}} are filled in. Nothing is sent until you click a link.", (x) => { x.addTextArea((t) => { t.setPlaceholder("PubChem | https://pubchem.ncbi.nlm.nih.gov/#query={{smiles}}").setValue((s.contextLinks ?? []).map((l) => `${l.label} | ${l.url}`).join("\n")).onChange(async (v) => {
        const links = v.split(/\r?\n/).map((l) => l.split("|")).filter((p) => p.length >= 2 && p[0].trim() && p.slice(1).join("|").trim()).map((p) => ({ label: p[0].trim(), url: p.slice(1).join("|").trim() }));
        if (links.length) s.contextLinks = links; else delete s.contextLinks;
        await save();
      }); t.inputEl.rows = 3; t.inputEl.addClass("ce-full-width"); }); });
    row("One folder per experiment", "New experiments become EXP-001/EXP-001.md, a folder note as in the Folder Notes plugin. Their photos, TLC images, spectra and attachments are kept in that folder.", (x) => { x.addToggle((t) => t.setValue(!!s.elnFolderNotes).onChange(async (v) => { s.elnFolderNotes = v; await save(); }))
      .addButton((b) => b.setButtonText("Move existing…").setTooltip("Move every single-note experiment into its own folder, with the files only it uses").onClick(async () => {
        if (!(await askConfirm(this.app, "Move every experiment note into its own folder (EXP-001.md → EXP-001/EXP-001.md)? Photos and files used only by that note move with it. Obsidian updates all links.", "Move"))) return;
        b.setDisabled(true);
        try { const r = await moveExperimentsToFolders(this.app, s.elnFolder); new Notice(`Moved ${r.moved} experiments and ${r.files} files` + (r.skipped ? `; ${r.skipped} skipped (folder already there)` : "")); }
        catch (e) { new Notice("Could not move: " + (e instanceof Error ? e.message : String(e))); }
        b.setDisabled(false);
      })); });
    row("Inbox folder", "Drop photos, spectra (JCAMP-DX), Excel files … here (or point your NMR/HPLC export or phone upload here). A file whose name holds an experiment code, e.g. EXP-012_1H.jdx or IMG EXP-012.jpg, is moved into that experiment and shown in its note. Notes and files without a code stay.", (x) => { x.addText((t) => t.setValue(s.elnInboxFolder).onChange(async (v) => { s.elnInboxFolder = v.replace(/^\/|\/$/g, ""); await save(); }))
      .addButton((b) => b.setButtonText("File now").onClick(() => { void fileInbox(this.plugin, false); })); });
    row("File the inbox automatically", "As soon as a file appears in the inbox folder.", (x) => { x.addToggle((t) => t.setValue(!!s.elnInboxAuto).onChange(async (v) => { s.elnInboxAuto = v; await save(); })); });
    row("Photo & TLC folder", "Where lab-book photos and annotated TLC images are saved (unless the experiment has its own folder).", (x) => { x.addText((t) => t.setValue(s.elnMediaFolder).onChange(async (v) => { s.elnMediaFolder = v.replace(/\/$/, ""); await save(); })); });
    row("Photo size (px)", "Photos are downscaled to this longest side (JPEG) to keep the vault small.", (x) => { x.addText((t) => t.setValue(String(s.photoMaxPx)).onChange(async (v) => { s.photoMaxPx = parseInt(v) || 1600; await save(); })); });
    row("Read the experiment code from photos", `“Lab photo” looks for a code such as ${s.elnPrefix || "EXP"}253 on a piece of paper in the picture and fills it in. It works offline; no picture leaves the device. Off: you type or pick the experiment.`, (x) => { x.addToggle((t) => t.setValue(s.elnPhotoOcr).onChange(async (v) => { s.elnPhotoOcr = v; await save(); })); });
    row("Show the files of the experiment's folder", "Under the table: photos, TLC plates, spectra and other files that lie in the folder, with a button for those that are not in the note yet.", (x) => { x.addToggle((t) => t.setValue(s.elnShowFiles).onChange(async (v) => { s.elnShowFiles = v; await save(); })); });
    row("Show the procedure under the table", "An experimental paragraph whose names and amounts follow the table. Off: it is only hidden, text you wrote stays in the note.", (x) => { x.addToggle((t) => t.setValue(s.elnProcedure).onChange(async (v) => { s.elnProcedure = v; await save(); })); });
    row("New experiment template", "MBook lab-book layout (General Remarks → Conclusion), its electrochemistry variant, or the 1.x layout.", (x) => { x.addDropdown((d) => d.addOptions({ classic: "Lab book (MBook)", electro: "Lab book — electrochemistry", legacy: "Simple (1.x)" }).setValue(s.elnTemplate).onChange(async (v) => { s.elnTemplate = v === "electro" || v === "legacy" ? v : "classic"; await save(); })); });
    row("Lock completed experiments", "Setting an experiment to Completed locks its table and text. Analytical data and the conclusion stay open, and Unlock asks for a reason. A checksum shows later if the locked text was changed outside ChemEdit. This prevents mistakes; it is not a certified record.", (x) => { x.addToggle((t) => t.setValue(s.elnLockCompleted).onChange(async (v) => { s.elnLockCompleted = v; await save(); })); });
    row("Final record (PDF)", "A button on completed experiments: one PDF with everything readable, the original note and files inside, and its checksum in the note.", (x) => { x.addToggle((t) => t.setValue(s.elnRecord).onChange(async (v) => { s.elnRecord = v; await save(); })); });
    row("Trusted time stamp for final records", "Shows that the record existed at that time (RFC 3161). Only the checksum is sent, never your data. For “Another service…” put its address in the box. In the EU, only the stamp of a qualified (eIDAS) service is presumed correct by law.", (x) => { x.addDropdown((d) => d.addOptions(STAMP_SERVICES).setValue(s.recordStamp).onChange(async (v) => { s.recordStamp = v; await save(); }))
      .addText((t) => t.setPlaceholder("https://…").setValue(s.recordStampUrl).onChange(async (v) => { s.recordStampUrl = v.trim(); await save(); })); });
    row("Back up experiments", "A dated copy of all experiments with their files, in one .eln file (a ZIP that opens without ChemEdit). Made on a computer when an experiment has changed; the last 5 are kept, older ones go to the trash. The copies lie in this vault: for safety against a lost disk, sync or copy that folder to another place.", (x) => { x.addDropdown((d) => d.addOptions(BACKUPS).setValue(s.backupEvery).onChange(async (v) => { s.backupEvery = v === "day" || v === "week" ? v : "off"; await save(); void backupIfDue(this.plugin); }))
      .addText((t) => t.setPlaceholder("ChemEdit backups").setValue(s.backupFolder).onChange(async (v) => { s.backupFolder = v.trim().replace(/^\/+|\/+$/g, ""); await save(); }))
      .addButton((b) => b.setButtonText("Back up now").onClick(() => { void backupNow(this.plugin); })); });
    head("Synthesis plans");
    const pl = (s.plan ??= { ...DEFAULT_SETTINGS.plan });
    row("Skin", "Default look of every synthesis plan. A block's own skin: line, or the view panel, still wins.", (x) => { x.addDropdown((d) => d.addOptions({ auto: "Obsidian (follows the theme)", paper: "Paper", dark: "Night (dark)", blueprint: "Blueprint", chalk: "Chalkboard", print: "Print (black on white)" }).setValue(pl.skin).onChange(async (v) => { pl.skin = v; await save(); })); });
    row("Arrows", "", (x) => { x.addDropdown((d) => d.addOptions({ curved: "Curved", elbow: "Elbow", straight: "Straight" }).setValue(pl.edges).onChange(async (v) => { pl.edges = v; await save(); })); });
    row("Direction", "", (x) => { x.addDropdown((d) => d.addOptions({ LR: "Left → right", TB: "Top ↓ down" }).setValue(pl.layout).onChange(async (v) => { pl.layout = v; await save(); })); });
    row("Density", "", (x) => { x.addDropdown((d) => d.addOptions({ comfortable: "Roomy", compact: "Compact" }).setValue(pl.density).onChange(async (v) => { pl.density = v; await save(); })); });
    row("Formula text", "Smart: H2SO4, CH2Cl2 and Ph2S+ get sub/superscripts; labels such as P1 or 3a do not. ChemDraw: every number after a letter is a subscript. Off: as typed.", (x) => { x.addDropdown((d) => d.addOptions({ auto: "Smart (default)", on: "ChemDraw formula style", off: "Off" }).setValue(pl.formula).onChange(async (v) => { pl.formula = v; await save(); })); });
    head("Lab workspace");
    row("Your name", "Used for bookings, check-outs, order requests and protocol reviews.", (x) => { x.addText((t) => t.setValue(s.userName).onChange(async (v) => { s.userName = v.trim(); await save(); })); });
    for (const [id, label, def] of [["compounds", "Compounds folder", "Library"], ["inventory", "Inventory folder", "Inventory"], ["orders", "Orders folder", "Orders"], ["equipment", "Equipment folder", "Equipment"], ["protocols", "Protocols folder", "Protocols"], ["analytics", "Characterisation folder", "Characterization"]] as const)
      row(label, "Notes here (or with the matching tag) appear in the Lab workspace.", (x) => { x.addText((t) => t.setPlaceholder(def).setValue(s.labFolders[id] ?? "").onChange(async (v) => { if (v.trim()) s.labFolders[id] = v.trim().replace(/\/$/, ""); else delete s.labFolders[id]; await save(); })); });
    row("Use list files as inventory", "A .csv, .xlsx or .dwar file in the inventory or compounds folder is shown there as one searchable list (text, structure, formula, mass) and offered while you type a reagent. The file is only read. Off: such files are ignored.", (x) => { x.addToggle((t) => t.setValue(s.stockLists).onChange(async (v) => { s.stockLists = v; await save(); })); });
    row("Tracked analyses", "Front-matter keys shown as columns on the Analytics page.", (x) => { x.addText((t) => t.setValue(s.charMetrics).onChange(async (v) => { s.charMetrics = v; await save(); })); });
    head("Feedback");
    row("Report a problem or suggestion", "Prepares a GitHub issue, or text to copy. Nothing is sent until you send it yourself.", (x) => { x.addButton((b) => b.setButtonText("Report…").onClick(() => openFeedback(this.plugin))); });
    head("Integrations (restart Obsidian to apply)");
    row("Canvas toolbar", "", (x) => { x.addToggle((t) => t.setValue(s.enableCanvasBridge).onChange(async (v) => { s.enableCanvasBridge = v; await save(); })); });
    row("Excalidraw toolbar", "", (x) => { x.addToggle((t) => t.setValue(s.enableExcalidrawBridge).onChange(async (v) => { s.enableExcalidrawBridge = v; await save(); })); });
    row("Open .mol / .chemedit files in the editor", "", (x) => { x.addToggle((t) => t.setValue(s.enableFileView).onChange(async (v) => { s.enableFileView = v; await save(); })); });
    row("Saving structure files", "When a .cdxml, .mol, .chemedit… file is open in a tab. Without autosave, edits are kept until you press Ctrl/⌘+S or the save button; the tab shows ● while there are unsaved changes.", (x) => { x.addDropdown((d) => d.addOptions({ auto: "Save every change automatically", notChemDraw: "Automatically, except ChemDraw files (.cdxml, .cdx): save those with Ctrl/⌘+S", manual: "Only when I save (Ctrl/⌘+S)" }).setValue(s.fileSave ?? "notChemDraw").onChange(async (v) => { s.fileSave = v as ChemEditSettings["fileSave"]; await save(); })); });
    for (const g of groups) g.rows = g.rows.filter((r) => settingShown(this.plugin, r.name));
    return groups.filter((g) => g.rows.length);
  }

  /** After a switch that changes which settings there are. */
  private redraw() { const tab = this as unknown as { update?: () => void }; if (typeof tab.update === "function") tab.update(); else this.drawAll(); }

  /** Obsidian before 1.13. */
  display(): void { this.drawAll(); }

  private drawAll(): void {
    this.containerEl.empty();
    for (const g of this.groups()) {
      if (g.heading) new Setting(this.containerEl).setName(g.heading).setHeading();
      for (const r of g.rows) { const x = new Setting(this.containerEl).setName(r.name).setDesc(r.desc); r.draw?.(x); }
    }
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    return this.groups().map((g) => ({
      type: "group" as const, ...(g.heading ? { heading: t(g.heading) } : {}),
      items: g.rows.map((r) => (r.draw ? { name: t(r.name), desc: t(r.desc), render: r.draw } : { name: t(r.name), desc: t(r.desc) })),
    }));
  }
}
