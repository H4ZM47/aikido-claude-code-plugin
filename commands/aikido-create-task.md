---
name: aikido-create-task
description: Create a task in connected project management tool (Jira/Linear/GitHub) from Aikido issue
arguments:
  - name: issue_id
    description: Aikido issue ID to create task for
    required: true
---

# Create Task from Security Issue

Create a task in your connected project management system from an Aikido security issue.

## Arguments
- `issue_id`: Aikido issue ID (required)

## Instructions

### 1. Fetch Issue Details
Use `aikido_get_issue` to get the full issue details:
- Title
- Description
- Severity
- File/location
- CVE/CWE if available
- Remediation guidance

### 2. List Available Projects
Use `aikido_list_projects` to show connected task trackers.

### 3. Select Project
If multiple projects available, ask user which to use.

### 4. Create Task
Use `aikido_link_task_to_issue` after task is created in external system.

### 5. Generate Task Content

**Title format:**
`[Security-{severity}] {issue_title}`

**Description template:**
```markdown
## Security Issue

**Severity:** {severity}
**Type:** {issue_type}
**CVE:** {cve_id or "N/A"}

## Location
- **File:** {file_path}
- **Line:** {line_number}

## Description
{issue_description}

## Remediation
{remediation_guidance}

## Links
- [View in Aikido](https://app.aikido.dev/issues/{issue_id})

---
*Created from Aikido Security via Claude Code*
```

### 6. Confirm and Link
After task is created:
- Display task ID/URL
- Link task to issue using `aikido_link_task_to_issue`
- Confirm linkage successful

## Usage

This command helps track security remediation work in your existing project management workflow, ensuring issues don't get lost and can be assigned, prioritized, and tracked.
