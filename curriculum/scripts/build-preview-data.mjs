import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const lessonsDir = path.resolve(here, "../lessons");
const outPath = path.resolve(here, "../../public/curriculum/preview/lessons-bundle.js");

const index = JSON.parse(fs.readFileSync(path.join(lessonsDir, "index.json"), "utf8"));
const lessons = index.lessons.map((entry) => {
  const data = JSON.parse(fs.readFileSync(path.join(lessonsDir, entry.file), "utf8"));
  return data;
});

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(
  outPath,
  `// Auto-generated from curriculum/lessons/*.json by build-preview-data.mjs\nwindow.SIMUIDE_CURRICULUM = ${JSON.stringify({ index, lessons }, null, 2)};\n`,
  "utf8"
);
console.log(`Bundled ${lessons.length} lessons to ${outPath}`);
