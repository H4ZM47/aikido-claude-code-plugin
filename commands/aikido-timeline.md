---
name: aikido-timeline
description: Analyze detection lag between code commit and vulnerability detection
---

# Detection Lag Analysis

Understand how long vulnerabilities exist before being detected.

## Instructions

### 1. Get Issues with Detection Dates
Use `aikido_list_issues` and note `created_at` (detection time).

### 2. Get Introduction Dates via Blame
For each issue with file/line info, use `aikido_blame_issue` to get commit date.

### 3. Calculate Detection Lag

For each issue:
```
lag = detection_date - commit_date
```

### 4. Aggregate Metrics

- **Overall Detection Lag**
  - Mean
  - Median
  - 90th percentile
  - Max

- **By Severity**
  - Critical: avg lag
  - High: avg lag
  - Medium: avg lag
  - Low: avg lag

- **By Issue Type**
  - SAST: avg lag
  - SCA: avg lag (time to vulnerability disclosure)
  - Secrets: avg lag

- **Trends**
  - This month vs last month
  - This quarter vs last quarter

### 5. Generate Report

```markdown
## Detection Lag Analysis

Period: {start_date} to {end_date}

### Summary
| Metric | Value |
|--------|-------|
| Mean Detection Lag | {N} days |
| Median Detection Lag | {N} days |
| 90th Percentile | {N} days |
| Longest Lag | {N} days |

### By Severity
| Severity | Avg Lag | Samples |
|----------|---------|---------|
| Critical | {N} days | {N} |
| High | {N} days | {N} |
| Medium | {N} days | {N} |
| Low | {N} days | {N} |

### By Issue Type
| Type | Avg Lag | Samples |
|------|---------|---------|
| SAST | {N} days | {N} |
| SCA | {N} days | {N} |
| Secrets | {N} days | {N} |
| IAC | {N} days | {N} |

### Trend
{Graph description or trend indicator}

Current quarter: {N} days average
Last quarter: {N} days average
Change: {improving/degrading} by {N} days

### Oldest Undetected (Now Fixed)
| Issue | Introduced | Detected | Lag |
|-------|------------|----------|-----|
| {title} | {date} | {date} | {N} days |

### Recommendations
1. {Recommendation for reducing detection lag}
2. {Scanning frequency suggestions}
3. {Pre-commit hook suggestions}
```

## Insights

Detection lag helps understand:
- Effectiveness of current scanning
- Risk exposure window
- Value of shift-left practices
- Need for pre-commit scanning

## Usage

Use this to:
- Justify investment in earlier detection
- Set SLAs for vulnerability detection
- Measure CI/CD security integration effectiveness
- Track improvement in security posture
