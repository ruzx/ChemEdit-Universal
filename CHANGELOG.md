# Changes

How to use everything: [ChemEdit guide](https://ruzx.github.io/chemedit-guide/). Earlier versions: [releases](https://github.com/ruzx/ChemEdit-Universal/releases).

## 1.13.3

- **Fixed, Canvas**: a new 3D card shows the structure at once. Before, it showed its text until you clicked outside the card.
- The last warning of Obsidian's code check is fixed.

## 1.13.1

- **No warnings in Obsidian's code check.** All errors and warnings that the check can show are fixed.
- **Changed**: ChemEdit no longer starts the separate program xtb, and no longer reads or writes files outside the vault. For a calculation in a solvent it makes the file and the command, and you run them yourself. The built-in GFN2-xTB (in vacuum) works as before.
- Pictures of the 3D view in the README.

## 1.13.0

- **Your own calculators**: a `chem-calc` block with `type: custom` is a calculator you write yourself — boxes at the top, your formula lines below, results as tiles. It uses the same formula language as `chem-units`, so units convert and errors (±) carry through. *Save to my calculators* keeps it as a note in the new `calcFolder` setting (`ChemEdit/Calculators`), and saved ones then appear in *Insert calculator*, in the Lab page under "Mine", and in the command palette.
- **Optimisation without a plate**: the new `type: optimize` block takes any table of experiments — factors, what you ran, what you got — and suggests what to run next. The Gaussian process and expected improvement that were locked inside the HTE plate are now shared code (`src/chem/gp.ts`), so both use the same model.
- **More than yield**: give it several goals (yield, cost, waste, purity) and the suggestions cover the trade-off instead of chasing one number, by random-weight Chebyshev scalarisation (ParEGO). The trade-off front is listed. A goal marked `from: cost` is added up from the `cost:` of the chosen levels, so it is known exactly and never guessed. *Prefer cheap experiments* divides the expected gain by the cost.
- **Combinations you cannot run** are written as `Ligand=none & Base=Et3N`, and are never suggested.
- **It says when it is the wrong tool**: when the whole space fits in your budget it tells you to screen it; it reports its own leave-one-out error; it says when to stop; and *Would picking at random have done as well?* replays the rule over the experiments you already ran and compares it with 200 random orders. That check can say the model did no better — and it does say so.
- **What mattered**: each factor gets a share, measured by how much worse the model predicts without it, with the mean of every level beside it.
- **Notebook: what it cost.** Write `price:` (per gram) or `price_ml:` on a compound and the experiment shows its cost and the cost per gram of product. Compounds without a price are named, nothing is guessed.
- **Notebook: the solvent.** The solvent is ranked by the CHEM21 guide (Prat et al., *Green Chem.* 2016, **18**, 288) — recommended, problematic, hazardous or highly hazardous, with its safety/health/environment scores — and the hazardous ones come with the usual greener replacement.
- `%`, `ppm` and `ppb` are now units, so `y = n_p/n_lim -> %` works in formulas.

## 1.12.0

- **3D on the Canvas**: select a card with a structure and press the new **3D** button (cube) in the ChemEdit toolbar, or right-click → *Show in 3D beside it*. The 3D picture fills its own card. Click the card once, then drag in it to turn the structure; its top bar moves the card. See `docs/canvas-3d.md`.
- Works for ChemEdit drawings (`.svg`), structure files, SMILES and structure blocks, and also for names when online name lookup is on. With nothing selected, you draw a new structure. Files with 3D coordinates (`.xyz`, `.cif`, `.pdb` …) fill their card too.
- *Keep this view in the card* (the "…" menu) saves the turn, zoom and look. The ```chem3d block has two new option lines for it, `turn:` and `zoom:`.
- 3D pictures on the Canvas are sharp at every zoom, and use less memory when zoomed out.
- **Fixed, Canvas**: editing a `.mol` file with 3D coordinates would have replaced them with a flat drawing. Now a copy is edited.

## 1.11.0

- **Own quantum chemistry in the 3D view**: ChemEdit now has its own GFN2-xTB calculation, so you need no other program. The "…" menu optimizes a shape, ranks all shapes, and gives free energies. It knows H to Rn, also metals, boron and radicals, and works on phones too. It runs in the background: the window does not freeze, and there is a *Stop* button.
- Its energies are the same as those of the reference program tblite (to 0.000001 Hartree), and its shapes and free energies agree with the program xtb. It calculates **in vacuum**. For solvents the program xtb is still used, when you have it.
- **Fixed**: the 3D view said "a stereocentre turned over" when a metal complex changed from tetrahedral to square planar.
- The code follows the official lint rules of Obsidian. The 3D, mass-cut and property tools are now one shared part, also used by ChemEdit with Ketcher and by the web and desktop app.

## 1.10.0

- **Chemistry marks** in the editor: right-click → *Mark as* → new bond, forms next, new ring, directing group, coupling partner, metal or spectator. *Add a legend* writes the names under the drawing. ChemDraw shows the same, because the marks are saved as colours in `.cdxml`. They never change the molecule.
- **Oxidation state** of a metal: right-click the metal → *Oxidation state* → for example Pd(II), drawn as a superscript.
- **Turn to match the left one**: select two or more structures, right-click. Each is turned until the part it shares with the left one lies the same way. Stereocentres stay as they are.
- **Arrows snap** to the middle of the structure beside them.
- **xtb in the 3D view** (desktop, optional): if you have the free quantum-chemistry program xtb, the "…" menu optimizes a shape in a solvent, and ranks all shapes by energy or free energy. It also works for metal complexes, boron and radicals. Settings: *xtb program*. See `docs/3d-preview.md`.
- **Fixed, CDXML files**: filled and dashed curves, arrowheads on curves, and curves that lie on a coloured panel are now drawn as in ChemDraw. Labels that another program placed by their left end no longer stand apart from their bond.
- **Fixed**: an unknown group (`*`) was treated as a carbon in 3D energies.
- A SMILES or Molfile block is saved as a ChemEdit drawing when you add marks, colours or an oxidation state, so they are not lost.

## 1.9.0

- **Real 3D shapes**: a shape made from a drawing is now optimized with the MMFF94 force field instead of only estimated. Its energies are the same as RDKit's for all 1,522 molecules of the official test set.
- **Find the best shape**: a new button in the 3D view looks for the lowest-energy shape and the others near it. Arrows step through them, with the energy and the share at 25 °C, and *Save all shapes (.xyz)* puts them in one file.
- **Optimize a 3D file**: the "…" menu of an `.xyz`, `.mol` or other 3D file with hydrogens takes it to the nearest energy minimum. Your file is not changed.
- **SMARTS patterns** in the lab search and the inventory, for example `smarts:[NX3;H2]`.
- **Similar structure**: a third way to search by structure, the most similar first.
- **Fixed**: a ```chem3d block in a note showed an empty picture.
- **Fixed**: some crowded stereocentres came out squashed in 3D.
- Setting *Optimize 3D shapes* brings the quick estimate back. What the energies mean and do not mean: `docs/3d-preview.md`.
- The MMFF94 numbers come from Merck's published tables by way of RDKit (BSD licence): `docs/third-party.md`.

## 1.8.0

- **Important correction, 3D from a drawing**: since 1.6.0 the estimated shape of a chiral molecule was its **mirror image** (L-alanine was shown, and copied as XYZ or 3D Molfile, as D-alanine). It is now the molecule you drew. Files with their own coordinates were always right, and so were flat drawings. If you gave coordinates of a chiral molecule copied from 1.6.0 or 1.7.0 to another program, copy them again.
- **Donor bonds in SMILES**: `->` and `<-`, for example `c1ccn(->[Pd])cc1` or `Cl[Pd]1(Cl)<-NCCN->1`, are read and written. The donor keeps its own valence, so no hydrogens are lost. Kept in Molfile (bond type 9), CDXML, KET and ChemEdit drawings.
- **Save and convert 3D files**: the "…" menu of a 3D picture saves `.xyz`, 3D `.mol`, or a drawing (`.cdxml`), and copies the SMILES. Right-click a structure file for the same. New commands: *Save structure at cursor as a 3D file (.xyz) and show it*, and *Save copied or selected coordinates as a 3D file and show it*.
- **From 3D back to a drawing**: wedges, cis/trans, charges, nitro, sulfone, phosphate, azide and pyridinium groups, and donor bonds to metals are now worked out from the coordinates. Before, a nitro group came back as N(OH)2 and stereo was lost. An XYZ file does not say charge or radicals, so look at unusual ions.
- **`![[molecule.xyz]]` that showed text**: a click on a link to a missing file makes Obsidian create a note named `molecule.xyz.md`. Such a note with coordinates in it is now shown in 3D, with a button that makes it a real `.xyz` file.
- Sulfoxides, sulfonium salts and phosphines keep their stereocentre. Sulfoxides and phosphate esters are no longer flat in 3D.
- A double bond whose sides a SMILES leaves open is drawn trans, not cis.

## 1.7.0

- **3D files in notes**: `![[file.xyz]]` is shown in 3D when the file has real 3D coordinates, and you can turn it while reading. XYZ, Molfile, SDF, PDB, mmCIF, crystal CIF, Mol2 and CML. The coordinates are those of the file, not an estimate. Flat files stay drawings. Choose for one file with `![[file.mol|3d]]` or `![[file.xyz|2d]]`, add a look (`|3d stick spin`) or a size (`|3d|500x350`), or press the button on the picture.
- **Crystal structures**: `.cif` files can be embedded and opened. A molecule on a symmetry element is completed, of a disordered group the first part is shown, and a line says so. `.mmcif` and `.ent` files open too.
- **Several structures in one file** (SDF records, XYZ frames, NMR models): arrows step through them.
- **Opened 3D files** are shown in 3D. *Edit* makes a flat `.cdxml` copy, so the 3D coordinates are never overwritten. An SDF file is only written after you change a record.
- **Much lighter**: turning a structure takes about a tenth of the work it did, shapes are worked out 2–5 times faster (the same shapes as before), nothing is drawn while it is out of sight, and a shape is worked out only when you scroll to it.
- **Calmer colours**, with more difference between F and Cl or Br and O. Setting *3D colours* brings the classic CPK set back.
- Double bonds lie in their real plane, aromatic bonds have a dashed inner line, both halves of a bond are lit from the same side, and the model keeps its size while it turns.
- In a note the mouse wheel scrolls the note. Click the picture first (or hold Ctrl/⌘) to zoom. The arrow keys turn it.
- A ```chem3d block with XYZ, PDB or CIF text shows those coordinates instead of a new estimate.

## 1.6.0

- **3D preview**: any structure can be turned in 3D. Right-click a drawing and pick *Show in 3D*, press *3D* in the drawing editor, or use the command *Show structure at cursor in 3D*. Drag to turn, scroll to zoom, double-click to straighten. Ball and stick, sticks, space filling or wire; hydrogens and element symbols on or off. Copy the picture as SVG, or the coordinates as XYZ or a 3D Molfile.
- **New ```chem3d block**: put a structure in a note as a 3D model you can turn while reading. The first lines may set `style:`, `hydrogens:`, `labels:`, `spin:` and `height:`. The command *Insert 3D structure block* makes one from the structure at the cursor.
- **Mass cuts**: right-click a structure → *Mass cuts (fragment masses)*, or the command *Mass cuts: break bonds and see the fragment masses*. Drag a line across the bonds you want to break; every piece gets its formula, its exact mass and its ions, drawn as a stick spectrum with the isotope pattern. EI (M+•, ±H), ESI positive (+H, +Na, +K, +NH₄) and ESI negative (−H, +Cl, +HCO₂). Paste what you measured and the matching peaks turn green, with the error in ppm. *Copy table* or *Insert into the note* gives a Markdown table.

- **Medicinal-chemistry properties**: right-click a structure → *Medicinal-chemistry properties*, or a ```medchem block in a note. Polar surface area (Ertl 2000, with and without S and P), logP, solubility (ESOL), donors and acceptors, rotatable bonds, rings, fraction sp³, the typical pKa of the strongest acid and base with the charge at pH 7.4, and the Lipinski, Veber, lead-like and rule-of-three checks.
- **Analogue (SAR) table**: a new ```sar block. One compound a line — `name | SMILES | activity` — and the table draws every structure with its properties, pIC50, ligand efficiency (LE) and lipophilic efficiency (LLE), best of each marked, sorted as `sort: potency | le | lle | mw`. The command *Insert analogue (SAR) table* starts one from the structure at the cursor.
- logP is a small model of our own, fitted to 97 measured values and about ±0.65 log units out; `tools/logp-fit.ts` (`npm run fit:logp`) shows the fit and refits it if you add more measurements.

- The shape is worked out from your drawing, with its wedges and its cis/trans double bonds, by ChemEdit itself: no extra library, nothing downloaded, and the same drawing always gives the same shape. It is an estimate for looking at, not a calculated structure.

## 1.5.1

- **Faster page styles**: the frame around a drawing no longer needs a slow CSS rule (`:has`). Everything looks the same.
- **Tidier code**: the warnings of the Obsidian review are fixed. The side panel keeps its closed sections with Obsidian's own storage.

## 1.5.0

- **Simpler editor**: single, double and triple bond, wedge, benzene and cyclohexane have their own button; rings and templates are together; rare tools are in the “…” menu. On a phone all buttons fit without scrolling. *Show all tools* in that menu, or the setting *Simple editor toolbar*, brings the full toolbar back.
- **Simple mode**: new users see only the everyday commands, menus, lab pages and settings. One switch in the settings, in the start window or in the command palette (*Simple mode on or off*) shows everything. If you already had ChemEdit settings, nothing changes for you.
- **Easier start**: a small window after the first installation (command *Start: what would you like to do?*), and a draw button at the top right of each note, because Obsidian now hides the left bar in new vaults. A drawing made without an open note gets a new note.
- **Drawings on the left**, in a frame as wide as the drawing. Setting *Position of drawings* puts them back in the middle.
- **Show the calculation**: a button under the experiment table lists every number with its formula and values. It calculates each result a second time and marks a difference. The final record has the list too.
- **What was sent online** (settings): every request, with time, service and text. The list stays on your device.
- **One switch for online lookup**: when it is off, all lookups are refused, in one place in the code (`src/plugin/net.ts`). The build stops if other code goes online.
- **Open export**: one experiment or all as an `.eln` file (The ELN Consortium), with the note, files, structures (SDF), data and calculation.
- **Locked experiments show changes**: the lock keeps who locked it and when, and a mark says *Unchanged since then* or *Changed after it was locked*, also when another program changed the note.
- **Backups**: all experiments as one open `.eln` file, daily or weekly, checked after writing; the last five are kept. Off until you choose it in the settings. Command: *Back up all experiments now*.
- **More drawing styles**: Totally Synthetic, Wiley, Synthesis/Synlett (Thieme), Adv. Synth. Catal. and Helvetica Chimica Acta, besides ACS and RSC.
- **Structure in a sentence**: the command *Insert structure in the line of text* draws one and adds it as `$smiles=…`.
- **Back again**: `sdf`, `idcode` and `chemprops` blocks of notes from version 1.0.x are drawn again.
- **Old notes keep working**: each build now checks that every command, code block, setting and file type of earlier versions is still there (`tools/compat-check.mjs`).
- **Fixed**: changing the status in the lab workspace now locks the experiment like the button in the note.
- **Fixed**: arrowheads of a route map could disappear when a second map was open but hidden.
- **Fixed, saving**: a change in a table, calculator or drawing finds its block by content, not by line number. If the note changed at the same time (typing above it, Sync, another pane), it still reaches the right block, or ChemEdit writes nothing and says so. Before, it could overwrite other lines.

## 1.4.1

- **Fixed, stereo**: SMILES keeps cis/trans on rings (for example *cis*-1,4-cyclohexanediol, tropine) and E/Z in large rings; before, it could be lost or drawn as the other form. Found by comparing 14,200 public molecules with RDKit.
- **Fixed, files**: Molfile and KET keep the hydrogen of unusual atoms such as NaH.
- The test scripts are in `tools/validation`.

## 1.4.0

- **Languages**: buttons, menus, messages and settings in 中文 (Chinese), Español, 日本語 (Japanese) and हिन्दी (Hindi). ChemEdit follows the language of Obsidian; the setting *Language* overrides it. A text without a translation is shown in English.
- Notes, structures and data are never translated. Section headings, statuses and ready-made lab phrases that go into a note stay English, so a note looks the same for everybody.
- **Final record**: Chinese and Japanese text now breaks into lines.
- **Fixed, Canvas**: a new structure appears in the middle of what you see, or in the nearest free place beside other cards. Before, it landed below and to the right, often outside the view.
- The translations: Corrections are welcome: each language is one file, see [the guide](src/i18n/README.md).
- **Licence**: GPL-3.0 or later, instead of MIT. For users nothing changes. Versions up to 1.3.0 stay MIT.

## 1.3.0

Many of these come from [issue 6](https://github.com/ruzx/obsidian-chemedit/issues/6). Existing notes do not change.

- **Reagents while you type**: the last row of an experiment table suggests matches from your inventory, library and earlier experiments; type `THF, 5 mL` for a solvent, choose mg, g or kg, and look up CAS numbers. Setting an experiment to *Completed* locks it (analytical data stays open; *Unlock* asks for a reason; can be turned off in the settings).
- **Procedure that follows the table**: an experimental paragraph in ACS style under the table. *Edit text* and type `@` to put in a compound or condition; its name and amounts stay in step with the table. Missing values are shown as `[time]`. *Copy* gives plain text, and the Supporting Information draft uses it. Also new in the table: E-factor and PMI, *Share link*, *Duplicate*, hazard symbols, and editing of code, title, molar mass and isolated mmol.
- **Photos that find their experiment**: *Lab photo* and *TLC photo* (Lab page, camera icon or command). Put a paper with the code, for example RS253, next to the flask or plate. The code is read on your device, you check it, and the picture goes to that experiment's folder. If RS253 has no note yet, the folder is made, and the pictures appear in the note when you create it. The letters come from *Experiment code prefix* in the settings. Clear print is read best; handwriting is sometimes misread, so check the code.
- **Files under the table**: files in the experiment's folder are listed under its table, also those you put there yourself, with *Add to note* for what the note does not show yet.
- **Paste from ChemDraw**: copy in ChemDraw and press `Ctrl/Cmd+V` in any note. A molecule becomes SMILES and a scheme CDXML; choose another format (CDXML, SMILES, Molfile, SVG, ask, off) in the settings. *Paste scheme* under an experiment table fills the table from the drawing. Desktop only.
- **One file as your inventory**: put a `.csv`, `.xlsx` or DataWarrior `.dwar` file in the Inventory folder, or use *Add a list…*. It is shown as one list, without a note for every bottle, and you can search it by **substructure**, text, CAS number, formula or mass. Its bottles are suggested in experiments. The file is only read.
- **DataWarrior files**: `.dwar` files open in a tab and embed with `![[file.dwar]]`.
- **Final record**: *Final record…* on a completed experiment makes one PDF with everything readable and the original note and files attached inside. Its SHA-256 checksum is written into the note; a trusted time stamp (RFC 3161) is optional and off. It is not a certified (GLP, 21 CFR Part 11) record.
- **Simple ELN**: a setting that shows only the scheme, the table, the products and the everyday buttons. *More…* shows the rest.
- **Each of these can be turned off** in the settings: reading the code, the file list, the procedure, the ChemDraw paste, inventory from list files and the final record.
- **Share link** also carries solvents, conditions and the procedure, and opens in a new [share page](https://ruzx.github.io/chemedit-guide/sharing/).
- **New commands**: search the inventory by structure, make or check a final record, lock or unlock an experiment, switch the simple ELN view.
