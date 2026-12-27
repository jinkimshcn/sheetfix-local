import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SISTER_TOOLS, STORE, homeFreeHref, homePaidHref, storeHref, utmLang, withUtm } from '../src/lib/store.js';

describe('store catalog and UTM links', () => {
  it('keeps Pack #3 and All-in-One Bundle URLs for both languages', () => {
    assert.equal(STORE.pack3.en.href, 'https://jinkim6.gumroad.com/l/sheets-ops-settlement-dashboard-pack');
    assert.equal(STORE.pack3.ko.href, 'https://jinkim6.gumroad.com/l/workflowkr-ops-settlement-dashboard-pack');
    assert.equal(STORE.bundle.en.href, 'https://jinkim6.gumroad.com/l/sheets-all-in-one-bundle');
    assert.equal(STORE.bundle.ko.href, 'https://jinkim6.gumroad.com/l/workflowkr-all-in-one-bundle');
    assert.equal(STORE.pack3.en.price, '$15');
    assert.equal(STORE.pack3.ko.price, '$12.90');
    assert.equal(STORE.bundle.en.price, '$29');
    assert.equal(STORE.bundle.ko.price, '$24.90');
    assert.equal(STORE.bundle.en.save, '$12');
    assert.equal(STORE.bundle.ko.save, '$9.80');
    assert.deepEqual(
      SISTER_TOOLS.map((tool) => tool.href),
      [
        'https://jinkimshcn.github.io/devclean-local/',
        'https://jinkimshcn.github.io/imgclean-local/',
        'https://jinkimshcn.github.io/pdf-local/',
        'https://jinkimshcn.github.io/qr-local/',
        'https://jinkimshcn.github.io/kbeauty-local/'
      ]
    );
  });

  it('adds sheetfix-local UTM parameters including language content', () => {
    assert.equal(utmLang('ko'), 'kr');
    assert.equal(utmLang('en'), 'en');
    const pack3 = storeHref('pack3', 'en', 'result_cta', 'settlement_paid');
    const bundle = storeHref('bundle', 'ko', 'guide_cta', 'all_in_one_bundle');
    const free = storeHref('free', 'ko', 'result_cta', 'encoding_free');
    assert.equal(
      pack3,
      'https://jinkim6.gumroad.com/l/sheets-ops-settlement-dashboard-pack?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=settlement_paid&utm_content=en'
    );
    assert.equal(
      bundle,
      'https://jinkim6.gumroad.com/l/workflowkr-all-in-one-bundle?utm_source=sheetfix-local&utm_medium=guide_cta&utm_campaign=all_in_one_bundle&utm_content=kr'
    );
    assert.equal(
      free,
      'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=encoding_free&utm_content=kr'
    );
    assert.match(
      withUtm(STORE.free.en.href, { medium: 'store_banner', campaign: 'store_free', content: 'en' }),
      /utm_source=sheetfix-local/
    );
    assert.equal(STORE.calendar.ko.href, 'https://jinkim6.gumroad.com/l/2027-kr-free-annual-calendar-sheets');
    assert.equal(STORE.calendar.en.href, 'https://jinkim6.gumroad.com/l/2027-free-annual-calendar-sheets');
  });

  it('builds exact homepage KR and EN paid, free, and footer CTA URLs', () => {
    assert.equal(
      homePaidHref('ko'),
      'https://jinkim6.gumroad.com/l/workflowkr-sheets-automation-pack?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=kr'
    );
    assert.equal(
      homePaidHref('en'),
      'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=primary_paid&utm_content=en'
    );
    assert.equal(
      homeFreeHref('ko'),
      'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=kr'
    );
    assert.equal(
      homeFreeHref('en'),
      'https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free?utm_source=sheetfix-local&utm_medium=result_cta&utm_campaign=secondary_free&utm_content=en'
    );
    assert.equal(
      homeFreeHref('ko', 'footer_cta'),
      'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free?utm_source=sheetfix-local&utm_medium=footer_cta&utm_campaign=secondary_free&utm_content=kr'
    );
    assert.equal(
      homeFreeHref('en', 'footer_cta'),
      'https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free?utm_source=sheetfix-local&utm_medium=footer_cta&utm_campaign=secondary_free&utm_content=en'
    );
    assert.equal(homeFreeHref('ko', 'footer_cta').includes('jinkim6.gumroad.com/?'), false);
    assert.equal(homeFreeHref('en', 'footer_cta').includes('jinkim6.gumroad.com/?'), false);
  });
});
