/**
 * Downloads and installs from a server on this machine
 */

import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import fs from 'fs-extra';
import * as tar from 'tar';
import YAML from 'yaml';
import { BatchDownloadManager, DownloadManager, createDefaultDownloadConfig } from './DownloadManager.js';
import { ComponentManager } from './ComponentManager.js';

const FILE = Buffer.from('0123456789'.repeat(20_000));
const sha256 = (data: Buffer) => createHash('sha256').update(data).digest('hex');

describe('with a server', () => {
  let server: Server;
  let base: string;
  let root: string;
  let requests: Array<{ url: string; range?: string }>;
  let answer: (request: IncomingMessage, response: ServerResponse) => void;

  /** Send a file, or the range asked for */
  const send = (request: IncomingMessage, response: ServerResponse, data = FILE) => {
    const from = Number(/^bytes=(\d+)-$/.exec(request.headers.range ?? '')?.[1] ?? 0);
    if (from >= data.length) {
      response.writeHead(416, { 'content-range': `bytes */${data.length}` }).end();
      return;
    }
    const part = data.subarray(from);
    response.writeHead(from ? 206 : 200, { 'content-length': part.length }).end(part);
  };

  beforeAll(async () => {
    server = createServer((request, response) => {
      requests.push({ url: request.url!, range: request.headers.range });
      answer(request, response);
    });
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(() => {
    server.closeAllConnections();
    server.close();
  });

  beforeEach(async () => {
    root = await fs.mkdtemp(path.join(tmpdir(), 'aequor-download-'));
    requests = [];
    answer = send;
  });

  afterEach(() => fs.remove(root));

  const config = () => ({ ...createDefaultDownloadConfig(root), retryDelay: 1, maxRetries: 2 });

  describe('DownloadManager', () => {
    let manager: DownloadManager;
    let destination: string;

    beforeEach(() => {
      manager = new DownloadManager(config());
      destination = path.join(root, 'new', 'file');
    });

    it('should download a file, check it and report progress', async () => {
      const seen: number[] = [];
      const result = await manager.download(`${base}/file`, destination, {
        checksum: `sha256:${sha256(FILE)}`,
        onProgress: ({ downloaded_bytes }) => seen.push(downloaded_bytes),
      });

      expect(await fs.readFile(destination)).toEqual(FILE);
      expect(result).toMatchObject({ status: 'Completed', progress: 100, total_bytes: FILE.length });
      expect(seen.at(-1)).toBe(FILE.length);
      expect(manager.getStatistics()).toMatchObject({ totalDownloads: 1, totalBytes: FILE.length });
      expect(await fs.pathExists(`${destination}.part`)).toBe(false);
    });

    it('should keep nothing of a file with the wrong checksum', async () => {
      await expect(
        manager.download(`${base}/file`, destination, { checksum: sha256(Buffer.from('other')) })
      ).rejects.toThrow('Checksum verification failed');

      expect(await fs.readdir(path.dirname(destination))).toEqual([]);
      expect(manager.getStatistics().failedDownloads).toBe(1);
    });

    it('should go on where a broken connection stopped', async () => {
      const cut = 70_000;
      answer = (request, response) => {
        if (requests.length > 1) {
          return send(request, response);
        }
        response.writeHead(200, { 'content-length': FILE.length });
        response.write(FILE.subarray(0, cut), () => setTimeout(() => response.destroy(), 50));
      };

      await manager.download(`${base}/file`, destination);

      expect(await fs.readFile(destination)).toEqual(FILE);
      expect(requests.map(({ range }) => range)).toEqual([undefined, `bytes=${cut}-`]);
      expect(manager.getStatistics().resumedDownloads).toBe(1);
    });

    it('should resume a download of an earlier run', async () => {
      await fs.outputFile(`${destination}.part`, FILE.subarray(0, 1000));
      await manager.resume(`${base}/file`, `${destination}.part`);

      expect(await fs.readFile(destination)).toEqual(FILE);
      expect(requests[0].range).toBe('bytes=1000-');
    });

    it('should start again when the server does not know ranges', async () => {
      answer = (_, response) => response.end(FILE);
      await fs.outputFile(`${destination}.part`, FILE.subarray(0, 1000));
      await manager.download(`${base}/file`, destination);

      expect(await fs.readFile(destination)).toEqual(FILE);
    });

    it('should finish a download that only missed its last step', async () => {
      await fs.outputFile(`${destination}.part`, FILE);
      await manager.download(`${base}/file`, destination, { checksum: sha256(FILE) });

      expect(await fs.readFile(destination)).toEqual(FILE);
    });

    it('should give up after the retries', async () => {
      answer = (_, response) => response.writeHead(500).end();
      await expect(manager.download(`${base}/file`, destination)).rejects.toThrow('500');

      expect(requests).toHaveLength(3);
    });

    it('should refuse to resume without a partial file', async () => {
      await expect(manager.resume(`${base}/file`, path.join(root, 'x.part'))).rejects.toThrow(
        'Partial download not found'
      );
    });
  });

  it('should download many files, a few at a time, and go on after a failure', async () => {
    let active = 0;
    let most = 0;
    answer = (request, response) => {
      most = Math.max(most, ++active);
      setTimeout(() => {
        active--;
        if (request.url === '/3') {
          response.writeHead(404).end();
        } else {
          send(request, response);
        }
      }, 10);
    };

    const batch = new BatchDownloadManager({ ...config(), maxConcurrent: 2, maxRetries: 0 });
    const results = await batch.downloadAll(
      [1, 2, 3, 4, 5].map(n => ({ url: `${base}/${n}`, destination: path.join(root, `${n}`) }))
    );

    expect(results.map(({ name }) => name).sort()).toEqual(['1', '2', '4', '5']);
    expect(most).toBe(2);
  });

  describe('ComponentManager', () => {
    let manager: ComponentManager;
    let archives: Record<string, Buffer>;

    beforeEach(async () => {
      archives = {};
      for (const name of ['router', '@scope/cache']) {
        const source = path.join(root, 'source', name);
        await fs.outputFile(path.join(source, 'dist', 'index.js'), `process.exit(${name.length})`);
        const file = path.join(root, 'source.tar.gz');
        await tar.c({ gzip: true, file, cwd: source }, ['.']);
        archives[name] = await fs.readFile(file);
      }

      answer = (request, response) => {
        const [, name, kind] = /^\/(?:components\/)?(.+?)\/(?:1\.0\.0\/)?(manifest\.yaml|archive)$/.exec(
          decodeURIComponent(request.url!)
        )!;
        if (kind === 'archive') {
          return send(request, response, archives[name]);
        }
        response.end(
          YAML.stringify({
            name,
            version: '1.0.0',
            dependencies: name === 'router' ? { '@scope/cache': '^1.0.0' } : undefined,
            checksum: sha256(archives[name]),
            size_bytes: archives[name].length,
            download_url: `${base}/${name}/archive`,
          })
        );
      };

      manager = newManager();
      await manager.initialize();
    });

    const newManager = () =>
      new ComponentManager({
        registry_url: base,
        cache_path: path.join(root, 'cache'),
        components_path: path.join(root, 'components'),
        config_path: path.join(root, 'cache', 'config'),
        max_cache_size: 1e9,
        auto_update: false,
        hardware_profile: 'medium',
        concurrent_downloads: 2,
        timeout: 5000,
      });

    it('should pull a component with its dependency, and run it', async () => {
      expect(await manager.pull('router')).toMatchObject({ status: 'installed', version: '1.0.0' });
      expect(await manager.verify('router')).toMatchObject({ valid: true, issues: [] });
      expect(await manager.verify('@scope/cache')).toMatchObject({ valid: true });

      const child = await manager.run('router');
      expect(await new Promise(resolve => child.on('exit', resolve))).toBe('router'.length);
    });

    it('should notice the end of a program that is over before its state is saved', async () => {
      await manager.pull('@scope/cache');
      const { db } = manager as unknown as { db: { save(): Promise<void> } };
      const save = db.save.bind(db);
      vi.spyOn(db, 'save').mockImplementation(async () => {
        await save();
        await new Promise(resolve => setTimeout(resolve, 500));
      });

      for (let time = 0; time < 2; time++) {
        const child = await manager.run('@scope/cache');
        await new Promise(resolve => child.on('exit', resolve));
      }
    });

    it('should know what is installed after a restart', async () => {
      await manager.pull('router');
      const later = newManager();
      await later.initialize();

      expect(await later.verify('@scope/cache')).toMatchObject({ valid: true });
      requests = [];
      await later.pull('router');
      expect(requests.map(({ url }) => url)).toEqual(['/components/router/manifest.yaml']);
    });

    it('should repair a damaged archive', async () => {
      await manager.pull('router');
      const kept = path.join(root, 'cache', 'archives', 'router-1.0.0.tar.gz');
      await fs.writeFile(kept, 'damaged');

      expect(await manager.verify('router')).toMatchObject({ valid: false, checksum_valid: false });
      expect(await manager.repair('router')).toMatchObject({ success: true });
      expect(await manager.verify('router')).toMatchObject({ valid: true });
    });

    it('should not install what does not match its manifest', async () => {
      const honest = answer;
      answer = (request, response) =>
        request.url!.endsWith('archive') ? response.end('something else') : honest(request, response);

      await expect(manager.pull('@scope/cache')).rejects.toThrow('Checksum mismatch');
      expect(await fs.pathExists(path.join(root, 'components', '@scope'))).toBe(false);
    });
  });
});
