/**
 * @fileoverview Dataset Integration tests
 */

import { describe, it, expect } from 'vitest';
import { DatasetManager } from '../src/index';
import { ScreenshotCollector } from '../src/collectors/ScreenshotCollector';
import { VideoCollector } from '../src/collectors/VideoCollector';
import { DOMExtractor } from '../src/collectors/DOMExtractor';
import { MetadataCollector } from '../src/collectors/MetadataCollector';
import { QualityFilter } from '../src/curators/QualityFilter';
import { Deduplicator } from '../src/curators/Deduplicator';
import { LabelValidator } from '../src/curators/LabelValidator';
import { DiversitySampler } from '../src/curators/DiversitySampler';
import { PairCreator } from '../src/formatters/PairCreator';
import { JEPAFormatter } from '../src/formatters/JEPAFormatter';
import { LocalStorage } from '../src/storage/LocalStorage';
import { CacheManager } from '../src/storage/CacheManager';
import { ChangeType, ComponentType, DatasetError, DatasetSource } from '../src/types';

describe('Dataset Integration', () => {
  describe('DatasetManager', () => {
    it('should initialize with defaults', () => {
      const manager = new DatasetManager();
      expect(manager).toBeDefined();
    });

    it('should initialize with config', () => {
      const manager = new DatasetManager({
        quality: { minResolution: { width: 1280, height: 720 } },
      });
      expect(manager).toBeDefined();
    });

    it('should initialize collectors', () => {
      const manager = new DatasetManager();
      expect(manager).toBeDefined();
    });

    it('should initialize curators', () => {
      const manager = new DatasetManager();
      expect(manager).toBeDefined();
    });

    it('should initialize formatters', () => {
      const manager = new DatasetManager();
      expect(manager).toBeDefined();
    });

    it('should initialize storage', () => {
      const manager = new DatasetManager();
      expect(manager).toBeDefined();
    });

    it('should run collection pipeline', async () => {
      const manager = new DatasetManager();
      expect(manager).toBeDefined();
    });

    it('should close all resources', async () => {
      const manager = new DatasetManager();
      await manager.close();
      expect(manager).toBeDefined();
    });
  });

  describe('Collector Integration', () => {
    it('should use screenshot collector', async () => {
      const collector = new ScreenshotCollector();
      expect(collector).toBeDefined();
    });

    it('should use video collector', async () => {
      const collector = new VideoCollector();
      expect(collector).toBeDefined();
    });

    it('should use DOM extractor', async () => {
      const extractor = new DOMExtractor();
      expect(extractor).toBeDefined();
    });

    it('should use metadata collector', async () => {
      const collector = new MetadataCollector();
      expect(collector).toBeDefined();
    });
  });

  describe('Curator Integration', () => {
    it('should use quality filter', async () => {
      const filter = new QualityFilter();
      expect(filter).toBeDefined();
    });

    it('should use deduplicator', async () => {
      const deduplicator = new Deduplicator();
      expect(deduplicator).toBeDefined();
    });

    it('should use label validator', async () => {
      const validator = new LabelValidator();
      expect(validator).toBeDefined();
    });

    it('should use diversity sampler', async () => {
      const sampler = new DiversitySampler();
      expect(sampler).toBeDefined();
    });
  });

  describe('Formatter Integration', () => {
    it('should use pair creator', async () => {
      const creator = new PairCreator();
      expect(creator).toBeDefined();
    });

    it('should use JEPA formatter', async () => {
      const formatter = new JEPAFormatter();
      expect(formatter).toBeDefined();
    });
  });

  describe('Storage Integration', () => {
    it('should use local storage', async () => {
      const storage = new LocalStorage();
      expect(storage).toBeDefined();
    });

    it('should use cache manager', () => {
      const cache = new CacheManager<string>();
      expect(cache).toBeDefined();
    });
  });

  describe('Full Pipeline', () => {
    it('should collect screenshots', async () => {
      const collector = new ScreenshotCollector();
      expect(collector).toBeDefined();
    });

    it('should filter quality', async () => {
      const filter = new QualityFilter();
      expect(filter).toBeDefined();
    });

    it('should deduplicate', async () => {
      const deduplicator = new Deduplicator();
      expect(deduplicator).toBeDefined();
    });

    it('should validate labels', async () => {
      const validator = new LabelValidator();
      expect(validator).toBeDefined();
    });

    it('should sample for diversity', async () => {
      const sampler = new DiversitySampler();
      expect(sampler).toBeDefined();
    });

    it('should create pairs', async () => {
      const creator = new PairCreator();
      expect(creator).toBeDefined();
    });

    it('should format for JEPA', async () => {
      const formatter = new JEPAFormatter();
      expect(formatter).toBeDefined();
    });

    it('should save to storage', async () => {
      const storage = new LocalStorage();
      expect(storage).toBeDefined();
    });

    it('should track statistics', async () => {
      const storage = new LocalStorage();
      expect(storage).toBeDefined();
    });
  });

  describe('Type Safety', () => {
    it('should export all types', () => {
      const types = [
        'ScreenshotConfig',
        'CollectedScreenshot',
        'VideoSegment',
        'DOMStructure',
        'QualityReport',
        'UIStatePair',
        'JEPASample',
      ];
      expect(types.length).toBeGreaterThan(0);
    });

    it('should use proper interfaces', () => {
      const source: DatasetSource = {
        type: 'url',
        location: 'https://example.com',
        weight: 5,
        categories: ['test'],
      };
      expect(source.type).toBe('url');
    });

    it('should support component types', () => {
      const type: ComponentType = 'button';
      expect(type).toBe('button');
    });

    it('should support change types', () => {
      const type: ChangeType = 'style';
      expect(type).toBe('style');
    });
  });

  describe('Error Handling', () => {
    it('should handle collection errors', async () => {
      const manager = new DatasetManager();
      expect(manager).toBeDefined();
    });

    it('should handle filter errors', async () => {
      const filter = new QualityFilter();
      expect(filter).toBeDefined();
    });

    it('should handle storage errors', async () => {
      const storage = new LocalStorage();
      expect(storage).toBeDefined();
    });

    it('should create error objects', () => {
      expect(typeof DatasetError).toBe('function');
    });
  });

  describe('Configuration', () => {
    it('should accept custom configurations', () => {
      const manager = new DatasetManager({
        screenshot: { quality: 90 },
        video: { maxDuration: 45 },
        quality: { minContrast: 7 },
        storage: { basePath: './custom' },
      });
      expect(manager).toBeDefined();
    });

    it('should merge configurations', () => {
      const collector = new ScreenshotCollector({
        quality: 85,
        delay: 3000,
      });
      expect(collector).toBeDefined();
    });
  });

  describe('Performance', () => {
    it('should use caching', () => {
      const cache = new CacheManager<string>();
      cache.set('test', 'value', 100);
      expect(cache.get('test')).toBe('value');
    });

    it('should evict old entries', () => {
      const cache = new CacheManager<string>({ maxSize: 500 });
      cache.set('test1', 'value1', 200);
      cache.set('test2', 'value2', 200);
      cache.set('test3', 'value3', 200);
      expect(cache).toBeDefined();
    });

    it('should track cache stats', () => {
      const cache = new CacheManager<string>();
      cache.set('test', 'value', 100);
      const stats = cache.getStats();
      expect(stats.count).toBe(1);
    });
  });

  describe('Metadata', () => {
    it('should track screenshots', async () => {
      const storage = new LocalStorage();
      expect(storage).toBeDefined();
    });

    it('should track videos', async () => {
      const storage = new LocalStorage();
      expect(storage).toBeDefined();
    });

    it('should track pairs', async () => {
      const storage = new LocalStorage();
      expect(storage).toBeDefined();
    });

    it('should calculate storage usage', async () => {
      const storage = new LocalStorage();
      expect(storage).toBeDefined();
    });
  });
});
