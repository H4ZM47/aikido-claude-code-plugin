---
name: aikido-scan-file
description: Show all security issues affecting a specific file
arguments:
  - name: path
    description: File path to scan for issues
    required: true
---

# File Security Scan

Display all known security issues affecting a specific file.

## Arguments
- `path`: File path to check (required)

## Instructions

### 1. Get File Issues
Use `aikido_file_issues` with the provided file path.

### 2. Display Results

If issues found:

```markdown
## Security Issues in {file_path}

### Summary
- Total Issues: {N}
- Critical: {N}
- High: {N}
- Medium: {N}
- Low: {N}

### Issues

#### Critical
| Line | Issue | Type | CVE |
|------|-------|------|-----|
| {line} | {title} | {type} | {cve} |

**Details:** {description}
**Fix:** {remediation guidance}

---

#### High
...

#### Medium
...

#### Low
...

### Quick Actions
- `/aikido-fix {issue_id}` - Auto-remediate specific issue
- Check issue in Aikido dashboard for full details
```

If no issues:

```markdown
## Security Issues in {file_path}

No known security issues found in this file.

**Note:** This only shows issues detected by Aikido. Consider:
- Running a fresh scan if file was recently changed
- Checking for issues that may affect this file indirectly (e.g., dependency vulnerabilities)
```

### 3. Contextual Information
If the file is a known high-risk type (e.g., auth handler, payment processor):
- Add security best practices for that file type
- Suggest additional manual review areas
