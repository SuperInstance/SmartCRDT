import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vitest/config';

const packages = fileURLToPath(new URL('./packages', import.meta.url));

/**
 * Tests run against the source of every workspace package, so nothing has to be built first:
 * `@lsi/cascade/refiner` is packages/cascade/src/refiner(.ts or /index.ts).
 */
function workspaceSource(): Plugin {
  return {
    name: 'workspace-source',
    enforce: 'pre',
    resolveId(id) {
      const match = /^@lsi\/([^/]+)(?:\/(.*))?$/.exec(id);
      if (!match) return null;
      const [, name, path = ''] = match;
      const inSource = path.replace(/^(src|dist)\//, '').replace(/\.js$/, '');
      const base = `${packages}/${name}/src/${inSource}`;
      const candidates = inSource ? [`${base}.ts`, `${base}/index.ts`] : [`${base}index.ts`];
      return candidates.find(existsSync) ?? null;
    },
  };
}

// The tests get a home directory of their own. Several packages keep settings and components in
// the user's, and testing them would change those, or pass because of what an earlier run left.
const home = mkdtempSync(join(tmpdir(), 'vitest-home-'));
process.env.HOME = process.env.USERPROFILE = home;
delete process.env.XDG_CONFIG_HOME;
process.on('exit', () => rmSync(home, { recursive: true, force: true }));

export default defineConfig({
  plugins: [workspaceSource()],
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./tests/setup/browser-globals.mjs', './tests/setup/no-network.mjs'],
    include: ['packages/**/*.test.ts', 'tests/**/*.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/build/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'dist/', 'build/', '*.test.ts'],
    },
  },
  resolve: {
    extensions: ['.ts', '.js', '.json', '.mjs'],
    alias: {
      '@': '/packages',
    },
  },
});
