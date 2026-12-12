import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");

export default {
  // Self-contained server bundle for the Docker image.
  output: "standalone",
  outputFileTracingRoot: root,
  transpilePackages: ["@repo/cv"],
  serverExternalPackages: ["@react-pdf/renderer", "pdfjs-dist", "@fontsource/roboto"],
  outputFileTracingIncludes: {"/*":[
    "../../node_modules/@fontsource/roboto/files/roboto-latin-*.woff",
    // pdf.js loads its worker dynamically, so tracing misses it.
    "../../node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs",
  ]},
};
