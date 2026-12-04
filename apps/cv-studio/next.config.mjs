export default {
  transpilePackages: ["@repo/cv"],
  serverExternalPackages: ["@react-pdf/renderer", "pdfjs-dist", "@fontsource/roboto"],
  outputFileTracingIncludes: {"/*":["../../node_modules/@fontsource/roboto/files/roboto-latin-*.woff"]},
};
