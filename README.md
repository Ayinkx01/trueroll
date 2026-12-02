# TrueRoll

A provably fair dice game on Stellar. Players bet on a number from 1 to 6; the result comes from
combining a player secret and a house secret with a commit-reveal scheme, so neither side can change
the roll after the bet is placed.

**Status: work in progress.** This repository is a scaffold, and the README says exactly what works
today and what does not.

| Part | What works today |
| --- | --- |
| `contract/` | `initialize`, `place_bet` (validates the guess and the minimum bet, stores the commit), `get_game`, `get_house` |
| `backend/` | Express server with health, bet, house and stats routes; the contract and Stellar calls are still stubs |
| `frontend/` | Vite + React game screen with a Freighter connect button; the roll is currently simulated in the browser |

The commit-reveal phases after `place_bet` (house commit, both reveals, resolution and payout) and the
Escrow transfer are **not implemented yet**. The [issues](https://github.com/Stellar-Soroban/trueroll/issues)
list the work in order.

## How the game is meant to work

1. The player picks a number and a wager, hashes `secret + bet + guess` and calls `place_bet`.
2. The house stores `hash(house_secret)` on the contract.
3. Both sides reveal their secrets.
4. The contract checks both hashes, derives `seed = player_secret XOR house_secret` and rolls
   `(seed % 6) + 1`. A correct guess pays 5x.

## Stack

| Layer | Technology |
| --- | --- |
| Contract | Rust, Soroban SDK 25, built for `wasm32-unknown-unknown` |
| Backend | Node.js 20, Express 4, `pg`, `@stellar/stellar-sdk` |
| Frontend | React 18, Vite 5, Tailwind CSS 3, Freighter |
| CI | GitHub Actions: contract format/clippy/tests/wasm build, frontend build, backend tests, gitleaks |

## Layout

```
contract/    Soroban contract (src/lib.rs) and its Cargo workspace
backend/     Express API: routes/bet.js, routes/house.js, services/
frontend/    Vite app: App.jsx, components/WalletButton.jsx
scripts/     Testnet history helpers
```

## Quick start

```bash
# contract
cd contract
rustup target add wasm32-unknown-unknown
cargo test
cargo build --target wasm32-unknown-unknown --release

# backend
cd backend
cp .env.example .env      # set CONTRACT_ID and HOUSE_SECRET_KEY
npm install
npm test
npm start                 # http://localhost:3001

# frontend
cd frontend
cp .env.example .env
npm ci
npm run dev               # http://localhost:5173
```

## Contract interface

| Function | Arguments | Returns |
| --- | --- | --- |
| `initialize` | `house: Address`, `token: Address` | `Result<(), DiceError>` |
| `place_bet` | `player: Address`, `bet_amount: i128`, `player_guess: u32`, `player_commit: BytesN<32>` | `Result<u64, DiceError>` |
| `get_game` | `game_id: u64` | `Option<Game>` |
| `get_house` | - | `Address` |

Amounts are in stroops (1 XLM = 10,000,000 stroops) and the minimum bet is 0.1 XLM.

## Checks

```bash
cd contract && cargo fmt --all -- --check && cargo clippy --all-targets -- -D warnings && cargo test
cd frontend && npm ci && npm run build
cd backend  && npm install && npm test
```

CI runs the same commands plus a wasm release build and a gitleaks scan.

## Security

Please report vulnerabilities privately through GitHub's security advisories; see [SECURITY.md](SECURITY.md).
This is unaudited testnet software. Do not put real funds behind it.

## Contributing

Issues are labelled by area and difficulty. [CONTRIBUTING.md](CONTRIBUTING.md) covers the workflow.

## License

MIT, see [LICENSE](LICENSE).

This project started from [LumenRoll](https://github.com/Escelit/LumenRoll) by Escelit, used under the
MIT License. The code was renamed and rebranded, the documentation was rewritten, and the configuration
examples were replaced; the original copyright notice is kept in `LICENSE`.
