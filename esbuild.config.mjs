import esbuild from "esbuild";
import { readFileSync, writeFileSync } from "fs";
import { createHash } from "crypto";

const prod = process.argv[2] === "production";
const banner = "/* ChemEdit — lightweight chemical structure editor for Obsidian. Generated bundle; see src/ for sources. */";

// styles.css = editor + plugin chrome + attachment viewer (no styles are injected at runtime)
// a fingerprint of the stylesheet goes into both styles.css and main.js, so the plugin can warn
// when styles.css comes from another build (independent of the version number in manifest.json)
const css = ["src/editor/editor.css", "src/plugin/plugin.css", "src/attach/attach.css"].map((f) => readFileSync(f, "utf8")).join("\n");
const cssId = createHash("sha1").update(css).digest("hex").slice(0, 10);
writeFileSync("styles.css", css + `\n.ce-css-probe{--ce-css-id:"${cssId}"}\n`);

const ctx = await esbuild.context({
  banner: { js: banner },
  entryPoints: ["src/plugin/main.ts"],
  bundle: true,
  external: ["obsidian", "electron", "@codemirror/*", "@lezer/*"],
  format: "cjs",
  target: "es2020",
  loader: { ".css": "text" },
  define: { __CE_CSS_ID__: JSON.stringify(cssId) },
  logLevel: "info",
  sourcemap: prod ? false : "inline",
  treeShaking: true,
  minify: prod,
  outfile: "main.js",
});
if (prod) { await ctx.rebuild(); process.exit(0); } else { await ctx.watch(); }
