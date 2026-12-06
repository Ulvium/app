# ffuf

Word lists in the lab image live under `/usr/share/seclists/` (SecLists) and
`/usr/share/wordlists/`.

## Content discovery

```
ffuf -u https://target/FUZZ \
  -w /usr/share/seclists/Discovery/Web-Content/raft-medium-directories.txt \
  -mc all -fc 404 -ac -rate 50 \
  -of json -o /work/ffuf/dirs.json
```

- `-ac` auto-calibrates filters against the site's normal "not found" response.
  Check that it did not filter real results: compare a few filtered sizes by hand.
- Add `-e .php,.bak,.old,.zip` for file extensions that fit the stack.
- Add `-recursion -recursion-depth 2` only on small sites.

## Parameters

GET parameter names:

```
ffuf -u 'https://target/page?FUZZ=1' \
  -w /usr/share/seclists/Discovery/Web-Content/burp-parameter-names.txt \
  -ac -rate 50 -of json -o /work/ffuf/params.json
```

POST body:

```
ffuf -u https://target/login -X POST \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d 'username=admin&password=FUZZ' -w <list> -fc 401 -rate 10
```

Password guessing only if the scope file allows brute force, and with the lowest rate
that works. Watch for account lockout.

## Virtual hosts

```
ffuf -u https://<ip>/ -H 'Host: FUZZ.example.com' \
  -w /usr/share/seclists/Discovery/DNS/subdomains-top1million-5000.txt \
  -ac -rate 50 -of json -o /work/ffuf/vhosts.json
```

## Reading results

```
jq -r '.results[] | "\(.status) \(.length) \(.url)"' /work/ffuf/dirs.json | sort
```

Open the interesting hits with `curl -i` before treating them as findings.

## Authenticated fuzzing

Pass the session with `-H 'Cookie: ...'` or `-H 'Authorization: ...'`. Ask the user for
a test account; never use credentials found during the test without their OK.
To see requests in Burp, add `-replay-proxy http://127.0.0.1:8080` (from the lab:
`http://host.docker.internal:8080`).
