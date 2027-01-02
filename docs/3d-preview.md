# 3D preview, mass cuts and medicinal chemistry — short guide

New in ChemEdit Universal 1.6.0. Any structure you have drawn can be turned in 3D.
Nothing is downloaded and no new library is used: the shape is worked out by ChemEdit itself. Since 1.9.0 it is optimized with the
MMFF94 force field.

## How to open it

- Right-click a structure in a note → **Show in 3D**
- In the drawing editor, press the **3D** button
- Command palette → **Show structure at cursor in 3D** (cursor in a structure block, or a SMILES selected)

## In the window

- **Drag** to turn, **scroll** to zoom, **double-click** to straighten
- Look: **Ball and stick**, **Sticks**, **Space filling**, **Wire**
- Buttons: hydrogens on/off, element symbols on/off, turn by itself
- The **…** menu copies the picture as SVG, or the coordinates as **XYZ** or a **3D Molfile**

## In a note

Command **Insert 3D structure block**, or write the block yourself:

    ```chem3d
    style: ball
    hydrogens: yes
    labels: no
    spin: no
    height: 300
    CC(=O)Oc1ccccc1C(O)=O
    ```

Two more lines set the start position: `turn: -14 22` (degrees: up/down, left/right) and `zoom: 1.2`. On the Canvas, see `canvas-3d.md`.

The option lines are all optional; `style`, `hydrogens` and `height` fall back to the settings
(*Settings → ChemEdit Universal → 3D preview look / hydrogens / height*).
The structure itself can be SMILES, a Molfile, a ChemEdit drawing, CDXML, KET, XYZ or PDB —
whatever `parseAny` reads.

## 3D files in a note (1.7.0)

    ![[molecule.xyz]]                    in 3D, because the file has 3D coordinates
    ![[crystal.cif|500x350]]             with a size
    ![[ligand.sdf|3d stick spin]]        with a look: ball, stick, space, wire, spin, labels, noh
    ![[drawing.mol|3d]]                  a flat file in 3D: the shape is then estimated
    ![[molecule.xyz|2d]]                 as a flat drawing

- Files: **xyz, mol, sdf, pdb, ent, cif, mmcif, mol2, cml**. The button on the picture switches between 3D and drawing.
- Setting *Files with 3D coordinates*: in 3D (default) or as a flat drawing.
- The atoms stay where the file puts them. Worked out here: bonds (from distances), bond orders and aromatic rings
  (up to 400 atoms), and in a crystal the symmetry copies that complete a molecule.
- Said under the picture: water left out, disorder (first part shown), a structure that repeats through the crystal.
- A file with several structures gets arrows. Limit: 20,000 atoms. Above 600 atoms it starts as sticks. Proteins have no
  cartoon ribbons.
- *Show hydrogens* off hides C–H only in a file, so OH, NH and hydrides stay.
- An opened 3D file is never changed; *Edit* makes a flat .cdxml copy.
- In a note the wheel scrolls the note. Click the picture (or hold Ctrl) to zoom. Arrow keys turn it, + and − zoom.
- Colours: setting *3D colours*, soft or classic CPK.

## Save and convert (1.8.0)

| From | To | How |
|---|---|---|
| Drawing, SMILES | `.xyz`, 3D `.mol` | *Show in 3D* → **…** → *Save as .xyz file*; or command *Save structure at cursor as a 3D file (.xyz) and show it* |
| Structure file | `.xyz`, 3D `.mol`, `.cdxml` | right-click the file in the file list |
| 3D file | SMILES, drawing | **…** on the picture → *Copy SMILES*, *Save as a drawing (.cdxml)* |
| Copied text (XYZ, PDB, CIF …) | a real file | command *Save copied or selected coordinates … as a 3D file and show it* |

- A new file gets its own name; nothing is written over.
- Bond orders, charges, stereo and donor bonds are worked out from the coordinates. XYZ does not store charge or radicals,
  so check unusual ions, and metal charges are never guessed.
- `![[molecule.xyz]]` shows text? Then the file is a note, `molecule.xyz.md`. Obsidian makes one when you click a link to a file that
  does not exist. ChemEdit now shows it in 3D and offers *Make it molecule.xyz*.

## Best shape, and other shapes (1.9.0)

| You want | Press |
|---|---|
| The lowest-energy shape, and the others near it | the mountain button, **Find the best shape (MMFF94)** |
| To look longer (1 minute) | **…** → *Search longer* |
| Only the nearest minimum, for example of an `.xyz` file | **…** → *Optimize this shape* |
| All shapes in one file | **…** → *Save all shapes (.xyz)* |

- The arrows step through the shapes. Under the picture: kcal/mol above the lowest, and about how much of the molecules has it at 25 °C.
- A search stops after 15 s, or when you press *Stop*. If there may be lower shapes, it says so.
- The file itself is never changed. *Save as .xyz file* makes a new one.
- Setting *Optimize 3D shapes* off: back to the quick estimate of 1.8.0.

## Better energies with GFN2-xTB (1.11.0)

GFN2-xTB is a fast quantum-chemical method from the Grimme group. It knows H to Rn: also metals, boron and radicals, which MMFF94 does not.
ChemEdit has its **own version** of it, so you need no other program, no internet, and it works on phones. In a 3D view: **…** →

| Entry | What it does |
|---|---|
| *GFN2-xTB: optimize in vacuum* | the nearest minimum of this shape |
| *GFN2-xTB: rank all shapes in vacuum* | finds the shapes with MMFF94 first, then optimizes and orders each one |
| *GFN2-xTB: rank by free energy (slower)* | also calculates the vibrations: free energy at 25 °C |

- It runs in the background, so you can go on working. *Stop* ends it.
- Time on a normal computer: aspirin about half a second, cholesterol (74 atoms) about 10 seconds for an optimization. The most is 200 atoms, or 110 for a free energy.
- Checked against the programs tblite and xtb: energies agree to 0.000001 Hartree, free energies to about 0.05 kcal/mol.
- The charge comes from the drawing, and so do unpaired electrons. Metals are calculated **low-spin**: for high-spin Fe, Mn or Co use another program.
- If a bond breaks or forms (a zwitterion in vacuum does that), the window says which one.
- Four-coordinate Pd, Pt and Ni usually come out square planar. Whether two ligands are **cis or trans is not taken from your drawing**: look before you use the shape.
- GFN2-xTB energies of shapes are typically off by about 1 kcal/mol, so shapes closer than that are not really ordered. For final numbers use DFT.

### With a solvent (optional)

ChemEdit calculates in vacuum. For a solvent it prepares the work for the free program xtb, which you run yourself:

1. Get xtb: from conda-forge (Windows, macOS, Linux) or <https://github.com/grimme-lab/xtb/releases>.
2. In the menu of a 3D view: *GFN2-xTB in a solvent: file for the program xtb*, and one of 19 solvents (ALPB model).
   ChemEdit saves the shape as an `.xyz` file and copies the command, with the right charge and number of unpaired electrons.
3. Open a terminal in the folder of that file and paste the command.
4. The result is `….xtbopt.xyz` in the same folder. Click it: ChemEdit shows it in 3D. Its energy (in Hartree) is in the second line of the file.

ChemEdit starts no other program and reads no file outside your vault.

## What the shape is, and is not

- For a drawing it is built from **your drawing**: the wedges give the hand of every stereocentre, and a drawn cis or trans double bond
  stays so. One exception: the H of C=N–H may change sides in a search, as it does in the flask.
- It is an MMFF94 minimum. Without a search it is the nearest one, which is often not the lowest.
- The energies are for one molecule **in vacuum**: no solvent, no entropy, and the shares come from these energies alone. Ions and
  zwitterions fold up too much in vacuum. Compare shapes of the same molecule only, never two different molecules.
- Mirror-image shapes count as one shape.
- MMFF94 knows H, C, N, O, F, Si, P, S, Cl, Br, I and some metal ions (Li, Na, K, Mg, Ca, Zn, Cu, Fe). For B, Se, metal complexes and radicals
  the picture is the **quick estimate**, and the window says so; GFN2-xTB can optimize these.
- It breaks and makes no bonds, so no transition states or reaction energies. For those use the programs xtb, ORCA or Gaussian, starting from the saved `.xyz`.
- Metals: the ligands are placed tetrahedrally or evenly around the metal. Square-planar Pd, Pt or Rh is not built; GFN2-xTB can find it.
- Limit: 400 atoms including hydrogens.

## Search by pattern and by similarity (1.9.0)

In the lab search and the inventory:

- Type a SMARTS pattern, for example `smarts:[CX3](=O)[OX2H1]` (carboxylic acid) or `smarts:[NX3;H2]` (primary amine or amide).
- Choose *Similar structure* to get the most similar compounds first (ECFP4 fingerprint, Tanimoto 0.35 or higher).

## Compared with RDKit (1.9.0, RDKit 2026.09.3)

| Test | ChemEdit | RDKit |
|---|---|---|
| MMFF94 energies, official test set, 1,522 molecules | all equal | reference |
| MMFF94 energies, 1,413 drug-type molecules | 1,411 equal | reference |
| One optimized shape, median time | 12–19 ms | 12–17 ms |
| Lowest shape found, 93 molecules, RDKit with 50 start shapes | lower for 30, the same for 63, higher for 0 | reference |
| … time for all of them | 191 s | 86 s |
| SMARTS: 59 patterns on 600 molecules, number of hits | 35,395 of 35,400 equal | reference |
| Similarity (ECFP4), 1,199 pairs | 1,197 within 0.001 | reference |
| Read and write 5,996 SMILES (1.8.0) | 5,995 the same | reference |
| XYZ of 197 molecules made by RDKit back to the molecule (1.8.0) | 197 | 188 (1 s limit each) |

- The 2 different energies: one angle of exactly 180°, and one torsion next to a sulfonamide N, where ChemEdit uses the number for π from the MMFF94
  paper (0.3, as Open Babel does) and RDKit 0.15.
- Time per molecule is about the same in the middle (0.3–0.75 s), but ChemEdit takes longer for big floppy ones, up to about 30 s. The window stops at 15 s.
- One cis triazene is counted by its cis shapes only: plain RDKit optimizing turned 35 of its 50 shapes over to trans. ChemEdit holds cis, trans and every stereocentre.
- With more start shapes RDKit would find some of the lower shapes too, and take longer.
- RDKit is still far ahead in: reactions (SMIRKS), standardizing and tautomers, other fingerprints and descriptors, shape and pharmacophore comparison,
  very large sets, and Python scripts.

## How good is it

Checked on 33 molecules (the test harness, `test/engine.test.ts` has nine of them):

| Check | Result |
|---|---|
| Bond lengths | within 0.03 Å of the usual values, except strained cages (cubane 0.06 Å) |
| Clashes | none in any of the 33 |
| Cyclohexane | chair, torsions ±60° |
| Stereocentres | 90 of 90 chiral molecules have the hand of the drawing, checked with RDKit (wrong in 1.6.0 and 1.7.0: mirror image) |
| cis- vs trans-2-butene | Me···Me 2.85 Å vs 3.88 Å |
| Same drawing twice | identical numbers (no randomness that changes between runs) |
| Speed, shape | aspirin 14 ms, cholesterol 13 ms, Taxol (113 atoms) 80 ms |
| Speed, one step of a turn | Taxol 1.6 ms (1.6.0: 19 ms), measured in headless Chromium |

## Where the code is

| File | What it does |
|---|---|
| `src/chem/coords3d.ts` | real coordinates from files: readers, bonds, crystal symmetry |
| `src/chem/perceive3d.ts` | bond orders, charges, donor bonds and stereo from coordinates |
| `src/plugin/files3d.ts` | saving, converting, and notes that should be 3D files |
| `src/chem/geom3d.ts` | the shape: restraints, solver, checks, XYZ and Molfile out |
| `src/chem/mmff.ts`, `mmffdata.ts` | the MMFF94 force field and its numbers (source and licence: `docs/third-party.md`) |
| `src/chem/conformers.ts` | optimizer, conformer search |
| `src/chem/smarts.ts` | SMARTS patterns, fingerprint, similarity |
| `src/render/model3d.ts` | the picture: one scene, drawn on a canvas (screen) or as SVG (copy, print); colours, shading |
| `src/plugin/view3d.ts` | the turnable view and the 3D window |
| `src/plugin/render.ts` | the ```chem3d block and the *Show in 3D* menu item |
| `src/plugin/main.ts` | the two commands and the 3D button in the editor |

## Still to do

- The Ketcher version has these files since 1.10.0. After a change here, copy them and run `node sync-check.mjs` there.
- The new texts on screen are English only for now; the other languages fall back to English.
  Run `node src/i18n/texts.mjs src` to list them.


---

# Mass cuts — short guide

Break bonds with a line across the drawing and see what the pieces weigh.

## How to open it

- Right-click a structure in a note → **Mass cuts (fragment masses)**
- Command palette → **Mass cuts: break bonds and see the fragment masses**

## How to use it

1. **Drag a line** across the bonds you want to break. Every bond the line crosses gets a red ring.
2. Pick the mode: **EI** (M+•, [M−H]+, [M+H]+), **ESI positive** (+H, +Na, +K, +NH₄) or
   **ESI negative** (−H, +Cl, +HCO₂).
3. The table and the spectrum show every piece: formula, exact mass, ion and m/z, each with its
   isotope pattern. The whole molecule is always there too, because in ESI it is usually the tallest peak.
4. **Paste what you measured** in the box (one m/z a line, or `152.0708 100` for m/z and height).
   Matching peaks turn green and the table shows the error in ppm; unmatched ones stay red.
   The tolerance box sets the ppm.
5. **Copy table**, or **Insert into the note** for a Markdown table.

Cutting a ring once changes nothing — the piece stays joined, and the window says so. Cut twice.

## What it is, and is not

- The peaks are **the pieces you cut**, all at the same height. How a molecule really breaks in a
  spectrometer is not predicted, and neither are intensities.
- The formulas, exact masses, isotope patterns and ppm errors **are** right, and that is what the
  window is for: matching a measured mass to a piece of your structure.
- Isotope shares are the IUPAC representative values (`src/chem/elements.ts`, `ISOTOPES`). An element
  that is not in that table is treated as a single line at its monoisotopic mass.
- For predicted ¹H/¹³C, IR and MS spectra of a whole molecule, use the chemspec plugin; this is the
  other half — which piece of the structure a measured mass belongs to.

## Where the code is

| File | What it does |
|---|---|
| `src/chem/masscut.ts` | cutting, formulas, isotope patterns, ions, matching, the spectrum picture |
| `src/chem/elements.ts` | the isotope table, electron and proton masses |
| `src/plugin/cutview.ts` | the window: the picture you cut on, the table, the spectrum |


---

# Medicinal-chemistry properties — short guide

## One structure

Right-click a structure → **Medicinal-chemistry properties**, the command
*Medicinal-chemistry properties of the structure at cursor*, or a block in a note:

    ```medchem
    CC(=O)Oc1ccccc1C(O)=O
    ```

What you get, and where it comes from:

| Number | How it is worked out | How far to trust it |
|---|---|---|
| Polar surface area | Ertl, Rohde & Selzer, *J. Med. Chem.* 2000, 43, 3714 | exact — the same value PubChem shows. A second line adds S and P, as PubChem does |
| logP | a count model of our own, fitted to 97 measured values | rough, about ±0.65 log units |
| logS | ESOL (Delaney, *J. Chem. Inf. Comput. Sci.* 2004, 44, 1000), from that logP | as rough as the logP it uses |
| Donors, acceptors, rotatable bonds, rings, stereocentres | counted from the drawing | exact |
| Fraction sp³ | sp³ carbons ÷ all carbons | exact |
| pKa of the strongest acid and base | a look-up of typical values for the group | a guide, not a measurement |
| Charge at pH 7.4 | Henderson–Hasselbalch on those two groups only | a guide |
| Lipinski, Veber, lead-like, rule of three | the published cut-offs | exact, given the numbers above |

A second basic centre is always much weaker than the first and the look-up does not know by how much, so
the charge uses the strongest acid and the strongest base only.

## A series of analogues

    ```sar
    sort: potency
    A | CC(=O)Oc1ccccc1C(O)=O | 120 nM
    B | CC(C)Cc1ccc(cc1)C(C)C(O)=O | 3 uM | from the first plate
    C | CC(=O)Nc1ccc(O)cc1 | pIC50 5.2
    ```

Every line becomes a row: the structure drawn, the activity, pIC50, MW, logP, polar surface area,
donors/acceptors, **LE** (1.37 × pIC50 ÷ heavy atoms, Hopkins 2004) and **LLE** (pIC50 − logP,
Leeson & Springthorpe 2007). The best LE and the best LLE are marked in green. Activities may be
`120 nM`, `0.12 uM`, `3e-6 M` or `pIC50 7.9`. `sort:` takes `potency`, `le`, `lle`, `mw` or `none`.
Lines starting with `#` are comments, and a Markdown header or separator line is ignored, so you can
paste a Markdown table straight in.

The command *Insert analogue (SAR) table* starts a block from the structure at the cursor.

## Refitting logP

`npm run fit:logp` prints the coefficients, the leave-one-out error and the ten molecules the model gets
worst. The measured values live at the top of `tools/logp-fit.ts` — add yours, run it again, and paste the
three lines it prints into `src/chem/medchem.ts`. Nothing else needs to change.

## Where the code is

| File | What it does |
|---|---|
| `src/chem/medchem.ts` | polar surface area, logP, logS, pKa groups, the rules, LE/LLE, reading an activity |
| `src/plugin/medview.ts` | the properties window, the ```medchem block and the ```sar table |
| `tools/logp-fit.ts` | the measured values and the fit |
