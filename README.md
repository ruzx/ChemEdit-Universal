# ChemEdit Universal

<!-- DOI badge: put the real number in place of PENDING, then remove this comment
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.PENDING.svg)](https://doi.org/10.5281/zenodo.PENDING)
-->
[![Release](https://img.shields.io/github/v/release/ruzx/ChemEdit-Universal)](https://github.com/ruzx/ChemEdit-Universal/releases)

**Bring chemistry to Obsidian: draw molecules and keep your lab notebook next to your notes. On the computer and on the phone, offline.**

[**Guide**](https://ruzx.github.io/chemedit-guide/universal/) · [Install](#install) · [Features](#features) · [Privacy](#privacy) · [Limits](#known-limitations) · [What is new](CHANGELOG.md) · [Questions](https://github.com/ruzx/ChemEdit-Universal/issues)

**New here? Take this version.** It is the simplest and fastest ChemEdit: about 2 MB, for computers and phones. Take [ChemEdit with Ketcher](https://github.com/ruzx/obsidian-chemedit) only if you need the Ketcher editor, for example for biological sequences.

**Your data stays with you.** ChemEdit collects no data: no account, no telemetry. It works offline, and your notes and structures stay in your vault. Only looking up a structure, name, CAS number or hazard symbol goes online, and [you can turn that off](#privacy).

[中文](https://ruzx.github.io/chemedit-guide/zh/) · [Español](https://ruzx.github.io/chemedit-guide/es/) · [日本語](https://ruzx.github.io/chemedit-guide/ja/) · [हिन्दी](https://ruzx.github.io/chemedit-guide/hi/)

![An experiment in ChemEdit Universal: scheme, reagent table and procedure](docs/img/store/pc-2-experiment.png)

## What it does

- **Draw** molecules and reactions with the mouse, a finger or the keyboard.
- **Write experiments.** The reagent table calculates masses, equivalents and yields.
- **Find structures.** Draw a fragment and search your notes, compounds and inventory.
- **Open ChemDraw files**, or paste from ChemDraw with `Ctrl/Cmd+V`.
- **Keep your data.** Everything is in plain Markdown notes in your own vault.

You need only a part of it? Most features can be turned off in the settings.

## Install

1. In Obsidian, open *Settings → Community plugins → Browse*.
2. Search for **ChemEdit Universal**, then press *Install* and *Enable*.
3. A start window opens: draw a structure, start an experiment or open the lab. Later, draw with the hexagon at the top right of a note.

No plugin icons on the left? Obsidian hides this bar in new vaults: turn on *Settings → Interface → Show ribbon*.

ChemEdit starts in *simple mode* with only the everyday commands and settings. Turn it off at the top of the settings to see everything.

Double-click a structure in a note to edit it. The [guide](https://ruzx.github.io/chemedit-guide/universal/) shows the rest step by step.

## Other versions

- [**ChemEdit**](https://github.com/ruzx/obsidian-chemedit): Obsidian plugin with the full Ketcher editor, for computers only; larger and slower to start. Use one of the two plugins, not both at once.
- [**Web app**](https://ruzx.github.io/chemedit/): try it in the browser, without Obsidian.
- [**Desktop app**](https://github.com/ruzx/chemedit/releases): opens structure files with a double-click.

---

# More details

[Features](#features) · [Open and transparent](#open-and-transparent) · [Privacy](#privacy) · [Known limitations](#known-limitations) · [File formats](#file-formats-and-trademarks) · [For developers](#for-developers) · [Citing](#citing) · [Thanks](#thanks) · [License](#license)

## Features

![Structure editor](docs/img/store/pc-1-editor.png)

### Drawing

- Bonds, rings, chains, stereo wedges, charges, abbreviations, arrows and text, with live formula and mass and a drawing check.
- Styles: ACS, RSC, Wiley, Thieme (Synthesis, Synlett), Adv. Synth. Catal., Helvetica and *Totally Synthetic*.
- Structures inside a sentence: `$smiles=CCO`, or the command *Insert structure in the line of text*. They are drawn in reading view.
- Files in a note, also with a size: `![[file.cdxml|400x300]]`.
- A chemistry toolbar in Canvas and Excalidraw, and 3D cards on the Canvas ([short guide](docs/canvas-3d.md)).
- Edits SMILES, Molfile, SDF, RXN, CDXML, KET, CML, Mol2, XYZ and PDB. Reads ChemDraw `.cdx`, DataWarrior `.dwar` and ChemDraw drawings inside Word, PowerPoint and Excel files. Exports SVG and PNG.

### 3D

![Morphine as a drawing and as a 3D model](docs/img/3d-flat-and-3d.png)

- Turn any structure in a note, or show it on the [Canvas](docs/canvas-3d.md) beside the drawing.
- Ball and stick, sticks, wire or space filling, in light and dark mode.
- The shape is calculated on your device with MMFF94, without internet and without another program.

![Caffeine, penicillin G and cholesterol in three 3D styles](docs/img/3d-looks.png)

![Artemisinin, cubane and caffeine in dark mode](docs/img/3d-dark.png)

### Lab notebook

- Reagents are suggested from your inventory and earlier experiments.
- A procedure in ACS style follows the table.
- Write the code, for example RS253, on a paper next to the flask or TLC plate: the photo goes to that experiment.
- Finished experiments are locked. A mark shows if a locked table was changed later.
- Automatic backups of all notes with a reagent table (turn them on in the settings).
- Final record: one PDF with the original files, a SHA-256 checksum and an optional time stamp.
- Spectra, attachments, Supporting Information draft and links to share an experiment.

### Lab and planning

- Inventory from one `.csv`, `.xlsx` or `.dwar` file, searched by substructure, similarity, SMARTS pattern, text, CAS number, formula or mass.
- 3D: turn any structure, find its lowest-energy shape (MMFF94) and save it as `.xyz`. Its own GFN2-xTB quantum chemistry gives better energies and free energies, also for metal complexes, without any other program; for a solvent it prepares the file and the command for the free program xtb.
- Status board, compounds, orders, equipment and protocols.
- Synthesis plans and route maps, 25 calculators plus your own, HTE plates and NMR prediction.
- Reaction optimisation on any table of experiments: what to run next, yield against cost, what mattered, and an honest check against picking at random.

![Inventory searched by structure](docs/img/store/pc-3-structure-search.png)

### Languages

English, 中文, Español, 日本語 and हिन्दी, including the structure editor. ChemEdit follows the language of Obsidian; notes and data are never translated. [Add or correct a language](src/i18n/README.md).

### On the phone

<video src="https://github.com/user-attachments/assets/e810be8b-b324-4d93-9a61-4728afdf9706" controls width="800"></video>

### Since when

- August 2026: structure editor.
- November 2026: lab notebook, structure search, Canvas and Excalidraw toolbar, synthesis maps, NMR prediction, HTE plates and calculators.
- December 2026: ChemDraw files and paste, procedure from the table, photos that file themselves, inventory from one file, lock and final record, five languages, calculation list and open export.

## Open and transparent

- **Every number can be checked.** *Show the calculation* lists the formula and the values behind each mass, amount and yield. The final record has the same list.
- **You see what leaves your device.** *What was sent online* in the settings lists every request that ChemEdit's own code made: when, to which service and which text. Online lookup has one switch, and [one file](src/plugin/net.ts) does all of it; the build stops if other code of ChemEdit goes online.
- **Your work is not locked in.** Notes are plain Markdown. *Open export* packs one experiment or all of them, with files, structures and data, into an `.eln` file, the open format of [The ELN Consortium](https://github.com/TheELNConsortium/TheELNFileFormat). It is a ZIP file that you can also open without ChemEdit.
- **Tests you can repeat.** The [test scripts and results](tools/validation) are public, including the cases that still fail.

## Privacy

ChemEdit collects no data and has no telemetry. Drawing, calculations, the lab notebook and searching your vault work offline.

**To turn off online search:** open *Settings → ChemEdit Universal* and switch off *Online name lookup*. ChemEdit then refuses every such request. It is on when you install ChemEdit, so a reagent name or CAS number that you type into an experiment can be looked up online.

- **Network:** online access is used only for these:
  - name → structure, CAS number and hazard symbol lookup (OPSIN, PubChem), when "Online name lookup" is on;
  - "Find structure online";
  - "Search on PubChem";
  - the Canvas and Excalidraw toolbars: text you turn into a structure goes to OPSIN, and Properties sends the structure to PubChem to get its IUPAC name. Both follow the "Online name lookup" setting.
  - a trusted time stamp for a final record, when you turn it on: only the checksum of the PDF is sent.

  *What was sent online* in the settings lists every request. **Report a problem** only prepares a GitHub issue that you can read and change before you send it; file names, paths and structures are removed from its error lines.
- **Unsaved drawings** are kept in Obsidian's local storage on this device (the last five), not in the vault and not in Sync.
- **Vault access:** the Lab, galleries and route maps list files in the folders you configure, to find structures, experiments and records. Notes are modified only by your own actions, such as saving a structure, an ELN edit, a status change or editing a plan.
- **Clipboard:** written only when you press a Copy button. The editor reads the clipboard only when you paste into it. `Ctrl/Cmd+V` in a note looks for a ChemDraw drawing (can be turned off).
- **Other programs and files:** ChemEdit starts no other program and touches no file outside the vault.
- **Photos:** the experiment code is read on your device by a small network inside the plugin. No picture is sent anywhere. The network was trained on NIST handwriting (EMNIST); see `tools/code-reader`.

## Known limitations

- Cage and highly bridged polycycles (cubane, morphine) lay out with some distortion. Fused, spiro and simple bridged systems are fine. **Clean** or manual moves fix most cases.
- Not yet: writing binary CDX, InChI/InChIKey, SMARTS/query atoms, brackets/polymers, inline `$smiles=` structures while you edit (they are drawn in reading view).
- CDXML import covers atoms, bonds, stereo, charges, isotopes, nicknames, text, arrows and plus signs. Some exotic objects (shapes, orbitals, tables) are skipped.
- ChemDraw drawings that were pasted into Office as plain pictures usually cannot be opened.
- `.mnova` files are view only. Spectra whose raw data is not inside the file show as a peak list.
- Canonical SMILES are consistent within ChemEdit but won't always match RDKit/PubChem character for character.
- The experiment lock and its mark show changes and prevent mistakes. They are not access control, and the final record is not a certified (GLP, 21 CFR Part 11) record.

## File formats and trademarks

- ChemDraw (`.cdx`, `.cdxml`) and Mnova (`.mnova`) files belong to commercial programs. No complete, up-to-date public description of them is available, so ChemEdit relies on older public documents and on tests with real files.
- **Correct reading, editing or saving of these files is not guaranteed.** Parts may be missing, moved or wrong, and a new version of those programs may change the format. Keep the original file, and check the result before you use it in a report, a paper or the lab.
- ChemEdit is an independent project. It is not made, approved or supported by the makers of ChemDraw or Mnova. Product names and trademarks belong to their owners and are used here only to say which files can be opened.
- ChemEdit is free and comes without any warranty; see the [licence](LICENSE).

## For developers

No runtime dependencies: SMILES and Molfile reading, ring perception, layout, drawing and the editor are written from scratch in TypeScript. `main.js` is about 1.7 MB.

```bash
npm ci          # exactly the versions in package-lock.json
npm run build   # type check + bundle → main.js, styles.css
npm test        # engine tests
```

- **By hand**: put `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/ruzx/ChemEdit-Universal/releases/latest) into `<vault>/.obsidian/plugins/chemedit-universal/`.
- **Old notes keep working**: each build checks that all commands, code blocks, settings and file types of earlier versions are still there (`tools/compat-check.mjs`).
- **Release**: set the same version in `manifest.json`, `package.json`, `versions.json` and `CITATION.cff`, then push a tag with that version and no "v", for example `1.5.0`. GitHub Actions builds and tests the plugin and makes a **draft** release; publish it when it looks right.

## Citing

If you use ChemEdit Universal in your work, please cite it (see [CITATION.cff](CITATION.cff), or "Cite this repository" on GitHub). Each release is archived on Zenodo with its own DOI.

## Thanks

- **Alexei195** for the detailed suggestions in [issue 6](https://github.com/ruzx/obsidian-chemedit/issues/6). They shaped the experiment table, the inventory and the `.dwar` support.
- The reader for DataWarrior structure codes follows [OpenChemLib](https://github.com/Actelion/openchemlib) (BSD-3-Clause; notice in `src/chem/idcode.ts`).

## License

© 2026 Ruzal Sitdikov. ChemEdit Universal is free software under the [GNU General Public License](LICENSE), version 3 or later, from version 1.4.0. You may use, change and share it. If you publish something based on this code, publish its source under the same licence and keep the copyright notice. Versions up to 1.3.0 stay under the MIT licence.

The licence covers the program, not your work: your notes, drawings and data are yours.

AI coding tools: please read the [note for AI tools](AGENTS.md).
