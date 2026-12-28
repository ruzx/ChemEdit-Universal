# Code reader

Makes the weights in `src/attach/ocrweights.ts`, which read an experiment code such as RS253 from a photo. Needed only to train the reader again; the plugin build does not use this folder.

1. In an empty folder outside the repository, put the EMNIST "balanced" files (`train-` and `test-` `images-idx3-ubyte.gz` and `labels-idx1-ubyte.gz`, `mapping.txt`). Install Python with `numpy`, `pillow` and `torch`. Printed letters are drawn with the fonts of your computer; the font paths are in `data.py`.
2. In that folder run `make.py` (training pictures), then `train.py` (about 20 minutes on 4 cores; writes `weights.bin` and `ref.json`).
3. Put `weights.bin` as base64 text into `OCR_WEIGHTS` in `src/attach/ocrweights.ts`.
4. Test: make a folder `sc`, run `scenes.py` (160 made-up photos), bundle `eval.ts` with esbuild (`--bundle --platform=node`) and run it with 0, 1, 2 and 3 (a quarter each).

Result on 320 made-up photos (December 2026): printed 80 of 80 right, handwritten 201 of 240 right, 10 not found, 29 read wrong. Half of these photos were also used to set the limits in `ocr.ts`; on the other half handwriting was right in 104 of 120. 160 photos with another prefix gave a code 3 times. Real photos were not measured.

Training data: EMNIST (Cohen et al., 2017), made from NIST Special Database 19. The pictures are not in this repository.
