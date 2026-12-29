# ChemEdit Universal

<!-- DOI badge: put the real number in place of PENDING, then remove this comment
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.PENDING.svg)](https://doi.org/10.5281/zenodo.PENDING)
-->
[![Release](https://img.shields.io/github/v/release/ruzx/ChemEdit-Universal)](https://github.com/ruzx/ChemEdit-Universal/releases)

**Draw molecules, run your lab notebook and search by structure, inside Obsidian. On the computer and on the phone, offline.**

[**中文**](https://ruzx.github.io/chemedit-guide/zh/)：在 Obsidian 中绘制化学结构和反应，并管理电子实验记录本。 · [**Español**](https://ruzx.github.io/chemedit-guide/es/): dibuja estructuras y reacciones químicas y lleva tu cuaderno de laboratorio en Obsidian. · [**日本語**](https://ruzx.github.io/chemedit-guide/ja/)：Obsidian で化学構造式や反応式を描き、電子実験ノートを管理。 · [**हिन्दी**](https://ruzx.github.io/chemedit-guide/hi/): Obsidian में रासायनिक संरचनाएँ और अभिक्रियाएँ बनाएँ और प्रयोगशाला नोटबुक रखें।

![An experiment in ChemEdit Universal: scheme, reagent table and procedure](docs/img/store/pc-2-experiment.png)

## What you get

| | | Since |
|---|---|---|
| ✏️ **Structure editor** | Molecules, reactions, arrows and text, with touch or keyboard. Opens in an instant. | Aug 2026 |
| 📓 **Lab notebook (ELN)** | Reagent table that calculates masses, equivalents and yields, next to your notes. | Nov 2026 |
| 🔎 **Structure search** | Draw a fragment and find it in your compounds and inventory; since December also in all notes. | Nov 2026 |
| 🎨 **Canvas and Excalidraw** | A chemistry toolbar inside both, so structures go on your boards too. | Nov 2026 |
| 🗺️ **Synthesis maps** | Plan routes as a mind map of real structures. | Nov 2026 |
| 📈 **NMR prediction, HTE plates, 25 calculators** | All on your device. | Nov 2026 |
| 🧪 **ChemDraw files** | Opens `.cdx` and `.cdxml`, also drawings inside Word, PowerPoint and Excel. | Dec 2026 |
| 📋 **Paste from ChemDraw** | `Ctrl/Cmd+V` in any note (desktop). | Dec 2026 |
| ✍️ **Procedure from the table** | An experimental paragraph in ACS style that follows the reagent table. | Dec 2026 |
| 📷 **Photos that file themselves** | Write RS253 on a paper next to the flask or TLC plate; the photo goes to that experiment. | Dec 2026 |
| 📦 **Inventory from one file** | Your `.csv`, `.xlsx` or `.dwar` list, searchable by substructure. | Dec 2026 |
| 🔒 **Lock and final record** | Finished experiments are locked; one PDF with a checksum keeps the originals. | Dec 2026 |
| 🌍 **5 languages** | English, 中文, Español, 日本語, हिन्दी. | 1.4.0 |

*Since* is the month of the first release that has it; every version is on the [releases page](https://github.com/ruzx/ChemEdit-Universal/releases). Free and open source (GPL-3.0). Do not need all of it? Most parts can be turned off.

| | |
|---|---|
| ![Structure editor](docs/img/store/pc-1-editor.png)<br>Structure editor | ![Inventory searched by structure](docs/img/store/pc-3-structure-search.png)<br>Search by structure |

## Which ChemEdit?

| Version | Works on | Choose it when |
|---|---|---|
| **ChemEdit Universal** (this plugin) | Windows, macOS, Linux, Android, iOS | you use Obsidian, also on a phone; small and quick to start; the whole program in 5 languages |
| [ChemEdit](https://github.com/ruzx/obsidian-chemedit) (Obsidian plugin) | Windows, macOS, Linux | you use Obsidian on a computer and want the Ketcher editor |
| [Web app](https://ruzx.github.io/chemedit/) | any browser, also phones | you want to try it now, or do not use Obsidian |
| [Desktop app](https://github.com/ruzx/chemedit/releases) | Windows, macOS, Linux | you want to open structure files with a double-click |

How-to pages for all of them: **[ChemEdit guide](https://ruzx.github.io/chemedit-guide/)**.

## In your language

| | |
|---|---|
| ![ChemEdit in Chinese](docs/img/languages/zh.png)<br>[中文指南](https://ruzx.github.io/chemedit-guide/zh/) | ![ChemEdit in Spanish](docs/img/languages/es.png)<br>[Guía en español](https://ruzx.github.io/chemedit-guide/es/) |
| ![ChemEdit in Japanese](docs/img/languages/ja.png)<br>[日本語ガイド](https://ruzx.github.io/chemedit-guide/ja/) | ![ChemEdit in Hindi](docs/img/languages/hi.png)<br>[हिन्दी गाइड](https://ruzx.github.io/chemedit-guide/hi/) |

## Features in detail

- **Structure editor**: bonds, rings, chains, stereo wedges, charges, abbreviations, arrows and text, with hover + key shortcuts, live formula and mass, a drawing check and *Line up*. Unsaved drawings are kept after a crash.
- **Files**: edits SMILES, Molfile (V2000/V3000), SDF, RXN, CDXML, KET, CML, Mol2, XYZ and PDB; reads ChemDraw `.cdx`, drawings inside Word, PowerPoint and Excel files, and DataWarrior `.dwar`. Exports SVG and PNG.
- **Paste from ChemDraw** with `Ctrl/Cmd+V` in any note, as SMILES or CDXML (desktop).
- **Lab notebook**: an experiment table with reagent suggestions, equivalents, units and yields; a procedure in ACS style that follows the table; spectra, attachments, image annotation; locking of finished experiments; a Supporting Information draft; and links to share an experiment.
- **Photos that find their experiment**: put a paper with the code, for example RS253, next to the flask or TLC plate. The code is read on your device and the picture goes to that experiment's folder.
- **Inventory from one file**: a `.csv`, `.xlsx` or `.dwar` list, searched by **substructure**, text, CAS number, formula or mass. No note for every bottle.
- **Final record**: one PDF with the original files inside, a SHA-256 checksum and an optional time stamp. Not a certified (GLP, 21 CFR Part 11) record.
- **Lab workspace**: search over everything, status board, compounds, orders, equipment, protocols and analytics.
- **Planning**: synthesis plans and route maps, 25 lab calculators, units with uncertainty, HTE plates, ¹H/¹³C NMR prediction.
- **Languages**: English, 中文, Español, 日本語 and हिन्दी, including the structure editor. It follows the language of Obsidian; notes and data are never translated. [Add or correct a language](src/i18n/README.md).
- **Optional parts**: most features have a switch in the settings, and *Simple ELN* shows only the essentials.

Mobile demo:

<video src="https://github.com/user-attachments/assets/e810be8b-b324-4d93-9a61-4728afdf9706" controls width="800"></video>

Editor:

<img width="1566" height="1043" alt="ChemEdit Universal structure editor" src="https://github.com/user-attachments/assets/9bba3978-1e72-4c6f-9de2-f0877989ff5f" />

Lab status board:

![Lab status board: one column per experiment status, project cards and a to-do list](docs/img/status-board.png)

## Install

- **Community plugins** ([listed here](https://community.obsidian.md/plugins/chemedit-universal)): Settings → Community plugins → Browse → "ChemEdit Universal".
- **Manually**: download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/ruzx/ChemEdit-Universal/releases/latest) into `<vault>/.obsidian/plugins/chemedit-universal/`, then enable the plugin.
- **Coming from ChemEdit 1.x (Ketcher)?** Disable it first: both plugins register ```` ```smiles ```` blocks.

## Small and fast

A lightweight chemical structure editor and lab workspace for Obsidian with **zero runtime dependencies**. No Ketcher, no OpenChemLib, no iframes, no WASM. Works on desktop and on Obsidian Mobile (iOS/Android).

| | ChemEdit 1.x (Ketcher) | ChemEdit Universal |
|---|---|---|
| Plugin bundle | many MB (Ketcher + OCL) | **~1 MB** `main.js` + ~120 KB `styles.css` |
| Editor start-up | iframe boot, seconds | instant (plain DOM + SVG) |
| Mobile | desktop only | works on mobile (pointer events) |

Everything is written from scratch in TypeScript: SMILES/Molfile I/O, aromatic kekulisation, ring perception, 2D layout, stereo, rendering and the editor.

## Building and releasing

```bash
npm ci          # exactly the versions in package-lock.json
npm run build   # type check + bundle → main.js, styles.css
npm test        # engine tests
```

Releases are built by GitHub Actions (`.github/workflows/release.yml`). Set the same version in `manifest.json`, `package.json`, `versions.json` and `CITATION.cff`, then push a tag with that version and no "v" (for example `1.2.0`). The workflow builds and tests the plugin, attaches `main.js`, `manifest.json` and `styles.css` to a **draft** release, and publishing that draft makes Zenodo archive it with a DOI.

## Citing

If you use ChemEdit Universal in your work, please cite it (see [CITATION.cff](CITATION.cff), or "Cite this repository" on GitHub). Each release is archived on Zenodo with its own DOI.

## Using it

Double-click a structure to edit it, or click the hexagon in the left bar to draw a new one. The [guide](https://ruzx.github.io/chemedit-guide/universal/) has all blocks, file types and keyboard shortcuts.

## Privacy & permissions
- **Network:** online access is used only when you ask for it:
  - name → structure, CAS number and hazard symbol lookup (OPSIN, PubChem), when "Online name lookup" is on;
  - "Find structure online";
  - "Search on PubChem";
  - the Canvas and Excalidraw toolbars: text you turn into a structure goes to OPSIN, and Properties sends the structure to PubChem to get its IUPAC name. Both follow the "Online name lookup" setting.
  - a trusted time stamp for a final record, when you turn it on: only the checksum of the PDF is sent.

  Nothing is sent automatically, and there is no telemetry. **Report a problem** only prepares a GitHub issue that you can read and change before you send it; file names, paths and structures are removed from its error lines.
- **Unsaved drawings** are kept in Obsidian's local storage on this device (the last five), not in the vault and not in Sync.
- **Vault access:** the Lab, galleries and route maps list files in the folders you configure, to find structures, experiments and records. Notes are modified only by your own actions, such as saving a structure, an ELN edit, a status change or editing a plan.
- **Clipboard:** written only when you press a Copy button. The editor reads the clipboard only when you paste into it. `Ctrl/Cmd+V` in a note looks for a ChemDraw drawing (can be turned off).
- **Photos:** the experiment code is read on your device by a small network inside the plugin. No picture is sent anywhere. The network was trained on NIST handwriting (EMNIST); see `tools/code-reader`.

## Known limitations

- Cage and highly bridged polycycles (cubane, morphine) lay out with some distortion. Fused, spiro and simple bridged systems are fine. **Clean** or manual moves fix most cases.
- Not yet: writing binary CDX, InChI/InChIKey, SMARTS/query atoms, brackets/polymers, 3D conformers (SMILES→3D), live-preview rendering of inline `$smiles=` (reading view only).
- CDXML import covers atoms, bonds, stereo, charges, isotopes, nicknames, text, arrows and plus signs. Some exotic objects (shapes, orbitals, tables) are skipped.
- ChemDraw drawings that were pasted into Office as plain pictures usually cannot be opened.
- `.mnova` files are view only. Spectra whose raw data is not inside the file show as a peak list.
- Canonical SMILES are consistent within ChemEdit but won't always match RDKit/PubChem character for character.

## File formats and trademarks

- ChemDraw (`.cdx`, `.cdxml`) and Mnova (`.mnova`) files belong to commercial programs. No complete, up-to-date public description of them is available, so ChemEdit relies on older public documents and on tests with real files.
- **Correct reading, editing or saving of these files is not guaranteed.** Parts may be missing, moved or wrong, and a new version of those programs may change the format. Keep the original file, and check the result before you use it in a report, a paper or the lab.
- ChemEdit is an independent project. It is not made, approved or supported by the makers of ChemDraw or Mnova. Product names and trademarks belong to their owners and are used here only to say which files can be opened.
- ChemEdit is free and comes without any warranty; see the [licence](LICENSE).

## Changes

See [CHANGELOG.md](CHANGELOG.md) and the [releases](https://github.com/ruzx/ChemEdit-Universal/releases).

## Thanks

- **Alexei195** for the detailed suggestions in [issue 6](https://github.com/ruzx/obsidian-chemedit/issues/6). They shaped the experiment table, the inventory and the `.dwar` support.
- The reader for DataWarrior structure codes follows [OpenChemLib](https://github.com/Actelion/openchemlib) (BSD-3-Clause; notice in `src/chem/idcode.ts`).

## License

© 2026 Ruzal Sitdikov. ChemEdit Universal is free software under the [GNU General Public License](LICENSE), version 3 or later, from version 1.4.0. You may use, change and share it. If you publish something based on this code, publish its source under the same licence and keep the copyright notice. Versions up to 1.3.0 stay under the MIT licence.

The licence covers the program, not your work: your notes, drawings and data are yours.

**Building something similar?** Different tools make chemistry better, so please give yours its own ideas and look rather than following ChemEdit Universal closely. [Suggestions and contributions](https://github.com/ruzx/ChemEdit-Universal/issues) are welcome here too, and so is a short mention if ChemEdit helped you. There is also a [note for AI tools](AGENTS.md).
