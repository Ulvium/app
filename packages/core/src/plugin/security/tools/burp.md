# Burp Suite

Ulvium talks to Burp through PortSwigger's official **MCP Server** extension. With it
connected you can read proxy history, send requests through Repeater, and (Burp
Professional) start scans and read their issues.

## One-time setup (the user does this)

1. In Burp: Extensions > BApp Store > install **MCP Server**.
2. On the extension's tab, make sure it is enabled. By default it listens on
   `http://127.0.0.1:9876`.
3. Add it to Ulvium. In the project's `ulvium.json` (or the global config):

   ```json
   {
     "mcp": {
       "servers": {
         "burp": { "type": "remote", "url": "http://127.0.0.1:9876/sse", "oauth": false }
       }
     }
   }
   ```

   If the connection fails, try the URL without `/sse`; it depends on the extension
   version.
4. Keep Burp running while you work. If the `burp` tools are missing, the server is
   not connected: ask the user to check that Burp is open and the extension is on.

Offer to write the config block for the user, but do not change their config without
asking.

## Working with it

- List the Burp tools you have before planning; names vary by extension version.
- Start from proxy history: ask the user to browse the target through Burp's proxy
  (`127.0.0.1:8080`) first, then read the history to map endpoints, parameters and
  auth.
- Use Repeater-style requests for manual testing. Keep each request you rely on as
  evidence: save the raw request and response under `.ulvium/pentest/evidence/`.
- Active scans send a lot of traffic. Run them only on in-scope targets and only after
  the user confirms.
- Burp's scanner issues are leads. Reproduce each one before recording it with the
  `pentest-report` skill, and use Burp's issue description only as a starting point.

## Sending tool traffic through Burp

- Host tools: `--proxy http://127.0.0.1:8080` (curl `-x`, ffuf `-replay-proxy`,
  sqlmap `--proxy`).
- From the lab container: `http://host.docker.internal:8080`. On Docker Desktop
  (macOS, Windows) that reaches Burp's default `127.0.0.1` listener. On Linux, Burp has
  to listen on the Docker bridge address or on all interfaces (Proxy settings > edit
  listener); all interfaces exposes it to the local network, so say so to the user.
