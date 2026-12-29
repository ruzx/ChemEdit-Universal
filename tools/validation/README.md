# Engine tests against RDKit

Compares the ChemEdit chemistry engine with RDKit on public molecules. Needs Python with `rdkit`, Node and esbuild.

1. Download into `data/`: `Lipophilicity.csv` and `HIV.csv` (MoleculeNet) from https://deepchemdata.s3-us-west-1.amazonaws.com/datasets/
2. `python 1_prepare.py data` picks 4,200 + 10,000 molecules (fixed random seed) and writes the RDKit answers in four parts.
3. In `2_engine.ts` and `6_search.ts` put the path of the repository in place of `ENGINE`; bundle with `esbuild <file> --bundle --platform=node --outfile=<file>.js`.
4. For each part 0 to 3: `node 2_engine.js <part>`, then `python 3_compare.py <part>`. Then `python 4_sum.py` prints the table (`result.json`).
5. Search: `python 5_queries.py`, then `node 6_search.js`.

"geometry added" means: the source did not define a double bond, and the drawing shows it as E or Z. All defined stereo is still there.
Result of 2026-12-29 (RDKit 2026.09.3, code of ChemEdit Universal 1.4.1): see `result.json`; 185 of 200 searches identical, 29 of 840,000 decisions differ.
