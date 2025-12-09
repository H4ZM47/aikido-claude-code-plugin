---
name: aikido-who-introduced
description: Use git blame to find who introduced vulnerable code
arguments:
  - name: issue_id
    description: Aikido issue ID to trace
    required: true
---

# Vulnerability Attribution

Find who introduced vulnerable code using git blame.

## Arguments
- `issue_id`: Aikido issue ID (required)

## Instructions

### 1. Fetch Issue Details
Use `aikido_get_issue` to get:
- File path
- Line number(s)
- Issue description

### 2. Run Git Blame
Use `aikido_blame_issue` with the file path and line number.

### 3. Present Results

```markdown
## Vulnerability Attribution for {issue_id}

### Issue Details
- **Title:** {title}
- **Severity:** {severity}
- **File:** {file_path}:{line_number}

### Introduction
- **Author:** {author} <{email}>
- **Commit:** {sha} ({short_sha})
- **Date:** {date}
- **Message:** {commit_message}

### Detection Lag
- **Introduced:** {commit_date}
- **Detected:** {detection_date}
- **Lag:** {N} days

### Context
{Show the vulnerable code with git blame annotations}

### Actions
- Contact {author} for context on the implementation
- Review related commits for similar patterns
```

## Privacy Note

If `git_analytics.anonymize_authors` is enabled in config, author names and emails will be replaced with anonymized identifiers.

## Usage

Use this to:
- Understand when and why vulnerable code was introduced
- Identify patterns (same author, same time period)
- Route fixes to developers with context
- Calculate detection lag for process improvement
