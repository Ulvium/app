# nmap

## Typical sequence

1. Host discovery on a range (skip if the scope lists single hosts):
   `nmap -sn 10.0.0.0/24 -oA /work/nmap/discovery`
2. Fast top ports:
   `nmap -T3 --top-ports 1000 -sS -Pn <target> -oA /work/nmap/top`
3. Full TCP on hosts that answered:
   `nmap -T3 -p- -sS -Pn <target> -oA /work/nmap/full`
4. Service and default scripts on the open ports only:
   `nmap -sV -sC -p <ports> <target> -oA /work/nmap/services`
5. UDP only when needed, and only the common ports (it is slow):
   `nmap -sU --top-ports 50 <target> -oA /work/nmap/udp`

`-sS` needs raw sockets: it works inside the lab (the container has `NET_RAW`) or as
root. Without them use `-sT`.

## Reading results

Read the XML (`.xml`), not the normal output. Quick extraction of open ports:

```
grep -oP 'portid="\K[0-9]+(?=".*state="open")' /work/nmap/full.xml | sort -n | paste -sd, -
```

Or with `xmllint`, if present:

```
xmllint --xpath '//port[state/@state="open"]/@portid' /work/nmap/full.xml
```

For each open service note: port, protocol, product and version, and script output.
Version strings are leads for known CVEs; confirm the version before reporting.

## NSE scripts

- Safe default set: `-sC` (same as `--script default`).
- Targeted: `--script "http-* and safe"`, `--script ssl-enum-ciphers -p 443`,
  `--script smb-security-mode -p 445`.
- Never run `--script exploit`, `dos` or `brute` categories unless the scope file
  allows it and the user confirms.
