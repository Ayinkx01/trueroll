# Contributing

Thanks for helping. The issue tracker holds the work: every issue states the file, the problem and the
acceptance criteria, so you do not need to guess the scope.

## Setup

```bash
git clone https://github.com/Stellar-Soroban/trueroll.git
cd trueroll
```

You need Node.js 20+, npm and Rust with the `wasm32v1-none` target (Rust 1.84+).

## Running the checks

Run the checks for the part you touched; CI runs all of them.

```bash
# contract
cd contract
cargo fmt --all -- --check
cargo clippy --all-targets --all-features -- -D warnings
cargo test
cargo build --target wasm32v1-none --release

# backend
cd backend
npm install
npm test

# frontend
cd frontend
npm ci
npm run lint
npm run format:check
npm test
npm run build
```

## Workflow

1. Pick an issue, or open one describing what you want to change.
2. Branch from `main`: `git switch -c fix/short-description`.
3. Keep the change small and focused. One issue per pull request.
4. Add a test or extend an existing one when the change touches behaviour.
5. Make sure the checks above pass.
6. Open a pull request and link the issue with `Closes #123`.

## Code style

- Rust: `cargo fmt`, and no new `clippy` warnings; the contract is `no_std`.
- JavaScript: match the surrounding style; the frontend has no formatter configured, so keep diffs
  minimal.
- Commit messages: `type: summary` (`fix:`, `feat:`, `docs:`, `test:`, `chore:`).

## Labels

| Label | Meaning |
| --- | --- |
| `area: contracts` | Soroban contract |
| `area: backend` | Express API |
| `area: frontend` | Vite app |
| `area: ci` | Workflows and scripts |
| `difficulty: easy` | One file, under an hour |
| `difficulty: medium` | A few files, needs design decisions |
| `difficulty: hard` | Touches the game protocol or the money path |

## Questions

Open an issue with the `question` label.
