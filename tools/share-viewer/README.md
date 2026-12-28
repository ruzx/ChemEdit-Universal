# Page behind "Share link"

`elnviewer.html` and `viewer.ts` make https://ruzx.github.io/elnviewer.html. It uses the plugin's own drawing and calculation code, so a shared experiment looks the same as in Obsidian.

```bash
npm run viewer -- ../ruzx.github.io     # writes elnviewer.html and assets/eln-viewer.js there
```

Run it again when `src/chem/share.ts`, the drawing or the calculation changes, then commit and push that repository. Without a folder the two files go to `tools/share-viewer/out/`.
