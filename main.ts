// FridayLens — entry packager.
// Copies app/ and screenshots/ next to this file into the output directory
// (MAKEFUN_OUTPUT_DIR, default /output) and writes dossier.json there using
// the make.fun frontend dossier library. Node 22 stdlib only, no build step.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

function copyTree(name: string): number {
  const src = join(here, name);
  if (!existsSync(src)) throw new Error(`missing ${name}/ next to main.ts`);
  cpSync(src, join(out, name), { recursive: true });
  return countFiles(join(out, name));
}

function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    n += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return n;
}

mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}
const appFiles = copyTree("app");
const shotFiles = copyTree("screenshots");
if (!existsSync(join(out, "app", "index.html"))) {
  throw new Error("app/index.html missing after copy");
}
console.log(`copied ${appFiles} app files, ${shotFiles} screenshots to ${out}`);

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`wrote ${join(out, "dossier.json")} (${dossier.length} bytes)`);
