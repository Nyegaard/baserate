# Base Rate

**Live: https://baserate.christian-nyegaard.workers.dev**

**What a positive result really means** — shown as a crowd of people instead of a percentage.

A test that is "90% accurate" can be wrong nine times out of ten. The reason is never in the test; it is in how rare the thing was to begin with. This site makes that visible for medical screening, AI-writing detectors and security screening, and lets you put in your own numbers.

- Pick a scenario or set three numbers: how common it is, how often the test catches it, how often it flags by mistake.
- See the answer as counted people ("9 of the 98 women who test positive"), which is the form research shows people actually understand.
- Walk through it step by step, check what a *negative* result means, and see what a second test adds.
- Every view is a shareable link. No tracking, no cookies, no backend: three static files.

## Presets and sources

Every preset is either a published figure or clearly marked as illustrative, and the page lists the sources:

| Scenario | Numbers | Source |
| --- | --- | --- |
| Screening mammogram | 1% / 90% / 9% | Gigerenzer et al. 2007 — the problem given to 160 gynecologists |
| Rapid COVID test | 73.0% / 99.1% (symptoms), 54.7% / 99.7% (none) | Cochrane review CD013705 (2022) |
| Prenatal DNA screen (NIPT) | 99.7% detection, 0.04% false positives | Gil et al. 2017 meta-analysis |
| HIV test, low-risk | 1 in 10,000 / 99.9% / 0.01% | Gigerenzer et al. teaching example |
| AI-writing detector | illustrative; non-native-writer error rate from Liang et al. 2023 | Patterns 4(7) |
| Lie-detector screening | 10 spies in 10,000; 1,606 fail | National Research Council 2003, Table S-1 |

This is an educational tool, not medical advice.

## Run it

It is plain HTML, CSS and one JavaScript module. Serve the folder with anything:

```sh
python -m http.server 8000 --directory public
```

## Licence

MIT. Corrections to the numbers, better sources and translations are very welcome.

Deploy (Cloudflare Workers static assets): `npx wrangler deploy`.
