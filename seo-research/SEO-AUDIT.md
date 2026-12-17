# INSYRAA search research

Source: 21 static public pages. Regenerate after building with `npm --workspace=@synergyx/client run seo:research` from the app workspace. Uses local Chromium with scripts and network disabled.

| Metric | Count |
|---|---:|
| Unique source words | 1270 |
| Two-, three-, four-, five-word sequences | 3006 / 2778 / 2283 / 1869 |
| Total source candidates | 11206 |
| Template candidates | 1072 |
| Rejected duplicates or same-format pairs | 40 |
| Accepted queries | 1032 |
| Intent clusters | 88 |
| Tamil Nadu service queries (subset) | 117 |
| Regional queries with the intended service first | 117 |
| Destination first in local search | 1032 |
| Destination absent from local search | 0 |

Search positions use the command palette against these synthetic queries. The comparison uses the first matching route, including tool and FAQ anchors, ignoring wizard mode and non-navigation actions. This is a reproducible coverage check, not external search rankings or evidence of visitor behavior.

The inventory includes ordinary words and phrase fragments from headings, metadata, controls and public copy. Page count measures coverage, not demand. The curated queries combine compatible services, audiences, tasks, technologies and directional formats. They are research hypotheses, not text to paste into pages. Scores weight topic match (30%), intent fit (25%), page vocabulary evidence (20%), commercial relevance (15%) and phrase coverage gaps (10%). The selected market is Tamil Nadu, India. The regional subset tests alternate spellings, Tamil script and city qualifiers; search volume, rankings and visitor locations are unknown.

## Decisions

- Keep tools on one page with three named anchors. Image compression and conversion share controls; creating one page per format would duplicate the experience.
- Maintain one canonical URL per topic. Queries and fragments are useful navigation states, not additional sitemap entries.
- Reserve deliberate misspellings for local fuzzy search. Do not publish typo pages or unverified local listings.
- Compare query impressions, clicks and landing pages in Search Console once reporting begins. Only split pages when a distinct task and substantial content justify it.
