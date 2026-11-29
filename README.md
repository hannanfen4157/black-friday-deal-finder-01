# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/hannanfen4157/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/hannanfen4157/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**DealScout** — a Black Friday & Cyber Monday deal finder of 27 real deals, each price checked on **Nov 28, 2026** at the store named on the card (Amazon or Best Buy), with an honest verdict on whether it is really a deal: *New all-time low*, *Strong deal*, or *Routine sale*. Search, filter by category, store, discount and verdict, and sort by discount, saving or price — all from static files, with no network request.

## How the prices were checked

Every deal was verified on Nov 28, 2026 against the store named on its card, or against a deals roundup that names that store: 9to5Mac (Apple deals, Nov 26–27), MacRumors (TVs, audio & accessories, Nov 27), CNN Underscored (TV deals, Nov 27), PopSci (Amazon home & kitchen, Nov 24), and Best Buy's own product pages (Nov 28). The "usual" price is the store's list price or comparable value at check time; the discount is computed from the two prices. If a price could not be verified, the deal is not listed. Full method and sources are on the site itself, in the "How we checked every price" section.

## Run it

Serve `app/` with any static server and open it in a browser:

```sh
python3 -m http.server --directory app
# open http://localhost:8000
```

Or build the hand-in output with the entry program (Node 22, standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — the page shell: header, sale summary, search and filters, deal grid, method notes
- `app/deals.js` — the 27 checked deals (product, store, store link, sale price, usual price, verdict, evidence note, source, check date)
- `app/app.js` — rendering, filtering, sorting, and shareable filter URLs
- `app/style.css` — the site's own design (system fonts, no external assets)
- `main.ts` — copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — real renders of the site in a browser, desktop and phone sizes

## License

MIT — see [LICENSE](LICENSE).
