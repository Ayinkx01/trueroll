# Changelog

## Unreleased

### Added

- Soroban contract scaffold: `initialize`, `place_bet`, `get_game`, `get_house`.
- Express API scaffold with health, bet, house, stats and history routes.
- Vite game screen with a Freighter connect button.
- GitHub Actions workflow covering the contract, the frontend and the backend.

### Notes

- The commit-reveal phases after `place_bet` are not implemented yet. See the open issues.
- The backend contract service returns mock data and does not talk to the network.
- The frontend simulates the roll locally.
