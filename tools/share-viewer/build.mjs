import esbuild from "esbuild";
import { copyFileSync, existsSync, mkdirSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";

const here = dirname(fileURLToPath(import.meta.url));
const site = process.argv[2] ? resolve(process.argv[2]) : join(here, "out");
if (process.argv[2] && !existsSync(site)) { console.error("There is no folder " + site); process.exit(1); }
mkdirSync(join(site, "assets"), { recursive: true });
await esbuild.build({ entryPoints: [join(here, "viewer.ts")], bundle: true, minify: true, format: "iife", target: "es2020", outfile: join(site, "assets/eln-viewer.js"), banner: { js: "/* ChemEdit share page, built from ChemEdit-Universal/tools/share-viewer */" }, logLevel: "info" });
copyFileSync(join(here, "elnviewer.html"), join(site, "elnviewer.html"));
