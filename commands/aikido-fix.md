---
name: aikido-fix
description: Fetch an issue, suggest code fix, and apply with confirmation
arguments:
  - name: issue_id
    description: Aikido issue ID to fix
    required: true
---

# Auto-Remediation Command

Fetch an Aikido security issue and apply recommended fixes.

## Arguments
- `issue_id`: The Aikido issue ID (required)

## Workflow

### 1. Fetch Issue Details
Use `aikido_get_issue` with the provided issue ID to get:
- File path
- Line number
- Issue type (SAST, SCA, etc.)
- CVE/CWE if available
- Severity
- Description

### 2. Read Affected Code
Use the Read tool to examine the vulnerable code in context:
- Read the file at the affected path
- Focus on the specific line range

### 3. Research Fix
Based on issue type:

**SAST Issues:**
- Identify the vulnerability pattern (SQL injection, XSS, etc.)
- Research secure coding pattern for this language
- Generate minimal code change

**SCA Issues (Dependency vulnerabilities):**
- Check package.json/requirements.txt/etc for current version
- Identify safe version to upgrade to
- Generate dependency update

**Secrets Issues:**
- Identify the exposed secret
- Suggest environment variable replacement
- Add to .gitignore if needed

**IAC Issues:**
- Identify misconfiguration
- Generate secure configuration

### 4. Generate Fix
Create a minimal diff that:
- Addresses the specific vulnerability
- Preserves existing functionality
- Follows code style of the file
- Includes security comments where helpful

### 5. Present Fix
Show the proposed change to user:

```markdown
## Proposed Fix for {issue_id}

**Issue:** {title}
**Severity:** {severity}
**File:** {file_path}:{line_number}

### Current Code
\`\`\`{language}
{vulnerable code}
\`\`\`

### Fixed Code
\`\`\`{language}
{secure code}
\`\`\`

### Explanation
{Why this fix works and how it addresses the vulnerability}

Apply this fix? (The Edit tool will be used)
```

### 6. Apply Fix (on confirmation)
Use the Edit tool to apply the fix.

### 7. Verify
- Re-read the file to confirm change applied
- Suggest running tests if applicable
- Note that Aikido will detect the fix on next scan

## Error Handling

- If issue not found: Display error and suggest checking issue ID
- If file not found: Display error with file path
- If no automated fix available: Provide manual remediation guidance
