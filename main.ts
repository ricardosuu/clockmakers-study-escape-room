// The Clockmaker's Study — hand-in program (Node standard library only).
// Copies the static game/ folder and the screenshots into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere), then
// writes dossier.json with the vendored make.fun library. Screenshot
// copying skips dot-files and anything that is not a PNG/JPEG, so a stray
// placeholder can never poison the dossier. Running it twice produces a
// byte-identical dossier.json.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });

const shotsIn = join(root, "screenshots");
const shotsOut = join(out, "screenshots");
mkdirSync(shotsOut, { recursive: true });
if (existsSync(shotsIn)) {
  for (const name of readdirSync(shotsIn).sort()) {
    if (name.startsWith(".")) continue;
    if (!/\.(png|jpe?g)$/i.test(name)) continue;
    cpSync(join(shotsIn, name), join(shotsOut, name));
  }
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log(`dossier.json written to ${join(out, "dossier.json")}`);
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${(err as Error).message}`);
  process.exitCode = 1;
}
