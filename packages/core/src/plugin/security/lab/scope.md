# Scope

<!-- Ulvium reads this file before sending traffic to any target. Anything not listed
     under "In scope" is treated as out of scope. -->

## Authorization

- Authorized by: <name, role, organization>
- Reference: <contract, engagement letter or bug bounty program URL>
- Test window: <start> to <end, with time zone>

## In scope

- <https://app.example.com>
- <10.0.0.0/24>

## Out of scope

- <https://app.example.com/billing>
- <Third-party services: payment providers, CDNs, SSO providers>

## Rules of engagement

- Rate limit: <for example, at most 50 requests per second>
- Brute force / password guessing: <allowed or not>
- Denial of service and destructive tests: not allowed
- Social engineering: not allowed
- Test accounts: <provided accounts, or none>
- Contact for problems: <name and channel>
