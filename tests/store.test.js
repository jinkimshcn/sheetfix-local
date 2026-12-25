import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DEVCLEAN_HREF, STORE, storeHref, withUtm } from '../src/lib/store.js';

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
    assert.equal(DEVCLEAN_HREF, 'https://devclean-local.apps.grok.bot');
  });

  it('adds sheetfix_local UTM parameters for app and guide campaigns', () => {
    const pack3 = storeHref('pack3', 'en', 'app_cta');
    const bundle = storeHref('bundle', 'ko', 'seo_guide');
    assert.equal(
      pack3,
      'https://jinkim6.gumroad.com/l/sheets-ops-settlement-dashboard-pack?utm_source=sheetfix_local&utm_medium=app_cta&utm_campaign=pack3_settlement'
    );
    assert.equal(
      bundle,
      'https://jinkim6.gumroad.com/l/workflowkr-all-in-one-bundle?utm_source=sheetfix_local&utm_medium=seo_guide&utm_campaign=all_in_one_bundle'
    );
    assert.match(withUtm(STORE.free.en.href, { medium: 'app_cta', campaign: 'starter_pack' }), /utm_source=sheetfix_local/);
  });
});
