<!--
  Built-in skill. Name and description are registered in code at
  packages/core/src/plugin/security.ts. The body below becomes the skill's
  content. Its files (finding.md, report.md) are served as
  skill://pentest-report/<file>.
-->

# Pentest findings and reports

Use this skill to record security findings while testing, and to turn them into a
pentest report the user can hand to a client.

Everything lives in the project, under `.ulvium/pentest/`:

```
.ulvium/pentest/
  findings/F-001-sql-injection-login.md   one file per finding
  evidence/                               screenshots, raw tool output, requests
  report.md                               the generated report
```

## Recording a finding

Record a finding as soon as it is confirmed, not at the end. A finding that is only
suspected stays out until you have reproduced it; note it in the conversation instead.

1. Read `skill://pentest-report/finding.md` for the format.
2. Number findings in order: list `.ulvium/pentest/findings/` and take the next
   `F-NNN`. Never reuse a number, even if a finding was deleted.
3. File name: `F-NNN-<short-kebab-title>.md`.
4. Fill every field. Severity is one of `Critical`, `High`, `Medium`, `Low`, `Info`.
   Add a CVSS 3.1 vector when you can justify each metric; otherwise leave it out
   rather than guess.
5. Evidence must be real output from this engagement: the exact command or request,
   and the relevant part of the response. Save long output under
   `.ulvium/pentest/evidence/` and reference it by path. Never invent evidence, and
   redact credentials, session tokens and personal data the user did not ask to keep.
6. Steps to reproduce must work for someone who was not in this session.

## Writing the report

1. Read every file in `.ulvium/pentest/findings/` and `.ulvium/scope.md` if it
   exists.
2. Read `skill://pentest-report/report.md` and fill it in. Sort findings by severity,
   then by number. The summary table counts must match the findings.
3. Write the executive summary for a non-technical reader: what was tested, the most
   serious risks in business terms, and what to fix first. No tool names there.
4. Methodology lists only tools and techniques that were actually used in this
   engagement.
5. Write the result to `.ulvium/pentest/report.md`.
6. Export, using what is installed, and say which one you used:
   - PDF: `pandoc report.md -o report.pdf --pdf-engine=weasyprint` (or
     `wkhtmltopdf`, or the default LaTeX engine if present).
   - Otherwise HTML: `pandoc report.md -s -o report.html --metadata title="..."`.
   - If pandoc is not installed, leave the Markdown and tell the user how to install
     it. Do not install software without asking.
7. Tell the user where the files are, and list any finding that is missing evidence
   or reproduction steps.

Do not soften or inflate severities to please anyone. If the user asks to change a
severity, change it and keep the reason in the finding's notes.
