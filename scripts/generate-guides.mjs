import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUNDLE, FREE_PACK, GUIDES, PACK3, PAID_PACK, SITE, getGuide, sisterFooterLinksHtml } from '../src/guides-data.js';
import { STORE, storeHomeHref, utmLang, withUtm } from '../src/lib/store.js';
import { CSP_CONTENT, OG_IMAGE } from '../src/security.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function utm(href, slug, lang) {
  return withUtm(href, { medium: 'guide_cta', campaign: slug, content: utmLang(lang) });
}

function productUtm(href, campaign, lang) {
  return withUtm(href, { medium: 'guide_cta', campaign, content: utmLang(lang) });
}

function renderGuide(guide) {
  const isKo = guide.lang === 'ko';
  const canonical = `${SITE}/guides/${guide.slug}/`;
  const pair = getGuide(guide.pair);
  const paid = PAID_PACK[guide.pack][guide.lang];
  const pack3 = PACK3[guide.lang];
  const bundle = BUNDLE[guide.lang];
  const freeHref = utm(FREE_PACK[guide.lang], guide.slug, guide.lang);
  const paidHref = utm(paid.href, guide.slug, guide.lang);
  const pack3Href = productUtm(pack3.href, STORE.pack3.campaign, guide.lang);
  const bundleHref = productUtm(bundle.href, STORE.bundle.campaign, guide.lang);
  const homeHref = isKo ? '../../?lang=ko' : '../../?lang=en';
  const toolHref = `../../?tab=${guide.tab}&lang=${guide.lang}`;
  const copyLabel = isKo ? '복사' : 'Copy';
  const related = guide.related.map((slug) => getGuide(slug)).filter(Boolean);

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: guide.lang,
    url: canonical,
    mainEntity: guide.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a }
    }))
  };

  const howtoLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: guide.howtoTitle,
    inLanguage: guide.lang,
    url: canonical,
    description: guide.description,
    step: guide.howto.map((text, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: `${isKo ? '단계' : 'Step'} ${index + 1}`,
      text
    }))
  };

  const causeCards = guide.causes
    .map(
      (cause, index) => `<article class="cause-card">
              <h3>${escapeHtml(cause.title)}</h3>
              <p>${escapeHtml(cause.body)}</p>
              <p class="cause-index">${isKo ? '원인' : 'Cause'} ${index + 1}</p>
            </article>`
    )
    .join('\n');

  const tableHead = guide.tableHeaders.map((header) => `<th>${escapeHtml(header)}</th>`).join('');
  const tableBody = guide.tableRows
    .map((row) => {
      const cells = row
        .map((cell, index) => {
          if (index === 0) return `<td>${escapeHtml(cell)}</td>`;
          return `<td><div class="copy-block"><pre>${escapeHtml(cell)}</pre><button class="btn copy-btn" type="button" data-copy="${escapeHtml(cell)}" data-copied="${isKo ? '복사했습니다' : 'Copied'}" data-copy-failed="${isKo ? '복사 실패' : 'Copy failed'}">${copyLabel}</button></div></td>`;
        })
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('\n');

  const steps = guide.howto.map((step) => `<li>${escapeHtml(step)}</li>`).join('\n');
  const faqs = guide.faq
    .map(
      (item) => `<details>
              <summary>${escapeHtml(item.q)}</summary>
              <p>${escapeHtml(item.a)}</p>
            </details>`
    )
    .join('\n');
  const relatedLinks = related
    .map((item) => `<li><a href="../${item.slug}/">${escapeHtml(item.h1)}</a></li>`)
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="${guide.lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta http-equiv="Content-Security-Policy" content="${CSP_CONTENT}" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <title>${escapeHtml(guide.title)} · SheetFix Local</title>
    <meta name="description" content="${escapeHtml(guide.description)}" />
    <meta name="robots" content="index,follow" />
    <meta name="theme-color" content="#0b0d11" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="${guide.lang}" href="${canonical}" />
    <link rel="alternate" hreflang="${pair.lang}" href="${SITE}/guides/${pair.slug}/" />
    <link rel="alternate" hreflang="x-default" href="${SITE}/guides/${guide.lang === 'en' ? guide.slug : pair.slug}/" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${escapeHtml(guide.title)}" />
    <meta property="og:description" content="${escapeHtml(guide.description)}" />
    <meta property="og:locale" content="${isKo ? 'ko_KR' : 'en_US'}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(guide.title)}" />
    <meta name="twitter:description" content="${escapeHtml(guide.description)}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="/src/styles.css" />
    <script type="application/ld+json">${JSON.stringify(faqLd)}</script>
    <script type="application/ld+json">${JSON.stringify(howtoLd)}</script>
  </head>
  <body class="guide-page">
    <a class="skip" href="#guide-main">${isKo ? '본문으로 건너뛰기' : 'Skip to guide'}</a>
    <div id="status-live" class="visually-hidden" aria-live="polite" aria-atomic="true"></div>
    <header class="topbar">
      <div class="wrap topbar-inner">
        <div class="brand-block">
          <a class="brand" href="${homeHref}">SheetFix Local</a>
          <div class="privacy">${isKo ? '100% 브라우저 로컬 처리 · 파일이 서버로 전송되지 않습니다' : '100% Browser Local · Files Never Leave Your Device'}</div>
        </div>
        <div class="top-actions">
          <span class="badge">${isKo ? '네트워크 요청 없음' : 'No network requests'}</span>
          <a class="lang-btn" href="../${pair.slug}/">${isKo ? 'EN' : '한국어'}</a>
        </div>
      </div>
    </header>
    <main class="wrap" id="guide-main" tabindex="-1">
      <article class="landing">
        <p class="landing-kicker">${isKo ? '오류 해결 가이드' : 'Troubleshooting guide'}</p>
        <h1>${escapeHtml(guide.h1)}</h1>
        <p class="landing-lead">${escapeHtml(guide.lead)}</p>
        <p class="landing-actions">
          <a class="btn btn-primary jump-btn" href="${toolHref}">${escapeHtml(guide.toolLabel)}</a>
          <a class="btn" href="${homeHref}">${isKo ? 'SheetFix Local 홈' : 'SheetFix Local home'}</a>
        </p>
        <section>
          <h2>${escapeHtml(guide.causesTitle)}</h2>
          <div class="cause-grid">
            ${causeCards}
          </div>
        </section>
        <section>
          <h2>${escapeHtml(guide.tableTitle)}</h2>
          <div class="guide-table-wrap">
            <table class="guide-table">
              <thead><tr>${tableHead}</tr></thead>
              <tbody>
                ${tableBody}
              </tbody>
            </table>
          </div>
        </section>
        <section>
          <h2>${escapeHtml(guide.howtoTitle)}</h2>
          <ol class="steps">${steps}</ol>
        </section>
        <section class="faq">
          <h2>${isKo ? '자주 묻는 질문' : 'FAQ'}</h2>
          ${faqs}
        </section>
        <section class="related-guides">
          <h2>${isKo ? '관련 가이드' : 'Related guides'}</h2>
          <ul>
            ${relatedLinks}
            <li><a href="${homeHref}">${isKo ? 'SheetFix Local 홈으로 돌아가기' : 'Back to SheetFix Local home'}</a></li>
          </ul>
        </section>
        <section class="guide-offer" id="guide-offer">
          <h2>${isKo ? '무료 스타터 팩, 개별 키트, 올인원 번들' : 'Free starter pack, individual kits, and the All-in-One Bundle'}</h2>
          <div class="offer-grid">
            <aside class="kit-cta">
              <div class="kit-cta-copy">
                <p class="kit-cta-kicker">${isKo ? '무료 스타터 팩' : 'Free starter pack'}</p>
                <h3>${isKo ? 'WorkFlowKR #N/A 치트시트 ($0+)' : 'Sheets #N/A & QUERY Cheat Sheet ($0+)'}</h3>
                <p>${isKo ? '바로 복사할 수 있는 #N/A와 QUERY 점검 항목을 무료로 받습니다' : 'Get a free copy-ready #N/A and QUERY checklist before you buy the full kit'}</p>
              </div>
              <a class="btn kit-cta-free" href="${freeHref}" target="_blank" rel="noopener noreferrer">${isKo ? '무료 스타터 팩 받기 ($0+)' : 'Get the free starter pack ($0+)'}</a>
            </aside>
            <aside class="kit-cta">
              <div class="kit-cta-copy">
                <p class="kit-cta-kicker">${isKo ? '유료 디지털 키트' : 'Paid digital kit'}</p>
                <h3>${escapeHtml(guide.pack === 'script' ? (isKo ? `구글시트 Apps Script 0원 업무 자동화 팩 (${paid.price})` : `Google Sheets Apps Script Zero-Cost Automation Pack (${paid.price})`) : (isKo ? `WorkFlowKR 시트 오류 해결 + 업무 자동화 팩 (${paid.price})` : `Sheets Error & QUERY Fix Kit (${paid.price})`))}</h3>
                <p>${escapeHtml(guide.pack === 'script' ? (isKo ? '구글폼 알림, 웹훅, KPI 리포트, 독촉 메일, 주간 백업을 포함한 완성 코드 10종' : 'Ten finished scripts for form alerts, webhooks, KPI digests, overdue reminders, and weekly backups') : (isKo ? '6탭 Excel·Google Sheets 문제 해결과 자동화 팩 (검증된 라이브 수식 252개, 유료 애드온 없음)' : '6-tab Excel & Google Sheets troubleshooting + automation pack (252 verified live formulas, zero paid add-ons)'))}</p>
              </div>
              <a class="btn btn-primary kit-cta-btn" href="${paidHref}" target="_blank" rel="noopener noreferrer">${escapeHtml(guide.pack === 'script' ? (isKo ? `완성 코드 10종 받기 (${paid.price})` : `Get All 10 Scripts (${paid.price})`) : (isKo ? `전체 자동화 팩 받기 (${paid.price})` : `Get the Full Fix Kit (${paid.price})`))}</a>
            </aside>
            <aside class="kit-cta">
              <div class="kit-cta-copy">
                <p class="kit-cta-kicker">${isKo ? 'Pack #3 정산 대시보드' : 'Pack #3 settlement dashboard'}</p>
                <h3>${escapeHtml(pack3.title)}</h3>
                <p>${isKo ? '원화·부가세 10%·원천세 3.3%를 반영한 6탭 정산 워크북 (살아 있는 수식 574개, 오류 0건)' : '6-tab settlement workbook with 574 live formulas and 0 errors'}</p>
              </div>
              <a class="btn pack3-cta-btn" href="${pack3Href}" target="_blank" rel="noopener noreferrer">${isKo ? `Pack #3 받기 (${pack3.price})` : `Get Pack #3 (${pack3.price})`}</a>
            </aside>
            <aside class="kit-cta kit-cta-bundle">
              <div class="kit-cta-copy">
                <p class="kit-cta-kicker">${isKo ? '올인원 번들' : 'All-in-One Bundle'}</p>
                <h3>${escapeHtml(bundle.title)}</h3>
                <p>${isKo ? `오류 해결 + Apps Script 자동화 + 실무 정산·KPI 대시보드 3팩. 개별 합계 ${bundle.compare}` : `Error Fix Kit + Apps Script Automation + Settlement & KPI Dashboard. Bought separately: ${bundle.compare}`}</p>
              </div>
              <a class="btn btn-primary bundle-cta-btn" href="${bundleHref}" target="_blank" rel="noopener noreferrer">${isKo ? `올인원 번들 받기 (${bundle.price})` : `Get the All-in-One Bundle (${bundle.price})`}</a>
            </aside>
          </div>
        </section>
      </article>
    </main>
    <footer class="footer">
      <div class="wrap">
        <div>${isKo ? 'SheetFix Local은 브라우저 전용 유틸리티입니다. 업로드, 계정, 외부 API가 없습니다' : 'SheetFix Local is a browser-only utility. No uploads, accounts, or external APIs'}</div>
        <div class="footer-links">
          <span>${isKo ? '자매 도구' : 'Sister tools'}</span>
          ${sisterFooterLinksHtml()}
          <a class="footer-store" href="${storeHomeHref(guide.lang)}" target="_blank" rel="noopener noreferrer">${isKo ? 'Gumroad 스토어' : 'Gumroad store'}</a>
        </div>
      </div>
    </footer>
    <script src="/guide-copy.js"></script>
  </body>
</html>
`;

  const outDir = join(root, 'guides', guide.slug);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), html);
}

for (const guide of GUIDES) renderGuide(guide);
console.log(`generated ${GUIDES.length} guide pages`);
