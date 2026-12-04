import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const standalone = path.join(root, ".next", "standalone");

if (!fs.existsSync(standalone)) {
  console.error("Folder .next/standalone tidak ada. Jalankan `npm run build` dulu.");
  process.exit(1);
}

function copyDir(from, to) {
  fs.cpSync(from, to, { recursive: true, force: true });
}

copyDir(path.join(root, "public"), path.join(standalone, "public"));
copyDir(path.join(root, ".next", "static"), path.join(standalone, ".next", "static"));

const schemaSource = path.join(root, "lib", "schema.sql");
const schemaTarget = path.join(standalone, "lib", "schema.sql");
fs.mkdirSync(path.dirname(schemaTarget), { recursive: true });
fs.copyFileSync(schemaSource, schemaTarget);

fs.mkdirSync(path.join(standalone, "data", "uploads"), { recursive: true });

console.log("Standalone siap: .next/standalone");
console.log("Jalankan dengan:");
console.log("  cd .next/standalone");
console.log("  PORT=3000 HOSTNAME=0.0.0.0 node server.js");
console.log("Atau lewat Docker: docker compose up --build");
