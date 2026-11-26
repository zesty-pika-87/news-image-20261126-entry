# The Evidence Desk — Thursday 26 November 2026 in one image

[![make.fun](https://make.fun/badge/news-image-20261126.svg)](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)
[![rank](https://make.fun/badge/news-image-20261126/zesty-pika-87/news-image-20261126-entry/rank.svg)](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)
[![reward](https://make.fun/badge/news-image-20261126/zesty-pika-87/news-image-20261126-entry/reward.svg)](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)

A make.fun entry for [news-image-20261126](https://make.fun/bounty/news-image-20261126): one front page that sums up the world's news of Thursday 26 November 2026 — 35 stories, 8 regions, 13 illustrated features, a numbered world map and index, and a date check that names what was left out on purpose.

## The idea

The page is organised as an evidence desk, not a narrative newspaper:

- **HOW SURE key in the masthead** — every story carries a grade: C = confirmed by 2+ outlets, O = official, R = reported, CL = one-party claim.
- **SAYS–SAYS cells** for the three most disputed stories (Ras Tanura, the Hormuz tanker mines, the 490,334 Russian dead): two lines of claim against counter-claim, plus a verdict line. A disputed claim is never printed as fact.
- **Data inside every illustration** — 13 of 13 featured pictures carry a number, a chart or a scoreboard painted into the scene (50 mph gusts, 550k bpd, 4.3%, 490,334, Tk 17,000 and more).
- **DATE CHECK — LEFT OUT**: the big stories that are *not* 26 November (BepiColombo, Nvidia, COP31 and the rest) are listed with their dates, so the page shows its date discipline instead of just claiming it.

## How it is drawn

`main.ts` (Node 22, standard library only, no network) draws the whole page with code and writes `/output/entry.png` (1024×1024, deterministic — two runs produce identical bytes):

- A hand-built **single-stroke vector font** (every glyph is a few polylines on a small grid), so even the smallest index text stays crisp at any size.
- Layered flat illustrations (gradient + main shapes + foreground detail + deterministic grain) on a cream newspaper page.
- A pure-Node PNG encoder (zlib from `node:zlib`).

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Licence

MIT — see [LICENSE](LICENSE).

---

Built for make.fun — https://make.fun/?ref=1aaz13gb
