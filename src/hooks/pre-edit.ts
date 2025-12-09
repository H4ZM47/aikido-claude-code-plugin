#!/usr/bin/env node
/**
 * Pre-Edit Hook
 * Checks for security issues before editing files (proactive mode only)
 */

import { isProactiveMode, getIssuesForFile, formatIssuesSummary } from './utils.js';

async function main() {
  // Only run in proactive mode
  if (!isProactiveMode()) {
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

  // Check for critical/high severity issues
  const criticalHigh = issues.filter((i) => i.severity === 'critical' || i.severity === 'high');
  if (criticalHigh.length === 0) {
    // Only medium/low issues - just notify, don't warn
    console.log(`[Aikido] Note: File has ${formatIssuesSummary(issues)}`);
    process.exit(0);
  }

  // Display warning for critical/high issues
  console.log(`[Aikido] WARNING: File has ${criticalHigh.length} critical/high security issue(s):`);

  for (const issue of criticalHigh) {
    const line = issue.line_number ? ` (line ${issue.line_number})` : '';
    const cve = issue.cve_id ? ` [${issue.cve_id}]` : '';
    console.log(`  - [${issue.severity.toUpperCase()}] ${issue.title}${line}${cve}`);
    if (issue.id) {
      console.log(`    Run /aikido-fix ${issue.id} to apply recommended fix`);
    }
  }

  // Note: We don't block the edit, just warn
  // Claude Code hooks can't actually block tool execution
  console.log('[Aikido] Proceeding with edit. Consider addressing these issues.');

  process.exit(0);
}

main().catch((error) => {
  console.error('[Aikido] Hook error:', error);
  process.exit(0);
});
