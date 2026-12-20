declare module "*.css" { const content: string; export default content; }

/** Fingerprint of styles.css, injected by the build (esbuild `define`). */
declare const __CE_CSS_ID__: string;
