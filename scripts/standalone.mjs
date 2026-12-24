#!/usr/bin/env node
/**
 * Installs each required package by itself, as somebody would who wants only that one, and has it
 * do its work: in an empty folder, without optional packages, without a network, without settings.
 *
 *   npm run build && npm run test:standalone            all of them
 *   npm run build && npm run test:standalone -- cascade only this one
 *
 * It also checks that each package declares what it imports, and imports what it declares.
 */

import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { builtinModules } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(
  import.meta.dirname ?? new URL(".", import.meta.url).pathname,
  ".."
);
const { packages } = JSON.parse(
  readFileSync(join(root, "required-packages.json"), "utf8")
);
const only = process.argv.slice(2);
const manifest = name =>
  JSON.parse(
    readFileSync(join(root, "packages", name, "package.json"), "utf8")
  );

/** What each package is for, in a few lines. It has to throw if it does not work */
const jobs = {
  "app-cli": `ok(Object.keys(it).length > 0)`,
  "app-manager": `const m = new it.AppManager({ appsDir: home + '/apps' }); await m.initialize?.(); ok(m)`,
  cascade: `
    const router = new it.CascadeRouter();
    const decision = await router.route('What is 2 + 2?', { timestamp: Date.now(), sessionId: 's', query: 'What is 2 + 2?' });
    ok(['local', 'cloud', 'hybrid'].includes(decision.backend ?? decision.route), JSON.stringify(decision));
    const cache = new it.SemanticCache({ maxSize: 10 });
    ok(cache.size !== undefined);`,
  cli: `
    const run = (...args) => execFileSync(process.execPath, [bin('cli'), ...args], { encoding: 'utf8', env: { ...process.env, HOME: home } });
    ok(run('--help').includes('Usage'));
    run('config', 'list');`,
  config: `const c = new it.ConfigManager(home + '/config.yaml'); ok((await c.load()).components_path)`,
  core: `
    const m = new it.HardwareMonitor();
    const { cpu, memory } = await m.captureState();
    ok(cpu.totalCores === os.cpus().length, 'made-up cores');
    ok(Math.abs(memory.total - os.totalmem() / 2 ** 20) < 2, 'made-up memory');`,
  embeddings: `
    const s = new it.OpenAIEmbeddingService({ apiKey: '', enableFallback: true });
    const { embedding, usedFallback } = await s.embed('hello');
    ok(embedding.length === 1536 && usedFallback);`,
  "fleet-collab": `
    const [a, b] = [new it.FleetCollabStore('a'), new it.FleetCollabStore('b')];
    a.config.set('k', 1); b.merge(a); ok(b.config.get('k') === 1);`,
  manager: `const m = new it.ComponentManager({ registry_url: 'http://127.0.0.1:9', cache_path: home + '/c', components_path: home + '/p', config_path: home + '/c/config', max_cache_size: 1e6, auto_update: false, hardware_profile: 'low', concurrent_downloads: 1, timeout: 500 }); await m.initialize(); ok((await m.list()).length === 0)`,
  privacy: `
    const found = await new it.PIIDetector().detect('mail jane.doe@example.com');
    ok(found.length > 0);
    const { vector } = await new it.IntentEncoder({ epsilon: 1 }).encode('hello');
    ok(vector.length === 768);`,
  protocol: `ok(it.parseConstraint && it.CARTRIDGE_MANIFEST_SCHEMA)`,
  registry: `ok(new it.ComponentRegistry())`,
  resolver: `ok(it.DependencyResolver)`,
  semver: `ok(Object.keys(it).length > 0)`,
  state: `const s = new it.StateManager({ n: 1 }); s.set('n', 2); ok(s.getState().n === 2)`,
  utils: `ok(Object.keys(it).length > 0)`,
  "vljepa-abtesting": `ok(new it.SignificanceTester().calculateSampleSize(0.5) === 63)`,
};

const problems = [];

// 1. Declared is what is imported
for (const name of packages) {
  const {
    dependencies = {},
    peerDependencies = {},
    peerDependenciesMeta = {},
  } = manifest(name);
  const dist = join(root, "packages", name, "dist");
  const imported = new Set();
  // The .d.ts files too: who uses a package needs the types that its own types mention
  for (const file of readdirSync(dist, { recursive: true })) {
    if (
      !/\.(js|d\.ts)$/.test(file) ||
      /\.(test|benchmark|example)\.|__tests__|\/zkp\//.test(file)
    )
      continue;
    const text = readFileSync(join(dist, file), "utf8").replace(
      /^\s*(\*|\/\/|\/\*).*$/gm,
      ""
    );
    for (const match of text.matchAll(
      /^(?:import|export)\s[^;'"]*?from\s+["']([^"'.][^"']*)["']|^import\s+["']([^"'.][^"']*)["']|\bimport\(\s*["']([^"'.][^"']*)["']/gm
    )) {
      const id = match[1] ?? match[2] ?? match[3];
      const from = id
        .split("/")
        .slice(0, id.startsWith("@") ? 2 : 1)
        .join("/");
      if (!from.startsWith("node:") && !builtinModules.includes(from))
        imported.add(from);
    }
  }
  // The binding to Rust is looked for and cannot be built yet: docs/experimental/charts/native.md
  imported.delete("@lsi/native");
  for (const one of imported) {
    if (one.startsWith("@lsi/") && !packages.includes(one.slice(5)))
      problems.push(`${name} imports ${one}, which is experimental`);
    if (!(one in dependencies) && !(one in peerDependencies))
      problems.push(`${name} imports ${one} and does not declare it`);
  }
  for (const one of Object.keys(dependencies)) {
    if (!imported.has(one))
      problems.push(`${name} declares ${one} and does not import it`);
  }
  for (const one of Object.keys(peerDependencies)) {
    if (!peerDependenciesMeta[one]?.optional)
      problems.push(`${name} should mark ${one} as optional`);
  }
  if (!jobs[name])
    problems.push(`scripts/standalone.mjs does not say what ${name} is for`);
}

// 2. Alone, it works
const work = mkdtempSync(join(tmpdir(), "standalone-"));
const packed = {};
for (const name of packages) {
  const out = execFileSync(
    "npm",
    ["pack", "--json", "--ignore-scripts", "--pack-destination", work],
    {
      cwd: join(root, "packages", name),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }
  );
  packed[`@lsi/${name}`] = join(work, JSON.parse(out)[0].filename);
}

for (const name of packages) {
  if (only.length > 0 && !only.includes(name)) continue;
  const folder = join(work, name);
  mkdirSync(join(folder, "home"), { recursive: true });
  // The packages of this repository are not published, so npm is told where they are
  const needed = new Set();
  const collect = one => {
    if (needed.has(one)) return;
    needed.add(one);
    Object.keys(manifest(one.slice(5)).dependencies ?? {})
      .filter(d => d.startsWith("@lsi/"))
      .forEach(collect);
  };
  collect(`@lsi/${name}`);
  writeFileSync(
    join(folder, "package.json"),
    JSON.stringify({
      type: "module",
      dependencies: { [`@lsi/${name}`]: `file:${packed[`@lsi/${name}`]}` },
      overrides: Object.fromEntries(
        [...needed]
          .filter(one => one !== `@lsi/${name}`)
          .map(one => [one, `file:${packed[one]}`])
      ),
    })
  );
  const install = spawnSync(
    "npm",
    [
      "install",
      "--omit=optional",
      "--omit=peer",
      "--no-audit",
      "--no-fund",
      "--prefer-offline",
    ],
    { cwd: folder, encoding: "utf8" }
  );
  if (install.status !== 0) {
    problems.push(`${name} cannot be installed: ${install.stderr.slice(-600)}`);
    continue;
  }
  writeFileSync(
    join(folder, "job.mjs"),
    `import { ok } from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import os from 'node:os';
const home = process.env.HOME;
const bin = name => { const p = 'node_modules/@lsi/' + name + '/'; const b = JSON.parse(readFileSync(p + 'package.json', 'utf8')).bin; return p + (typeof b === 'string' ? b : Object.values(b)[0]); };
globalThis.fetch = async url => { throw new TypeError('there is no network: ' + url); };
const it = await import('@lsi/${name}');
${jobs[name]}
process.exit(0);
`
  );
  // Only what every process needs: no keys, no addresses, nothing that this machine happens to have
  const env = { PATH: process.env.PATH, HOME: join(folder, "home") };
  const job = spawnSync(process.execPath, ["job.mjs"], {
    cwd: folder,
    env,
    encoding: "utf8",
    timeout: 60_000,
  });
  const count = readdirSync(join(folder, "node_modules"), {
    recursive: true,
  }).filter(f => /^(@[^/]+\/)?[^/@.]+\/package\.json$/.test(f)).length;
  if (job.status === 0)
    console.log(
      `${name}: works alone, with ${count - needed.size} packages from npm`
    );
  else
    problems.push(
      `${name} does not work alone:\n${(job.stderr || String(job.error)).slice(0, 1500)}`
    );
}
rmSync(work, { recursive: true, force: true });

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
