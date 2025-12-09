---
name: aikido-monitor
description: Use when working with code to surface relevant security issues based on alerting mode. In passive mode, does nothing. In contextual mode, loads issues on session start. In proactive mode, checks files on edit.
---

# Aikido Security Monitor

This skill manages security alerting based on the configured mode in `.aikido.json`.

## Alerting Modes

### Passive Mode (Default)
- No automatic checks
- Security issues only surfaced via explicit `/aikido-*` commands or tool calls
- Best for: Teams who want full control over when security checks happen

### Contextual Mode
- On session start: Load and cache all open issues for current repository
- When reading files: Mention if any cached issues affect that file
- Non-blocking - just informational
- Best for: Day-to-day development with awareness of existing issues

### Proactive Mode
- Everything in contextual mode, plus:
- Pre-edit checks: Before saving edited files, check if changes touch known vulnerable code paths
- Pre-commit warnings: Alert before staging files with critical/high severity issues
- Fix suggestions: Offer to apply available fixes
- Best for: Security-focused workflows, CI enforcement prep

## Skill Behavior

When this skill is invoked:

1. **Check Current Mode**
   Use `aikido_get_config` to determine current alerting mode.

2. **If Passive Mode**
   Do nothing proactively. Wait for explicit user commands.

3. **If Contextual Mode**
   - Check if session just started (no cached issues)
   - If yes: call `aikido_list_issues` filtered by current repository
   - Store in cache for the session
   - When user reads a file, check cache for issues affecting that file
   - If found, display brief summary: "Note: This file has N known security issues (X critical, Y high)"

4. **If Proactive Mode**
   - All contextual mode behavior, plus:
   - Before Write/Edit: Check if target file has known issues
   - If critical/high issues found: Display warning with issue details
   - Suggest: "Run `/aikido-fix <issue-id>` to apply recommended fix"

## Integration Points

### Session Start (Contextual/Proactive)
```
1. Get config: aikido_get_config
2. If mode != passive:
   a. Get current git repo from cwd
   b. Call aikido_list_issues with repository filter
   c. Cache results
```

### File Read (Contextual/Proactive)
```
1. Check cache for issues where file_path matches read file
2. If found, display non-blocking notification
```

### File Edit (Proactive Only)
```
1. Check cache for issues where file_path matches target file
2. If critical/high found:
   a. Display warning
   b. Offer fix suggestions if available
   c. Allow user to proceed or abort
```

### Pre-Commit (Proactive Only)
```
1. Get list of staged files
2. For each staged file, check cache for critical/high issues
3. If found:
   a. Display summary of security concerns
   b. Recommend reviewing before commit
```

## Usage

This skill should be automatically invoked by hooks when:
- Session starts (SessionStart hook)
- Files are read (Read tool - contextual/proactive)
- Files are edited (Write/Edit tools - proactive)

Users can also invoke manually:
- `/aikido-monitor` - Check current mode and cached issues
