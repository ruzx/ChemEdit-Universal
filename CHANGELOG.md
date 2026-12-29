# Changes

How to use everything: [ChemEdit guide](https://ruzx.github.io/chemedit-guide/). Earlier versions: [releases](https://github.com/ruzx/ChemEdit-Universal/releases).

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
