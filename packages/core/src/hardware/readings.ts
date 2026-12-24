/**
 * Processor, memory and temperature from Node and the operating system alone. The package
 * `systeminformation` adds graphics cards, network speed and temperatures outside Linux.
 */

import { readdir, readFile } from "node:fs/promises";
import os from "node:os";

const times = () =>
  os.cpus().reduce(
    (sum, { times: t }) => {
      sum.idle += t.idle;
      sum.all += t.user + t.nice + t.sys + t.irq + t.idle;
      return sum;
    },
    { idle: 0, all: 0 }
  );

/** Load is measured between two moments, so the first call waits a little */
let last: ReturnType<typeof times> | undefined;

export async function currentLoad(): Promise<{ currentLoad: number; cpus: { speed: number }[] }> {
  const before = last ?? times();
  if (!last) await new Promise(resolve => setTimeout(resolve, 100));
  const now = times();
  const all = now.all - before.all;
  // Asked again within one tick of the clock: compare with the longer ago next time
  last = all > 0 ? now : before;
  return {
    currentLoad: all > 0 ? 100 * (1 - (now.idle - before.idle) / all) : 0,
    cpus: os.cpus().map(({ speed }) => ({ speed })),
  };
}

export async function mem() {
  const total = os.totalmem();
  // What Linux calls free leaves out what it would give back at once
  const info = await readFile("/proc/meminfo", "utf8").catch(() => "");
  const field = (name: string) => {
    const match = new RegExp(`^${name}:\\s+(\\d+) kB`, "m").exec(info);
    return match ? Number(match[1]) * 1024 : undefined;
  };
  const available = field("MemAvailable") ?? os.freemem();
  return {
    total,
    available,
    used: total - available,
    cached: field("Cached") ?? 0,
    buffers: field("Buffers") ?? 0,
  };
}

/** In Celsius, of the hottest sensor. 0 if there is none that can be read */
export async function cpuTemperature(): Promise<{ main: number }> {
  const root = "/sys/class/thermal";
  const zones = (await readdir(root).catch(() => [])).filter(name => name.startsWith("thermal_zone"));
  const degrees = await Promise.all(
    zones.map(async zone => Number(await readFile(`${root}/${zone}/temp`, "utf8").catch(() => "0")) / 1000)
  );
  return { main: Math.max(0, ...degrees.filter(value => value < 150)) };
}

export const isOnline = () =>
  Object.values(os.networkInterfaces()).some(addresses => addresses?.some(({ internal }) => !internal));
