import { build } from "vite";
import fs from "node:fs";
const { output } = await build({
  logLevel: "error",
  build: {
    write: false,
    assetsInlineLimit: 8000000,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
let js = output.find((o) => o.type === "chunk").code;
const css = output.find((o) => o.fileName.endsWith(".css")).source;
fs.writeFileSync(
  "../Credora_3D_Light.html",
  fs
    .readFileSync("index.html", "utf8")
    .replace("</head>", () => "<style>" + css + "</style></head>")
    .replace(
      /<script type="module"[^>]*><\/script>/,
      () =>
        '<script type="module">' +
        js.replaceAll("</script", "<\\/script") +
        "</script>",
    ),
);
