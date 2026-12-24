#!/usr/bin/env node
/**
 * Runs the linter or the tests on the required packages, which required-packages.json lists.
 *
 *   node scripts/required.mjs lint
 *   node scripts/required.mjs test [arguments for vitest]
 */

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const { packages, experimentalModules } = JSON.parse(
  readFileSync(new URL("../required-packages.json", import.meta.url), "utf8")
);
const directories = packages.map(name => `packages/${name}/`);
const missing = [...directories, ...experimentalModules].filter(
  path => !existsSync(path)
);
if (missing.length > 0) {
  throw new Error(
    `required-packages.json names what does not exist: ${missing.join(", ")}`
  );
}

const [task, ...rest] = process.argv.slice(2);
const commands = {
  lint: ["eslint", ...directories, "--ext", ".ts", "--quiet", ...rest],
  test: [
    "vitest",
    "run",
    ...directories,
    ...experimentalModules.flatMap(path => ["--exclude", `**/${path}/**`]),
    ...rest,
  ],
};
if (!commands[task]) {
  throw new Error(`Say what to run: ${Object.keys(commands).join(" or ")}`);
}

const { status } = spawnSync("npx", commands[task], { stdio: "inherit" });
process.exit(status ?? 1);
