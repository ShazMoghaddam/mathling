# Security policy

Mathling is a static web page with no server, no accounts and no data collection. It's used by children, so even small
risks are taken seriously.

## Supported versions

Only the latest version on the `main` branch, which is what's live at
[shazmoghaddam.github.io/mathling](https://shazmoghaddam.github.io/mathling/), is supported.

## Reporting a vulnerability

Please report it privately, not in a public issue.

1. Open the [Security tab](https://github.com/ShazMoghaddam/mathling/security) and press **Report a vulnerability**, or go straight to [a new advisory](https://github.com/ShazMoghaddam/mathling/security/advisories/new).
2. Describe the problem and the steps that show it.

You'll get a reply within 7 days. Once the problem is confirmed, I'll agree a fix and a disclosure date with you, and
credit you in the advisory and the changelog unless you'd rather stay anonymous.

## Scope

In scope:

- The app in `index.html`, `sw.js` and `assets/`, for example a player's name that could run script in the page, or
  anything that sends data off the device.
- The workflows in `.github/workflows/`.

Out of scope:

- GitHub Pages itself. Please report problems there to GitHub.
- The grown-up corner's times-tables question. It's a speed bump to keep younger children out, not a password, and
  there's nothing secret behind it.
- A wrong answer or a confusing explanation. That isn't a security issue, but please
  [report it here](https://github.com/ShazMoghaddam/mathling/issues/new?template=maths-check.yml).

---

Created by **Shaz Moghaddam** · London
[Website](https://shazmoghaddam.github.io) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam)
