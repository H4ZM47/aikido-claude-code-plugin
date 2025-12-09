---
name: aikido-hotspots
description: Identify repositories and files with highest vulnerability density
---

# Security Hotspot Analysis

Identify which repositories and files have the highest concentration of security issues.

## Arguments
- `scope`: What to analyze (default: all)
  - Options: `repos`, `files`, `all`
- `limit`: Number of results per category (default: 10)

## Instructions

1. Fetch all issues using `aikido_list_issues`

2. Aggregate issues by:
   - **Repository**: Group by `repository` field
   - **File**: Group by `file_path` field
   - **Issue Type**: Cross-reference with repo/file

3. Calculate density metrics:
   - Issues per repository
   - Issues per file
   - Severity-weighted score: (critical * 10) + (high * 5) + (medium * 2) + (low * 1)
   - Issue type concentration

4. Identify hotspots:
   - Top N repositories by issue count
   - Top N files by issue count
   - Repositories with highest critical/high ratio

5. Generate recommendations:
   - Priority remediation targets
   - Suggested security reviews
   - Architecture concerns (if patterns emerge)

## Output Format

```markdown
# Security Hotspots

## Top Vulnerable Repositories
| Rank | Repository | Critical | High | Medium | Low | Total | Score |
|------|------------|----------|------|--------|-----|-------|-------|
| 1 | ... | ... | ... | ... | ... | ... | ... |

## Top Vulnerable Files
| Rank | File Path | Repository | Issues | Severity |
|------|-----------|------------|--------|----------|
| 1 | ... | ... | ... | ... |

## Issue Type Distribution
| Type | Count | % of Total |
|------|-------|------------|
| SAST | ... | ... |
| SCA | ... | ... |
| ... | ... | ... |

## Recommendations
1. Prioritize remediation in {top repo} - highest concentration of critical issues
2. Review {file} - {N} vulnerabilities in single file indicates systemic issue
3. Consider security training for {issue type} - recurring pattern detected
```
