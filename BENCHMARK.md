# SheetFix Local benchmark

Comparison of the live SheetFix Local homepage against popular free tools that solve the same first jobs: garbled CSV / encoding recovery, CSV conversion, and spreadsheet formula-error explanation.

Research date: 2026-12-29. Live site reviewed: https://jinkimshcn.github.io/sheetfix-local/

This note records **structure and patterns only**. Competitor wording, code, images, icons, logos, and brand names are not used in the product UI.

## Competitors

| Tool | URL | Why it is in the set |
| --- | --- | --- |
| ConvertCSV | https://www.convertcsv.com/ | Long-running, high-recognition free CSV conversion hub |
| CSVJSON | https://csvjson.com/ | Well-known free CSV ↔ JSON converter; historically strong search rank for that query |
| CleanCSV | https://csvutf8.com/ | Free browser-local CSV encoding fixer aimed at Excel / Sheets import |
| Quicklyzer CSV Encoding Fixer | https://quicklyzer.com/tool/csv-encoding-fixer | Free encoding fixer with a drop zone, before/after check, and no-upload claim |
| Toolipedia Excel Error Explainer | https://toolipedia.app/excel-error-explainer | Free no-signup explainer for `#N/A`, `#REF!`, `#VALUE!` and related errors |

Also opened for formula-tool patterns, not scored as a primary peer: https://theformulafixer.com/ and https://formulastreak.com/tools.

## Comparison

| Criterion | What strong peers do | SheetFix Local before this change | Gap |
| --- | --- | --- | --- |
| First-screen message | Benefit headline in the first glance: the job (encoding, conversion, or error meaning) plus a one-line promise | `h1` was the product name. The muted tagline listed six tools | A visitor could not tell the job in 3 seconds |
| First action | Drop zone, paste pane, or a single primary button sits in the hero | File drop and sample lived below six tabs and a second panel heading | Extra scanning before the first useful click |
| Example / sample | “Try an example” or sample file produces a real conversion or preview immediately | Sample existed, but only inside the encoding panel, labeled as a long sample-load action | No hero-level try path; result table sat below the 1280×800 fold |
| Trust signals | Local / no-upload / no-signup chips sit next to the headline or drop zone | Privacy badge existed in the header, plus a no-network chip | Trust was present but competed with a tall stacked mobile header; Korean badge wrapped mid-word |
| Result presentation | Before/after preview, recovered text, or a filled output pane | Encoding result worked, but desktop 1280×800 only showed the table header; mobile result showed scores, not recovered Hangul | Success was real but not visible without scrolling |
| Mobile 390×844 | Compact header, full-width primary action, drop zone still on the first screen | Header stacked into three rows; privacy badge broke as `않습니 / 다`; sample sat near y=625 | First action was reachable, polish and result visibility were weak |
| Visual polish | Clear type scale, reserved empty states, one obvious primary | Dark utility look, dashed drop zone, muted empty one-liners, download buttons visible before any file | Looked like an internal tool more than a finished product |

## What peers do well (patterns)

- **CSVJSON**: paste-or-drop pane is the page; conversion is live; example action is next to file choice; empty output pane is labeled.
- **CleanCSV**: benefit headline, large drop zone, sample-file link, privacy line under the action, before/after preview on the first screen.
- **Quicklyzer encoding fixer**: job-named headline, client-side / free / no-signup chips, drop zone as the first control.
- **Toolipedia error explainer**: error names in the headline, free / no-signup / any-device checks, error picker already set so the first screen is useful.
- **ConvertCSV**: privacy claim and a catalog of jobs. First action is weaker (directory of tools, cookie banner), which is a pattern to avoid.

## What we changed

Mapped to the gaps above:

1. **Benefit headline + shorter subhead** so the first 3 seconds name the job (garbled CSV and formula errors) and the local-only constraint.
2. **Hero primary action**: `Try an example` loads the built-in garbled CSV and shows recovered text immediately. Secondary action opens the file picker.
3. **Trust chips** under the subhead: no upload, no sign-up, no network requests. Header privacy badge kept.
4. **Tighter first screen**: less hero padding, compact mobile header, Korean `keep-all` wrapping, full-width tap targets.
5. **Result visibility**: after the example, the recovered table is scrolled into view; empty preview is a reserved panel; a success line confirms the sample recovery.
6. **Empty / error polish**: encoding and formula empty states use a reserved panel instead of a single muted line. Existing error colors stay in the current palette.
7. **Review gates**: EN example data recovers a Windows-1252 sample with no Hangul; the hero keeps the only first-screen primary CTA and the only Try an example button; the header keeps one privacy badge plus three trust chips; the mobile header stays at two lines; result actions stay next to the recovered table after `scrollIntoView`.

Held back on purpose:

- No competitor copy, icons, or brand names in the UI.
- No extra Gumroad CTAs, no store-home links, no analytics, no external fonts.
- Encoding controls stay in place on first paint so sample load does not collapse large blocks and spike CLS.
- Guide pages, canonical/robots/sitemap/GSC tags, language URLs, and CTA mapping were left intact.

## Capture set

Before shots are from the live GitHub Pages site. After shots are from this branch.

- `docs/benchmark-captures/before_{ko,en}_{desktop,mobile}_{first,result}.png`
- `docs/benchmark-captures/after_{ko,en}_{desktop,mobile}_{first,result}.png`

Desktop viewport: 1280×800. Mobile viewport: 390×844. Result state is after the encoding sample / try-example action.
