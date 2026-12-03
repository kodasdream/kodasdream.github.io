---
title: GameFeel Bench v1.5.2
date: 2026-11-20
category: gamefeel
summary: Reverse-evaluation is now built from five parts, with separate Hard views.
---
Version 1.5.2 rebuilds the combined reverse-evaluation (RE) score.

## What changed

RE Combined now comes from five parts:

| Part | Weight |
|---|---|
| Blind | 5 |
| Assisted | 3 |
| Blind Hard | 2 |
| Blind Released | 2 |
| Assisted Hard | 1 |

The weighted sum is divided by 13, and the result counts at 1.5x in the overall score. The site has new Hard views. Models that had not been re-run yet kept their v1.5.1 result, marked with a dagger.

## New on the board

| Model | Create | Debugging | Gamefeel | Ideas | Visuals | Audio | RE | Overall |
|---|---|---|---|---|---|---|---|---|
| Gemini-4-Neon XHigh | 64 | 73 | 48 | 42 | 56 | 38 | 20 | 46.8 |
| Gemini-4-Hydrogen XHigh |  |  |  |  |  |  | 13.57 |  |
| Gemini-4-Neon Medium | 56 | 61 | 48 | 42 | 51 | 32 | 25.42 | 43.8 |

An empty cell means that section has not been scored.

## Where it stands

```bars Overall score, v1.5.2, each model at its best effort
Fable-5.2 Max | 47.3
Gemini-4-Carbon High | 47.1
Gemini-4-Neon XHigh | 46.8 | new
Qwen-4-Flash-Early? (qoHawk) Max | 45.7
Gemini-4-Hydrogen High | 45.4
Opus-5.5 XHigh | 44.8
Gemini-4-Argon High | 42.1
Qwen-4-27B-Early? (qoDuck) XHigh | 40.7
```

The full tables and charts are on the [GameFeel Bench site](https://kodasdream.github.io/gamefeel-benchmark/), and the data is public as [CSV](https://github.com/kodasdream/gamefeel-benchmark).
