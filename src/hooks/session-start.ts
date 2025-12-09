#!/usr/bin/env node
/**
 * Session Start Hook
 * Loads security issues on session start for contextual/proactive modes
 */

import { configLoader } from '../config.js';
import { cacheManager } from '../cache.js';
import { AikidoClient } from '../client.js';
import { isAlertingEnabled, getCurrentRepoName, formatIssuesSummary } from './utils.js';

async function main() {
  // Check if alerting is enabled
  if (!isAlertingEnabled()) {
    // Passive mode - do nothing
    process.exit(0);
  }

  const config = configLoader.getConfig();

  // Check if we already have cached issues
  const cachedIssues = cacheManager.getIssueCache();
  if (cachedIssues) {
    // Already have cached issues, just display summary
    console.log(`[Aikido] ${formatIssuesSummary(cachedIssues)} (cached)`);
    process.exit(0);
  }

  // Get current repo name
  const repoName = getCurrentRepoName();

  try {
    // Initialize client and fetch issues
    const client = AikidoClient.fromEnv();

    const filters = repoName ? { repository: repoName } : {};
    const issues = await client.listIssues(filters);

    // Cache the issues
    cacheManager.setIssueCache(issues, filters);

    // Create snapshot for trends
    const snapshot = cacheManager.createSnapshotFromIssues(issues);
    cacheManager.addSnapshot(snapshot);

    // Display summary
    if (issues.length > 0) {
      console.log(`[Aikido] Loaded ${formatIssuesSummary(issues)}`);
      if (config.alerting_mode === 'proactive') {
        console.log('[Aikido] Proactive mode: Will check files before edits');
      }
    } else {
      console.log('[Aikido] No open security issues found');
    }
  } catch (error) {
    // Don't block session start on API errors
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[Aikido] Failed to load issues: ${message}`);
  }

  process.exit(0);
}

main().catch((error) => {
  console.error('[Aikido] Hook error:', error);
  process.exit(0); // Don't block on errors
});
