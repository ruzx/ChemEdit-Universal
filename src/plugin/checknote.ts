// "Check structures in this note": runs the drawing check on every structure of a note and lists what it finds.
import { App, Modal, TFile } from "obsidian";
import { checkDrawing, type Problem } from "../chem/check";
import { collectNoteStructures } from "./noteexport";
import { errMsg } from "../chem/util";

export interface Checked { name: string; line: number; problems: Problem[]; error?: string }

export async function checkNote(app: App, file: TFile): Promise<Checked[]> {
  const failed: Checked[] = [];
  const found = await collectNoteStructures(app, file, (name, line, e) => failed.push({ name, line, problems: [], error: `Could not be read: ${errMsg(e)}` }));
  return [...found.map((s): Checked => ({ name: s.caption || "Structure", line: s.line, problems: checkDrawing(s.doc) })), ...failed].sort((a, b) => a.line - b.line);
}

export class CheckModal extends Modal {
  constructor(app: App, private results: Checked[], private goTo?: (line: number) => void) { super(app); }
  onOpen() {
    const n = this.results.length, bad = this.results.filter((r) => r.problems.length || r.error);
    this.titleEl.setText("Check structures");
    this.contentEl.createEl("p", { text: !n ? "This note has no structures." : !bad.length ? `${n} structure${n === 1 ? "" : "s"} checked, nothing to report.` : `${bad.length} of ${n} structure${n === 1 ? "" : "s"} to look at.` });
    for (const r of bad) {
      const head = this.contentEl.createDiv({ cls: "ce-check-name", text: `${r.name} (line ${r.line + 1})` });
      if (this.goTo) { head.addClass("is-link"); head.onclick = () => { this.close(); this.goTo!(r.line); }; }
      const ul = this.contentEl.createEl("ul", { cls: "ce-check-list" });
      if (r.error) ul.createEl("li", { cls: "is-error", text: r.error });
      for (const p of r.problems) ul.createEl("li", { cls: p.level === "error" ? "is-error" : "", text: p.message });
    }
    this.contentEl.createEl("p", { cls: "ce-lab-muted", text: "Looks for too many bonds, forgotten wedges, unbalanced charges, unknown labels, overlaps and compound numbers. Red: wrong as drawn. The rest may be intended." });
  }
  onClose() { this.contentEl.empty(); }
}
