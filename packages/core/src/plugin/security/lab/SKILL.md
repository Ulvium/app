<!--
  Built-in skill. Name and description are registered in code at
  packages/core/src/plugin/security.ts. Its files are served as
  skill://security-lab/<file> (Dockerfile, compose.yaml, scope.md).
-->

# Security lab and scope

Use this skill to start, check or stop the isolated security lab, and to set up the
engagement's scope file. The lab is a throwaway Kali Linux container with nmap,
ffuf, gobuster, SecLists, sqlmap, nikto and whatweb. Tools run inside it, not on the
user's machine.

```
.ulvium/
  scope.md            what may be tested, by whose authorization, under which rules
  lab/
    Dockerfile        from skill://security-lab/Dockerfile
    compose.yaml      from skill://security-lab/compose.yaml
    work/             shared with the container as /work: tool output lives here
```

## Starting the lab

1. Check Docker: `docker version --format '{{.Server.Version}}'`.
   - If the `docker` command is missing, tell the user Docker (Docker Desktop on macOS
     and Windows) must be installed, and stop. Do not install it yourself.
   - If Docker is installed but the daemon is not running, ask the user whether to
     start it (macOS: `open -a Docker`) and wait for their answer. Do not start it
     on your own.
2. If `.ulvium/lab/compose.yaml` does not exist, create `.ulvium/lab/` and copy
   `skill://security-lab/Dockerfile` and `skill://security-lab/compose.yaml` into it
   exactly, then create `.ulvium/lab/work/`.
3. If the project is a git repository, make sure `.ulvium/lab/work/` and
   `.ulvium/pentest/evidence/` are ignored: add them to `.gitignore` after telling
   the user, since they can hold sensitive target data.
4. Start it: `docker compose -f .ulvium/lab/compose.yaml up -d --build`. The first
   build downloads Kali packages and takes a few minutes; run it in the background and
   tell the user.
5. Check it: `docker compose -f .ulvium/lab/compose.yaml exec -T lab nmap --version`.
6. If `.ulvium/scope.md` does not exist, set up the scope (below).

## Running commands in the lab

```
docker compose -f .ulvium/lab/compose.yaml exec -T lab <command>
```

Write output under `/work/<tool>/`; it appears on the host in `.ulvium/lab/work/`.
For a shell pipeline, wrap it: `... exec -T lab sh -c '<pipeline>'`.

## Status and stopping

- Status: `docker compose -f .ulvium/lab/compose.yaml ps`
- Stop and delete the container: `docker compose -f .ulvium/lab/compose.yaml down`.
  Results in `.ulvium/lab/work/` stay. Ask before deleting them.
- Rebuild after changing the Dockerfile: `... up -d --build`.

## Scope

The scope file is how the user tells you what you are allowed to attack.

1. If `.ulvium/scope.md` is missing, copy `skill://security-lab/scope.md` there and
   ask the user to fill in the authorization, the in-scope targets and the rules. You
   may fill in what they tell you in chat.
2. Before every command that sends traffic to a target, check the target against
   "In scope" and "Out of scope". A host is in scope only if it is listed or falls in a
   listed range; a URL only if it is under a listed URL and not under an excluded one.
   When unsure, ask.
3. Never test out-of-scope targets, including third-party services the target uses,
   even if a tool's output leads there.
4. Follow the rules of engagement (rate limits, no brute force, no destructive tests)
   unless the user changes the file.
5. Local practice targets (containers you started, localhost, a CTF box the user
   named) need no scope entry.

## Practice targets

If the user wants something safe to practise on, offer to add an intentionally
vulnerable app to the lab's compose file as a second service on the same network,
for example `bkimminich/juice-shop` (port 3000) or `vulnerables/web-dvwa` (port 80),
and reach it from the lab by service name.
