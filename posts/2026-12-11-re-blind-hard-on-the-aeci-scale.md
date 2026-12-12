---
title: How hard is RE Blind Hard? An estimate on Anthropic's AECI scale
date: 2026-12-11
category: gamefeel
summary: An estimate puts GameFeel V1.5.3 RE Blind Hard at about 199.75 on Anthropic's AECI difficulty scale, above every benchmark on their chart.
---
Anthropic's December 2026 AI R&D Risk Update places about 500 benchmark versions on one difficulty scale, AECI. It is Anthropic's fork of Epoch AI's Capabilities Index (ECI), and it puts a benchmark's difficulty at the capability where a model reaches the midpoint between the benchmark's floor and its ceiling. RE Blind Hard is not on that chart, so I estimated where it would sit.

The central estimate is **199.75 AECI**. That is above every benchmark Anthropic plotted: the hardest are two unnamed ones, a long-context benchmark at about 199 and a life-sciences benchmark at about 198. It is the highest estimate on the chart, not a proven record. The 90% range runs from 185 to 249, and Blind Hard comes out above the hardest plotted benchmark in 48% of the simulated fits.

```figure wide Where RE Blind Hard would sit among the benchmarks on Anthropic's chart. Select the image to open it at full size.
/personal/assets/aeci/blind-hard.webp | 1600x1595 | GameFeel V1.5.3 RE Blind Hard on Anthropic's AECI difficulty scale: an estimated 199.75, with a 50% range of 192 to 213 and a 90% range of 185 to 249, above every benchmark on Anthropic's chart. The hardest plotted are an unnamed long-context benchmark at 199, an unnamed life-sciences benchmark at 198, an unnamed AI-research benchmark at 190 and Remote Labor Index at 183. A 120-IQ human familiar with video games scores about 2% on Blind Hard, the best single model 11.1% and a swarm of four Gemini-4 models 11.2%.
```

For scale: a 120-IQ human familiar with video games scores about 2% on Blind Hard. The best single model, Opus-Next (d38) at XHigh, scores 11.14%, and a swarm of four Gemini-4 models (Neon, Argon, Carbon and Hydrogen) that argue over each section before answering reaches 11.2%. The ceiling is 100%.

## How the estimate was made

Epoch's ECI is a logistic item-response model. A model with capability C scores `σ(α(C − D))` on a benchmark of difficulty D, where the slope α sets how sharply the benchmark separates models near D.

1. **Data.** 26 models have both an RE Blind Hard score and an ECI: 21 from Epoch's public data and 5 added by hand (StepFun Step 5, GLM 5.4, Inkling 2 Small, Hy4-Flash and GPT-6.3 Astra). Each model uses its v1.5.3 score, or its v1.5.1 score where it has no v1.5.3 run at that effort.
2. **Fit.** The models' ECIs are known, so only D is solved for. Each of 4,000 simulated fits resamples the models and draws a slope from Epoch's frontier benchmarks (median 0.148).
3. **Translate.** On the hardest benchmarks that both scales cover, AECI reads 1.5 to 11 points higher than Epoch's public scale, so each fit adds one of those offsets.
4. **Read out.** The median is 198.2 AECI and the mean 205. The 50% range is 192 to 213. The headline 199.75 is the rounded central estimate.

```figure wide The method: the model behind ECI, the measured scores, what the fit extrapolates to, the shift onto AECI and the result. Select the image to open it at full size.
/personal/assets/aeci/method.webp | 1600x2301 | How the difficulty was estimated. Epoch's logistic item-response model, score = sigma(alpha times (C minus D)). Panel A: RE Blind Hard scores of the 26 models against their Epoch ECI, all at 7.1% or less. Panel B: the fitted curves at three slopes cross 50% at 183, 192 and 213, so the difficulty depends heavily on the slope. Panel C: the same benchmarks on Epoch's scale and on Anthropic's chart; the four hardest shared ones set the offset. Panel D: the simulated difficulty, median 192.0 on Epoch's scale and 198.2 on the AECI scale, with a 90% range of 185 to 249 on AECI.
```

*Updated 12 December 2026: GPT-6.3 Astra added to the fit. The headline estimate is unchanged.*

Both charts are also on the [GameFeel Bench site](https://kodasdream.github.io/gamefeel-benchmark/#aeci), under More views. ECI data and methodology: [Epoch AI](https://epoch.ai/), CC BY 4.0.
