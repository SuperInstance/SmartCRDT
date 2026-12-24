/** What the experimental packages are, and where their charts live */

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const DOCS = resolve(ROOT, "docs/experimental");

export const required = JSON.parse(
  readFileSync(resolve(ROOT, "required-packages.json"), "utf8")
);

export const git = (...args) =>
  execFileSync("git", args, {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 1 << 28,
  }).trim();

const tracked = git("ls-files", "packages").split("\n");
const isTest = file => /\.(test|spec)\.tsx?$|\/__tests__\//.test(file);

/** Each with the name of its chart, its directory, its source files and its test files */
export function experimentalUnits() {
  const names = [...new Set(tracked.map(file => file.split("/")[1]))].filter(
    name =>
      name &&
      !required.packages.includes(name) &&
      tracked.some(f => f.startsWith(`packages/${name}/`))
  );
  const directories = [
    ...names.map(name => [name, `packages/${name}`]),
    ...required.experimentalModules.map(path => [
      `${path.split("/")[1]}-${basename(path)}`,
      path,
    ]),
  ];

  return directories
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([name, directory]) => {
      const files = tracked.filter(
        file => file.startsWith(`${directory}/`) && /\.tsx?$/.test(file)
      );
      return {
        name,
        directory,
        source: files.filter(file => !isTest(file) && !file.endsWith(".d.ts")),
        tests: files.filter(isTest),
      };
    });
}
