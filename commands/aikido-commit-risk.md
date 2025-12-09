---
name: aikido-commit-risk
description: Analyze recent commits for security risk based on file patterns and change types
---

# Commit Security Risk Analysis

Analyze recent commits to identify potential security risks based on what was changed.

## Arguments
- `range`: Commit range (default: last 20 commits)
- `branch`: Branch to analyze (default: current)

## Instructions

### 1. Get Recent Commits
```bash
git log --oneline -20
```

### 2. For Each Commit, Analyze Changes
```bash
git diff-tree --no-commit-id --name-only -r {sha}
```

### 3. Risk Assessment Criteria

**High-Risk File Patterns:**
- Authentication (`**/auth/**`, `**/login/**`, `**/session/**`)
- Authorization (`**/permissions/**`, `**/roles/**`, `**/access/**`)
- Payments (`**/payment/**`, `**/billing/**`, `**/checkout/**`)
- User data (`**/user/**`, `**/profile/**`, `**/account/**`)
- API endpoints (`**/api/**`, `**/routes/**`)
- Database (`**/**/migrations/**`, `**/models/**`, `**/queries/**`)
- Configuration (`*.env*`, `**/config/**`, `*.yaml`, `*.yml`)
- Dependencies (`package.json`, `requirements.txt`, `go.mod`, etc.)

**High-Risk Change Types:**
- New API endpoints
- Authentication logic changes
- Permission checks modified
- SQL/database queries added
- External service integrations
- Cryptography usage
- Input handling
- Output rendering

### 4. Cross-Reference with Aikido Issues
Use `aikido_file_issues` for modified files to find existing vulnerabilities.

### 5. Generate Risk Report

```markdown
## Commit Security Risk Analysis

### High-Risk Commits

#### {sha} - {message}
**Risk Score:** {High|Medium|Low}
**Author:** {author}
**Date:** {date}

**Risky Changes:**
- {file}: {reason for risk}

**Existing Issues in Modified Files:**
| File | Issues | Severity |
|------|--------|----------|
| {file} | {N} | {severity} |

**Recommendations:**
- [ ] Security review required
- [ ] Test {specific scenarios}

---

### Risk Summary

| Risk Level | Commits | Files |
|------------|---------|-------|
| High | {N} | {N} |
| Medium | {N} | {N} |
| Low | {N} | {N} |

### Files Touched Most
| File | Commits | Existing Issues |
|------|---------|-----------------|
| {file} | {N} | {N} |

### Authors with High-Risk Commits
| Author | High-Risk Commits | Recommendation |
|--------|------------------|----------------|
| {author} | {N} | {suggestion} |

### Action Items
1. Review {commits} for security implications
2. Consider security testing for {features}
3. Update security tests for {areas}
```

## Usage

Run this before:
- Code reviews
- Releases
- Security audits

To:
- Prioritize security review effort
- Identify commits needing extra scrutiny
- Track security-sensitive changes over time
