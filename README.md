# SheetFix Local

Bilingual Korean/English CSV, formula, Apps Script, and settlement utility that runs entirely in the browser. Files, pasted tables, formulas, and generated scripts are never uploaded.

Live site: https://jinkimshcn.github.io/sheetfix-local/

## Tools

1. **Fix Garbled CSV** — detect UTF-8, UTF-8 BOM, EUC-KR/CP949, Shift-JIS, GBK/GB18030, and Windows-1252, then download Excel-safe UTF-8 with BOM
2. **Sheet & CSV Cleaner** — trim spaces and NBSP, drop blank and duplicate rows, normalize dates to `YYYY-MM-DD`, optionally strip currency marks
3. **CSV ↔ JSON Converter** — convert CSV, JSON, and TSV with delimiter detection and validation errors
4. **Formula & QUERY Fixer** — diagnose `#N/A`, `#VALUE!`, `#REF!`, `#DIV/0!`, `#NAME?`, and Google Sheets `QUERY` syntax errors, then copy a client-side fix
5. **Apps Script Generator** — pick a workflow template, fill sheet and alert fields, then copy or download escaped Google Apps Script V8 code
6. **Settlement & Budget Formula Generator** — build copy-paste `SUMIFS`, `IFERROR`, `INDEX/MATCH`, `ROUND`, and `EOMONTH` formulas for monthly rollups, platform fees, VAT, withholding, budget flags, and month-over-month growth

## Troubleshooting guides

The page includes bilingual Korean/English guides for garbled Excel CSV characters, stripped leading zeros, delimiter mismatch, local CSV JSON TSV conversion, formula or QUERY errors, Apps Script generation, and settlement formulas. Each guide can jump back to the matching tool tab.

Twenty-four static SEO landing pages live under `guides/<slug>/index.html` (12 English + 12 Korean). Each page is a real GitHub Pages HTML file with canonical tags, Open Graph, and FAQ/HowTo JSON-LD. The homepage **Guides / 오류 해결 가이드** index links to the matching-language pages. Deep links such as `?tab=settlement&lang=en` open the matching tool and language.

After a tool result, the homepage shows one paid Gumroad CTA and one free `$0+` starter. Korean (`?lang=ko` or the default) uses the WorkFlowKR error-fix pack and the WorkFlowKR `#N/A` cheatsheet. English (`?lang=en` or the language toggle) switches both the copy and the exact Gumroad URLs to the English Fix Kit and English cheatsheet. The homepage footer and every guide footer keep one language-matched `$0+` starter link. Each guide page has at most two Gumroad links: one language-matched paid kit in the body and the `$0+` starter in the footer. Homepage and guide Gumroad links use `utm_source=sheetfix-local`, `utm_medium=result_cta|guide_cta|footer_cta`, a clear `utm_campaign`, and `utm_content=kr|en`. The footer links to the sister free utilities [DevClean Local](https://jinkimshcn.github.io/devclean-local/), [ImgClean Local](https://jinkimshcn.github.io/imgclean-local/), [PDF Local](https://jinkimshcn.github.io/pdf-local/), [QRLocal](https://jinkimshcn.github.io/qr-local/), and [K-Beauty Local](https://jinkimshcn.github.io/kbeauty-local/).

## Privacy

Processing uses browser APIs only (`FileReader`, `TextDecoder`, `Blob`). There is no backend, no external API, and no LLM call. Pages ship a static Content-Security-Policy with `connect-src 'none'`, a local Open Graph image, and no cookies or trackers.

## Local development

```bash
npm install
npm test
npm run dev
```

Open `http://127.0.0.1:4173/sheetfix-local/`.

```bash
npm run build
npm run preview
```

Browser verification expects the app on port 4173:

```bash
npm run test:browser
```
