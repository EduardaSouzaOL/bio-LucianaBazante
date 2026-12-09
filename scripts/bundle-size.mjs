// Confere a meta de bundle: JS abaixo de 120 KB gzip. Rode depois de `npm run build`.
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const LIMITE = 120 * 1024;
const js = readdirSync("dist/assets").filter((f) => f.endsWith(".js"));
const total = js.reduce((s, f) => s + gzipSync(readFileSync(`dist/assets/${f}`)).length, 0);
console.log(`JS gzip: ${(total / 1024).toFixed(1)} KB (meta: 120 KB)`);
if (total > LIMITE) process.exit(1);
