#!/usr/bin/env node
/**
 * Prepara o manifest e (opcionalmente) empacota a extensão para a Chrome Web Store.
 *
 * Uso:
 *   node scripts/prepare-extension.mjs              # só gera manifest (dev+prod matches)
 *   node scripts/prepare-extension.mjs --prod        # manifest só com origem de produção
 *   node scripts/prepare-extension.mjs --prod --zip  # build popup + zip limpo
 */

import { execSync } from "node:child_process";
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const extensionDir = path.join(root, "extension");

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return {};
  const out = {};
  for (const line of readFileSync(filePath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

const fileEnv = {
  ...loadEnvFile(path.join(root, ".env")),
  ...loadEnvFile(path.join(root, ".env.local")),
};

const env = { ...fileEnv, ...process.env };
const isProd = process.argv.includes("--prod");
const wantZip = process.argv.includes("--zip");

function normalizeOrigin(raw) {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.origin;
  } catch {
    return null;
  }
}

const appUrl =
  env.VITE_APP_URL ||
  env.NEXT_PUBLIC_APP_URL ||
  (isProd ? "" : "http://localhost:3000");

const origin = normalizeOrigin(appUrl);
if (!origin) {
  console.error(
    "Defina VITE_APP_URL ou NEXT_PUBLIC_APP_URL (ex.: https://seu-app.vercel.app)",
  );
  process.exit(1);
}

if (isProd && (origin.includes("localhost") || origin.includes("127.0.0.1"))) {
  console.error(
    "Build de produção não pode usar localhost. Defina a URL pública da Vercel.",
  );
  process.exit(1);
}

const baseManifest = JSON.parse(
  readFileSync(path.join(extensionDir, "manifest.base.json"), "utf8"),
);

const devMatches = [
  "http://localhost:3000/*",
  "http://localhost:3001/*",
  "http://localhost:3002/*",
  "http://127.0.0.1:3000/*",
  "http://127.0.0.1:3001/*",
  "http://127.0.0.1:3002/*",
];

const matches = isProd
  ? [`${origin}/*`]
  : Array.from(new Set([...devMatches, `${origin}/*`]));

baseManifest.externally_connectable = { matches };

writeFileSync(
  path.join(extensionDir, "manifest.json"),
  `${JSON.stringify(baseManifest, null, 2)}\n`,
);

console.log(
  `manifest.json atualizado (${isProd ? "prod" : "dev"}) → ${matches.join(", ")}`,
);

writeFileSync(
  path.join(extensionDir, "popup-src", "runtime-config.json"),
  `${JSON.stringify({ appUrl: origin, boardUrl: `${origin}/board` }, null, 2)}\n`,
);

if (wantZip) {
  console.log("Building popup…");
  execSync("npm run build:extension", {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      VITE_APP_URL: origin,
      VITE_BOARD_URL: `${origin}/board`,
    },
  });

  // Re-write manifest after vite (emptyOutDir only clears popup/)
  writeFileSync(
    path.join(extensionDir, "manifest.json"),
    `${JSON.stringify(baseManifest, null, 2)}\n`,
  );

  const dist = path.join(root, "dist-extension");
  const staging = path.join(dist, "package");
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(staging, { recursive: true });

  copyFileSync(
    path.join(extensionDir, "manifest.json"),
    path.join(staging, "manifest.json"),
  );
  copyFileSync(
    path.join(extensionDir, "background.js"),
    path.join(staging, "background.js"),
  );
  cpSync(path.join(extensionDir, "icons"), path.join(staging, "icons"), {
    recursive: true,
  });
  cpSync(path.join(extensionDir, "popup"), path.join(staging, "popup"), {
    recursive: true,
  });

  const zipPath = path.join(dist, "markboard-extension.zip");
  execSync(`zip -r "${zipPath}" .`, { cwd: staging, stdio: "inherit" });
  console.log(`Pacote limpo: ${zipPath}`);
  console.log("Envie este zip na Chrome Web Store (não a pasta extension/ inteira).");
}
