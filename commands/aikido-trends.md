---
name: aikido-trends
description: Analyze security issue trends over time (new, fixed, aging) with weekly/monthly breakdown
---

# Security Trend Analysis

Analyze historical security trends based on cached snapshots.

## Arguments
- `period`: Time period to analyze (default: last 30 days)
  - Options: `7d`, `30d`, `90d`

## Instructions

1. Check for historical snapshots using `aikido_cache_status`

2. If sufficient history exists (at least 7 days):
   - Retrieve snapshots from `.aikido/history.json`
   - Calculate metrics:
     - **New issues**: Issues appearing in recent snapshots
     - **Fixed issues**: Issues disappearing from snapshots
     - **Aging issues**: Duration since first detection
     - **Week-over-week change**: Issue count delta
     - **Month-over-month change**: Issue count delta

3. Generate trend report with:
   - Overall trend direction (improving/stable/degrading)
   - Severity breakdown over time
   - Issue type breakdown over time
   - Compliance score trends (if available)
   - Mean time to remediation (if data available)

4. If insufficient history:
   - Explain that trends require historical snapshots
   - Suggest running `/aikido-status` regularly to build history
   - Show current snapshot as baseline

## Output Format

```markdown
# Security Trend Analysis (Last {period})

## Summary
- Overall Trend: {Improving|Stable|Degrading}
- Net Change: {+/-N} issues

## Issue Count Over Time
| Date | Critical | High | Medium | Low | Total |
|------|----------|------|--------|-----|-------|
| ... | ... | ... | ... | ... | ... |

## Weekly Changes
- This week: {+/-N} issues
- Last week: {+/-N} issues
- 4-week average: {+/-N} issues/week

## Mean Time to Remediation
- Critical: {N} days
- High: {N} days
- All: {N} days

## Recommendations
- {Specific recommendations based on trends}
```
