// Checks that our own classes do not give a name to a field that the Obsidian class they extend already owns.
//
// Obsidian's Modal has `doc` and `win` as getters with no setter, so `private doc: ChemDoc` in a Modal
// subclass compiles, passes the type check, and then throws
//   "Cannot set property doc of #<Modal> which has only a getter"
// the first time the window is opened. Nothing else in the build catches that, so this does.
//
//   node tools/obsidian-clash.mjs src

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Members the Obsidian base classes define as a getter with no setter. Writing to one of these compiles,
 * passes the type check, and throws the first time the class is used. Plain writable members (Modal's
 * `contentEl`, PluginSettingTab's `plugin` …) are not listed: re-declaring those is the normal pattern.
 */
const GETTER_ONLY = ["doc", "win"];
const BASES = ["Modal", "SuggestModal", "FuzzySuggestModal", "ItemView", "TextFileView", "FileView", "View", "EditableFileView"];

const root = process.argv[2] || "src";
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith(".ts") || p.endsWith(".tsx")) files.push(p);
  }
})(root);

const problems = [];
for (const file of files) {
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  let base = null, depth = 0, className = "";
  lines.forEach((line, i) => {
    const start = /class\s+(\w+)\s+extends\s+(\w+)/.exec(line);
    if (start && !base) {
      className = start[1];
      base = BASES.includes(start[2]) ? start[2] : null;
      depth = 0;
    }
    if (!base) return;
    // a field of our own: "private x:", "readonly x =", "x: type =", or a constructor parameter property
    const decl = /(?:^|[(,\s])(?:private|public|protected|readonly)\s+(?:readonly\s+)?(\w+)\s*[?:=]/g;
    let m;
    while ((m = decl.exec(line))) {
      if (GETTER_ONLY.includes(m[1])) {
        problems.push(`${file}:${i + 1}  ${className} extends ${base} and declares "${m[1]}", which ${base} already owns.`);
      }
    }
    depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
    if (depth <= 0 && /\}/.test(line) && i > 0) base = null;
  });
}

if (problems.length) {
  console.error("obsidian-clash: a field hides something the Obsidian base class owns — rename it.\n");
  for (const p of problems) console.error("  " + p);
  console.error("\n  (Obsidian's Modal has doc/win as getters with no setter: assigning to them throws when the window opens.)");
  process.exit(1);
}
console.log(`obsidian-clash: ${files.length} files, no field hides a getter-only Obsidian member`);
