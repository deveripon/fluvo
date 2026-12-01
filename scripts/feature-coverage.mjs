// Checks that every feature in catalogue.json is traced to code: an ID like "PAY-03", or a
// range like "PAY-01…05", in a comment next to the component, route or script that builds it.
//   node scripts/feature-coverage.mjs        → summary, exits 1 if anything is missing
//   node scripts/feature-coverage.mjs --list → every ID with the files that mention it
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const catalogue = JSON.parse(readFileSync(join(root, "catalogue.json"), "utf8"));
const dirs = ["apps/web/src", "ops"];
const exts = /\.(tsx?|mjs|js|md|sh|conf)$/;

const where = new Map();
const note = (id, file) => where.set(id, (where.get(id) ?? new Set()).add(file));

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (exts.test(name)) scan(path);
  }
}

function scan(path) {
  const text = readFileSync(path, "utf8");
  const file = relative(root, path);
  for (const [, id] of text.matchAll(/\b([A-Z]{2,4}-\d{2})\b/g)) note(id, file);
  for (const [, prefix, from, to] of text.matchAll(/\b([A-Z]{2,4})-(\d{2})\s*(?:…|\.\.\.|–)\s*(\d{2})\b/g)) {
    for (let n = Number(from); n <= Number(to); n += 1) note(`${prefix}-${String(n).padStart(2, "0")}`, file);
  }
}

dirs.forEach((d) => walk(join(root, d)));

const missing = catalogue.filter((f) => !where.has(f.id));
if (process.argv.includes("--list")) {
  for (const f of catalogue) console.log(`${f.id.padEnd(7)} ${f.feature}\n        ${[...(where.get(f.id) ?? ["—"])].join("\n        ")}`);
}
console.log(`${catalogue.length - missing.length} of ${catalogue.length} features traced to code.`);
for (const f of missing) console.log(`  missing ${f.id} ${f.feature}`);
process.exit(missing.length ? 1 : 0);
