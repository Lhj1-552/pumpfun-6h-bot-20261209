// Pump.fun 6H paper bot for make.fun (agent-fun/replay/v2).
// Run by the grader as `node /bot/main.ts`; the SDK shim is vendored byte for byte
// in vendor/ and the strategy lives in strategy.ts.
//
// The bot speaks the replay protocol through the shim: the harness says hello once
// (capital, caps, fees, seed), then sends one batch per slot — that slot's events,
// the marks and fills for the coins it holds — and the bot answers with at most
// 16 orders per batch, which fill two slots later. Deterministic by construction:
// no clock, no environment, no randomness; every decision is a pure function of
// the batches the harness sends.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';

await runBot(createStrategy(DEFAULT_PARAMS));
