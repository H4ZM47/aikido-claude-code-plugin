---
name: beads-workflow
description: Use when tracking work, creating tasks, or managing issues - enforces beads workflow for AI-supervised development instead of TodoWrite or markdown TODOs
---

# Beads Workflow Skill

This skill enforces proper beads issue tracking for all development work.

## CRITICAL RULES

1. **NEVER use TodoWrite** - All task tracking goes through beads
2. **NEVER create markdown TODO files** - Use `bd create` instead
3. **Always set workspace context first** - Call `set_context` MCP tool before any write operations

## Workflow Cycle

### 1. Find Ready Work
```bash
bd ready                    # Show unblocked tasks
bd list --status=open       # All open issues
```
Or use MCP: `ready` tool

### 2. Claim Your Task
```bash
bd update <id> --status=in_progress
```
Or use MCP: `update` tool with `status: "in_progress"`

**Rule:** Only ONE task should be `in_progress` at a time.

### 3. Work on Implementation
- Implement the feature/fix
- Write tests
- Document changes

### 4. Discover New Work During Implementation
When you find bugs, TODOs, or related work while coding:

```bash
bd create "Found issue description" --type=bug
bd dep add <new-id> <current-id> --type=discovered-from
```

This maintains context and work history.

### 5. Complete the Task
```bash
bd close <id>                           # Simple close
bd close <id> --reason="Completed: summary"  # With reason
bd close <id1> <id2> <id3>              # Close multiple at once
```

### 6. Check What's Unblocked
```bash
bd ready    # See newly unblocked tasks
```

## Creating Issues

### Issue Types
- `bug` - Something broken
- `feature` - New functionality
- `task` - General work item
- `epic` - Large multi-issue effort
- `chore` - Maintenance/cleanup

### Priority Levels
- `0` = Critical (drop everything)
- `1` = High (do soon)
- `2` = Medium (default)
- `3` = Low (when time permits)
- `4` = Backlog (someday/maybe)

### Examples
```bash
# Simple task
bd create "Implement API client" --type=task

# High priority bug
bd create "Fix auth token refresh" --type=bug --priority=1

# Feature with description
bd create "Add SBOM export" --type=feature --description="Export software bill of materials in SPDX format"

# Epic for large work
bd create "Aikido integration" --type=epic
```

## Dependencies

### Dependency Types
- `blocks` - Hard dependency (A blocks B = B cannot start until A is done)
- `related` - Soft link (informational)
- `parent-child` - Epic/subtask relationship
- `discovered-from` - Found during work on another issue

### Managing Dependencies
```bash
# Add dependency: tests depend on feature (feature blocks tests)
bd dep add <tests-id> <feature-id>

# View blocked issues
bd blocked

# View issue with dependencies
bd show <id>
```

## Session Protocol

### Starting a Session
```bash
bd ready              # Find available work
bd show <id>          # Review issue details
bd update <id> --status=in_progress  # Claim it
```

### Ending a Session
```bash
git status                    # Check what changed
git add <files>               # Stage code changes
bd sync --from-main           # Pull beads updates
git commit -m "..."           # Commit code changes
```

## MCP Tools Reference

| Tool | Purpose |
|------|---------|
| `set_context` | Set workspace root (call first!) |
| `ready` | Find unblocked tasks |
| `list` | List issues with filters |
| `show` | View issue details |
| `create` | Create new issue |
| `update` | Update issue status/fields |
| `close` | Mark issue complete |
| `dep` | Manage dependencies |
| `blocked` | Show blocked issues |
| `stats` | Project statistics |

## Checklist: Before Claiming "Done"

- [ ] `git status` - Check what changed
- [ ] `git add <files>` - Stage code changes
- [ ] `bd sync --from-main` - Pull beads updates
- [ ] `git commit -m "..."` - Commit code changes
- [ ] All related beads issues closed
