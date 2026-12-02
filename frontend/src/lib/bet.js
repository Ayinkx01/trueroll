export const MIN_BET_XLM = 0.1;
export const MAX_BET_XLM = 1000;
export const PAYOUT_MULTIPLIER = 5;

/**
 * Validates a bet typed by the player.
 * Returns { ok: true } or { ok: false, error } with a message safe to show.
 */
export function validateBetAmount(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return { ok: false, error: "Enter a bet amount." };
  }
  if (amount < MIN_BET_XLM || amount > MAX_BET_XLM) {
    return {
      ok: false,
      error: `Bets must be between ${MIN_BET_XLM} and ${MAX_BET_XLM.toLocaleString("en-US")} XLM.`,
    };
  }

  return { ok: true, amount };
}

/** Text announced by screen readers when a game changes state. */
export function describeGame(game) {
  if (!game) return "";

  if (game.status === "Settled") {
    const result =
      game.payout > 0 ? `You won ${game.payout / 10_000_000} XLM` : "You lost";
    return `Game ${game.id} settled. The die rolled ${game.roll}. ${result}.`;
  }
  if (game.status === "Refunded") {
    return `Game ${game.id} was refunded.`;
  }
  if (game.status === "WaitingForHouseReveal") {
    return `Game ${game.id} placed. Waiting for the house reveal.`;
  }

  return "";
}
