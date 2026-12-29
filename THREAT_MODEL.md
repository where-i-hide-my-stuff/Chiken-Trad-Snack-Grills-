# Threat model

What could go wrong with this website, what protects it now, and what is still open.
Tried by hand on a local copy on 29 December 2026: see "Security" in [docs/REPORT.md](docs/REPORT.md).
No website is impossible to break, and the live host has not been tested because there is none yet.

| Threat | Protection now | Still open |
|---|---|---|
| Password guessing | bcrypt, 5 sign-ins a minute, account pause | No bot check |
| Stolen session cookie | HttpOnly, Secure, SameSite, idle timeout, sign-out revokes | A stolen active session lasts up to a day |
| Stolen admin password | Two-factor required for admins, backup codes, encrypted secrets | An admin can be tricked into giving a code. Staff accounts can skip two-factor |
| Reading other people's orders | Owner check in every query; others get 404 | Check every new feature |
| Paying less | Prices, fees and dollar totals come from the server; a false total is refused | |
| Fake orders to a real address | An account with a confirmed email, request limits | No phone check. Staff should call before cooking a large first order |
| The same order twice | One id per order, unique in the database | |
| A changed WhatsApp message | The saved order is the true one, the message only a copy | Staff must check the order in the staff screen, not in WhatsApp |
| Injection and XSS | Prisma, input checks, React escaping, escaped page tags, no inline scripts | Review new raw queries or HTML |
| Cross-site requests, framing | Origin and JSON checks, `frame-ancestors 'none'` | |
| Bad uploads | Only real JPEG, PNG or WebP up to 2 MB, by admins | |
| Personal data on a shared phone | The cart holds no names. Order details stay in the open tab only until it closes | A signed-in phone shows its orders |
| Leaked secrets | `.env` ignored, Gitleaks on every push | The repository is public by the owner's choice |
| Database theft | Passwords and codes hashed, two-factor secrets encrypted | Orders hold names, phones and addresses. Keep `TOTP_KEY` apart from backups |
| Lost data | Backup and restore scripts, tested in CI | Schedule off-site backups on the host |
| Too many requests | Limits per address | Needs protection from the host or a CDN |
| Wrong `TRUST_PROXY` | A false `X-Forwarded-For` does not help when it is unset | It must match the real number of proxies of the host |
