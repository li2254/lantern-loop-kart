// Lantern Loop Kart — make.fun staging entry (Node 22, TypeScript).
// Copies game/ + screenshots/ into the output directory and writes
// dossier.json via the official kit's buildDossier(). Deterministic:
// sorted file order, no timestamps, writes directly into the output
// directory (never a temp dir in its parent, which may be read-only).
import { buildDossier } from "./vendor/makefun-game.ts";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const sourceDir = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "dist");

function isInside(child: string, parent: string): boolean {
  const rel = path.relative(parent, child);
  return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
}

function guardOutputDir(): void {
  if (outputDir === path.parse(outputDir).root) {
    throw new Error(`refusing to stage into filesystem root: ${outputDir}`);
  }
  if (outputDir === sourceDir || isInside(sourceDir, outputDir)) {
    throw new Error(
      `output dir ${outputDir} would replace the source tree ${sourceDir}`);
  }
  for (const sub of ["game", "screenshots"]) {
    const src = path.join(sourceDir, sub);
    if (outputDir === src || isInside(src, outputDir)) {
      throw new Error(`output dir ${outputDir} would replace source ${src}`);
    }
  }
}

function listFilesSorted(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string): void => {
    const entries = fs.readdirSync(d, { withFileTypes: true })
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) out.push(full);
    }
  };
  walk(dir);
  return out.sort();
}

function stageTree(sub: string, filter?: (name: string) => boolean): number {
  const srcDir = path.join(sourceDir, sub);
  const dstDir = path.join(outputDir, sub);
  fs.rmSync(dstDir, { recursive: true, force: true });
  fs.mkdirSync(dstDir, { recursive: true });
  let count = 0;
  for (const file of listFilesSorted(srcDir)) {
    const rel = path.relative(srcDir, file);
    if (filter && !filter(rel)) continue;
    if (Buffer.byteLength(rel.split(path.sep).join("/")) > CAPS.game_path_max_bytes) {
      throw new Error(`path too long: ${rel}`);
    }
    const dst = path.join(dstDir, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, fs.readFileSync(file));
    count++;
  }
  return count;
}

async function main(): Promise<void> {
  guardOutputDir();
  fs.mkdirSync(outputDir, { recursive: true });

  const gameFiles = stageTree("game");
  if (gameFiles === 0 || gameFiles > CAPS.game_max_files) {
    throw new Error(`game/ must contain 1..${CAPS.game_max_files} files, got ${gameFiles}`);
  }
  const shots = stageTree("screenshots",
    (name) => name.toLowerCase().endsWith(".jpg"));
  if (shots === 0 || shots > CAPS.screenshots.max) {
    throw new Error(`screenshots/ must contain 1..${CAPS.screenshots.max} JPGs, got ${shots}`);
  }

  const dossier: unknown = await buildDossier(outputDir, CAPS);
  const dossierPath = path.join(outputDir, "dossier.json");
  if (typeof dossier === "string") {
    fs.writeFileSync(dossierPath, dossier);
  } else if (dossier instanceof Uint8Array) {
    fs.writeFileSync(dossierPath, dossier);
  } else if (dossier !== undefined && dossier !== null) {
    fs.writeFileSync(dossierPath, JSON.stringify(dossier, null, 2) + "\n");
  }
  console.log(
    `staged ${gameFiles} game file(s), ${shots} screenshot(s) -> ${outputDir}`);
}

await main();
