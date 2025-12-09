---
name: aikido-team-report
description: Generate security report by team with ownership and SLA tracking
---

# Team Security Report

Generate per-team security reports showing issue ownership and SLA compliance.

## Arguments
- `team`: Specific team name (optional, defaults to all teams)
- `format`: Output format (default: markdown)
  - Options: `markdown`, `json`

## Instructions

1. Fetch teams using `aikido_list_teams`

2. For each team:
   a. Get team details and linked resources
   b. Fetch issues for team's repositories using `aikido_list_issues`
   c. Calculate metrics:
      - Total open issues
      - Issues by severity
      - Issues by type
      - Average age of open issues
      - Issues opened this week/month
      - Issues closed this week/month

3. SLA Tracking (based on severity):
   - Critical: 24 hours
   - High: 7 days
   - Medium: 30 days
   - Low: 90 days

   Calculate:
   - SLA compliance rate
   - Overdue issues count
   - Average time to remediation

4. Generate team-by-team report with:
   - Issue summary
   - SLA status
   - Trend (improving/stable/degrading)
   - Top outstanding issues

## Output Format

```markdown
# Team Security Report

Generated: {timestamp}

## Executive Summary
- Teams Analyzed: {N}
- Total Open Issues: {N}
- Overall SLA Compliance: {N}%

---

## Team: {Team Name}

### Issue Summary
| Severity | Count | Overdue | SLA Compliance |
|----------|-------|---------|----------------|
| Critical | {N} | {N} | {%} |
| High | {N} | {N} | {%} |
| Medium | {N} | {N} | {%} |
| Low | {N} | {N} | {%} |

### Linked Resources
- Repositories: {list}
- Containers: {list}

### Top Outstanding Issues
1. [{severity}] {title} - {age} days old
2. ...

### Trend
{Improving|Stable|Degrading} - {+/-N} issues vs last month

---

## Recommendations
1. {Team} should prioritize {N} overdue critical issues
2. ...
```
