/**
 * Aikido cache management
 * Handles issue cache, blame cache, and historical snapshots
 */

import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { configLoader } from './config.js';
import type { Issue, IssueFilters } from './types.js';

/**
 * Cache entry with metadata
 */
interface CacheEntry<T> {
  data: T;
  cached_at: string;
  expires_at: string;
}

/**
 * Issue cache data structure
 */
interface IssueCache {
  issues: Issue[];
  filters: IssueFilters | null;
  cached_at: string;
  expires_at: string;
}

/**
 * Blame cache entry
 */
export interface BlameEntry {
  file_path: string;
  line_start: number;
  line_end: number;
  commit_sha: string;
  author: string;
  author_email: string;
  commit_date: string;
  commit_message: string;
}

/**
 * Blame cache data structure
 */
interface BlameCache {
  head_sha: string;
  entries: Record<string, BlameEntry>;
}

/**
 * Historical snapshot for trends
 */
export interface HistorySnapshot {
  date: string;
  total_issues: number;
  by_severity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  by_type: Record<string, number>;
  compliance_scores?: {
    soc2?: number;
    nis2?: number;
    iso27001?: number;
  };
}

/**
 * History data structure
 */
interface HistoryData {
  snapshots: HistorySnapshot[];
}

/**
 * Cache file names
 */
const CACHE_FILES = {
  issues: 'issue-cache.json',
  blame: 'blame-cache.json',
  history: 'history.json',
  config: 'config.json',
};

/**
 * Cache manager class
 */
export class CacheManager {
  private cacheDir: string | null = null;

  /**
   * Get cache directory, creating if needed
   */
  private getCacheDir(): string {
    if (this.cacheDir) {
      return this.cacheDir;
    }

    this.cacheDir = configLoader.ensureCacheDir();
    return this.cacheDir;
  }

  /**
   * Get path to a cache file
   */
  private getCachePath(file: keyof typeof CACHE_FILES): string {
    return join(this.getCacheDir(), CACHE_FILES[file]);
  }

  /**
   * Read cache file
   */
  private readCache<T>(file: keyof typeof CACHE_FILES): T | null {
    const path = this.getCachePath(file);
    if (!existsSync(path)) {
      return null;
    }

    try {
      const content = readFileSync(path, 'utf-8');
      return JSON.parse(content) as T;
    } catch {
      return null;
    }
  }

  /**
   * Write cache file
   */
  private writeCache<T>(file: keyof typeof CACHE_FILES, data: T): void {
    const path = this.getCachePath(file);
    writeFileSync(path, JSON.stringify(data, null, 2));
  }

  // ==================== Issue Cache ====================

  /**
   * Get cached issues if valid
   */
  getIssueCache(filters?: IssueFilters): Issue[] | null {
    const cache = this.readCache<IssueCache>('issues');
    if (!cache) {
      return null;
    }

    // Check expiration
    if (new Date(cache.expires_at) < new Date()) {
      return null;
    }

    // Check if filters match (simple comparison)
    const cachedFilters = JSON.stringify(cache.filters || {});
    const requestedFilters = JSON.stringify(filters || {});
    if (cachedFilters !== requestedFilters) {
      return null;
    }

    return cache.issues;
  }

  /**
   * Set issue cache
   */
  setIssueCache(issues: Issue[], filters?: IssueFilters): void {
    const config = configLoader.getConfig();
    const ttlMs = config.cache.issue_ttl * 1000;
    const now = new Date();

    const cache: IssueCache = {
      issues,
      filters: filters || null,
      cached_at: now.toISOString(),
      expires_at: new Date(now.getTime() + ttlMs).toISOString(),
    };

    this.writeCache('issues', cache);
  }

  /**
   * Invalidate issue cache
   */
  invalidateIssueCache(): void {
    const path = this.getCachePath('issues');
    if (existsSync(path)) {
      writeFileSync(path, '{}');
    }
  }

  // ==================== Blame Cache ====================

  /**
   * Get blame entry for file and line range
   */
  getBlameEntry(filePath: string, lineStart: number, lineEnd: number): BlameEntry | null {
    const config = configLoader.getConfig();
    if (!config.cache.blame_cache_enabled) {
      return null;
    }

    const cache = this.readCache<BlameCache>('blame');
    if (!cache) {
      return null;
    }

    const key = `${filePath}:${lineStart}-${lineEnd}`;
    return cache.entries[key] || null;
  }

  /**
   * Set blame entry
   */
  setBlameEntry(entry: BlameEntry, headSha: string): void {
    const config = configLoader.getConfig();
    if (!config.cache.blame_cache_enabled) {
      return;
    }

    let cache = this.readCache<BlameCache>('blame');

    // If HEAD changed, invalidate cache
    if (cache && cache.head_sha !== headSha) {
      cache = null;
    }

    if (!cache) {
      cache = {
        head_sha: headSha,
        entries: {},
      };
    }

    const key = `${entry.file_path}:${entry.line_start}-${entry.line_end}`;
    cache.entries[key] = entry;
    cache.head_sha = headSha;

    this.writeCache('blame', cache);
  }

  /**
   * Invalidate blame cache (e.g., when HEAD changes)
   */
  invalidateBlameCache(): void {
    const path = this.getCachePath('blame');
    if (existsSync(path)) {
      writeFileSync(path, '{}');
    }
  }

  // ==================== History Snapshots ====================

  /**
   * Get all history snapshots
   */
  getHistory(): HistorySnapshot[] {
    const history = this.readCache<HistoryData>('history');
    return history?.snapshots || [];
  }

  /**
   * Add a new history snapshot
   */
  addSnapshot(snapshot: HistorySnapshot): void {
    const config = configLoader.getConfig();
    let history = this.readCache<HistoryData>('history');

    if (!history) {
      history = { snapshots: [] };
    }

    // Check if we already have a snapshot for this date
    const existingIndex = history.snapshots.findIndex(
      (s) => s.date.split('T')[0] === snapshot.date.split('T')[0]
    );

    if (existingIndex >= 0) {
      // Update existing snapshot for today
      history.snapshots[existingIndex] = snapshot;
    } else {
      // Add new snapshot
      history.snapshots.push(snapshot);
    }

    // Clean up old snapshots based on retention
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - config.cache.history_retention_days);

    history.snapshots = history.snapshots.filter(
      (s) => new Date(s.date) >= cutoffDate
    );

    // Sort by date (newest first)
    history.snapshots.sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    this.writeCache('history', history);
  }

  /**
   * Create a snapshot from current issues
   */
  createSnapshotFromIssues(issues: Issue[], complianceScores?: HistorySnapshot['compliance_scores']): HistorySnapshot {
    const snapshot: HistorySnapshot = {
      date: new Date().toISOString(),
      total_issues: issues.length,
      by_severity: {
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
      },
      by_type: {},
      compliance_scores: complianceScores,
    };

    for (const issue of issues) {
      // Count by severity
      if (issue.severity in snapshot.by_severity) {
        snapshot.by_severity[issue.severity as keyof typeof snapshot.by_severity]++;
      }

      // Count by type
      if (!snapshot.by_type[issue.issue_type]) {
        snapshot.by_type[issue.issue_type] = 0;
      }
      snapshot.by_type[issue.issue_type]++;
    }

    return snapshot;
  }

  /**
   * Get snapshots for date range
   */
  getSnapshotsInRange(startDate: Date, endDate: Date): HistorySnapshot[] {
    return this.getHistory().filter((s) => {
      const date = new Date(s.date);
      return date >= startDate && date <= endDate;
    });
  }

  // ==================== Cache Directory Management ====================

  /**
   * Initialize cache directory structure
   */
  initialize(): void {
    const cacheDir = this.getCacheDir();

    // Create cache directory if needed
    if (!existsSync(cacheDir)) {
      mkdirSync(cacheDir, { recursive: true });
    }

    // Save resolved config
    configLoader.saveResolvedConfig();
  }

  /**
   * Clear all caches
   */
  clearAll(): void {
    this.invalidateIssueCache();
    this.invalidateBlameCache();
  }
}

/**
 * Singleton cache manager instance
 */
export const cacheManager = new CacheManager();
