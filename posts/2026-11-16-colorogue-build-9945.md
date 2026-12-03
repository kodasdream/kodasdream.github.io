---
title: Build 9945: four new boards
date: 2026-11-16
category: colorogue
summary: Mango, Indigo, Cyan and Emerald Boards, new rules for the Lime Board, and four new tile modifiers.
---
## New

- **Four boards**, each with its own early game:
  - **Mango Board** (a harbour): 3 free moves a round, a Spade to start, 4 interactions, 20 gold, 4x targets.
  - **Indigo Board** (the night shift): indigo is always asleep on top of the usual draw (a Lighthouse can keep it awake); Cockerel and an indigo Paint Bucket to start, 16 gold, 2x targets.
  - **Cyan Board** (a tide pool): three tiles that start with Wisdom 4x, 2 interactions, a cyan Magic Wand; half of the shop's tiles come with two modifiers. 15 gold, 3x targets.
  - **Emerald Board** (a workshop): a white 3x3 centre and eight emerald parts to build from, with a Solder to start. 14 gold, 2x targets.
- **Lime Board rules**: at the end of every cleared round 1 boost pours from the tile with the most boost into the tile you clicked most that round (when it has less); shop tiles on the Lime Board have a 25% stacking chance of boost.
- **Tile modifiers**:
  - **Primer** (common, 7): click gains +1 for each colour the tile has worn this run; whenever it is repainted, it banks its number once.
  - **Aquarelle** (rare, 14): click +2; trigger banks, then same-colour neighbours gain 15% of its number; when repainted, it repaints one neighbour to match.
  - **Charybdis** (legendary, 19): click absorbs half of each neighbour's number; trigger banks, then fires every neighbour with a lower number.
  - **Opal** (rare, 9): counts as every colour at once for every tile modifier that asks whether two tiles share a colour; every tool works on it, whatever its attunement. Click and trigger bank its number.
- The Collection shows all 15 boards, and badge counts are worked out from the boards that exist.

## Changed

- **Bastion** removed (its glyph is kept as spare art). Saves holding it load it as a Prism.
- **School**: a tile carrying Spy counts as one more School and gains with them.
- **Graft**: with no bare tile on the board, a click on a tile whose only modifier is Graft is refused and costs nothing.
- **Apotheosis**: its card no longer mentions copies on the same tile.

## Fixed

- Losing a Crate with Cramped Bench or Narrow Shelves could leave you with fewer slots than the minimum; old saves are clamped back up.
