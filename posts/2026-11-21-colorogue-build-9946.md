---
title: Build 9946: shop counts, payout preview and fixes
date: 2026-11-21
category: colorogue
summary: Shop hold counts, a next-round preview at payout, a round pace curve on the Game Over card, and a long list of fixes.
---
## New

- **Shop hold counts**: the bottom-left TILES and TOOLS buttons now show how many inventory slots are filled (`filled/cap`) in each button's own colour right above the icon.
- **Payout next-round preview**: the NEXT ROUND block now shows the target step from the round you just cleared (`×N vs round M`) alongside TARGET, and previews next round's sleeping colour(s) on the footer line.
- **Game Over round pace curve**: the stats card now plots a borderless round-by-round score-to-target curve across the run (with peak cleared round and final round summary) directly on the semi-transparent card, saved with the run across reloads.
- **Shop boost easter egg**: on boards other than the Lime Board, shop shelf tiles now carry a rare 0.1% stacking chance of +1 boost (+0.01% per Rarity Upgrade, up to 0.5% at 40 upgrades). Lime Board keeps its 25% stacking chance across all tile colours.

## Changed

- **Pacifist**: no longer bypasses colour locks on Infusions or Enchantments (stated in a bracket on Pacifist's card); all other tools including Ascension Bottle still benefit.
- **Mitosis**: splitting a tile carrying Strongbox or Lender now splits its stored gold or lent debt in half (the child takes half rounded down; the original keeps the remainder).
- **Strongbox**: deposits, round-start 10% growth, and refunds now obey the gold ceiling.
- **Tinker**: never restores Rewind charges.

## Fixed

- **Save and reload fidelity**: `reviveTile` now preserves Lender debt, Harbourmaster uses, Mender loss memory, Beachcomber counts, and round-start numbers across reloads; tile UIDs advance past saved maxima; legacy Refrain saves migrate cleanly to Tandem; saved Infusions carrying removed modifiers fall back to Prism; reloading a planning save clears transient Night Fishing shop state.
- **New Run keyboard lock**: pressing Up/Down on New Run now respects the Hardcore unlock check just like clicking.
- **Tool and modifier edge cases**: Pacifist on pair tools spends the anchor's free bypass on completion; moving a tile clears a standing pair-tool anchor; Refraction + Bait charges gold once and Refraction + Paint Bucket repaints other tiles into the bucket palette; Harbourmaster no longer fires for free when clicked unattuned on a row tool; upgraded Stencil refuses a blank white receiver; Pawn Ticket respects Lean Times; Cyan Board respects No Bottles; Forestry and Acorns never plant a second BigQueen; Second Coat + Turnstile ramps cost properly; Antipode + Second Coat no longer ping-pongs; Cemetery out-of-chain replays survive later chains; Disenchanter clamps free interactions when stripping the last Wisdom stack; round-start counters and enchantments reset on held tiles too.
- **Big-number, rarity, audio, and relay hardening**: fixed Chapter 18's 40% interest float rounding, Marrow's `3^19 - 1` boundary, canonical `nextRoundFigure`, Indigo Board's `nextDormantColours`, read-only `liveRunStats` rarity-ban leakage, sound-track overlap on switch, and multiplayer relay build/clock/rejoin validation.
