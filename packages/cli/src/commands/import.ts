/**
 * Import command - Import knowledge into Aequor
 */

import { Command } from "commander";
import chalk from "chalk";
import { promises as fs } from "fs";
import { join } from "path";
import { logger } from "../utils/logger.js";
import { configManager } from "../config/manager.js";
import { createTable, formatNumber } from "../utils/formatting.js";
import {
  REDACTED,
  dataDirectory,
  hashName,
  isObject,
  parseExport,
  type Entry,
  type Section,
  type SectionType,
} from "./exportFormat.js";

type ImportMode = "merge" | "replace" | "skip";

interface ImportStats {
  attempted: number;
  success: number;
  skipped: number;
  errors: number;
}

/**
 * Import command options
 */
export interface ImportOptions {
  /** Input file */
  file: string;
  /** Import mode */
  mode?: "merge" | "replace" | "skip";
  /** Filter by type */
  type?: "all" | "knowledge" | "cache" | "config" | "logs";
  /** Validation only */
  validate?: boolean;
  /** Dry run */
  dryRun?: boolean;
  /** Ignore errors */
  ignoreErrors?: boolean;
}

/**
 * Create import command
 */
export function createImportCommand(): Command {
  const cmd = new Command("import");

  cmd
    .description("Import knowledge and data into Aequor")
    .argument("<file>", "File to import")
    .option("-m, --mode <mode>", "Import mode (merge|replace|skip)", "merge")
    .option("-t, --type <type>", "What to import (all|knowledge|cache|config|logs)", "all")
    .option("--validate", "Validate file only", false)
    .option("--dry-run", "Preview import without executing", false)
    .option("-i, --ignore-errors", "Ignore import errors", false)
    .action(async (file: string, _options: ImportOptions) => {
      await executeImport(file, _options);
    });

  return cmd;
}

/**
 * Execute import command
 */
async function executeImport(file: string, _options: ImportOptions): Promise<void> {
  try {
    logger.info(`Importing from ${file}...`);

    // Check if file exists
    try {
      await fs.access(file);
    } catch (error) {
      logger.error(`File not found: ${file}`);
      process.exit(1);
    }

    // Read file
    const content = await fs.readFile(file, "utf8");

    const { format, sections } = parseExport(content);

    if (_options.validate) {
      logger.success(`File validation passed (${format})`);
      return;
    }

    const wanted = sections.filter(
      ({ type }) => !_options.type || _options.type === "all" || type === _options.type
    );
    const mode = _options.mode || "merge";

    if (_options.dryRun) {
      previewImport(wanted, mode);
      return;
    }

    // Execute import
    const results = await performImport(wanted, mode, _options.ignoreErrors || false);

    // Show results
    logger.blank();
    console.log(chalk.cyan("Import Summary:"));
    logger.blank();

    const summaryTable = createTable([
      { header: "Type", width: 20 },
      { header: "Attempted", width: 15 },
      { header: "Success", width: 15 },
      { header: "Skipped", width: 15 },
      { header: "Errors", width: 15 },
    ]);

    Object.entries(results).forEach(([type, stats]) => {
      summaryTable.push([
        chalk.cyan(type),
        formatNumber(stats.attempted),
        formatNumber(stats.success),
        formatNumber(stats.skipped),
        formatNumber(stats.errors),
      ]);
    });

    console.log(summaryTable.toString());
    logger.blank();

    // Show warnings if any
    if (Object.values(results).some(r => r.errors > 0)) {
      console.log(chalk.yellow("Import completed with warnings:"));
      Object.entries(results).forEach(([type, stats]) => {
        if (stats.errors > 0) {
          console.log(`  ${chalk.yellow("•")} ${type}: ${stats.errors} errors`);
        }
      });
      logger.blank();
    } else {
      logger.success("Import completed successfully");
    }

  } catch (error) {
    logger.error(`Import failed: ${(error as Error).message}`);
    if (!_options.ignoreErrors) {
      process.exit(1);
    }
  }
}

/**
 * Preview import without executing
 */
function previewImport(sections: Section[], mode: ImportMode): void {
  const items = sections.flatMap(({ entries, config }) => entries ?? (config ? [config] : []));

  console.log(chalk.cyan("Import Preview:"));
  console.log(`  ${chalk.grey("•")} Total items: ${formatNumber(items.length)}`);
  console.log(`  ${chalk.grey("•")} Import mode: ${mode}`);
  console.log(
    `  ${chalk.grey("•")} Types: ${sections.map(({ type }) => type).join(", ") || "none"}`
  );
  logger.blank();

  items.slice(0, 3).forEach((item, index) => {
    console.log(`  ${chalk.grey(`${index + 1}.`)} ${JSON.stringify(item).substring(0, 100)}`);
  });
  if (items.length > 3) {
    console.log(`  ${chalk.grey(`... and ${formatNumber(items.length - 3)} more items`)}`);
  }

  logger.blank();
  console.log(chalk.yellow("Nothing was imported. Leave out --dry-run to import."));
}

/** Each returns false for an entry that it left alone */
const IMPORTERS: Record<SectionType, (item: Entry, mode: ImportMode) => Promise<boolean>> = {
  knowledge: importKnowledgeItem,
  cache: importCacheItem,
  config: importConfigItem,
  logs: importLogItem,
};

/**
 * Perform the actual import
 */
async function performImport(
  sections: Section[],
  mode: ImportMode,
  ignoreErrors: boolean
): Promise<Partial<Record<SectionType, ImportStats>>> {
  const results: Partial<Record<SectionType, ImportStats>> = {};

  for (const { type, entries, config } of sections) {
    const stats = { attempted: 0, success: 0, skipped: 0, errors: 0 };
    results[type] = stats;

    for (const item of entries ?? (config ? [config] : [])) {
      stats.attempted++;
      try {
        if (!isObject(item)) {
          throw new Error("not an object");
        }
        stats[(await IMPORTERS[type](item, mode)) ? "success" : "skipped"]++;
      } catch (error) {
        stats.errors++;
        if (!ignoreErrors) {
          throw error;
        }
        logger.warn(`Failed to import ${type} item: ${(error as Error).message}`);
      }
    }
  }

  return results;
}

/**
 * Write an entry, or merge it into the one of the same name
 */
async function writeEntry(
  directory: string,
  filename: string,
  entry: Entry,
  mode: ImportMode
): Promise<boolean> {
  const filepath = join(directory, filename);
  await fs.mkdir(directory, { recursive: true });

  let existing: unknown;
  if (mode !== "replace") {
    try {
      existing = JSON.parse(await fs.readFile(filepath, "utf8"));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }
  }
  if (existing !== undefined && mode === "skip") {
    logger.debug(`${filename} already exists, skipping`);
    return false;
  }

  const merged = isObject(existing) ? { ...existing, ...entry } : entry;
  await fs.writeFile(filepath, JSON.stringify(merged, null, 2));
  return true;
}

/**
 * Import knowledge item
 */
async function importKnowledgeItem(item: Entry, mode: ImportMode): Promise<boolean> {
  // The id comes from the file, and must not lead out of the directory
  const id = String(item.id ?? "");
  const name = /^\w[\w.-]{0,200}$/.test(id) ? id : hashName(id || JSON.stringify(item));

  return writeEntry(
    dataDirectory(await configManager.getAll(), "knowledge", "./knowledge"),
    `${name}.json`,
    item,
    mode
  );
}

/**
 * Import cache item
 */
async function importCacheItem(item: Entry, mode: ImportMode): Promise<boolean> {
  return writeEntry(
    dataDirectory(await configManager.getAll(), "cache", "./cache"),
    `cache_${hashName(String(item.query ?? JSON.stringify(item)))}.json`,
    { ...item, timestamp: item.timestamp || Date.now(), hits: item.hits || 0 },
    mode
  );
}

/** Whatever `export` blacked out is not known, so what is configured here stays */
function withoutRedacted(value: Entry): Entry {
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, v]) => v !== REDACTED)
      .map(([k, v]) => [k, isObject(v) ? withoutRedacted(v) : v])
  );
}

/**
 * Import config item
 */
async function importConfigItem(item: Entry, mode: ImportMode): Promise<boolean> {
  if (mode === "skip") {
    return false; // There always is a configuration
  }
  await configManager.merge(withoutRedacted(item));
  return true;
}

/**
 * Import log item
 */
async function importLogItem(item: Entry): Promise<boolean> {
  const logDir = dataDirectory(await configManager.getAll(), "logging", "./logs");
  await fs.mkdir(logDir, { recursive: true });
  await fs.appendFile(
    join(logDir, "imported.log"),
    JSON.stringify({ ...item, imported: true, importTime: new Date().toISOString() }) + "\n"
  );
  return true;
}
