# Security policy

Meadow is a static site: there is no backend, no accounts and nothing is stored about visitors. Still, if you find a problem — for example a way to run script through the page or a vulnerable dependency that ships to visitors — please report it privately.

## Reporting

Use [GitHub private vulnerability reporting](https://github.com/kulakovskyi/tectra-meadow/security/advisories/new). Please do not open a public issue for a security problem.

You can expect a first reply within a week. Fixes are released straight to [meadow.tectra-ng.com](https://meadow.tectra-ng.com) from `main`.

## Supported versions

Only the latest `main`, which is what the live site runs.

Problems in the tectra UI kit itself belong to the [tectra-ng security policy](https://github.com/kulakovskyi/tectra-ng/security/policy).

## The shared meadow API

`/api/*` is public on purpose and holds no secrets. It accepts writes only from the meadow's own origin, limits each visitor to 20 flowers a minute, one lantern every 1.5 s and four live sockets (300 in all), rejects bodies over 256 bytes, accepts at most 1,500 flowers and 3,000 lanterns a day across everyone (UTC day; then the shared part rests until midnight while the meadow keeps working), keeps only the last 400 flowers and never stores an address — only the city Cloudflare reports. The Cloudflare token lives only in the repository's Actions secrets and is used only by the deploy job on `main`.
