---
name: aikido-audit
description: Generate compliance audit report with evidence for SOC2/NIS2/ISO27001
---

# Compliance Audit Report

Generate a comprehensive compliance report with evidence for audits.

## Arguments
- `standard`: Compliance standard to audit
  - Options: `soc2`, `nis2`, `iso27001`, `all`
- `format`: Output format (default: markdown)
  - Options: `markdown`, `json`, `pdf`

## Instructions

1. Fetch compliance data using `aikido_compliance` for selected standard(s)

2. For each standard, gather evidence:
   - Current compliance score
   - Passing controls count
   - Failing controls with details
   - Gaps and remediation guidance

3. Cross-reference with:
   - Open issues by category
   - Recent scan results (via `aikido_list_ci_scans`)
   - Activity log (via `aikido_activity_log`)

4. Generate audit-ready report:
   - Executive summary
   - Control-by-control status
   - Evidence of due diligence
   - Gap analysis
   - Remediation roadmap

5. If PDF requested:
   - Use `aikido_export_pdf` with compliance report type
   - Include download URL in output

## Output Format

```markdown
# Compliance Audit Report

**Standard:** {SOC2|NIS2|ISO27001}
**Generated:** {timestamp}
**Audit Period:** {date range}

## Executive Summary

| Metric | Value |
|--------|-------|
| Compliance Score | {N}% |
| Total Controls | {N} |
| Passing | {N} |
| Failing | {N} |
| Not Applicable | {N} |

## Control Status

### Passing Controls ({N})
| Control ID | Control Name | Evidence |
|------------|--------------|----------|
| {id} | {name} | {evidence type} |

### Failing Controls ({N})
| Control ID | Control Name | Gap | Remediation |
|------------|--------------|-----|-------------|
| {id} | {name} | {gap description} | {remediation steps} |

## Evidence of Due Diligence

### Scanning Activity
- Last 30 days: {N} scans completed
- Issues identified: {N}
- Issues remediated: {N}

### Security Measures
- SAST enabled: {Yes|No}
- SCA enabled: {Yes|No}
- DAST enabled: {Yes|No}
- Secrets detection: {Yes|No}
- Cloud security: {Yes|No}

## Gap Analysis

### Critical Gaps
1. {Control ID}: {description}
   - Impact: {impact}
   - Recommendation: {recommendation}

### High Priority Gaps
1. ...

## Remediation Roadmap

| Priority | Control | Action Required | Estimated Effort |
|----------|---------|-----------------|------------------|
| 1 | {id} | {action} | {effort} |

## Appendix

### Activity Log (Last 30 Days)
{Summary of security-related activities}

### Scan Results Summary
{Summary of recent CI scan results}
```
