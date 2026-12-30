import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const outDir = path.join(rootDir, "www");

const entriesToCopy = [
  "index.html",
  "style.css",
  "game.js",
  "questions.js",
  "manifest.json",
  "sw.js",
  "Assets",
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const entry of entriesToCopy) {
  const src = path.join(rootDir, entry);
  const dest = path.join(outDir, entry);
  if (!fs.existsSync(src)) {
    console.warn(`[copy-web] Lewati (tidak ditemukan): ${entry}`);
    continue;
  }
  fs.cpSync(src, dest, { recursive: true });
  console.log(`[copy-web] Disalin: ${entry} -> www/${entry}`);
}

console.log("[copy-web] Selesai menyiapkan folder www/ untuk Capacitor.");
