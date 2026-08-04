# Blackjack Basic Strategy — optimized rebuild

A single-file, zero-dependency rewrite of a Meta AI-generated React artifact that
displayed a blackjack basic strategy chart.

`index.html` is self-contained: no build step, no network requests, no external
fonts. Open it directly in a browser.

## Why it was rebuilt

The original shipped a full React 18 + react-dom bundle (~180 KB of the 190 KB
file) to render a table that never changes shape, and hardcoded three strategy
tables for exactly one rule set.

| Problem in the original | Fix |
| --- | --- |
| React runtime bundled inline for a static chart | Vanilla JS, event delegation, one render function |
| Google Fonts loaded via `@import` inside a React-rendered `<style>` | Removed — system font stacks, so nothing silently falls back |
| Three frozen tables covering only S17 + DAS | Rules engine computes every cell; S17/H17, DAS, and surrender are toggles |
| Surrender missing as an action | First-class action `R`, with the correct late-surrender cells |
| Incomplete chart: no hard 5–7 or 18–21, `A,2` and `A,3` merged into one row | Full chart — hard 5–8 through 18+, soft A,2 through A,9, all ten pairs |
| Dead code in `useEffect` (`row-*` element ID that is never rendered) | Gone |
| `scrollIntoView` fired on mount, yanking the page | Gone |
| Grid cells labeled only "H"/"S", no `aria-pressed`, no keyboard nav | Full labels, pressed state, arrow-key navigation |
| Hardcoded "$19 bankroll" advice | Session guard computes units, stop loss, and win goal from your numbers |

Added: a drill mode that quizzes random hands and scores accuracy and streak,
and localStorage persistence of rules, score, and bankroll settings.

Size: **190 KB → 36 KB**, and the page renders on first paint instead of after a
JS bundle parses and hydrates.

## Strategy correctness

The engine implements 4–8 deck basic strategy. It is *not* correct for single-
or double-deck games, which is why deck count is stated on the card rather than
offered as a toggle.

`verify.js` checks all 621 decision cells against published reference charts for
both S17 and H17, plus no-DAS pair spot checks and the invariant that no `R`
appears when surrender is off:

```
node verify.js     # run from this directory
621 checks, 0 mismatch group(s)
```

## Scope

Educational reference. Basic strategy narrows the house edge to roughly 0.5%; it
does not make the game positive expectation.
