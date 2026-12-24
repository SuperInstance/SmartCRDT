/**
 * What `export` writes and `import` reads
 *
 * JSON and cartridge files hold `{ type, version, data }`, where `data` is one section, or
 * an object of sections by type. JSONL files hold a line for each entry.
 */

import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";

export const SECTION_TYPES = ["knowledge", "cache", "config", "logs"] as const;
export type SectionType = (typeof SECTION_TYPES)[number];

export type Entry = Record<string, unknown>;

/** One kind of data: a list of entries, or the configuration */
export interface Section {
  type: SectionType;
  entries?: Entry[];
  config?: Entry;
  metadata?: Entry;
}

/** What `export` puts in place of a secret */
export const REDACTED = "***REDACTED***";

export function isObject(value: unknown): value is Entry {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSectionType(value: unknown): value is SectionType {
  return SECTION_TYPES.includes(value as SectionType);
}

/** Where a kind of data lives. The shell does not see configured paths, so `~` is ours to expand. */
export function dataDirectory(
  config: unknown,
  section: "knowledge" | "cache" | "logging",
  fallback: string
): string {
  const settings = isObject(config) ? config[section] : undefined;
  const directory = isObject(settings) ? settings.directory : undefined;
  if (typeof directory !== "string" || directory === "") {
    return fallback;
  }
  return directory === "~" || directory.startsWith("~/")
    ? join(homedir(), directory.slice(1))
    : directory;
}

/** The first characters of the text would not do: many queries start alike. */
export function hashName(text: string): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 32);
}

export function toJsonl(sections: Section[]): string {
  return sections
    .flatMap(({ type, entries, config }) =>
      config
        ? [JSON.stringify({ type, config })]
        : (entries ?? []).map(entry => JSON.stringify({ type, entry }))
    )
    .join("\n");
}

function toSection(type: SectionType, value: unknown): Section {
  if (type === "config") {
    return { type, config: isObject(value) && isObject(value.config) ? value.config : (value as Entry) };
  }
  if (isObject(value) && Array.isArray(value.entries)) {
    return { type, entries: value.entries };
  }
  return { type, entries: Array.isArray(value) ? value : [value as Entry] };
}

function parseLines(content: string): Section[] {
  const sections = new Map<SectionType, Section>();

  content.split("\n").forEach((line, index) => {
    if (line.trim() === "") {
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(line);
    } catch {
      throw new Error(`Line ${index + 1} is not JSON`);
    }
    if (!isObject(parsed) || !isSectionType(parsed.type)) {
      throw new Error(`Line ${index + 1} has no known type`);
    }

    // `data` held a whole section in files of version 1.0
    const { type, entry, config, data } = parsed;
    const section = entry !== undefined ? { type, entries: [entry as Entry] } : toSection(type, config ?? data);
    const known = sections.get(type);
    if (known?.entries && section.entries) {
      known.entries.push(...section.entries);
    } else {
      sections.set(type, section);
    }
  });

  return [...sections.values()];
}

export interface ParsedExport {
  format: "json" | "jsonl" | "cartridge";
  sections: Section[];
}

/**
 * @throws Error saying what is wrong with the file
 */
export function parseExport(content: string): ParsedExport {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch (error) {
    // More than one line of JSON is no JSON
    if (content.trim().includes("\n") && content.trimStart().startsWith('{"type"')) {
      return { format: "jsonl", sections: parseLines(content) };
    }
    throw new Error(`Not a JSON file: ${(error as Error).message}`);
  }

  if (isObject(parsed) && isSectionType(parsed.type)) {
    return { format: "jsonl", sections: parseLines(content) };
  }
  if (
    !isObject(parsed) ||
    (parsed.type !== "aequor-export" && parsed.type !== "aequor-cartridge") ||
    !isObject(parsed.data)
  ) {
    throw new Error("Not a file that `aequor export` wrote");
  }

  const { data } = parsed;
  return {
    format: parsed.type === "aequor-cartridge" ? "cartridge" : "json",
    sections: isSectionType(data.type)
      ? [toSection(data.type, data)]
      : SECTION_TYPES.filter(type => type in data).map(type => toSection(type, data[type])),
  };
}
