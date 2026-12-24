// Unsaved drawings: a copy is kept in Obsidian's local storage while you draw, so a crash, or a phone that closes
// Obsidian in the background, does not lose it. It stays on this device and is not part of the vault or of Sync.
import { App, FuzzySuggestModal, Notice } from "obsidian";
import type { ChemDoc } from "../chem/model";
import { docToNative } from "../chem/index";

export interface Draft {
  id: string; title: string; at: number;
  /** the drawing in ChemEdit's own format */
  data: string;
  /** still open in an editor when it was stored */
  open: boolean;
}
const KEY = "chemedit-universal-drafts", KEEP = 5, MAX = 600_000;
// public since Obsidian 1.8.7, there before that
type LocalStore = { loadLocalStorage?(k: string): unknown; saveLocalStorage?(k: string, v: unknown): void };

export function loadDrafts(app: App): Draft[] {
  try {
    const v = (app as unknown as LocalStore).loadLocalStorage?.(KEY);
    const l: unknown = typeof v === "string" ? JSON.parse(v) : v;
    return Array.isArray(l) ? (l as Draft[]).filter((d) => d && typeof d.data === "string" && typeof d.id === "string") : [];
  } catch { return []; }
}
function store(app: App, l: Draft[]) {
  l = l.slice(0, KEEP);
  // storage is shared with Obsidian: the oldest copies go first
  while (l.length > 1 && l.reduce((s, d) => s + d.data.length, 0) > MAX) l.pop();
  try { (app as unknown as LocalStore).saveLocalStorage?.(KEY, l.length ? JSON.stringify(l) : null); } catch { /* storage full: drawing goes on without a copy */ }
}
export function dropDraft(app: App, id: string) { const l = loadDrafts(app); if (l.some((d) => d.id === id)) store(app, l.filter((d) => d.id !== id)); }

/** Keeps the copy of one open editor. */
export class DraftKeeper {
  private id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  private timer: number | null = null;
  private doc: (() => ChemDoc) | null = null;
  constructor(private app: App, private title: () => string) {}
  /** The drawing changed: store it once drawing pauses for a moment. */
  touch(doc: () => ChemDoc) {
    this.doc = doc;
    this.timer ??= window.setTimeout(() => this.write(true), 1200);
  }
  private write(open: boolean) {
    if (this.timer !== null) { window.clearTimeout(this.timer); this.timer = null; }
    if (!this.doc) return;
    let data = "";
    try { const d = this.doc(); if (d.atoms.length || d.arrows.length || d.texts.length) data = docToNative(d); } catch { return; }
    const rest = loadDrafts(this.app).filter((d) => d.id !== this.id);
    store(this.app, data && data.length <= MAX ? [{ id: this.id, title: this.title(), at: Date.now(), data, open }, ...rest] : rest);
  }
  /** Store what is there now and let go of the editor (its drawing is about to be saved). */
  flush() {
    if (!this.doc) return;
    this.write(true);
    const d = loadDrafts(this.app).find((x) => x.id === this.id);
    this.kept = !!d;
    this.doc = null;
  }
  private kept = false;
  /** Saved: the copy is not needed. */
  saved() {
    if (this.timer !== null) { window.clearTimeout(this.timer); this.timer = null; }
    if (this.doc || this.kept) dropDraft(this.app, this.id);
    this.doc = null; this.kept = false;
  }
  /** Closed without saving: true when a copy was kept. */
  closed(): boolean {
    if (this.doc) { this.write(false); this.doc = null; }
    else if (this.kept) store(this.app, loadDrafts(this.app).map((d) => (d.id === this.id ? { ...d, open: false } : d)));
    else return false;
    return loadDrafts(this.app).some((d) => d.id === this.id);
  }
}

/** Say it once when Obsidian was closed or crashed with an unsaved drawing open. */
export function announceDrafts(app: App) {
  const l = loadDrafts(app);
  if (!l.some((d) => d.open)) return;
  store(app, l.map((d) => ({ ...d, open: false })));
  new Notice("ChemEdit kept an unsaved drawing. Run the command “Recover an unsaved drawing” to get it back.", 12000);
}

export class DraftPicker extends FuzzySuggestModal<Draft> {
  constructor(app: App, private drafts: Draft[], private pick: (d: Draft) => void) { super(app); this.setPlaceholder("Which unsaved drawing?"); }
  getItems() { return this.drafts; }
  getItemText(d: Draft) { return `${d.title}, ${new Date(d.at).toLocaleString()}`; }
  onChooseItem(d: Draft) { this.pick(d); }
}
