---
name: aikido-pr-summary
description: Generate a security section for PR description based on Aikido findings
---

# PR Security Summary Generator

Generate a security section to include in pull request descriptions.

## Instructions

### 1. Get Changed Files
```bash
git diff --name-only main...HEAD
```
Or:
```bash
git diff --name-only origin/main...HEAD
```

### 2. Check for Security Issues
For each changed file, use `aikido_file_issues` to find any known vulnerabilities.

### 3. Check for New vs Existing Issues
Compare current branch findings against main branch:
- Issues only in current branch = potential new issues
- Issues resolved vs main = security improvements

### 4. Generate Summary

```markdown
## Security Impact

### Security Status
- [ ] No new vulnerabilities introduced
- [ ] All changed files reviewed for security implications
- [ ] Dependencies updated are vulnerability-free

### Aikido Findings

#### In Changed Files
| File | Issue | Severity | Status |
|------|-------|----------|--------|
| {file} | {issue} | {severity} | {existing/new/resolved} |

#### Summary
- **New issues:** {N}
- **Existing issues:** {N}
- **Resolved issues:** {N}

### Security Checklist
- [ ] No hardcoded secrets
- [ ] Input validation in place
- [ ] Authentication/authorization checked
- [ ] No SQL injection vectors
- [ ] XSS prevention verified

### Notes
{Any additional security context or recommendations}
```

### 5. Copy to Clipboard (if possible)
Offer to copy the generated summary for easy pasting into PR description.

## Usage

Run this command before creating a PR to:
1. Identify any security concerns in changed code
2. Document security review status
3. Highlight resolved vulnerabilities (good for PR impact)
4. Flag issues that should be addressed before merge
