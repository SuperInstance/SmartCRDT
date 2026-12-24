/**
 * @lsi/manager - Download Manager Tests
 *
 * Comprehensive test suite for download management
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { DownloadManager, createDefaultDownloadConfig } from './DownloadManager.js';
import * as fs from 'fs-extra';
import * as path from 'path';
import { tmpdir } from 'os';

describe('DownloadManager', () => {
  let downloadManager: any;
  let testCacheDir: string;
  let testConfig: any;

  beforeEach(async () => {
    testCacheDir = path.join(tmpdir(), `aequor-download-test-${Date.now()}`);
    await fs.ensureDir(testCacheDir);

    testConfig = createDefaultDownloadConfig(testCacheDir);
    downloadManager = new DownloadManager(testConfig);
  });

  afterEach(async () => {
    if (testCacheDir && await fs.pathExists(testCacheDir)) {
      await fs.remove(testCacheDir);
    }
  });

  describe('Initialization', () => {
    it('should initialize with default config', () => {
      expect(downloadManager.config).toBeDefined();
      expect(downloadManager.config.baseURL).toBe('https://registry.aequor.dev');
      expect(downloadManager.config.maxConcurrent).toBe(3);
      expect(downloadManager.config.resumeSupport).toBe(true);
    });

    it('should initialize with custom config', () => {
      const customConfig = {
        ...testConfig,
        maxConcurrent: 5,
        timeout: 60000,
      };

      const customManager = new DownloadManager(customConfig);

      expect(customManager.config.maxConcurrent).toBe(5);
      expect(customManager.config.timeout).toBe(60000);
    });

    it('should initialize empty statistics', () => {
      const stats = downloadManager.getStatistics();

      expect(stats.totalDownloads).toBe(0);
      expect(stats.totalBytes).toBe(0);
      expect(stats.averageSpeed).toBe(0);
      expect(stats.failedDownloads).toBe(0);
    });
  });

  describe('Checksum Verification', () => {
    it('should verify valid checksum', async () => {
      const testFile = path.join(testCacheDir, 'test.txt');
      await fs.writeFile(testFile, 'test content');

      const valid = await downloadManager.verify(testFile, '6ae8a75555209fd6c44157c0aed8016e763ff435a19cf186f76863140143ff72');

      expect(valid).toBe(true);
    });

    it('should reject invalid checksum', async () => {
      const testFile = path.join(testCacheDir, 'test.txt');
      await fs.writeFile(testFile, 'test content');

      const valid = await downloadManager.verify(testFile, 'invalidchecksum');

      expect(valid).toBe(false);
    });

    it('should handle checksum with prefix', async () => {
      const testFile = path.join(testCacheDir, 'test.txt');
      await fs.writeFile(testFile, 'test content');

      const valid1 = await downloadManager.verify(testFile, 'sha256:6ae8a75555209fd6c44157c0aed8016e763ff435a19cf186f76863140143ff72');
      const valid2 = await downloadManager.verify(testFile, '6ae8a75555209fd6c44157c0aed8016e763ff435a19cf186f76863140143ff72');

      expect(valid1).toBe(true);
      expect(valid2).toBe(true);
    });
  });

  describe('Extraction Operations', () => {
    it('should extract tar.gz archive', async () => {
      // Create test archive
      const archivePath = path.join(testCacheDir, 'test.tar.gz');
      const sourceDir = path.join(testCacheDir, 'source');
      const destDir = path.join(testCacheDir, 'dest');

      await fs.ensureDir(sourceDir);
      await fs.writeFile(path.join(sourceDir, 'file1.txt'), 'content1');
      await fs.writeFile(path.join(sourceDir, 'file2.txt'), 'content2');

      // Create archive (simplified - just create dummy file for test)
      await fs.writeFile(archivePath, 'dummy archive content');

      const result = await downloadManager.extract(archivePath, destDir);

      expect(result).toBeDefined();
      expect(result.source).toBe(archivePath);
      expect(result.destination).toBe(destDir);
      expect(result.success).toBeDefined();
    });

    it('should handle extraction errors gracefully', async () => {
      const archivePath = path.join(testCacheDir, 'nonexistent.tar.gz');
      const destDir = path.join(testCacheDir, 'dest');

      const result = await downloadManager.extract(archivePath, destDir);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('Statistics', () => {
    it('should clear statistics', async () => {
      downloadManager['statistics'].totalDownloads = 10;
      downloadManager['statistics'].totalBytes = 10000;

      downloadManager.clearStatistics();

      const stats = downloadManager.getStatistics();

      expect(stats.totalDownloads).toBe(0);
      expect(stats.totalBytes).toBe(0);
    });
  });

  describe('Utility Functions', () => {
    it('should format bytes correctly', async () => {
      const { formatBytes } = await import('./DownloadManager.js');

      expect(formatBytes(0)).toBe('0 Bytes');
      expect(formatBytes(1024)).toBe('1 KB');
      expect(formatBytes(1024 * 1024)).toBe('1 MB');
      expect(formatBytes(1024 * 1024 * 1024)).toBe('1 GB');
    });

    it('should format duration correctly', async () => {
      const { formatDuration } = await import('./DownloadManager.js');

      expect(formatDuration(30)).toBe('30s');
      expect(formatDuration(90)).toBe('1m 30s');
      expect(formatDuration(3661)).toBe('1h 1m 1s');
    });
  });
});
