#!/usr/bin/env node
/**
 * Writes docs/experimental/charts/ and the table in docs/experimental/README.md from
 *
 *   docs/experimental/notes/<name>.md      written by hand
 *   docs/experimental/results/<name>.json  written by measure.mjs
 *
 * With --check it writes nothing, and fails if a package has no notes or results, or if a
 * chart is not what these would give, its size apart.
 */

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { builtinModules } from "node:module";
import { resolve } from "node:path";
import { DOCS, ROOT, experimentalUnits, required } from "./packages.mjs";

const check = process.argv.includes("--check");
const problems = [];
const read = path => (existsSync(path) ? readFileSync(path, "utf8") : null);

// The size of a package changes with every edit, and that alone should not fail a check
const written = text =>
  text.replace(
    /^\| (Size|Imported and not declared|Compiled by .*?) \|.*\n/gm,
    ""
  );

function write(path, text) {
  if (!check) writeFileSync(path, text);
  else if (written(read(path) ?? "") !== written(text)) {
    problems.push(`${path.replace(`${ROOT}/`, "")} is out of date`);
  }
}

const count = (number, noun) =>
  `${number.toLocaleString("en")} ${noun}${number === 1 ? "" : "s"}`;
const cell = text => text.replaceAll("|", "\\|").replace(/\s+/g, " ").trim();
const code = text => `\`${cell(text).replaceAll("`", "'")}\``;

const root = JSON.parse(read(resolve(ROOT, "package.json")));

/** The packages from npm that the source imports and nobody declares */
function undeclared(directory, files) {
  const own = JSON.parse(
    read(resolve(ROOT, directory, "package.json")) ?? "{}"
  );
  const declared = new Set(
    [root, own].flatMap(({ dependencies, devDependencies, peerDependencies }) =>
      Object.keys({ ...dependencies, ...devDependencies, ...peerDependencies })
    )
  );
  const imported = files.flatMap(file =>
    [
      ...read(resolve(ROOT, file)).matchAll(
        /^(?:import|export)\s[^;'"`]*?from\s+["']([^"'.\s][^"'\s]*)["']|^import\s+["']([^"'.\s][^"'\s]*)["']|await import\(\s*["']([^"'.\s][^"'\s]*)["']/gm
      ),
    ].map(match => match[1] ?? match[2] ?? match[3])
  );
  return [
    ...new Set(
      imported.map(name =>
        name
          .split("/")
          .slice(0, name.startsWith("@") ? 2 : 1)
          .join("/")
      )
    ),
  ]
    .filter(
      name =>
        /^(@[\w-]+\/)?[\w.-]+$/.test(name) &&
        !name.startsWith("node:") &&
        !name.startsWith("@lsi/") &&
        !builtinModules.includes(name) &&
        !declared.has(name)
    )
    .sort();
}

const digits = text => text.replace(/\d+(\.\d+)?/g, "…");

/** Failures with the same message together, the most frequent first */
function group(failures) {
  const groups = new Map();
  for (const failure of failures) {
    const key = digits(failure.message.split("\n")[0]).slice(0, 120);
    groups.set(key, [...(groups.get(key) ?? []), failure]);
  }
  return [...groups].sort(([, a], [, b]) => b.length - a.length);
}

function failureTable(name, { failures }) {
  if (failures.length === 0) return [];
  const groups = group(failures);
  const shown = groups.slice(0, 25);
  return [
    `### What the ${count(failures.length, "failing test")} said`,
    "",
    "| Times | Message | For example |",
    "|---:|---|---|",
    ...shown.map(([message, all]) => {
      const { test, at } = all[0];
      return `| ${all.length} | ${code(message)} | ${cell(test)}${at ? `<br>${code(at)}` : ""} |`;
    }),
    "",
    ...(groups.length > shown.length
      ? [
          `${groups.length - shown.length} more kinds are in [the record](../results/${name}.json).`,
          "",
        ]
      : []),
  ];
}

function chart({ name, directory, source, tests }, notes, result) {
  const lines = source.reduce(
    (sum, file) => sum + read(resolve(ROOT, file)).split("\n").length - 1,
    0
  );
  const missing = undeclared(directory, source);
  const manifest = existsSync(resolve(ROOT, directory, "package.json"));
  const module = directory.split("/").length > 2;
  const compiled = JSON.parse(
    read(resolve(ROOT, "tsconfig.json"))
  ).references.some(({ path }) => path.replace(/^\.\//, "") === directory);
  const { passed, failed, skipped, unloadable, unfinished } = result.tests;

  return [
    `# ${name}`,
    "",
    `<!-- Written by scripts/experimental/chart.mjs. Change notes/${name}.md instead. -->`,
    "",
    notes.trim(),
    "",
    "## Measured",
    "",
    `On ${result.measured} at \`${result.commit}\` with Node ${result.node}. [All of it](../results/${name}.json).`,
    "",
    "| | |",
    "|---|---|",
    `| Where | [\`${directory}\`](../../../${directory}) |`,
    `| Size | ${count(lines, "line")} in ${count(source.length, "file")}, and ${count(tests.length, "test file")} |`,
    `| Tests | ${tests.length === 0 ? "none" : `${passed} passed, ${failed} failed${skipped ? `, ${skipped} skipped` : ""}`} |`,
    ...(unloadable.length
      ? [`| Files that do not load | ${unloadable.length} |`]
      : []),
    ...(unfinished.length
      ? [`| Files that did not finish | ${unfinished.map(code).join(", ")} |`]
      : []),
    `| Type errors | ${result.typeErrors.length} |`,
    ...(module
      ? []
      : [
          `| \`package.json\` | ${manifest ? "yes" : "none, so it cannot be installed"} |`,
          `| Compiled by \`npm run build\` | ${compiled ? "yes" : "no"} |`,
        ]),
    ...(missing.length
      ? [`| Imported and not declared | ${missing.map(code).join(", ")} |`]
      : []),
    "",
    ...failureTable(name, result.tests),
    ...(unloadable.length
      ? [
          "### Test files that do not load",
          "",
          "| File | Why |",
          "|---|---|",
          ...unloadable.map(
            ({ file, message }) =>
              `| ${code(file)} | ${code(message.split("\n")[0])} |`
          ),
          "",
        ]
      : []),
  ].join("\n");
}

const rows = [];
const totals = { passed: 0, failed: 0 };
const known = new Set(["native", "python"]);
for (const unit of experimentalUnits()) {
  known.add(unit.name);
  const notes = read(resolve(DOCS, "notes", `${unit.name}.md`));
  const result = read(resolve(DOCS, "results", `${unit.name}.json`));
  if (!notes || !result) {
    problems.push(`${unit.name} has no ${notes ? "results" : "notes"}`);
    continue;
  }
  const parsed = JSON.parse(result);
  write(resolve(DOCS, "charts", `${unit.name}.md`), chart(unit, notes, parsed));
  const { passed, failed, unloadable, unfinished } = parsed.tests;
  totals.passed += passed;
  totals.failed += failed;
  const away = unloadable.length + unfinished.length;
  rows.push(
    `| [${unit.name}](charts/${unit.name}.md) | ${cell(notes.split("\n")[0])} | ` +
      `${unit.tests.length === 0 ? "no tests" : `${passed} / ${failed}${away ? ` (+${away} files)` : ""}`} | ` +
      `${parsed.typeErrors.length} |`
  );
}
for (const name of ["native", "python"]) {
  const notes = read(resolve(DOCS, "notes", `${name}.md`)).trim();
  write(
    resolve(DOCS, "charts", `${name}.md`),
    `# ${name}\n\n<!-- Written by scripts/experimental/chart.mjs. Change notes/${name}.md instead. -->\n\n${notes}\n`
  );
  rows.push(
    `| [${name}](charts/${name}.md) | ${cell(notes.split("\n")[0])} | see chart | |`
  );
}
for (const directory of ["notes", "charts", "results"]) {
  for (const file of readdirSync(resolve(DOCS, directory))) {
    const name = file.replace(/\.\w+$/, "");
    if (!known.has(name)) {
      problems.push(
        required.packages.includes(name)
          ? `${directory}/${file} describes a required package. Move what is worth keeping to required-packages.md`
          : `${directory}/${file} describes a package that is gone`
      );
    }
  }
}

const index = resolve(DOCS, "README.md");
const [START, END] = [
  "<!-- table: written by chart.mjs -->",
  "<!-- end of table -->",
];
const text = read(index);
write(
  index,
  text.slice(0, text.indexOf(START) + START.length) +
    `\n\n${rows.length} charts; ${count(totals.passed, "test")} passed and ${totals.failed.toLocaleString("en")} failed.\n\n` +
    "| Chart | What it is | Passed / failed | Type errors |\n|---|---|---|---:|\n" +
    `${rows.join("\n")}\n\n` +
    text.slice(text.indexOf(END))
);

if (problems.length > 0) {
  console.error(problems.join("\n"));
  if (check) console.error("Run: npm run experimental:chart");
  process.exit(1);
}
console.log(`${rows.length} charts are ${check ? "up to date" : "written"}`);
