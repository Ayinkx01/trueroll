# Security Policy

## Reporting a vulnerability

Report vulnerabilities privately with GitHub's private vulnerability reporting:
<https://github.com/Stellar-Soroban/trueroll/security/advisories/new>

Please include what the issue is, how to reproduce it, and what an attacker could do with it. If the
report is about the contract, include the function and the sequence of calls.

There is no bug bounty and no paid programme. Reports are handled on a best-effort basis by the
maintainer, usually within a week.

## Scope

In scope:

- `contract/src/lib.rs`: wrong payouts, ability to bypass the commit-reveal check, ability to drain
  escrow, arithmetic overflow.
- `backend/`: leaking `HOUSE_SECRET_KEY`, trusting client-supplied bet results, SQL injection.
- `frontend/`: transaction tampering, wallet address spoofing.

Out of scope:

- The fact that the game is unfinished: the missing commit, reveal and payout steps are tracked as
  issues, not vulnerabilities.
- Anything that requires the testnet RPC or Horizon to be dishonest.
- Denial of service against a locally run server.

## What is already known to be unsafe

- The contract does not transfer the stake yet, so there is no escrow to protect.
- The backend contract service returns mock data.
- The frontend simulates the roll locally.
- No audit has been performed. Assume the whole repository is untrusted code until the issues
  labelled `security` are closed.

## Supported versions

Only the `main` branch is maintained. There are no releases.
