---
title: "Penetration Test Report: <Target name>"
subtitle: "<Client name>"
date: "<YYYY-MM-DD>"
---

# Document control

| | |
|---|---|
| Client | <Client name> |
| Target | <Short description of what was tested> |
| Test window | <start date> to <end date> |
| Tester | <Name or team> |
| Version | 1.0 |
| Classification | Confidential |

# Executive summary

<Three short paragraphs for a non-technical reader: what was tested and why, the most
serious risks in business terms, and the top priorities to fix.>

## Findings by severity

| Severity | Count |
|---|---|
| Critical | 0 |
| High | 0 |
| Medium | 0 |
| Low | 0 |
| Info | 0 |

## All findings

| ID | Title | Severity | Status |
|---|---|---|---|
| F-001 | <title> | <severity> | <status> |

# Scope

## In scope

<From .ulvium/scope.md: hosts, URLs, IP ranges, applications.>

## Out of scope

<What was explicitly excluded.>

## Rules of engagement

<Test window, rate limits, accounts provided, authorization reference.>

# Methodology

<Approach (black box, grey box, white box), phases (reconnaissance, enumeration,
vulnerability analysis, exploitation, reporting), and the tools actually used.>

# Detailed findings

<One section per finding, highest severity first. For each:>

## F-001: <title>

| | |
|---|---|
| Severity | <severity> |
| CVSS 3.1 | <vector and score, if any> |
| CWE | <id> |
| Target | <host / URL> |
| Status | <status> |

### Summary

### Impact

### Steps to reproduce

### Evidence

### Remediation

### References

# Appendix

## Tools and versions

## Limitations

<What could not be tested and why: time, access, stability concerns.>
