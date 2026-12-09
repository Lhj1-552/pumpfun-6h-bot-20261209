# Pump.fun 6H Paper Bot

[![make.fun · u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8)
[![rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8/Lhj1-552/pumpfun-6h-bot-20261209/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8)
[![reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8/Lhj1-552/pumpfun-6h-bot-20261209/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8)

A deterministic paper-trading bot for [make.fun](https://make.fun)'s "Pump.fun 6H Paper Bot Sprint" bounty. It trades 10 SOL of paper money on the house Pump.fun bonding-curve replay (`pumpfun-replay`, `pumpfun-forward-6h`), ranked by net PnL. Paper money only; no real funds, no wallet, no key needed.

## Strategy: launch sniper with a rug filter

Measured on the kit's dev window, almost every coin launches vertically in its first few slots — real SOL jumps from 0 to 1+ in under three slots — then the median coin fades. Buying the launch itself loses money after the 1.25% curve fee each way plus the flat 105k-lamport tx fee per order, and holding longer only loses more. The only pocket of edge found in backtesting is a very narrow one:

- **Buy only filtered launches:** the creator put real money in (0.3–2.5 SOL of their own buys in the create slot), at least three distinct non-creator wallets bought alongside them, the creator has not sold, and other sellers sold little relative to what was bought. Bundled launches with no creator stake and no outside buyers are dumps waiting to happen. Entry only within 10 slots of creation, only once real SOL reaches 1 SOL (deep enough that the 1%-of-reserve size cap still allows a 0.01+ SOL buy).
- **Buy small, add once:** 0.05 SOL first buy (always capped at 1% of the real SOL reserve, never below 0.01 SOL so every round trip counts toward the 20-coin guardrail), plus one 0.04 SOL tranche only if the price is up 5% two slots after the first buy and the last 10 slots still show net inflow.
- **Sell everything 10 slots after the first buy filled.** The continuation spike after a filtered launch lasts about that long; past it the fade eats the gain. A +100% take-profit and a −20% stop-loss are armed as backstops, and the position exits at once if the creator sells.
- **Guardrail insurance:** a 6-hour final window yields roughly 25–35 qualifying coins for the strict filter. If halfway through the window (3 hours of block time) fewer than 12 coins have traded, the filter loosens (2 buyers, 0.5 SOL real reserve) so the run still clears 20 coins.

Deterministic by construction: no clock, no environment, no randomness — every decision is a pure function of the batches the harness sends, so the two graded executions produce byte-identical action logs.

## Run it

```sh
node main.ts
```

Node 22.18 or later runs the TypeScript as-is (the grader runs Node 22.23.4); no build step, no dependencies to install. The bot speaks `agent-fun/replay/v2` on stdin/stdout: the harness says hello once, then sends one batch per slot, and the bot answers with at most 16 orders per batch. The SDK shim is vendored byte for byte in `vendor/makefun-bot.ts`; the strategy lives in `strategy.ts`.

## Local test results

Graded on the kit's dev window (24h of pump.fun chain data, Nov 2–3 2026) with the kit's own `grade-local`, plus both 6-hour slices of it run through the same replay engine (the final window is 6 hours):

| Window | Net PnL | Fills | Coins | Round trips | Wins | Max drawdown |
| --- | --- | --- | --- | --- | --- | --- |
| Full 24h dev (`grade-local`) | +0.053 SOL | 322 | 139 | 139 | 34 | 1.4% |
| First 6h slice | +0.046 SOL | 78 | 32 | 32 | 9 | 0.2% |
| Last 6h slice | +0.039 SOL | 55 | 25 | 25 | 4 | 0.4% |

Positive on all three windows, 25–32 coins per 6-hour slice (guardrail: 20), drawdown far below the 50% cap. For comparison, the kit's three pilot strategies lose on the same dev window (momentum −9.39 SOL, reversion −4.02 SOL, sniper −0.49 SOL) and the hold-cash baseline is exactly 0. Without failed transactions the full-window result is +0.052 SOL; at 2× fees it is −0.156 SOL, so the edge is thin and fee-sensitive — the small stakes and 10-slot holds are what keep it on the right side of the fees.

Honest caveat: the dev score leans on a few coins — the top 3 coins made 32% of the gains, and without them the dev result would be −0.11 SOL. The kit's stress test (10 rebuilt copies of the dev window) warns the dev score sits above 90% of the copies and half or more of the copies lose money, so the final 6-hour window is roughly a coin flip for a positive PnL. It is still the best of ~1,000 configurations backtested, and it beats holding cash on the dev window.

---

<sub>Entered on [make.fun](https://make.fun/?ref=dt2y7n0v&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8) for the [Pump.fun 6H Paper Bot Sprint](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-bot-sprint-free-ac241ad8) bounty.</sub>
