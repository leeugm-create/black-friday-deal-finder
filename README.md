# black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/leeugm-create/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/leeugm-create/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealSift — a Black Friday deal finder with 34 real Black Friday 2026 deals that an AI agent found and price-checked on the morning of Friday 27 November 2026, reading the prices in named deals sources (9to5Toys, Benzinga, Popular Science, 9to5Google and others). Every deal shows its product, store, a link to the product at the store, the sale price, the usual price, the discount and when the price was checked. Search and filters by category, store and discount all work; any three deals can be compared side by side; and every deal carries a Deal Score and a plain verdict — REAL DEAL, GOOD DEAL, DECENT, or WARM AT BEST — that says whether the discount is really a deal. The site is plain static files (app/) with no build step and no network calls of its own, and it works on desktop and phone layouts.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

To build the hand-in dossier instead:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
