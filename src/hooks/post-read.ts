#!/usr/bin/env node
/**
 * Post-Read Hook
 * Mentions security issues after reading files (contextual/proactive mode)
 */

import { isAlertingEnabled, getIssuesForFile, formatIssuesSummary } from './utils.js';

async function main() {
  // Check if alerting is enabled
  if (!isAlertingEnabled()) {
    process.exit(0);
  }

  // Get file path from args
  const filePath = process.argv[2];
  if (!filePath) {
    process.exit(0);
  }

  // Check for issues affecting this file
  const issues = getIssuesForFile(filePath);
  if (issues.length === 0) {
    process.exit(0);
  }

  // Display notification
  console.log(`[Aikido] This file has ${formatIssuesSummary(issues)}`);

  // Show brief details for critical/high
  const criticalHigh = issues.filter((i) => i.severity === 'critical' || i.severity === 'high');
  if (criticalHigh.length > 0 && criticalHigh.length <= 3) {
    for (const issue of criticalHigh) {
      const line = issue.line_number ? `:${issue.line_number}` : '';
      console.log(`  - [${issue.severity.toUpperCase()}] ${issue.title}${line}`);
    }
  }

  process.exit(0);
}

main().catch((error) => {
  console.error('[Aikido] Hook error:', error);
  process.exit(0);
});
