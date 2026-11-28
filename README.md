# FridayLens — Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Poetra93/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Poetra93/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

FridayLens is a Black Friday and Cyber Monday deal finder for the 2026 sale weekend (27–30 November 2026). It tracks 27 real deals at Amazon, Best Buy, Walmart and Target — TVs, audio, phones, gaming, wearables, tablets, laptops and e-readers — with the sale price, the usual price, the discount computed from those two prices, and a plain verdict on each deal: **new low**, **strong price**, **routine sale**, or **inflated** when the percentage leans on a list price the item never sold at.

Every price was read on 28 November 2026 at the store or in a roundup that names the store and the price, and every card names its source and the date it was checked. Search, category, store and discount filters all work, as does sorting by best discount, biggest saving or price.

## Run it

Serve the `app/` folder on localhost — no build step, no network loads:

```sh
node serve.ts
# then open http://localhost:8080/
```

or with Python:

```sh
python3 -m http.server 8080 --directory app
```

## How it works

- `app/index.html` — the page
- `app/style.css` — the styling
- `app/app.js` — search, filters, sorting, stats and the deal-detail view
- `app/deals-data.js` — the 27 deals, each with store, prices, link, source, check date, verdict and the evidence for it
- `main.ts` — packages `app/` and `screenshots/` into the output directory and writes `dossier.json`
- `serve.ts` — a tiny stdlib static server for local testing

Built for the [black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01) competition on [make.fun](https://make.fun).
