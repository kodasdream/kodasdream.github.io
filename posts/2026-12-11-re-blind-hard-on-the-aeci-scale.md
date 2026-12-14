---
title: How hard is RE Blind Hard? An estimate on Anthropic's AECI scale
date: 2026-12-11
category: gamefeel
summary: An estimate puts GameFeel V1.5.3 RE Blind Hard at about 200.3 on Anthropic's AECI difficulty scale, above every benchmark on their chart.
---
Anthropic's December 2026 AI R&D Risk Update places about 500 benchmark versions on one difficulty scale, AECI. It is Anthropic's fork of Epoch AI's Capabilities Index (ECI), and it puts a benchmark's difficulty at the capability where a model reaches the midpoint between the benchmark's floor and its ceiling. RE Blind Hard is not on that chart, so I estimated where it would sit.

The central estimate is **200.3 AECI**. That is above every benchmark Anthropic plotted: the hardest are unnamed benchmarks at about 199 (long context), 198 (life sciences) and 190 (AI research). It is the highest estimate on the chart, not a proven record. The 90% range runs from 185 to 260, and Blind Hard comes out above the hardest plotted benchmark in 54% of the simulated fits.

```figure wide Where RE Blind Hard would sit among the benchmarks on Anthropic's chart. Select the image to open it at full size.
/personal/assets/aeci/blind-hard.webp | 1600x1637 | GameFeel V1.5.3 RE Blind Hard on Anthropic's AECI difficulty scale: an estimated 200.3, with a 50% range of 193 to 211 and a 90% range of 185 to 260, above every benchmark on Anthropic's chart. The hardest plotted are an unnamed long-context benchmark at 199, an unnamed life-sciences benchmark at 198, an unnamed AI-research benchmark at 190 and Remote Labor Index at 183. A 120-IQ human familiar with video games scores about 2% on Blind Hard, the best single model 11.1% and a swarm of four Gemini-4 models 11.2%.
```

For scale: a 120-IQ human familiar with video games scores about 2% on Blind Hard. The best single model, Opus-Next (d38) at XHigh, scores 11.14%, and a swarm of four Gemini-4 models (Neon, Argon, Carbon and Hydrogen) that argue over each section before answering reaches 11.2%. The ceiling is 100%.

## How the estimate was made

Epoch's ECI is a logistic item-response model. A model with capability C scores `σ(α(C − D))` on a benchmark of difficulty D, where the slope α sets how sharply the benchmark separates models near D.

1. **Data.** 37 results from 35 models have an RE Blind Hard score and an ECI: 23 from Epoch's public data and 14 supplied estimates. The unreleased Opus-Next and Sonnet-next estimates carry a 1σ error of 5 ECI points, shared by each family. All three Fable-5.2 results are included, and the 11 results that fall back to v1.5.1 count at 0.75 confidence.
2. **Fit.** The slope α and difficulty D are fitted together from the results. Each of 4,000 draws resamples the results, draws the unreleased-family ECI error, fits the slope and difficulty, and is weighted at 5% of its likelihood.
3. **Translate.** On the hardest benchmarks that both scales cover, AECI reads 1.5 to 11 points higher than Epoch's public scale, so each draw adds one of those offsets.
4. **Read out.** The weighted median is **200.3 AECI**, essentially the previous 199.75. The 50% range is 193 to 211 and the 90% range is 185 to 260.

```figure wide The method: the model behind ECI, the measured scores, what the fit extrapolates to, the shift onto AECI and the result. Select the image to open it at full size.
/personal/assets/aeci/method.webp | 1600x2363 | How the difficulty was estimated. Epoch's logistic item-response model, score = sigma(alpha times (C minus D)). Panel A: RE Blind Hard scores of the 37 results against their Epoch ECI, with 1σ ECI bars on the unreleased Opus-Next and Sonnet-next estimates and fits at the 25th, 50th and 75th percentile of the fitted slope. Panel B: conditional fits at three slopes cross 50% at 189, 195 and 204, and the weighted fit puts the median at 194.9 on Epoch's scale. Panel C: the same benchmarks on Epoch's scale and on Anthropic's chart; the four hardest shared ones set the offset. Panel D: the simulated difficulty, median 194.9 on Epoch's scale and 200.3 on the AECI scale, with a 90% range of 185 to 260 on AECI.
```

```figure wide What changed on 14 December: the 11 new or newly counted results, the fit decisions, and the method in brief. Select the image to open it at full size.
/personal/assets/aeci/update.webp | 1600x1880 | The 14 December 2026 update. 37 results from 35 models. Eleven results are added or newly counted: both Opus-Next checkpoints, six Sonnet-next checkpoints, DeepSeek-V4.1-Flash-1214 and the two additional Fable-5.2 runs; all three Fable-5.2 results now count. The slope is fitted from the GameFeel results; the unreleased Opus-Next and Sonnet-next ECI estimates carry 1σ = 5 ECI error bars; the 11 v1.5.1 results count at 0.75 confidence; and the fit is weighted at 5% likelihood. It includes the logistic formula and puts the weighted median at 200.3 AECI, close to the previous 199.75.
```

*Updated 12 December 2026: GPT-6.3 Astra added to the fit. Updated 14 December 2026: 11 results added or newly counted, a custom slope, unreleased-family ECI error bars, v1.5.1 results at 0.75 confidence, and a 5% likelihood weight. The weighted median is 200.3 AECI, close to the previous 199.75.*

All three charts are also on the [GameFeel Bench site](https://kodasdream.github.io/gamefeel-benchmark/#aeci), under More views. ECI data and methodology: [Epoch AI](https://epoch.ai/), CC BY 4.0.
