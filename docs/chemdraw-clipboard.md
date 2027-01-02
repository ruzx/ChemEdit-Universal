# For developers: reading a ChemDraw drawing from the clipboard

In the desktop app the web clipboard hides ChemDraw's own formats, but Electron's clipboard can read them:

```js
const { clipboard } = window.require("electron");            // desktop only
const bytes = clipboard.readBuffer("ChemDraw Interchange Format");
if (bytes.length) console.log(new TextDecoder().decode(bytes.slice(0, 8)));   // "VjCD0100": a binary CDX file
```

- Windows lists custom formats only by name, so `availableFormats()` may not show them: ask for the name anyway.
- `MDLCT` holds a Molfile in which every line starts with one byte for its length.
- ChemEdit reads the formats in `src/plugin/clipboard.ts` and the bytes in `src/chem/cdx.ts` (`isCdx`, `parseCdx`, `mdlctToMolfile`).
- Put CDXML text on the clipboard with *Copy CDXML (ChemDraw)*; in ChemDraw use *Edit → Paste Special → CDXML Text*.
