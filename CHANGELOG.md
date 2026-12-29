# Changes

How to use everything: [ChemEdit guide](https://ruzx.github.io/chemedit-guide/). Earlier versions: [releases](https://github.com/ruzx/ChemEdit-Universal/releases).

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
