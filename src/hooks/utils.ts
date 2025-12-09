/**
 * Shared utilities for Aikido hooks
 */

import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { configLoader } from '../config.js';
import { cacheManager } from '../cache.js';
import type { Issue } from '../types.js';

/**
 * Get issues affecting a specific file path
 */
export function getIssuesForFile(filePath: string): Issue[] {
  const issues = cacheManager.getIssueCache();
  if (!issues) {
    return [];
  }

  // Normalize file path for comparison
  const normalizedPath = filePath.replace(/\\/g, '/');

  return issues.filter((issue) => {
    if (!issue.file_path) return false;
    const issuePath = issue.file_path.replace(/\\/g, '/');
    return normalizedPath.endsWith(issuePath) || issuePath.endsWith(normalizedPath);
  });
}

/**
 * Format issues for display
 */
export function formatIssuesSummary(issues: Issue[]): string {
  if (issues.length === 0) return '';

  const bySeverity = {
    critical: issues.filter((i) => i.severity === 'critical').length,
    high: issues.filter((i) => i.severity === 'high').length,
    medium: issues.filter((i) => i.severity === 'medium').length,
    low: issues.filter((i) => i.severity === 'low').length,
  };

  const parts: string[] = [];
  if (bySeverity.critical > 0) parts.push(`${bySeverity.critical} critical`);
  if (bySeverity.high > 0) parts.push(`${bySeverity.high} high`);
  if (bySeverity.medium > 0) parts.push(`${bySeverity.medium} medium`);
  if (bySeverity.low > 0) parts.push(`${bySeverity.low} low`);

  return `${issues.length} security issue(s): ${parts.join(', ')}`;
}

/**
 * Check if alerting mode is enabled
 */
export function isAlertingEnabled(): boolean {
  const config = configLoader.getConfig();
  return config.alerting_mode !== 'passive';
}

/**
 * Check if proactive mode is enabled
 */
export function isProactiveMode(): boolean {
  const config = configLoader.getConfig();
  return config.alerting_mode === 'proactive';
}

/**
 * Get current git repository name from cwd
 */
export function getCurrentRepoName(): string | null {
  const projectRoot = configLoader.getProjectRoot();
  if (!projectRoot) return null;

  // Try to read git config
  const gitConfigPath = join(projectRoot, '.git', 'config');
  if (!existsSync(gitConfigPath)) return null;

  try {
    const gitConfig = readFileSync(gitConfigPath, 'utf-8');
    // Extract repo name from remote origin URL
    const match = gitConfig.match(/url\s*=\s*.*?([^/]+)\.git\s*$/m);
    if (match) {
      return match[1];
    }
    // Try without .git extension
    const match2 = gitConfig.match(/url\s*=\s*.*?\/([^/\s]+)\s*$/m);
    if (match2) {
      return match2[1];
    }
  } catch {
    // Ignore errors
  }

  // Fallback to directory name
  return projectRoot.split('/').pop() || null;
}
