<!--
  Built-in skill. Name and description are registered in code at
  packages/core/src/plugin/security.ts. Its files are served as
  skill://security-tools/<file>.
-->

# Security tools: nmap, ffuf, Burp Suite

Use this skill when running reconnaissance, content discovery or web testing with
nmap, ffuf or Burp Suite. Read the reference file for the tool before using it:

- `skill://security-tools/nmap.md`: port and service scanning
- `skill://security-tools/ffuf.md`: directory, parameter and virtual host fuzzing
- `skill://security-tools/burp.md`: driving Burp Suite through its MCP server

## Rules for every tool

1. **Scope first.** Before any command that sends traffic to a target, check that the
   target is listed under "In scope" in `.ulvium/scope.md`. If there is no scope file,
   or the target is not in it, stop and ask the user to add it and confirm they are
   authorized to test it. Local targets you started yourself (localhost, the lab's own
   containers, a CTF box the user named) do not need a scope entry.
2. **Run inside the lab when it is up.** If `.ulvium/lab/compose.yaml` exists and the
   lab is running, run tools with
   `docker compose -f .ulvium/lab/compose.yaml exec -T lab <command>`, and write output
   under `/work` (the project's `.ulvium/lab/work/`). Otherwise run them on the host
   only if they are installed; do not install tools without asking.
3. **Machine-readable output.** Always save output in a parseable format (nmap `-oA`,
   ffuf `-of json`) under `/work/<tool>/` or `.ulvium/lab/work/<tool>/`, then read the
   file. Do not rely on scrolling terminal output.
4. **Respect the rules of engagement.** Use the rate limits in the scope file. Without
   one, stay polite: nmap `-T3` or slower, ffuf `-rate 50`.
5. **Long scans run in the background.** Start them with output to a file, tell the
   user, and check the file instead of blocking.
6. **Confirm before you report.** A tool hit is a lead, not a finding. Reproduce it by
   hand, then record it with the `pentest-report` skill.
