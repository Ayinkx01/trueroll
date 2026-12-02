import { describe, expect, it } from "vitest";
import { MAX_BET_XLM, MIN_BET_XLM, describeGame, validateBetAmount } from "./bet";

describe("validateBetAmount", () => {
  it("accepts bets inside the range", () => {
    expect(validateBetAmount(MIN_BET_XLM)).toEqual({
      ok: true,
      amount: MIN_BET_XLM,
    });
    expect(validateBetAmount(25)).toEqual({ ok: true, amount: 25 });
    expect(validateBetAmount(MAX_BET_XLM).ok).toBe(true);
  });

  it("rejects bets outside the range", () => {
    const low = validateBetAmount(0.05);
    const high = validateBetAmount(MAX_BET_XLM + 1);

    expect(low.ok).toBe(false);
    expect(low.error).toMatch(/between 0.1 and 1,000 XLM/);
    expect(high.ok).toBe(false);
    expect(high.error).toMatch(/between 0.1 and 1,000 XLM/);
  });

  it("rejects values that are not numbers", () => {
    expect(validateBetAmount("").ok).toBe(false);
    expect(validateBetAmount("abc").ok).toBe(false);
  });
});

describe("describeGame", () => {
  it("announces a win with the roll and the payout", () => {
    const text = describeGame({ id: 7, status: "Settled", roll: 4, payout: 125000000 });

    expect(text).toBe("Game 7 settled. The die rolled 4. You won 12.5 XLM.");
  });

  it("announces a loss", () => {
    expect(describeGame({ id: 8, status: "Settled", roll: 2, payout: 0 })).toBe(
      "Game 8 settled. The die rolled 2. You lost.",
    );
  });

  it("announces a refund and a pending reveal", () => {
    expect(describeGame({ id: 9, status: "Refunded" })).toBe("Game 9 was refunded.");
    expect(describeGame({ id: 10, status: "WaitingForHouseReveal" })).toBe(
      "Game 10 placed. Waiting for the house reveal.",
    );
  });

  it("stays quiet when there is no game", () => {
    expect(describeGame(null)).toBe("");
  });
});
