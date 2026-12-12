import { Font } from "@react-pdf/renderer";
import Module from "node:module";

const resolve = Module.createRequire(process.cwd() + "/package.json").resolve;
let registered = false;

export function registerFonts() {
  if (registered) return;
  Font.registerHyphenationCallback(word => [word]);
  Font.register({
    family: "Roboto",
    fonts: [
      { src: resolve("@fontsource/roboto/files/roboto-latin-400-normal.woff"), fontWeight: 400 },
      { src: resolve("@fontsource/roboto/files/roboto-latin-400-italic.woff"), fontWeight: 400, fontStyle: "italic" },
      { src: resolve("@fontsource/roboto/files/roboto-latin-500-normal.woff"), fontWeight: 500 },
      { src: resolve("@fontsource/roboto/files/roboto-latin-700-normal.woff"), fontWeight: 700 },
    ],
  });
  registered = true;
}
