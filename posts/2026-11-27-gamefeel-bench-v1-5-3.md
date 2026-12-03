---
title: GameFeel Bench v1.5.3
date: 2026-11-27
category: gamefeel
summary: The Hard reverse-evaluation set is now locked: the 400 hand-rated cards that AI models misjudge most.
---
Version 1.5.3 changes how the Hard reverse-evaluation scores are set up.

## What changed

- **Hard set**: Hard is now a locked set of the 400 hand-rated cards that AI models misjudge most. The same run is scored on those cards at 1x.
- **Answer key**: 50 more cards are rated by hand, and every card has a price.
- **Capabilities index**: GCI was refitted from v1.5.2 to v1.5.3 on 33 results tested in both versions, so scores from older versions stay comparable.

## New on the board

| Model | Create | Debugging | Gamefeel | Ideas | Visuals | Audio | RE | Overall |
|---|---|---|---|---|---|---|---|---|
| HungerG Max | 64 | 64 | 29 | 31 | 58 | 30 | 7.45 | 38.29 |
| Sonnet-next Max |  |  |  |  |  |  | 7.99 |  |

HungerG was later identified as Stepfun Step 5 and is listed under that name now. An empty cell means that section has not been scored.

## Where it stands

```bars Overall score, v1.5.3, each model at its best effort
Fable-5.2 Max | 47.41
Gemini-4-Carbon High | 47.14
Gemini-4-Neon XHigh | 46.87
Qwen-4-Flash-Early? (qoHawk) Max | 45.78
Gemini-4-Hydrogen High | 45.46
Opus-5.5 XHigh | 44.86
Gemini-4-Argon High | 42.22
Ernie-5.5 Flash Preview Max | 40.62
```

The full tables and charts are on the [GameFeel Bench site](https://kodasdream.github.io/gamefeel-benchmark/), and the data is public as [CSV](https://github.com/kodasdream/gamefeel-benchmark).
