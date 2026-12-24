export * from './database/SQLitePersistence.js';
export * from './database/DatabaseMigrations.js';
export * from './types/KnowledgeEntry.js';
export * from './types/SearchResult.js';
export * from './utils/VectorUtils.js';
export * from './utils/DatabaseError.js';

// Re-export protocol types
export { type KnowledgeEntry as KnowledgeEntry, type SearchResult as SearchResult } from '@lsi/protocol';