# ChemEdit Universal

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.PENDING.svg)](https://doi.org/10.5281/zenodo.PENDING)
[![Release](https://img.shields.io/github/v/release/ruzx/ChemEdit-Universal)](https://github.com/ruzx/ChemEdit-Universal/releases)

A lightweight chemical structure editor and lab workspace for Obsidian with **zero runtime dependencies**. No Ketcher, no OpenChemLib, no iframes, no WASM. Works on desktop and on Obsidian Mobile (iOS/Android).

| | ChemEdit 1.x (Ketcher) | ChemEdit Universal |
|---|---|---|
| Plugin bundle | many MB (Ketcher + OCL) | **~0.7 MB** `main.js` + ~110 KB `styles.css` |
| Editor start-up | iframe boot, seconds | instant (plain DOM + SVG) |
| Mobile | desktop only | works on mobile (pointer events) |

Everything is written from scratch in TypeScript: SMILES/Molfile I/O, aromatic kekulisation, ring perception, 2D layout, stereo, rendering and the editor.

## Features

- **Structure editor**: bonds, rings, chains, stereo wedges, charges, 90 abbreviations, arrows and text, with hover + key shortcuts. Live formula, MW, exact mass and SMILES.
- **Formats**: SMILES, Molfile (V2000/V3000), SDF, RXN, CDXML (faithful round-trip), KET, CML, Mol2, XYZ, PDB; export to SVG and PNG. Structure files open in their own tab and embed in notes.
- **ELN**: experiment blocks with scheme, stoichiometry (edit m, V or n), yields, characterisation templates, optimisation history, photos and TLC, attachments (JCAMP-DX spectra, Excel/CSV, PDF), image annotation, an inbox that files spectra by experiment code, and a Supporting Information draft.
- **Lab workspace**: overview with lab-wide search (text, CAS, SMILES, drawn substructure, formula, mass), status board, compounds, inventory, orders, equipment, protocols, analytics and a chem context pane.
- **Planning**: synthesis plans and route maps, idea board, 25 lab calculators, HTE plate screen, ¹H/¹³C NMR prediction, galleries and inventory tables you can embed in any note.
- **Mobile**: works on Obsidian for iOS and Android.

Mobile demo:

<video src="https://github.com/user-attachments/assets/e810be8b-b324-4d93-9a61-4728afdf9706" controls width="800"></video>

Editor:

<img width="1566" height="1043" alt="ChemEdit Universal structure editor" src="https://github.com/user-attachments/assets/9bba3978-1e72-4c6f-9de2-f0877989ff5f" />

Lab status board:

![Lab status board: one column per experiment status, project cards and a to-do list](docs/img/status-board.png)

## Install

- **Community plugins** (once listed): Settings → Community plugins → Browse → "ChemEdit Universal".
- **Manually**: download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/ruzx/ChemEdit-Universal/releases/latest) into `<vault>/.obsidian/plugins/chemedit-universal/`, then enable the plugin.
- **Coming from ChemEdit 1.x (Ketcher)?** Disable it first: both plugins register ```` ```smiles ```` blocks.

## Building and releasing

```bash
npm ci          # exactly the versions in package-lock.json
npm run build   # type check + bundle → main.js, styles.css
npm test        # engine tests
```

Releases are built by GitHub Actions (`.github/workflows/release.yml`). Set the same version in `manifest.json`, `package.json` and `CITATION.cff`, then push a tag with that version and no "v" (for example `1.1.5`). The workflow builds and tests the plugin, attaches `main.js`, `manifest.json` and `styles.css` to a **draft** release, and publishing that draft makes Zenodo archive it with a DOI.

## Citing

If you use ChemEdit Universal in your work, please cite it (see [CITATION.cff](CITATION.cff), or "Cite this repository" on GitHub). Each release is archived on Zenodo with its own DOI.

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
| ELN | ```` ```eln ```` experiment blocks, ```` ```eln-list ```` index, ```` ```eln-board ```` status board |
| Galleries, inventory, route plans, NMR | ```` ```chem-gallery ````, ```` ```eln-gallery ````, ```` ```chem-db ````, ```` ```synthesis-plan ````, ```` ```chem-nmr ```` |
| Name → structure | Select “aspirin” or a SMILES string → **Convert selected SMILES / name to structure** (OPSIN → PubChem) |
| Canvas / Excalidraw | Draw, properties, copy SMILES, PubChem toolbars |

Right-click any rendered structure to copy SMILES, Molfile, SVG or formula and MW, save as SVG, or search PubChem.

### Keyboard (hover + key)

| Hover an **atom** | Hover a **bond** | Nothing hovered (tools) |
|---|---|---|
| `C N O S P F H I`, `L`=Cl, `B`=Br: set element | `1 2 3`: order | `V`/`Esc` select · `E` erase |
| `1 2 3`: add bond (hotspot moves on, so type chains) | `W` wedge · `H` hash · `Y` wavy | `1 2 3` bonds · `W`/`H` wedge/hash |
| `+` / `-`: charge | `F`: flip wedge / double-bond side | `C` chain · `4`–`8` rings · `A` benzene |
| `4`–`8`, `A`: attach ring | `4`–`8`, `A`: fuse ring | `R` arrow · `T` text · `+`/`-` charges |
| `X`: label · `Del`: delete | `Del`: delete | `?` help |

Global: `Ctrl/Cmd+Z`, `Ctrl+Shift+Z`/`Ctrl+Y`, `Ctrl+A`, `Ctrl+C/X/V` (SMILES or Molfile text on the clipboard pastes as a structure), arrow keys nudge, wheel/pinch zoom, right/middle-drag or `Space`+drag pan, `Ctrl+0` fit, `Ctrl+Enter` save. Drag the round handle above a selection to rotate it (15° snap; hold Shift for free rotation). Double-click an atom to relabel it.

## Privacy & permissions
- **Network:** online access is used only when you ask for it:
  - name → structure lookup (OPSIN, PubChem), when "Online name lookup" is on;
  - "Find structure online";
  - "Search on PubChem".

  Nothing is sent automatically, and there is no telemetry.
- **Vault access:** the Lab, galleries and route maps list files in the folders you configure, to find structures, experiments and records. Notes are modified only by your own actions, such as saving a structure, an ELN edit, a status change or editing a plan.
- **Clipboard:** written only when you press a Copy button. The editor reads the clipboard only when you paste into it.

## Known limitations

- Cage and highly bridged polycycles (cubane, morphine) lay out with some distortion. Fused, spiro and simple bridged systems are fine. **Clean** or manual moves fix most cases.
- Not yet: binary CDX, InChI/InChIKey, SMARTS/query atoms, brackets/polymers, 3D conformers (SMILES→3D), live-preview rendering of inline `$smiles=` (reading view only).
- CDXML import covers atoms, bonds, stereo, charges, isotopes, nicknames, text, arrows and plus signs. Some exotic objects (shapes, orbitals, tables) are skipped.
- Canonical SMILES are consistent within ChemEdit but won't always match RDKit/PubChem character for character.

## Changes

See the [releases](https://github.com/ruzx/ChemEdit-Universal/releases) for what changed in each version.

## License

MIT © Ruzal Sitdikov
