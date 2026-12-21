const { cpSync, mkdirSync } = require("node:fs");
const { join, resolve } = require("node:path");

const root = resolve(__dirname, "..");
const output = join(root, "dist");
mkdirSync(output, { recursive: true });
for (const file of ["index.html", "acerca.html", "productos.html", "css/styles.css",
    "explora.html", "css/explora.css", "js/explora.js", "assets/fonts",
    "js/scripts.js", "js/english.js", "assets/favicon.ico", "assets/img/logo-algas-transparent.svg", "media", "LICENSE"]) {
    cpSync(join(root, file), join(output, file), { recursive: true });
}
