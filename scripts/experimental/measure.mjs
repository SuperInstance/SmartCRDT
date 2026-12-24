#!/usr/bin/env node
/**
 * Runs the tests and the type check of the experimental packages, and records what came out,
 * failures above all, in docs/experimental/results/. Then run chart.mjs.
 *
 *   node scripts/experimental/measure.mjs              all of them (hours)
 *   node scripts/experimental/measure.mjs vector-db    only these
 */

import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import ts from "typescript";
import { DOCS, ROOT, experimentalUnits, git } from "./packages.mjs";

const PACKAGE_LIMIT = 200_000; // ms for a package, and if that is too short
const FILE_LIMIT = 150_000; // for each of its files

const only = process.argv.slice(2);
const scratch = mkdtempSync(join(tmpdir(), "experimental-"));

export const shorten = text =>
  text
    // eslint-disable-next-line no-control-regex
    .replace(/\u001b\[[0-9;]*m/g, "")
    .replaceAll(`file://${ROOT}/`, "")
    .replaceAll(`${ROOT}/`, "")
    .replace(/__vite_ssr_import_\d+__\./g, "");

/** The message, and the first line of the stack that is ours */
export function summarize(message) {
  const lines = shorten(message).split("\n");
  const stack = lines.findIndex(line => /^\s+at /.test(line));
  const text = (stack < 0 ? lines : lines.slice(0, stack))
    .join("\n")
    .trim()
    .slice(0, 600);
  const at = lines
    .find(line => /^\s+at .*packages\//.test(line))
    ?.match(/packages\/[^\s)]+/)?.[0];
  return { message: text, ...(at && { at }) };
}

export function condense(report) {
  const result = {
    passed: 0,
    failed: 0,
    skipped: 0,
    failures: [],
    unloadable: [],
  };
  for (const file of report.testResults) {
    const name = relative(ROOT, file.name);
    if (file.status === "failed" && file.assertionResults.length === 0) {
      result.unloadable.push({
        file: name,
        ...summarize(file.message || "no message"),
      });
    }
    for (const test of file.assertionResults) {
      if (test.status === "passed") result.passed++;
      else if (test.status !== "failed") result.skipped++;
      else {
        result.failed++;
        result.failures.push({
          file: name,
          test: [...test.ancestorTitles, test.title].join(" > "),
          ...summarize(test.failureMessages[0] ?? ""),
        });
      }
    }
  }
  return result;
}

const untracked = () =>
  git("ls-files", "--others", "--exclude-standard").split("\n");

function vitest(files, limit) {
  const output = join(scratch, "report.json");
  rmSync(output, { force: true });
  const before = new Set(untracked());
  spawnSync(
    "npx",
    ["vitest", "run", ...files, "--reporter=json", `--outputFile=${output}`],
    {
      cwd: ROOT,
      stdio: "ignore",
      timeout: limit,
      killSignal: "SIGKILL",
    }
  );
  // Some tests write reports into the directory that they are run from
  for (const file of untracked()) {
    if (file && !before.has(file)) rmSync(resolve(ROOT, file));
  }
  return existsSync(output)
    ? condense(JSON.parse(readFileSync(output, "utf8")))
    : null;
}

function runTests(files) {
  const total = {
    passed: 0,
    failed: 0,
    skipped: 0,
    failures: [],
    unloadable: [],
    unfinished: [],
  };
  if (files.length === 0) return total;

  const add = part => {
    for (const key of Object.keys(part)) {
      total[key] = Array.isArray(part[key])
        ? [...total[key], ...part[key]]
        : total[key] + part[key];
    }
  };
  const all = vitest(files, PACKAGE_LIMIT);
  if (all) {
    add(all);
  } else {
    for (const file of files) {
      const part = vitest([file], FILE_LIMIT);
      if (part) add(part);
      else total.unfinished.push(file);
    }
  }
  return total;
}

const configuration = ts.convertCompilerOptionsFromJson(
  ts.readConfigFile(resolve(ROOT, "tsconfig.base.json"), ts.sys.readFile).config
    .compilerOptions,
  ROOT
).options;
const paths = Object.fromEntries(
  ts.sys.getDirectories(resolve(ROOT, "packages")).flatMap(name => [
    [`@lsi/${name}`, [`packages/${name}/src/index.ts`]],
    [
      `@lsi/${name}/*`,
      [`packages/${name}/src/*`, `packages/${name}/src/*/index.ts`],
    ],
  ])
);

/** As strict as for the required packages, but unused names are not counted */
export function checkTypes(files) {
  const program = ts.createProgram(
    files.map(file => resolve(ROOT, file)),
    {
      ...configuration,
      baseUrl: ROOT,
      paths,
      noEmit: true,
      composite: false,
      incremental: false,
      declaration: false,
      declarationMap: false,
      rootDir: undefined,
      skipLibCheck: true,
      noUnusedLocals: false,
      noUnusedParameters: false,
      types: ["node"],
      jsx: ts.JsxEmit.ReactJSX,
      lib: ["lib.es2022.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
    }
  );
  return files.flatMap(file => {
    const source = program.getSourceFile(resolve(ROOT, file));
    return [
      ...program.getSyntacticDiagnostics(source),
      ...program.getSemanticDiagnostics(source),
    ]
      .filter(({ category }) => category === ts.DiagnosticCategory.Error)
      .map(
        ({ code, start, messageText }) =>
          `${file}:${source.getLineAndCharacterOfPosition(start).line + 1} TS${code} ` +
          shorten(ts.flattenDiagnosticMessageText(messageText, " ")).slice(
            0,
            200
          )
      );
  });
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  for (const unit of experimentalUnits()) {
    if (only.length > 0 && !only.includes(unit.name)) continue;
    const started = Date.now();
    const result = {
      name: unit.name,
      measured: new Date().toISOString().slice(0, 10),
      commit: git("describe", "--always", "--dirty", "--exclude", "*"),
      node: process.version,
      tests: runTests(unit.tests),
      typeErrors: checkTypes(unit.source),
    };
    writeFileSync(
      resolve(DOCS, "results", `${unit.name}.json`),
      JSON.stringify(result, null, 1) + "\n"
    );
    console.log(
      `${unit.name}: ${result.tests.passed} passed, ${result.tests.failed} failed,`,
      `${result.typeErrors.length} type errors (${Math.round((Date.now() - started) / 1000)} s)`
    );
  }
  rmSync(scratch, { recursive: true });
}
