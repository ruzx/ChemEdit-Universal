# ChemEdit Universal — v1.1.5

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.PENDING.svg)](https://doi.org/10.5281/zenodo.PENDING)
[![Release](https://img.shields.io/github/v/release/ruzx/ChemEdit-Universal)](https://github.com/ruzx/ChemEdit-Universal/releases)

A lightweight chemical structure editor and lab workspace for Obsidian with **zero runtime dependencies**. No Ketcher, no OpenChemLib, no iframes, no WASM. Works on desktop and on Obsidian Mobile (iOS/Android).

| | ChemEdit 1.x (Ketcher) | ChemEdit Universal |
|---|---|---|
| Plugin bundle | many MB (Ketcher + OCL) | **~0.7 MB** `main.js` + ~110 KB `styles.css` |
| Editor start-up | iframe boot, seconds | instant (plain DOM + SVG) |
| Mobile | desktop only | works on mobile (pointer events) |

Everything is written from scratch in TypeScript: SMILES/Molfile I/O, aromatic kekulisation, ring perception, 2D layout, stereo, rendering and the editor.

Mobile demo:

<video src="https://github.com/user-attachments/assets/e810be8b-b324-4d93-9a61-4728afdf9706" controls width="800"></video>

Editor:

<img width="1566" height="1043" alt="ChemEdit Universal structure editor" src="https://github.com/user-attachments/assets/9bba3978-1e72-4c6f-9de2-f0877989ff5f" />

Lab status board:

![Lab status board: one column per experiment status, project cards and a to-do list](docs/img/status-board.png)

## Install

- **Community plugins** (once listed): Settings → Community plugins → Browse → "ChemEdit Universal".
- **Manually**: download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/ruzx/ChemEdit-Universal/releases/latest) into `<vault>/.obsidian/plugins/chemedit-universal/`, then enable the plugin.

## Building and releasing

```bash
npm ci          # exactly the versions in package-lock.json
npm run build   # type check + bundle → main.js, styles.css
npm test        # engine tests
```

Releases are built by GitHub Actions (`.github/workflows/release.yml`). Set the same version in `manifest.json`, `package.json` and `CITATION.cff`, then push a tag with that version and no "v" (for example `1.11.0`). The workflow builds and tests the plugin, attaches `main.js`, `manifest.json` and `styles.css` to a **draft** release, and publishing that draft makes Zenodo archive it with a DOI.

## Citing

If you use ChemEdit Universal in your work, please cite it (see [CITATION.cff](CITATION.cff), or "Cite this repository" on GitHub). Each release is archived on Zenodo with its own DOI.

---

## What's new in 1.1.5

Fixes from the Obsidian plugin review: shorter manifest description, no regex lookbehind (works on iOS before 16.4), Obsidian modals instead of browser `prompt`/`confirm`, and code-quality cleanups. No change in features.

## What's new in 1.1.4 — search the whole lab, optimisation history

- **Search the whole Lab** (Lab → Overview): one box finds experiments, compounds, inventory, orders, equipment, protocols and characterisation records. Type a name, code, CAS number or any words from the note; a **SMILES** (substructure, or exact structure); a **molecular formula** in any order (`C9H8O4`); or a **mass** (`180.16` matches MW or exact mass, `mw 180` ± 0.5). **Draw structure** searches by a drawing. Results are grouped by type, with the structure and why each one matched.
- **What ChemEdit can do** (Lab → Overview): all the tools in one panel — draw a structure and see its formula, MW and exact mass (then copy the SMILES, find it in the lab or start an experiment with it), new drawing file, chem context pane, experiments from drawings or photos, status board, SI draft, inbox, compounds and stock, characterisation, gallery, synthesis map, calculators and the HTE plate screen.
- **Optimisation history** under each experiment: every attempt at the same step (same starting material → same product) with date, yield, scale, solvent, temperature, time and status, best yield first. Shown only when there is more than one attempt.
- **n (mmol) is editable** in the reagent table (double-click, or tap on mobile). On the limiting reagent it sets the scale; on any other reagent it sets its equivalents.

## Unreleased — context pane, saved views, sized embeds (2026-12-19)

- **Chem context** (command "Open chem context", ribbon icon): a right side pane that follows the open experiment or compound note, or a step picked in the route map. Structure with formula and mass; whether the compound is in the inventory or compound library (location, amount); **This step**: what the starting material was made from, what this product goes on to make, and the other attempts at the same step with their yields; look-up links (PubChem by default, your own under Settings → "Context panel: look-up links", with `{{smiles}}`, `{{name}}`, `{{inchikey}}`); open the note, show it on the route map, or repeat the experiment. Nothing is sent until you click a link.
- **Saved views** (Lab → Experiments → Views ▾): status, project, minimum yield, search, and colour by yield. A block can use one: ` ```eln-gallery ` with `view: Good yields`.
- **Sized embeds**: `![[EXP-012_1H.jdx|500x240]]`, `|400` (width only), `|x200` (height only); `chem-attach` blocks take `size:`, `width:`, `height:`. Works for spectra, tables and structure files.

## Unreleased — simple HTE plate screen, Supporting Information draft (2026-12-18)

- **HTE planner, simplified**: a screen is now four steps on one page — what varies down the plate and across it, what goes in every well (reagents, scale, volume, solvent, temperature, time), the plate itself with the yields, and the dispense list for the whole plate. Yields can be pasted as a block from Excel; wells colour by yield and the best condition is named. New screens start empty, with no example to clear out.
- The old planner stays as **Advanced planner** (prep step, stock-solution details, timepoints, main effects, Bayesian next batch), with **← Simple plate view** to go back. Both read and write the same ` ```chem-calc ` block.
- **Supporting information draft** (command, and the **SI draft** button on a Lab project card): collects the completed experiments of a project into `SI/SI <project> <date>.md` — general information placeholder, overview table, then one section per product with the structure, the procedure as prose, the isolated yield line, the characterisation data and the spectra files. Gaps are marked `[ ]`, so check every number before you submit it.

## Unreleased — experiment folders, status board, attachments, inbox (2026-12-18)

- **One folder per experiment** (Settings → ELN): new experiments become `ELN/EXP-001/EXP-001.md`, a folder note as the Folder Notes plugin expects. Photos, TLC images and attachments of that experiment are saved in its folder. **Move existing…** moves older experiments into folders together with the files only they use (Obsidian keeps every link right). Off by default.
- **Status board** (Lab → Status board, or a ` ```eln-board ` block): one column per status, drag a card or click its status to change it; project cards with progress bar, best yield and a Route map button; a to-do list (completed without a yield, in progress but unchanged for a week, planned two weeks ago).
- **Attachments** (lab-book **Attach** button): any file is kept with the experiment. JCAMP-DX spectra show as a zoomable plot (Copy XY for Excel), `.xlsx`/`.csv` as a table with sheet tabs (Copy table pastes into Excel as cells, Open starts Excel), PDFs inline. Written as ` ```chem-attach ` blocks; `![[x.jdx]]` / `![[x.xlsx]]` embeds also show in reading view.
- **Annotate images**: right-click an image → "Annotate a copy": arrows, circles, boxes, pen, text and numbered spots (1, 2, 3 …). Saves `NAME-annotated.png` next to the original and puts it under the original in the note.
- **Inbox** (`ELN/Inbox`): a file whose name holds an experiment code (`EXP-012_1H.jdx`, `IMG EXP-012.jpg`) is moved into that experiment and shown in its note, as soon as it arrives. Point an NMR/HPLC export or phone upload folder at it. Notes and files without a code stay. Command: "File the ELN inbox now".
- **Photo to experiment** command: pick the experiment (in-progress ones first), then the usual photo dialog.

## Unreleased — ChemDraw-style CDXML display

Opening a `.cdxml` file (or a ` ```cdxml ` block) now draws it much closer to how ChemDraw shows it. Faithful CDXML saving from 1.11.0 still applies on top: untouched objects are written back exactly as ChemDraw wrote them.
- **Document style** is read from the file (bond length, line width, bold width, hash spacing, bond spacing, margin, label and caption size, fonts), so ACS 1996 and ChemDraw's "New Document" style keep their own proportions.
- **Colours** from the colour table on labels, bonds, text, arrows and shapes. Black follows the theme ink, so dark mode still works. Heteroatoms are no longer auto-coloured in ChemDraw files.
- **Atom labels** as ChemDraw placed them: labelled carbons (CH₃) stay visible, right-justified labels (HO, H₃N⁺, MeO) keep the H or group on the left, nickname text is never re-ordered.
- **Bond styles**: bold, dashed, hashed, dotted, hollow wedge, dative and hydrogen bonds, plus the second line of a double bond (`Display2`). `DoublePosition` Left/Right is read the right way round. Inner ring lines end on the angle bisector as in ChemDraw.
- **Text** keeps its runs: sub/superscripts, bold, italic, formula style, size, font, colour, multi-line, and left/centre/right justification.
- **Checked against 111 ChemDraw exports**: stale `LineStarts` left from earlier edits are ignored, rotated text (`RotationAngle`), oxidation states on atom labels (Coᴵᴵᴵ), polymer bracket labels (n, m, x) without the hidden usage tag, single-bracket direction, bond `highlightColor` bands, aromatic bonds with a dashed second line, and pictures pasted into ChemDraw (the bitmap inside the embedded metafile).
- **Arrows**: curved (arc) arrows, half heads, hollow and open heads, ChemDraw head sizes, bold/dashed shafts, crossed (no-go) arrows.
- **Shapes**: brackets (round, square, curly), rectangles (round-edge, dashed, shadow, shaded), ovals and circles, plain lines, and charge/radical symbols. Shapes now count as tracked objects for faithful saving.
- When an edited object is rewritten, it keeps its bond styles and colours (using the file's own colour table).
- **ChemDraw highlights**: coloured ring fills (ColoredMolecularArea, drawn behind everything and stopping at atom labels), highlight boxes behind labels (`highlightColor`), solid filled boxes with their corner radius, filled-orbital dots, and "⚫" dot labels drawn as real dots in their colour. All are kept when saving.
- Text with **mixed colours** keeps each run's colour (black conditions with a blue electrochemistry line), bold group labels (**Ph**, **Me**) stay bold, right-attached group labels read as ChemDraw shows them (CF₃ → F₃C, CO₂Me → MeO₂C), and a formula count in its own run is a subscript (Cl₂).
- **Text layout as ChemDraw lays it out**: line breaks from `LineStarts` (including lines ChemDraw wrapped itself), "variable" line height (tighter lines, blank lines take no room), runs without a colour drawn black, H drawn under or over its atom (`LabelAlignment` Below/Above), query "*" tags next to atoms, and filled ovals painted behind structures in ChemDraw's drawing order.
- See `docs/ChemDraw-CDXML-notes.md` for how ChemDraw's format produces these looks.
- **Double-click selects a structure** in the editor (select tool), as in ChemDraw. To relabel an atom, double-click it with the text tool, press Q over it, or use its right-click menu.
- **Saving structure files** setting: save every change automatically (default), ask only for ChemDraw files (.cdxml, .cdx), or save only on Ctrl/⌘+S. Without autosave, the tab shows ● while there are unsaved changes, and there is a save button plus the "Save structure file" command.
- Per-object ChemDraw style: bond spacing and line width set on a bond, fragment or group (not only the document) are now used.
- Fixed: expanding an abbreviation (OMe, CO2Et…) could throw the extra atoms far away from the structure, for example when saving an edited CDXML or exporting a Molfile.

## What's new in 1.11.0 — standalone desktop app and faithful CDXML

- **ChemEdit desktop** (`app/`) is a standalone ~4 MB app for Windows, macOS and Linux, using the same editor as this plugin. It opens `.cdxml`, `.cdx`, `.mol`, `.sdf`, `.rxn` and `.ket` files by double-click, drag and drop, the command line, or Open, and saves back with Ctrl+S. Builds for all three systems (including a portable Windows `.exe`) come from the **Desktop app** workflow on GitHub Actions. See [app/README.md](app/README.md).
- **Faithful CDXML saving** (desktop app *and* plugin). When a drawing came from a ChemDraw `.cdxml`, saving it as CDXML writes these back exactly as ChemDraw wrote them:
  - the header (document settings, fonts, colours, page);
  - every object you did not touch: styled text, nicknames, coloured labels, rectangles, brackets, curves, images.

  Only edited or new structures, texts and arrows are rewritten, at their original position and scale.

## What's new in 1.10.0

### Cleaner, more professional maps
- **One slim header:** the title (only if you set one) and a few icons that fade in on hover: edit, view, tab, export.
- **Edit mode:**
  - a **floating tool palette** on the left: idea, structure, experiment, paste, group, auto-layout, shortcuts;
  - a **floating selection bar** at the top, icons with tooltips (status, priority and so on light up when set);
  - right-click for the same actions in words.
- **Zoom control** in the bottom-right corner (−, %, +, fit). The old full-width toolbars and the hint line are gone; **?** in the palette lists the shortcuts.

### Behaves like a drawing program
- **Selection:** drag on empty space to draw a selection box, as in ChemDraw; Shift-click adds to it. Arrow keys nudge (Shift = bigger steps).
- **Ctrl/⌘ + A / C / X / V / D:** select all, copy, cut, paste, duplicate.
  - Copied pieces paste into **any other map**, and into notes as valid plan text.
  - A structure that already exists on the target map is linked to, not duplicated or moved.
- **Scrolling:**
  - **In a note**, the wheel scrolls the note; Ctrl/⌘ + wheel (or a pinch) zooms the map.
  - **In edit mode or a tab**, the wheel scrolls the canvas (Shift + wheel scrolls sideways). Pan with Space-drag, middle-drag or right-drag.

### Formula text
- **Smart (default):** H2SO4, CH2Cl2 and Ph2S+ get sub/superscripts, but lone labels such as **P1**, **C3** or **3a** no longer turn into P₁. Real molecules (O2, N2, N3…) still do. Charges after a formula are superscripted, and bracketed formulas such as (CD3)2S+ are understood.
- **`formula: on`:** ChemDraw "Formula" style, where every number after a letter is a subscript.
- **`formula: off`:** text exactly as typed.
- Set it per map in the view panel, or for every map in Settings.

### Better auto-layout
- Arrows that skip columns reserve a slot in each column they cross and are routed around the nodes in between, instead of running through them.
- A final pass pushes apart any boxes that still touch (big images, long labels, notes).

### Settings → Synthesis plans
- Default **skin** (e.g. Night for every map), arrows, direction, density and formula style. A block's own options, and the view panel, still win.

### Fixes
- The stylesheet check no longer depends on the version in `manifest.json` (it warned wrongly in repos with their own numbering). It now compares a fingerprint the build writes into both `main.js` and `styles.css`.
- Map elements are created in the map's own window, for pop-out windows.

## What's new in 1.9.0

### Synthesis plan in its own tab
- ⤢ now opens the map as a real Obsidian tab, at full size; Ctrl/Cmd-click opens it in a new window. The 1.8 pop-up could collapse to just its header.
- Edits are written straight into the note. The block is found by its position among the note's synthesis-plan blocks, so editing text above it doesn't break the link.
- Changes made to the note elsewhere show up in the tab. Closing the tab hands your view settings back to the block in the note.
- The viewport is sized by measuring the tab, so it works even without the stylesheet.

### Idea board (Scapple / OneNote style)
- **Typing on the map:**
  - **Double-click empty space** to type an idea where you clicked. Enter saves, Shift+Enter adds a line, Esc cancels.
  - **Tab** adds a connected idea next to the selected one.
  - **Enter** or a double-click edits a label in place.
- **Multi-selection:** Shift-click, or Shift-drag a marquee. Drag one node to move them all, then apply Style, Status, Group, Align left/top, Row/Column or Delete to the whole selection.
- **Node styles:** sticky note, box, plain text or bubble, in nine colours (`{shape: note, color: pink}`). Labels can span several lines (`<br>`).
- Placing the first node by hand pins every node where it is, so the board stops rearranging itself.

### Skins
- **Obsidian** (follows your theme), **Paper**, **Night** (dark), **Blueprint**, **Chalkboard** and **Print**. Pick one in the sliders panel, or write `skin: dark` in the block.
- A skin only recolours the map, so it works in light or dark Obsidian themes alike.

### ChemDraw and deuterium
- Deuterium survives pasting:
  - ChemDraw's `CD3` / `D3C` / `OCD3` / `ND2` labels are read as real deuterium atoms, whatever node type ChemDraw used;
  - Molfile `D` / `T` keep their isotope (they used to become ordinary H).
- D and T are drawn the ChemDraw way, folded into the label (`CD3`, `D3C`), not as separate ²H atoms.
- New command **Save clipboard for troubleshooting (ChemDraw paste)**. It saves every clipboard format ChemDraw provides into a vault folder, so a paste problem can be reproduced exactly.

### Stylesheet check
- If `styles.css` is missing or from another version than `main.js`, the plugin now says so at start-up. In 1.7–1.8 an old `styles.css` silently hid group frames, yield pills and the full-screen layout.
- The version marker is written into `styles.css` by the build.

## What's new in 1.8.0

### Synthesis plan: full screen, pictures and ChemDraw on the map
- **Full screen** (⤢ in the map header). The map fills the window and you edit it there. Changes are written straight into the note, so the note no longer scrolls or jumps. Esc or ⤡ returns to the note and keeps your view options.
- **Steadier in-place editing.** The block keeps its height while Obsidian rebuilds it after a save, so the note no longer collapses and jumps.
- **Embedded files as nodes:** `![[photo.png]]` and `![[scheme.cdxml]]`.
  - Structure files can be `.cdxml`, `.cdx`, `.mol`, `.ket`, `.rxn`, `.sdf`, `.cml`… and whole reaction schemes are drawn as they are.
  - Add a caption with `![[file|caption]]`.
  - Set the width with `{w: 320}` (or `![[photo.png|320]]`), or drag the corner handle in edit mode.
  - Right-click for **Open file**, **Edit structure file** and **Copy as CDXML**.
  - Embedded files are included in SVG, PNG and CDXML exports.
- **Paste, like OneNote.** In edit mode, press Ctrl/Cmd+V on the map or use the **Paste** button:
  - **ChemDraw:** one molecule becomes a structure node. A scheme becomes a `.cdxml` file next to the note, embedded on the map.
  - **Molfile, SMILES, CDXML or KET text:** a structure node.
  - **Images** (screenshots, TLC photos): saved as attachments and embedded.
  - **Other text:** a label.

  Pasted items appear in the middle of the view. You can also drop image and structure files onto the map.
- **Fixes:**
  - Arrowheads were missing in some views: the hidden copy of a map that Obsidian keeps took its markers. Each map now has its own.
  - Reagent structures drawn over arrows sat in the wrong place; they are now drawn inside the map's SVG.
  - Yield pills and arrows bring their own colours, so they look right even if the theme's CSS is missing.
  - Long labels wrap instead of being cut off.

### ChemDraw everywhere
- **Binary CDX reader.** ChemDraw's native clipboard and file format: atoms, bonds, wedges, charges, isotopes, abbreviations, text, plus signs and arrows (including equilibrium, retrosynthetic and "no-go").
- On the desktop app, the clipboard is read through Electron, which exposes ChemDraw's own formats ("ChemDraw Interchange Format", MDLCT) that a normal web page cannot see.
- **Structure editor:** Ctrl/Cmd+V of a ChemDraw drawing pastes it onto the canvas.
- **New command: Paste structure from clipboard (ChemDraw, Molfile, SMILES)**, also in the editor's right-click menu. One molecule becomes a ```` ```smiles ```` block; a scheme becomes a ```` ```cdxml ```` block.
- **New note blocks:** ```` ```cdxml ```` (ChemDraw) and ```` ```ket ```` (Ketcher) render like ```` ```smiles ````. When edited they are saved in their own format. Every structure block has **Copy as CDXML** and can be converted to CDXML or KET.
- If nothing can be pasted, the notice lists the clipboard formats it found, which helps diagnose a ChemDraw version that uses different names.

## What's new in 1.7.0 — synthesis plans as real roadmaps

### New syntax (all optional; older blocks render unchanged)

| Feature | Write | Shows |
|---|---|---|
| **Groups / swimlanes** | `group P1 "Substitution core" { … }` (inside: `color: teal`, `collapsed: yes`) | a coloured frame with a title, member count and a status bar; click the header to collapse it into one card |
| **Status, priority, tags on any node** | `SMILES\|caption {status: done, prio: A, tag: scope}` | coloured outline or fill, a status chip and a priority badge. Statuses: idea, planned, running, done, failed, on hold (ELN wording such as Completed or Workup is understood) |
| **Failed arrow** | `A -x> B` · `A -[cond]x> B` | red arrow with a cross: "tried, failed" |
| **Equilibrium** | `A <=> B` · `A ⇌ B` · `A <-[cond]-> B` | double half-arrows |
| **Retrosynthetic** | `A ==> B` · `A -[cond]=> B` | open double arrow ⇒ |
| **Fan-out** | `A -[cond]-> {B, C, D}` (also `{A, B} -> C`) | scope or nucleophile screens in one line; the shared conditions are drawn once |
| **Yield badge** | `-[cond @47%]->` | a green pill on the arrow (red on a failed arrow); any text works, e.g. `@>95:5 dr` |
| **Structures on arrows** | `-[smiles:CCN(CC)CC + DCM, rt]->` | reagents drawn above the arrow, like ChemDraw; several `smiles:` are allowed, and bracket atoms such as `[Na+]` are fine |
| **Notes** | `note: [[EXP-7]] "why this route"` or `{note: "…"}` | a note icon with a tooltip, or the text under the node |
| **Layout and columns** | `layout: TB` · `rank: prio` (also `status`, `group`, or any attribute such as `columns: day`) | left-to-right or top-down flow; columns by priority, status, day… |
| **Legend** | `legend: on` | explains arrow kinds and status colours, in the map and in SVG/PNG/CDXML exports |
| **Filter** | `filter: prio=P1` · `status!=failed; tag=scope` | shows one tier or topic of a large roadmap |
| Other view options | `edges: elbow` (or `straight`) · `density: compact` · `structures: off` · `notes: show` · `minimap: on` | |

### View options, mind-map style (⚙ sliders button)
- One panel for direction (→ / ↓), columns (flow, priority, status, group, any attribute), arrow style (curved, elbow with a shared trunk for branches, straight), density, and toggles for structures, notes, legend and minimap.
- **Filter chips** by status, priority, group and tag, or type an expression.
- **Collapse all** and **Expand all** groups.
- **Focus on this route** (node menu): the node, its ancestors and its descendants stay sharp and the rest fades. Active filters, focus and collapsed groups show as removable chips above the map.
- **Minimap** for big maps: click or drag to navigate.
- View changes last for the session. **Save as default** writes them into the block.

### Reaction SMILES
- Node menu:
  - **Copy step as reaction SMILES**: all inputs `>` arrow reagents `>` product, e.g. `CCBr>[Na+].[S-]c1ccccc1>CCSc1ccccc1`.
  - **Copy route to here**: one reaction per line, in synthetic order.
  - Copy the route as a table (step ⇥ conditions ⇥ reaction SMILES).
  - Copy the route as one chain `A>>B>>C`, when the route is linear.
- Right-click an arrow: copy that step, its conditions, or a reagent. Right-click a group header: copy all steps in the group.
- Export menu: **Copy all steps as reaction SMILES**.
- Failed arrows are skipped. Experiment cards use their product SMILES.

### Editing
- A selected arrow gets a kind switch (→ ⇢ ↛ ⇌ ⇒) and buttons for **Yield**, **Reagent structure** (draw it), **Clear reagents** and **Copy reaction SMILES**.
- A selected node gets **Status**, **Priority**, **Note**, **Group** (choose a group, create one, or remove the node from its group) and **Attributes**, which edits the raw `{…}` text.
- **Group** button: makes a new group from the selected node. Drag a node into a frame to move it into that group, or out of the frame to remove it. Clicking a group header gives rename, colour, "collapsed by default" and ungroup.
- Everything round-trips through the text. Groups are written as `group … { }` blocks, fan-outs stay on one line, and attributes are written at a node's first mention.

### Exports
- SVG, PNG and ChemDraw CDXML now include group frames, rank columns, the legend, priority badges, yield pills and reagent structures.
- In CDXML, failed arrows use ChemDraw's crossed "no-go" arrow, equilibria use half-headed double arrows, and retrosynthetic steps use hollow arrows.

## What's new in 1.6.1
- **Fixed (important):** in 1.6.0, saving from the synthesis-plan quick panel could corrupt the note's `eln` block. It cut the first letter off every line and doubled the line breaks, and **Duplicate** copied the corruption. The ELN block is now found line by line (it never crosses into neighbouring lines, and works with Windows line endings), and nothing is written back unless the block parses as an ELN block.
- Fixed: an empty `smiles:` value in an ELN block could swallow the next line when the block was read.
- New: **Synthesis plan showcase**, a vault folder with a guide note and five linked sample experiments covering every feature.

## What's new in 1.6.0

### Synthesis plan
- **Captions on structures:** write `SMILES|caption`, e.g. `OCCCc1ccccc1|3-phenylpropan-1-ol`. In edit mode, select a structure and use **Add caption**.
- **Formatting in labels, captions, arrow conditions and titles:**
  - tags: `<sub>`, `<sup>`, `<b>`, `<i>`;
  - shortcuts: `CH_2Cl_2`, `Fe^{3+}`;
  - automatic formula subscripts: H2SO4 → H₂SO₄, Cs2CO3, Pd(OAc)2, Et3N, NiBr2·glyme. "Step 2" and "4 h" are left alone.
- **Quick experiment panel.** Click an experiment card; double-click or Ctrl/Cmd-click still opens the note. The panel lets you:
  - change status, title and conditions;
  - type the isolated product mass and see the yield live, against the theoretical mass from the ELN stoichiometry;
  - **Save to note**, which writes the `eln` block and the front-matter status;
  - **Open** the note;
  - **Next step**, which creates a new experiment with this product as the starting material and draws the arrow;
  - **Duplicate**, which repeats the experiment with a new code, status Planned and results cleared, and places the copy in parallel on the map;
  - **NMR**, which copies a `chem-nmr` block.
- **Export (⤓):**
  - **ChemDraw .cdxml**, with every structure, label, condition (with sub/superscripts) and arrow;
  - **SVG**, **PNG**, or **Copy as PNG**, a clean black-on-white figure for slides and SI;
  - the structure list as name ⇥ SMILES.

### Note → ChemDraw
- **Export all structures in this note to ChemDraw (CDXML)**: a command, and an item in the file menu. It collects smiles/mol/chemedit blocks, ELN reaction schemes and embedded structure files into one captioned grid. Each structure is captioned with its block's `name:`, the ELN code and title, or the nearest heading.

## What's new in 1.5.2
- **Fixed:** the structure editor's toolbar icons were blank in 1.5.1. The icon SVGs had no namespace, so the new safe parser created the wrong element type. The parser now adds the namespace.
- **Code-quality pass for the Obsidian review** (cuts most of the ~1,000 warnings):
  - No explicit `any` remains. YAML, front matter and JSON are now typed (`unknown` with safe readers such as `str()`/`num()`). Interfaces now describe the native and KET formats, calculator data, the HTE matrix import, and the Canvas/Excalidraw internals.
  - Every promise is awaited or explicitly ignored with `void`. Callback types accept async functions.
  - Unnecessary type assertions and unused imports are removed. Elements are created with `createEl` or namespace-aware helpers. No `!important` in the CSS.
  - The plugin no longer uses the global `moment`; date stamps come from small local helpers.
  - The unused legacy matrix renderer has been removed.

## What's new in 1.5.1

### Visual editing of synthesis plans
Press **Edit** on any ```` ```synthesis-plan ```` block. Every change is written back into the block as plain text, so the text and the map always match.
- **Move:** drag a node. Positions are saved as `%% @Node x y` lines at the end of the block source. The map itself never shows these lines.
- **Connect:** drag a node's ● handle onto another node. Drop it on empty space instead to create a new connected node there.
- **Add:** **Label** (text, `[[note]]` or SMILES), **Structure** (draw it) or **Experiment** (pick a note; your ELN folder is listed first).
- **Select a node** (tap it) for: Rename, Edit/Draw structure, Link to note, Unpin position, Delete. Double-click also renames.
- **Select an arrow** (tap it) for: Add/Edit conditions label, Dashed (planned) ↔ Solid, Reverse, Delete.
- **Auto-layout** removes all saved positions. **Done** goes back to view mode.
- New syntax: `A -[conditions]..> B` is a dashed (planned) arrow with a label.

### Obsidian community review fixes
- The plugin no longer writes `innerHTML`, `outerHTML` or `insertAdjacentHTML` anywhere. Our own SVG is parsed with `DOMParser` (scripts and event attributes are removed), and rich text goes through a small allow-list.
- No inline `el.style.x = …`. It now uses CSS classes or `setCssStyles`, and the Canvas/Excalidraw toolbars are styled in `styles.css`.
- `minAppVersion` is now **1.7.2**, the version that introduced `revealLeaf`, `loadIfDeferred` and the other APIs the plugin uses.
- Settings headings use `Setting.setHeading()`. Removed: the `confirm()` call (replaced by a modal), the deprecated `unescape` and `setDynamicTooltip`, unused variables and imports, and redundant regex escapes.
- Uses `window.setTimeout` and `window.requestAnimationFrame` (works in pop-out windows). The CSS no longer uses `all: unset`.
- Release workflow `.github/workflows/release.yml` builds and **attests** `main.js`, `styles.css` and `manifest.json`. Dev dependencies are pinned to exact versions.

## Privacy & permissions
- **Network:** online access is used only when you ask for it:
  - name → structure lookup (OPSIN, PubChem), when "Online name lookup" is on;
  - "Find structure online";
  - "Search on PubChem".

  Nothing is sent automatically, and there is no telemetry.
- **Vault access:** the Lab, galleries and route maps list files in the folders you configure, to find structures, experiments and records. Notes are modified only by your own actions, such as saving a structure, an ELN edit, a status change or editing a plan.
- **Clipboard:** written only when you press a Copy button. The editor reads the clipboard only when you paste into it.

## What's new in 1.5.0

### New note blocks
Options can go in the block body or on the fence line, e.g. ```` ```chem-gallery path: Chem/To_prepare ````.

| Block | What it shows | Options |
|---|---|---|
| ```` ```chem-gallery ```` | Every structure file (.mol .sdf .cdxml .ket .cml .xyz .mol2 .smi .chemedit) and every smiles/mol/chemedit block in a folder. | `path`, `limit`, `kind` (e.g. `mol`), `search`, `title` |
| ```` ```eln-gallery ```` | Experiment cards: code, status badge, reaction scheme, yield and date. Has status and project filters. | `path`, `status`, `view: cards / table`, `limit`, `search`, `title` |
| ```` ```chem-db ```` | A Lab module inside a note: the table, filters, actions, CSV import and substructure search. | `type: inventory / compounds / orders / equipment / protocols / analytics / experiments / gallery`, `folder`, `view`, `status`, `search`, `title` |
| ```` ```synthesis-plan ```` | A free-form route mind map, with pan, zoom and pinch. | `path` (where `[[links]]` and bare names are looked up), `title`, `height` |
| ```` ```chem-nmr ```` | Predicted ¹H/¹³C NMR. See below. | `smiles` (or a molfile), `nucleus: 1H / 13C / both`, `mhz`, `solvent`, `range: 0-9`, `name` |

**Synthesis-plan syntax**
```
path: ELN
[[EXP-001]] -> [[EXP-002]] -> [[EXP-003]]
[[EXP-005]] -> [[EXP-002]]
C1=CC=CC=C1 -[HNO3, H2SO4]-> Intermediate Step -> [[EXP-005]]
Node A -> Node B
Node B -> Node A
Idea ..> [[EXP-009]]
```
How each item is drawn:
- `[[note]]` is an experiment card. It shows the product structure, status colour and yield, and is read from the note's `eln` block (or its `smiles` front matter). Click it to open the note; Ctrl/Cmd-click opens it in a new tab. If the note doesn't exist yet, clicking creates it.
- A SMILES string is drawn as a structure.
- Any other text is a label. If a note with that name exists in `path:`, the label becomes a link.
- `-[text]->` puts a label on the arrow. `..>` or `-->` draws a dashed (planned) arrow.
- Cycles are allowed and are drawn as purple loops.
- Repeating the same item reuses the same node. Separate routes are stacked.
- Hover a node to highlight its neighbours. Right-click for: copy SMILES, view in editor, NMR block, new experiment from it.

### NMR predictor (```` ```chem-nmr ````)
- Predicts ¹H and ¹³C shifts by additive increments (Pretsch, Grant–Paul, Pascual–Meier–Simon). The engine is ported from ChemSpec. Expect roughly ±0.2 ppm for ¹H and ±3–5 ppm for ¹³C.
- Simulates first-order multiplets (s, d, t, q, p, dd, dt…, m) as Lorentzian lines at 300–600 MHz. The solvent residual peak is marked.
- The spectrum is interactive:
  - Hovering a peak, a table row or an atom highlights the matching atoms and peaks in all three places.
  - Drag across the spectrum to zoom; double-click to reset.
  - The **#** button shows atom numbers.
- Peak labels have leader lines and integrals.
- Text output: the ACS line (“¹H NMR (400 MHz, CDCl₃) δ 7.21 (t, J = 8.0 Hz, 2H) …”) with **Copy** and **Insert below**. The ⋯ menu also offers a CSV peak list, a PNG copy and an SVG file.
- How to add it:
  - **ELN:** use the product ⋯ menu → **Predict NMR → Analytical Data**.
  - **Command:** **Insert NMR prediction** uses the selected SMILES, or lets you draw one.

### Other
- **Insert ChemEdit block…** (command palette and editor right-click) is a single searchable picker for every block type.
- The Lab engine was refactored into a reusable core, so every Lab page can be embedded in a note. The full Lab view is unchanged.
- **PNG export resolution** is now a setting: 2×, 4× (≈300 dpi, the default), 6× or 8×. It applies to the editor's Copy image / Save as PNG and to spectra.
- Addresses the 1.4.3 review on atlas.reshiki.com:
  - Built-in NMR predictor (previously this required nmrdb).
  - True SDF writer.
  - Theme-aware rendering, so dark mode works.
  - Configurable PNG DPI.
  - Mobile support, and a size of about 0.5 MB with no Ketcher.

## What's new in 1.4.1
- **HTE reaction scheme** (ELN style) at the top of every planner. It shows:
  - the reactant structures with eq and the limiting reagent;
  - an arrow labelled with the variables, the fixed reagents and the conditions (solvent, temperature, time, atmosphere, concentration);
  - the product with the best yield so far (tap it to draw);
  - a **variables strip** with one card per level (ligand structure, best yield, number of vials). Tap a card to highlight its vials on the plate.
- Plan: temperature, time, atmosphere, product name and SMILES (with Draw…). Prep reagents take a density and show µL.
- XEC template now uses **Mn powder + TMSCl** (TMSCl goes into the master mix just before dispensing).

## What's new in 1.4.0

### HTE planner
- **Templates** button:
  - *XEC — 6 Ni catalyst systems*: one variable, prep/master mix, control vial, 2 timepoints.
  - *XEC — round 2 (Bayesian)*: ligand × reductant × temperature × concentration.
  - *Ligand × reductant*.
  - *Empty*.
- **Catalyst systems**: a level can bundle several parts (e.g. NiBr₂·glyme + ligand, each with its own eq/MW). Shared parts get **one** shared stock solution, and the dispense table gets one column per role (Ni, ligand).
- **Set-up variables**: concentration (M), volume (µL), temperature and time. Concentration changes the per-vial volume and solvent top-up automatically.
- **Numeric variables in the Bayesian model** (smooth kernel on temperature, concentration, …), mixed with categorical ones.
- **Timepoints** (e.g. 4 h, 16 h): areas and yields per timepoint. The latest timepoint drives the heat map and the optimiser.
- **Plan checker**: concentration (< 0.1 M warning), missing reductant, prep capacity, solids < 1 mg, volume overflow, plus tips (control vial, replicate, internal standard, two timepoints).
- **Duplicate (replicate)** a well. **From inventory…** for fixed components and levels (name, SMILES, MW).
- “Inside prep” components (e.g. ArBr in the master mix) count for stoichiometry but are not dispensed separately.

### Lab
- **Import CSV** on Inventory / Compounds (KLARA / ChemInventory exports; `;` or `,`, decimal commas, `<br>` in names, ChemAxon SMILES extensions). Maps name, CAS, SMILES, MW, amount, room/storage, purity, lot, catalogue no., expiry and barcode, and skips barcodes already present. Flags solvate MWs for checking.
- **Find structure online (CAS/name)** for inventory items without SMILES.

### Gallery
- The loading indicator disappears once a structure is drawn (no more “always updating”).
- Previews hide explicit C–H hydrogens. Files with a BOM read correctly. Empty or unreadable files show “no preview”.

## What's new in 1.3.0

### Route map (redesigned)
- Each route has its own colour band, and separate routes are stacked rather than mixed. Steps are layout nodes, so labels never overlap, even where routes merge or branch.
- Step pills show a **yield ring** (best isolated yield) and the segment step ID (A1, A2, B1 …). Line **width ∝ yield**; colour/dash shows status (completed / in progress / planned / failed).
- Compound cards carry badges: **SM**, **★ target**, **in stock** (matched against your Inventory by structure).
- **Routes outline** on the left: target, number of steps, **longest linear sequence (LLS)** and **overall yield** of the best path. Each segment shows its cumulative yield. Tap to highlight.
- **Best route to any compound** (highest cumulative yield), with **Highlight on map**.
- Search box to find a compound or experiment code on the map; it fades the rest and pans to the match.
- Side panel: run list with yield bars, best and mean yield, *New run of this step*, *Next step from this compound*.

### Gallery
- No more freezes. Structures render progressively (≤ 10 ms per frame), are cached by file + modification time, and load 60 at a time with *Show more*. The vault scan yields to the UI. File formats come from the extension, and files over 400 kB are skipped.
- Auto-refresh no longer rebuilds the Gallery or route map on every vault change; use the refresh button.

### HTE planner (replaces “HTE reaction array”, old blocks convert automatically)
- **Plan:**
  - Scale per well, volume, solvent, overage, stock dispense volume, batch size.
  - **Prep step** (e.g. tosylate + 1.5 eq TBAI in DMA → alkyl iodide solution) showing its concentration and **how many wells it can feed**.
  - Fixed components (limiting, solid, from prep, added after = internal standard).
  - Variables with levels (eq, MW or SMILES, density, solid; `replaces:` for preformed catalysts).
- **Plate:**
  - Visual vials (4–12) or well plates (24/48/96), coloured by any variable, by yield (heat map) or by batch.
  - Tap a well to set its conditions, see its recipe and enter the result.
  - One-tap designs: **Smart first batch** (balanced, every level once), **Full factorial**, **Balanced N**, **One-at-a-time**, **Bayesian next N**.
- **Recipe:**
  - Prep instructions and stock solutions (what to weigh, total volume, concentration).
  - Per-well dispense table (µL / mg) with solvent top-up and weighing warnings (< 1 mg).
  - Order of addition. Copy to Excel or as lab-book Markdown.
- **Results & next:**
  - HPLC/GC areas with an internal standard → assay yield (response factor), or direct yields.
  - Results ranked as a heat map and **main effects** per variable.
  - **Bayesian optimisation**: a Gaussian process with a categorical main-effect + interaction kernel, expected improvement, and a batch built with the kriging-believer heuristic. Shows predicted yield ± σ; tap to add the next batch to the plate.
  - **One-hot CSV export** for EDBO / Python / ML.

## What's new in 1.2.1 (synthesis map)

- **Synthesis map** (now the *Route map*; Lab → *Synthesis map*, the **Map** button in any experiment, or a ` ```synthesis-map ` block), Phoenix-ELN style:
  - Routes are built automatically from your ELN. A step connects precursor → product, where the precursor is the limiting reactant, matched by structure (canonical SMILES) or by name. Several experiments of the same step become *runs*, and the label shows “≤ best %”.
  - To link steps manually (e.g. without structures), add `previous: [[EXP-012]]` to the eln block.
  - **Sequences view:** linear chains between branch points are shown as boxes: yellow = start, teal = branch/intermediate, orange = end. Below them is the selected sequence drawn as a reaction strip, with ← / → jumps to the connected sequences.
  - **Structure graph:** the full route map with branches and convergences.
  - Drag to pan, scroll or pinch to zoom, or pick Fit or 50–150 %. Filter by project.
  - **Side panel:** tap a step to see all runs (code, yield, mass, status; tap to open). Tap a compound to see where it is made and used. **Next step from this compound** and **New run of this step** create a pre-filled experiment with `previous:` set.
  - Code block options: `project:`, `focus: [[EXP]]`, `view: sequences|structures`, `height:`.
- **Next step** button in every experiment: creates the follow-up experiment with this product as limiting reactant (mmol from the isolated amount).
- **Inserting helpers**:
  - Every calculator has its own command (“Insert calculator: qNMR…”), so they also appear in the **/ slash menu**.
  - Right-click in a note → *Insert lab calculator…*, *Lab book: add step / TLC / photo*, *Insert synthesis map*.
  - **Calculator** button in the ELN lab-book bar.
- Fixes:
  - The Lab tab can be restored after restart. The view method was named `open`, which clashed with Obsidian's internal method.
  - The ribbon icon works when the Lab tab is still lazily loaded (“view.go is not a function”).

## What's new in 1.2.0 (lab workspace)

- **ChemEdit Lab**: one workspace with a sidebar. Open it from the flask ribbon icon or the “Open ChemEdit Lab” command. On mobile the sidebar turns into a tab bar.
  - **Overview**: greeting, KPI tiles (experiments in progress, completed this month, average yield, compounds, low stock, open orders) and a **Needs attention** list. That list flags low or expired stock, overdue maintenance, stale orders, overdue SOP reviews and experiments running more than 3 days. Also shows recent experiments with structures and quick actions.
  - **Experiments**: status chips with counts, project filter, search, table with reaction schemes or cards. Tap a status badge to change it.
  - **Compounds** (library), **Inventory**, **Orders**, **Equipment** and **Protocols** all work the same way:
    - Records are ordinary notes with front matter, found by folder *or* tag.
    - Add a record with a form; structure modules have “Draw…” and “From name” buttons.
    - Each page has status filters, alerts and one-tap actions: check out/return, mark low, reorder (creates an order), mark ordered/received → add to inventory, book/release/maintenance, approve or obsolete an SOP.
    - **Substructure search** on structure pages: draw a query and only matching compounds stay.
    - Copy any table to Excel.
  - **Analytics**: characterisation tracker (¹H/¹³C NMR, HRMS, IR, m.p. … configurable). Each cell is ✓, ✗ or a link to the spectrum; a readiness bar shows progress.
  - **Gallery**: every structure file and `smiles`/`mol`/`chemedit` block in the vault, rendered lazily, with a type filter.
  - **Calculators**: tap a card to insert it into the current note.
- **25 lab calculators** in one ` ```chem-calc ` block. Inputs are edited inline (touch-friendly), results update live, and only inputs are stored. Copy to Excel works on every calculator.
  - **Organic:** qNMR yield (standard purity), faradaic efficiency (+ F/mol), TON/TOF/loading, titration with replicates (mean ± RSD), column planner (ΔCV, silica amount, elution volume), green metrics (PMI, E-factor, AE), recrystallisation, solution preparation (SMILES → MW), dilution.
  - **Analytical:** calibration curve (R², LOD/LOQ, residuals, plot, unknowns), standard addition (with plot), serial dilutions, acid/base from concentrate, HPLC/GC method (gradient plot).
  - **Bio:** PCR master mix, buffer, cell seeding, NGS pooling, A280, oligo analyzer (Tm, MW, reverse complement, translation), ligation, protocol checklist.
  - **Polymer:** DP/Mn with CTA/initiator ratios and conversion, phr formulation.
  - **HTE:** screening matrix with master mix, yield heat-map, best hit and ML-ready CSV.
  - Legacy blocks ` ```organic-helper `, ` ```analytical-eln `, ` ```bio-eln `, ` ```polymer-eln ` and ` ```matrix-eln ` render with the new engine.
- **New formats**, opened in the editor as files and in “Open file”/“Save as”:
  - **CML** and **Mol2**: read/write.
  - **XYZ**: read/write. Bonds are perceived from covalent radii and bond orders from the hydrogen count, so aromatic rings come out right.
  - **PDB**: read; ligand/HETATM records and CONECT bond orders.
  - **SMILES/CSV lists**: parser for multi-structure files.
- ELN “+ Reagent” → **From library / inventory…** picks a compound with its CAS and lot.
- New settings: your name (for bookings, check-outs and reviews), folders for each lab module, tracked analyses.

## What's new in 1.1.0 (lab book)

- **Lab-book toolbar** under every `eln` block: Step, Observe, Time, TLC, Photo, Work-up, Column, Recryst., Analytics, Risks, Equipment, Electrolysis (electrochemistry experiments), Conclusion, and a status picker. Each button opens a touch-friendly chip builder and inserts template-formatted Markdown into the right section (MBook layout: General Remarks → Chemicals & Equipment → Experimental → Work-up/Purification → Analytical Data → Conclusion). Day headers `DD.MM.YYYY (ddd)` are added automatically, and step numbers continue across days.
- **Reagent phrases** are generated from the stoichiometry table, e.g. `TPPO (2.783 g, 10 mmol, 1.0 eq.)` or `n-BuLi solution (1.8 M, 11.11 mL, 20 mmol, 2.0 eq.)`. Experimental values are inserted as `<span class="ce-exp">…</span>` and shown in blue.
- **TLC from a photo**: take or choose a photo; the plate (the white region) is detected and perspective-corrected like a document scan. You can drag the corners, then drag the baseline and front lines. Spots are auto-detected; tap to add or remove them, and adjust the sensitivity slider. Lanes are labelled SM/Co/RM. Pick the eluent and stain from chips (`SiO₂, Cy:EA 5:1 or 17% EA`). The plugin saves an annotated PNG and inserts `TLC (SiO₂, Cy:EA 5:1 or 17% EA): Rf = 0.72 (product), 0.30 (SM); detection: UV 254 nm`.
- **Photo** button: the photo is downscaled to JPEG, saved to the media folder, and inserted with a time-stamped caption.
- **Column builder** (manual or automated, gradient with %, fraction table), **recrystallisation** sentence builder, **analytical data ✓/✗ table**.
- **Risk suggestions** from reagent names and structures (organolithiums, hydrides, Grignards, azides, oxidisers, acid chlorides, cyanide, peroxide formers…), with quench notes. These are reminders, not a risk assessment.
- **Electrochemistry**: F/mol → charge (C), time at a given current, current density j, electrodes, electrolyte, terminal voltage.
- **ELN dashboard** (flask ribbon icon, or the “Open ELN dashboard” command): search, status and project filters, stats (Ø yield), cards with product structures, or a table.
- New experiments use the MBook template (setting: lab book, electrochemistry, or the simple 1.x layout).
- New settings: photo & TLC folder, photo size, template type.
- Lint: no `!important`, no scrollbar CSS, theme fonts only. MIT LICENSE added.

## What's new in 2.1

- **ChemWindow-style interface**: one clean top toolbar with flyout palettes (red corner triangle; click an active tool again to open its palette), an element/label bar underneath, and a full-width canvas.
- **Right-click menus everywhere** (long-press on touch):
  - **Atom**: element, label, charge, hydrogens, isotope (D, ¹³C, ¹⁵N…), radical, attach group, expand abbreviation.
  - **Bond**: order, wedge/hash/wavy, reverse, double-bond position, fuse ring.
  - **Arrow**: type, reverse, add conditions.
  - **Selection**: cut/copy/copy as…, duplicate, flip, rotate, clean up, abbreviate/expand, analysis.
  - **Empty canvas**: paste, undo/redo, clean up, add from name, open file, export.
- **Cleaner SMILES**: canonical and aromatic (`CC(=O)Oc1ccccc1C(=O)O`, `c1cc[nH]c1`). The same molecule always gives the same string, whatever the drawing order. Every aromatic output is re-parsed and checked against the original composition. Kekulé output is still available (Export → Copy SMILES (Kekulé)).
- **Better layout**: substituents are flipped automatically to remove overlaps and crossings (fixes ortho-disubstituted benzenes like aspirin).
- **Abbreviations**: *Abbreviate groups* turns OAc, CO₂Me, CO₂Et, Boc, NHBoc, Cbz, Fmoc, Ts/OTs, Ms, Tf, TMS/TBS/TIPS/OTBS, NO₂, CF₃, OCF₃, tBu, Bz, Piv, Bpin, OBn, PMB, MOM, THP, N₃ and more into labels. Matching is exact (by canonical SMILES); stereo and formula are preserved, and *Expand* restores the atoms. There's also an optional setting to show notes abbreviated.
- **More file formats**: SDF (multi-record, with data fields; `.sdf` opens as a searchable gallery), RXN, ChemDraw **CDXML** (read and write), Ketcher **KET** (read and write, for files from ChemEdit 1.x), multi-line `.smi`. Images: copy as PNG (paste straight into Word/PowerPoint), SVG, and save as any format into your vault.
- **Analysis panel** (Σ button): formula, MW, exact mass, m/z for ions, HRMS adducts ([M+H]⁺, [M+Na]⁺, [M+K]⁺, [M+NH₄]⁺, [M−H]⁻, [M+HCOO]⁻, [2M+H]⁺), elemental analysis %, DBE, stereocentres (defined/total), H-bond donors/acceptors, rotatable bonds. Works for the whole drawing or the selection, and copies as text in journal style ("Anal. calcd for C₉H₈O₄: C, 60.00; H, 4.48.").
- **Templates palette**: 22 ring systems and motifs with live thumbnails (naphthalene, indole, purine, piperazine, morpholine, steroid, β-D-glucose…). Click to place, or click an atom to attach.
- **Mobile**: touch drawing, two-finger pinch/pan, long-press context menus, larger touch targets, and a compact layout on phones (the analysis panel becomes a bottom sheet).
- **Basic ELN**: see below.

---

## Upgrading from ChemEdit 1.x

> **Disable the old ChemEdit (Ketcher) plugin first.** Both plugins register ```` ```smiles ```` blocks. Your old settings file is not read (the settings are new).

For installing and building, see [Install](#install) and [Building and releasing](#building-and-releasing) at the top.

---

## Using it in notes

| Want | How |
|---|---|
| Draw a new structure | Hexagon ribbon icon, or **Insert chemical structure** (command palette / editor right-click) |
| Edit a structure | **Double-click** it (or the ✏️ hover button, or **Edit structure at cursor**) |
| SMILES block | ```` ```smiles ```` — portable, readable; layout is regenerated |
| Exact drawing (layout, arrows, text) | ```` ```chemedit ```` — lossless native JSON |
| Molfile block | ```` ```mol ```` / ```` ```molfile ```` |
| Inline structure | `$smiles=CCO` in text (reading view; prefix configurable) |
| Image file | **Insert chemical structure as SVG file**. The SVG carries the editable drawing inside `<metadata>`; double-click the embedded image to edit it |
| `.mol` `.rxn` `.cdxml` `.ket` `.chemedit` `.smi` files | Open in a full-tab editor; `![[file.mol]]` embeds render and are editable |
| `.sdf` files | Searchable gallery of records with data fields; double-click a record to edit it (fields are kept) |
| ELN | ```` ```eln ```` experiment blocks and ```` ```eln-list ```` index (see below) |
| Galleries, inventory, route plans, NMR | ```` ```chem-gallery ````, ```` ```eln-gallery ````, ```` ```chem-db ````, ```` ```synthesis-plan ````, ```` ```chem-nmr ```` (see 1.5.0) |
| Name → structure | Select “aspirin” or a SMILES string → **Convert selected SMILES / name to structure** (OPSIN → PubChem) |
| Canvas / Excalidraw | Ported toolbars from 1.x (draw, properties, copy SMILES, PubChem) |

Right-click any rendered structure for: copy SMILES / Molfile / SVG / formula & MW, save as SVG, search PubChem, convert block type.

A ```` ```smiles ```` block that gains free text while you edit is saved as a ```` ```chemedit ```` block automatically, because SMILES can't store text.

---

## ELN (electronic lab notebook)

Run **New experiment (ELN)**. Codes number automatically (EXP-001, EXP-002…). It creates a note with an ```` ```eln ```` block and sections for Aim, Procedure, Observations, TLC / Work-up, Characterization and Conclusion. **New experiment from a drawn reaction** fills in reactants and products from a scheme you draw. The block format is **the same as ChemEdit 1.x** (`code, project, status, solvent, temperature, duration, reactants[{name, smiles, eq, mass (mg), volume (mL), molarity, density, purity, is_limiting}], products[{name, smiles, mass_isolated (mg), yield}]`), so your existing experiments render unchanged.

The block shows:
- **Reaction scheme**, generated from the structures. Reagents and catalysts go above the arrow; solvent, temperature, time and atmosphere go below. Double-click to redraw it; changes go back into the table.
- **Stoichiometry**, computed from the limiting reagent's mass, volume (with density or molarity) or mmol, or `scale_mmol`. Each row gets n, m and V; catalysts show mol%, solvents give the reaction concentration, and purity corrections apply.
- **Products**: theoretical n and m, isolated mass → yield, plus atom economy.
- **Editing**: double-click any value to edit it (tap on mobile). Row ⋯ menus let you set the limiting reagent, change a role (reactant/reagent/catalyst/solvent), set purity, edit the structure or remove the row. **+ Reagent** adds by drawing, name lookup or SMILES; **+ Product** adds a product. **Copy table** gives Excel-ready TSV.
- **Characterization template** (product ⋯ menu) contains ¹H/¹³C NMR lines, **HRMS calcd for [M+H]⁺** and **Anal. calcd** with the numbers already filled in.
- **Status badge**: Planned / Running / Completed / Failed / On hold.

**Experiments index**: ```` ```eln-list ```` (or the command *Insert experiments index*) lists all experiments in the ELN folder, with product structure, yield, status and date. You can filter with `status: Completed`.

## Editor

**Tools (top toolbar, flyouts on ▾ tools):** select/move, eraser, single/double/triple, wedge/hash/wavy, chain (drag; live bond count), 3- to 8-membered rings, benzene, text, reaction plus, charges, arrows (reaction, equilibrium, retrosynthesis, resonance, dashed).
**Atoms (second bar):** C H N O S P F Cl Br I, full periodic table, and labels/abbreviations (Me, Et, iPr, tBu, Ph, Bn, OMe, OAc, Boc, Cbz, Fmoc, Ts, Ms, Tf, TBS, TIPS, Bpin, CO₂Me, NO₂, CF₃ and more, 90 in total). Abbreviations expand correctly for SMILES, Molfile, formula and MW, and flip when attached from the right (OMe → MeO).
**Also on the top bar:** undo/redo, clean-up (re-layout that keeps stereo), flip H/V, a ⋯ menu (abbreviate, expand, rotate 90°/180°, clear), zoom/fit, the import box (SMILES or a name), open file, export (copy/save in all formats, PNG), Σ analysis, and help.
**Status bar:** live formula, MW, exact mass and SMILES (click to copy). For reactions it shows the product.

Drawing behaves like ChemDraw. Click empty space for a new bond; click an atom to grow in the best free direction; drag for a direction (15° snap) or onto an atom to connect. Clicking a bond cycles its order or flips a wedge. Rings fuse on bonds (on the emptier side), go spiro on atoms, and show a ghost preview on hover. Benzene rings respect existing double bonds. Dropping an atom on another merges them. Over-valent atoms are flagged red.

### Keyboard (ChemDraw-style "hover + key")

| Hover an **atom** | Hover a **bond** | Nothing hovered (tools) |
|---|---|---|
| `C N O S P F H I`, `L`=Cl, `B`=Br: set element | `1 2 3`: order | `V`/`Esc` select · `E` erase |
| `1 2 3`: add bond (hotspot moves on, so type chains) | `W` wedge · `H` hash · `Y` wavy | `1 2 3` bonds · `W`/`H` wedge/hash |
| `+` / `-`: charge | `F`: flip wedge / double-bond side | `C` chain · `4`–`8` rings · `A` benzene |
| `4`–`8`, `A`: attach ring | `4`–`8`, `A`: fuse ring | `R` arrow · `T` text · `+`/`-` charges |
| `X`: label · `Del`: delete | `Del`: delete | `?` help |

Global: `Ctrl/Cmd+Z`, `Ctrl+Shift+Z`/`Ctrl+Y`, `Ctrl+A`, `Ctrl+C/X/V` (SMILES or Molfile text on the clipboard pastes as a structure), arrow keys nudge, wheel/pinch zoom, right/middle-drag or `Space`+drag pan, `Ctrl+0` fit, `Ctrl+Enter` save. Drag the round handle above a selection to rotate it (15° snap; hold Shift for free rotation). Double-click an atom to relabel it.

---

## Chemistry engine (`src/chem`)

- **SMILES**: full OpenSMILES syntax (brackets, isotopes, charges, H counts, atom maps, `%nn` ring closures, reactions `A>B>C`, CXSMILES suffix ignored). Aromatic input is kekulised by exact matching (pyrrole, indole, azulene and pyridinium all handled). Output is Kekulé SMILES.
- **Stereo**: tetrahedral `@`/`@@` and E/Z `/` `\`, both read and written. Layout places wedges to reproduce the input chirality and reflects substituents to honour E/Z. Drawn wedges become `@`/`@@`. Non-stereogenic centres (two identical groups) are skipped. Clean-up keeps stereo. Round trips are stable (cholesterol, penicillin, dienes are tested).
- **Molfile**: V2000 read/write (charges, isotopes, radicals, wedges, alias labels); V3000 read.
- **Layout**: SSSR ring perception; fused, spiro and bridged ring systems as regular polygons/arcs; zigzag chains; linear sp centres; reaction schemes (reactants + arrow + products, agents above the arrow).
- **Rendering**: SVG in ChemDraw *ACS Document 1996* proportions. Double bonds sit inside rings, labels clip bonds, H placement is smart (HO–, H₂N–, N–H above in indole, H₂O), and there are charges, wedges, hashes, wavy bonds, arrows and auto-subscripted captions (H₂SO₄). Ink is `currentColor`, so it follows light and dark themes; SVG files can use black.
- **Properties**: Hill formula, average MW, monoisotopic exact mass (isotope-aware), per-fragment or products-only.
- **Substructure search**: aromaticity-aware backtracking matcher.

## Architecture

```
src/chem/      engine (no DOM): elements, model, rings, smiles, molfile, formats (RXN/SDF/CDXML/KET), layout,
               stereo (incl. canonical ranks), abbrev, props, analysis, eln, index
src/render/    svg.ts — renderer
src/editor/    editor.ts (ChemEditor class, framework-free), menu.ts (context menus), icons.ts, editor.css
src/render/png.ts  SVG → PNG for clipboard/export
src/plugin/    Obsidian glue: main, modal, render (blocks/inline/embeds), fileview (editor + SDF gallery), eln,
               settings, api, svgmeta, names, bridges/
test/          engine.test.ts, harness.html (standalone editor), mock/ (Obsidian mock for smoke tests)
```

`ChemEditor` has no Obsidian dependency, so you can embed it anywhere:
`new ChemEditor(el, { initial: "CCO", onChange })` → `getSmiles()`, `getMolfile()`, `getNative()`, `getSVG()`.

## API and migrating the 1.x modules

`plugin.api` (also `window.ChemEditAPI`) keeps the 1.x shape, so the ELN, dashboards, pathways and so on can be ported back module by module:

```ts
api.openEditor(data, format, (data, isFile, format) => …)   // format: smiles | mol | svg | ket/chemedit
api.renderStructure(smiles, w, h)                          // → HTMLElement
api.ketcher.openEditor(…) / api.ketcher.convertFormat(data, "smiles"|"mol"|"svg"|"ket")
api.ketcher.getHeadless()   // Ketcher-like shim: setMolecule, getSmiles, getMolfile, getKet, generateImage
api.data.getProperties(s)   // { mw, formula, exactMass } — replaces ChemDataEngine/OCL
api.data.isSubstructureMatch(target, query)
api.data.molToSmiles(mol)
api.chem                    // the whole engine
```

The plugin also exposes `openKetcherModal`, `renderMoleculeToPreview`, `headlessKetcher`, `bootHeadlessKetcher`, `openKetcherForFile` and `properties()`. `extractDataFromSvg` and `embedDataInSvg` are exported from `main.ts`, as the 1.x bridges expect. When porting a module, replace `ChemDataEngine.*` / `calculateMwOffline` with `plugin.api.data.getProperties`.

## Known limitations (v2.0)

- Cage and highly bridged polycycles (cubane, morphine) lay out with some distortion. Fused, spiro and simple bridged systems are fine. **Clean** or manual moves fix most cases.
- Not yet: binary CDX, InChI/InChIKey, SMARTS/query atoms, brackets/polymers, 3D conformers (SMILES→3D), live-preview rendering of inline `$smiles=` (reading view only).
- CDXML import covers atoms, bonds, stereo, charges, isotopes, nicknames, text, arrows and plus signs. Exotic ChemDraw objects (shapes, orbitals, tables) are skipped.
- Canonical SMILES are consistent within ChemEdit but won't always match RDKit/PubChem character for character.

## License

MIT © Ruzal Sitdikov
