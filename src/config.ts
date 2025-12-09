/**
 * Aikido configuration management
 * Loads and merges config from project → global → defaults
 */

import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { homedir } from 'os';

/**
 * Alerting mode determines how proactively the plugin surfaces issues
 */
export type AlertingMode = 'passive' | 'contextual' | 'proactive';

/**
 * Git analytics configuration
 */
export interface GitAnalyticsConfig {
  /** Enable git blame analysis for vulnerability attribution */
  enabled: boolean;
  /** Anonymize author names in reports */
  anonymize_authors: boolean;
  /** Include commits from external contributors */
  include_external: boolean;
}

/**
 * Cache configuration
 */
export interface CacheConfig {
  /** Issue cache TTL in seconds (default: 300 = 5 minutes) */
  issue_ttl: number;
  /** Blame cache enabled */
  blame_cache_enabled: boolean;
  /** History snapshot retention in days */
  history_retention_days: number;
}

/**
 * Full Aikido plugin configuration
 */
export interface AikidoConfig {
  /** Alerting mode: passive, contextual, or proactive */
  alerting_mode: AlertingMode;
  /** Git analytics settings */
  git_analytics: GitAnalyticsConfig;
  /** Cache settings */
  cache: CacheConfig;
}

/**
 * Default configuration values
 */
export const DEFAULT_CONFIG: AikidoConfig = {
  alerting_mode: 'passive',
  git_analytics: {
    enabled: true,
    anonymize_authors: false,
    include_external: false,
  },
  cache: {
    issue_ttl: 300, // 5 minutes
    blame_cache_enabled: true,
    history_retention_days: 90,
  },
};

/**
 * Config file name
 */
const CONFIG_FILE = '.aikido.json';

/**
 * Cache directory name
 */
export const CACHE_DIR = '.aikido';

/**
 * Find project root by looking for common markers
 */
function findProjectRoot(startDir: string = process.cwd()): string | null {
  const markers = ['.git', 'package.json', '.aikido.json', '.aikido'];
  let current = startDir;

  while (current !== dirname(current)) {
    for (const marker of markers) {
      if (existsSync(join(current, marker))) {
        return current;
      }
    }
    current = dirname(current);
  }

  return null;
}

/**
 * Get global config directory
 */
function getGlobalConfigDir(): string {
  return join(homedir(), '.claude');
}

/**
 * Load config from a file path
 */
function loadConfigFile(filePath: string): Partial<AikidoConfig> | null {
  if (!existsSync(filePath)) {
    return null;
  }

  try {
    const content = readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`Failed to parse config at ${filePath}:`, error);
    return null;
  }
}

/**
 * Deep merge two config objects
 */
function mergeConfig<T extends object>(base: T, override: Partial<T>): T {
  const result = { ...base };

  for (const key in override) {
    const value = override[key];
    if (value !== undefined) {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        const baseValue = base[key as keyof T];
        if (typeof baseValue === 'object' && baseValue !== null) {
          result[key as keyof T] = mergeConfig(baseValue as object, value as object) as T[keyof T];
        } else {
          result[key as keyof T] = value as T[keyof T];
        }
      } else {
        result[key as keyof T] = value as T[keyof T];
      }
    }
  }

  return result;
}

/**
 * Configuration loader class
 */
export class ConfigLoader {
  private config: AikidoConfig | null = null;
  private projectRoot: string | null = null;

  /**
   * Get the resolved configuration
   * Loads from project → global → defaults (later sources override earlier)
   */
  getConfig(): AikidoConfig {
    if (this.config) {
      return this.config;
    }

    // Start with defaults
    let config = { ...DEFAULT_CONFIG };

    // Load global config (~/.claude/aikido.json)
    const globalConfigPath = join(getGlobalConfigDir(), 'aikido.json');
    const globalConfig = loadConfigFile(globalConfigPath);
    if (globalConfig) {
      config = mergeConfig(config, globalConfig);
    }

    // Load project config (.aikido.json)
    this.projectRoot = findProjectRoot();
    if (this.projectRoot) {
      const projectConfigPath = join(this.projectRoot, CONFIG_FILE);
      const projectConfig = loadConfigFile(projectConfigPath);
      if (projectConfig) {
        config = mergeConfig(config, projectConfig);
      }
    }

    this.config = config;
    return config;
  }

  /**
   * Get the project root directory
   */
  getProjectRoot(): string | null {
    if (this.projectRoot === null) {
      this.getConfig(); // This sets projectRoot
    }
    return this.projectRoot;
  }

  /**
   * Get the cache directory path
   */
  getCacheDir(): string {
    const root = this.getProjectRoot() || process.cwd();
    return join(root, CACHE_DIR);
  }

  /**
   * Ensure cache directory exists
   */
  ensureCacheDir(): string {
    const cacheDir = this.getCacheDir();
    if (!existsSync(cacheDir)) {
      mkdirSync(cacheDir, { recursive: true });
    }
    return cacheDir;
  }

  /**
   * Reset cached config (for testing or config reload)
   */
  reset(): void {
    this.config = null;
    this.projectRoot = null;
  }

  /**
   * Save resolved config to cache directory
   */
  saveResolvedConfig(): void {
    const cacheDir = this.ensureCacheDir();
    const configPath = join(cacheDir, 'config.json');
    writeFileSync(configPath, JSON.stringify(this.getConfig(), null, 2));
  }
}

/**
 * Singleton config loader instance
 */
export const configLoader = new ConfigLoader();
