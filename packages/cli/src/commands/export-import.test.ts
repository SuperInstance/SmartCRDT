/**
 * What `export` saves, `import` must bring back. With real files, in a directory of their own.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Command } from "commander";
import { promises as fs } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createExportCommand } from "./export.js";
import { createImportCommand } from "./import.js";
import { configManager } from "../config/manager.js";
import { dataDirectory, parseExport } from "./exportFormat.js";

const KNOWLEDGE = [
  { id: "one", text: "CRDTs merge without conflicts" },
  { id: "two", text: "Quoted \"text\"\nover two lines" },
];
const CACHE = [
  // Alike in their first 40 characters
  { query: "How do I write a loop over a list in Python?", response: "for", timestamp: 1, hits: 3 },
  { query: "How do I write a loop over a list in PHP?", response: "foreach", timestamp: 2, hits: 0 },
];
const LOG = { timestamp: "2025-01-01", level: "info", message: "started" };

describe("export and import", () => {
  let root: string;
  let config: Record<string, unknown>;

  /** Point the configuration at a directory for each kind of data */
  const useStore = (name: string) => {
    config = {
      backend: { type: "hybrid", cloud: { apiKey: `key-of-${name}`, baseURL: "https://api.test" } },
      knowledge: { directory: join(root, name, "knowledge") },
      cache: { directory: join(root, name, "cache"), enabled: name === "old" },
      logging: { directory: join(root, name, "logs") },
    };
    vi.spyOn(configManager, "getAll").mockImplementation(async () => config as never);
    vi.spyOn(configManager, "merge").mockResolvedValue();
  };

  const run = (command: Command, ...args: string[]) =>
    new Command().addCommand(command).parseAsync(["node", "aequor", command.name(), ...args]);
  const exportTo = async (file: string, ...args: string[]) => {
    await run(createExportCommand(), "-o", join(root, file), ...args);
    return join(root, file);
  };
  const importFrom = (file: string, ...args: string[]) => run(createImportCommand(), file, ...args);

  const read = async (kind: string) => {
    const directory = join(root, "new", kind);
    const files = await fs.readdir(directory).catch(() => [] as string[]);
    return Promise.all(
      files.sort().map(async f => JSON.parse(await fs.readFile(join(directory, f), "utf8")))
    );
  };

  beforeEach(async () => {
    root = await fs.mkdtemp(join(tmpdir(), "aequor-"));
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(process, "exit").mockImplementation((code => {
      throw new Error(`exit ${code}`);
    }) as typeof process.exit);

    for (const [kind, name, content] of [
      ["knowledge", "one.json", JSON.stringify(KNOWLEDGE[0])],
      ["knowledge", "two.json", JSON.stringify(KNOWLEDGE[1])],
      ["cache", "a.json", JSON.stringify({ ...CACHE[0], embedding: [0.1, 0.2] })],
      ["cache", "b.json", JSON.stringify(CACHE[1])],
      ["logs", "app.log", `${JSON.stringify(LOG)}\nnot json\n`],
    ]) {
      await fs.mkdir(join(root, "old", kind), { recursive: true });
      await fs.writeFile(join(root, "old", kind, name), content);
    }
    useStore("old");
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await fs.rm(root, { recursive: true });
  });

  it.each([
    ["json", "backup.json"],
    ["jsonl", "backup.jsonl"],
    ["cartridge", "backup.cartridge"],
  ])("should bring everything back from %s", async (format, name) => {
    const file = await exportTo(name, "-f", format);
    useStore("new");
    await importFrom(file);

    expect(await read("knowledge")).toEqual(KNOWLEDGE);
    expect((await read("cache")).sort((a, b) => a.timestamp - b.timestamp)).toEqual(CACHE);
    const log = await fs.readFile(join(root, "new", "logs", "imported.log"), "utf8");
    expect(JSON.parse(log)).toMatchObject(LOG);
    expect(configManager.merge).toHaveBeenCalledWith(
      expect.objectContaining({ cache: expect.objectContaining({ enabled: true }) })
    );
  });

  it.each(["json", "jsonl", "cartridge"])("should bring one kind back from %s", async format => {
    const file = await exportTo(`backup.${format}`, "-f", format, "-w", "knowledge");
    useStore("new");
    await importFrom(file);

    expect(await read("knowledge")).toEqual(KNOWLEDGE);
    expect(await read("cache")).toEqual([]);
  });

  it("should neither export the API key nor overwrite it", async () => {
    const file = await exportTo("backup.json", "-w", "config");
    expect(await fs.readFile(file, "utf8")).not.toContain("key-of-old");

    await importFrom(file);
    const [changes] = vi.mocked(configManager.merge).mock.calls[0];
    expect(changes.backend).toEqual({ type: "hybrid", cloud: { baseURL: "https://api.test" } });
  });

  it("should export the entries that match a pattern", async () => {
    const file = await exportTo("backup.json", "-w", "knowledge", "-p", "CRDT");
    expect(parseExport(await fs.readFile(file, "utf8")).sections).toEqual([
      { type: "knowledge", entries: [KNOWLEDGE[0]] },
    ]);
  });

  it("should import only the type asked for", async () => {
    const file = await exportTo("backup.json");
    useStore("new");
    await importFrom(file, "-t", "cache");

    expect(await read("cache")).toHaveLength(2);
    expect(await read("knowledge")).toEqual([]);
    expect(configManager.merge).not.toHaveBeenCalled();
  });

  it("should export what it can when a file is broken or a directory missing", async () => {
    await fs.writeFile(join(root, "old", "knowledge", "broken.json"), "{");
    await fs.rm(join(root, "old", "cache"), { recursive: true });

    const file = await exportTo("backup.json");
    const { sections } = parseExport(await fs.readFile(file, "utf8"));

    expect(sections.map(({ entries }) => entries?.length)).toEqual([2, 0, undefined, 1]);
  });

  it("should compress when asked", async () => {
    const file = await exportTo("backup.json", "-c");
    const { gunzipSync } = await import("node:zlib");

    expect(gunzipSync(await fs.readFile(`${file}.gz`)).toString()).toBe(
      await fs.readFile(file, "utf8")
    );
  });

  it("should skip, merge or replace what is there already", async () => {
    const file = await exportTo("backup.json", "-w", "knowledge");
    useStore("new");
    const one = join(root, "new", "knowledge", "one.json");
    const mine = JSON.stringify({ id: "one", text: "mine", note: "kept" });
    await fs.mkdir(join(root, "new", "knowledge"), { recursive: true });

    await fs.writeFile(one, mine);
    await importFrom(file, "-m", "skip");
    expect(await fs.readFile(one, "utf8")).toBe(mine);

    await importFrom(file, "-m", "merge");
    expect(JSON.parse(await fs.readFile(one, "utf8"))).toEqual({ ...KNOWLEDGE[0], note: "kept" });

    await importFrom(file, "-m", "replace");
    expect(JSON.parse(await fs.readFile(one, "utf8"))).toEqual(KNOWLEDGE[0]);
  });

  it("should write nothing on a dry run or a validation", async () => {
    const file = await exportTo("backup.json");
    useStore("new");
    await importFrom(file, "--dry-run");
    await importFrom(file, "--validate");

    expect(await fs.readdir(root)).not.toContain("new");
  });

  it("should not let an id lead out of the directory", async () => {
    const file = join(root, "hostile.json");
    const entries = [{ id: "../../outside", text: "hostile" }];
    await fs.writeFile(
      file,
      JSON.stringify({ type: "aequor-export", version: "1.0", data: { knowledge: { entries } } })
    );
    useStore("new");
    await importFrom(file);

    expect(await fs.readdir(root)).not.toContain("outside.json");
    expect(await read("knowledge")).toEqual(entries);
  });

  it.each([
    ["a missing file", undefined],
    ["a file that is not JSON", "{"],
    ["a file from elsewhere", '{"data":{}}'],
    ["a broken line", '{"type":"knowledge","entry":{"id":"1"}}\nnot-json'],
  ])("should fail on %s", async (_, content) => {
    const file = join(root, "bad");
    if (content !== undefined) {
      await fs.writeFile(file, content);
    }

    await expect(importFrom(file)).rejects.toThrow("exit 1");
  });

  it("should expand the home directory in configured paths", () => {
    expect(dataDirectory({ cache: { directory: "~/.aequor/cache" } }, "cache", "./x")).not.toContain("~");
    expect(dataDirectory({}, "cache", "./cache")).toBe("./cache");
  });
});
