# Marks, oxidation states and turning to match (1.10.0)

Everything is in the right-click menu of the editor.

| You want | Do |
|---|---|
| A new bond | right-click the bond → *Mark as* → *New bond* |
| The bond that forms next | select its two atoms → right-click → *Mark as* → *Forms next* (grey dots; not a bond in the formula) |
| A new ring | right-click one of its bonds → *Mark as* → *New ring* |
| Directing group, coupling partner, spectator, metal | select the atoms → right-click → *Mark as* |
| The names under the drawing | *Mark as* → *Add a legend* |
| Take marks away | *Mark as* → *Remove marks* |
| Pd(II), Ru(0) … | right-click the metal → *Oxidation state* |
| Two structures drawn the same way | select both → right-click → *Turn to match the left one*. Select three or more atoms of the left one to match only that part. |

- Marks are colours. They are kept in `.cdxml` and in ChemEdit drawings, and a file with the same colours is recognized again. SMILES and Molfile have no colours.
- An oxidation state is a label. It does not change charge, formula or hydrogens, so set the charge yourself when there is one.
- Turning to match keeps bond lengths and angles. If a structure must be turned over, wedges and hashes change places, so it stays the same molecule.
