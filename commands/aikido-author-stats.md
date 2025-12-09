---
name: aikido-author-stats
description: Show vulnerability statistics per author (introduced count, fix rate, time-to-fix)
---

# Author Security Statistics

Analyze vulnerability introduction and fix patterns by author.

## Arguments
- `period`: Time period to analyze (default: 90 days)
- `anonymize`: Override anonymize_authors setting (optional)

## Instructions

### 1. Get All Issues
Use `aikido_list_issues` to fetch all issues.

### 2. Run Blame for Each Issue
For issues with file/line info, use `aikido_blame_issue` to attribute.

### 3. Aggregate Statistics

For each author, calculate:
- **Vulnerabilities Introduced**: Count of issues attributed to author
- **By Severity**: Breakdown by critical/high/medium/low
- **By Type**: Breakdown by SAST/SCA/etc
- **Fix Rate**: Percentage of introduced issues later fixed
- **Time-to-Fix**: Average days from introduction to fix
- **Recurrence**: Similar vulnerability types introduced multiple times

### 4. Generate Report

```markdown
## Author Security Statistics

Period: {start_date} to {end_date}

### Summary
| Author | Introduced | Critical | High | Medium | Low | Fixed | Fix Rate | Avg TTF |
|--------|------------|----------|------|--------|-----|-------|----------|---------|
| {author} | {N} | {N} | {N} | {N} | {N} | {N} | {%} | {days} |

### Patterns Identified

#### High Volume Authors
1. **{author}**: {N} issues introduced
   - Most common types: {types}
   - Recommendation: {training suggestion}

#### Recurring Patterns
- **SQL Injection**: {N} instances by {authors}
- **XSS**: {N} instances by {authors}

### Improvement Trends
- Overall introduction rate: {improving|stable|degrading}
- Best improving author: {author} ({-N} issues vs last period)

### Recommendations
1. Security training for {topic} targeting {authors}
2. Code review focus on {patterns}
3. Linting rules for {vulnerability types}
```

## Privacy Considerations

- Respects `git_analytics.anonymize_authors` config setting
- Use aggregated data for team discussions
- Focus on patterns, not blame
- Purpose: Process improvement, not punishment

## Usage

Use this for:
- Identifying knowledge gaps in team
- Targeting security training
- Improving code review focus areas
- Tracking improvement over time
