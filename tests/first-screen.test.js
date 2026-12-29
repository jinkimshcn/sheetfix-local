import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STRINGS } from '../src/i18n.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');

describe('first screen, example action, and local-only markup', () => {
  it('puts a benefit headline and one primary example action above the tool tabs', () => {
    assert.match(html, /<h1 data-i18n="heroTitle">깨진 CSV와 수식 오류를 브라우저에서 바로 고칩니다<\/h1>/);
    assert.equal(html.indexOf('id="try-example"') < html.indexOf('class="tabs"'), true);
    const firstScreen = html.slice(html.indexOf('<section class="hero">'), html.indexOf('id="panel-cleaner"'));
    assert.equal((firstScreen.match(/btn-primary/g) || []).length, 1);
    assert.equal(firstScreen.includes('id="try-example"'), true);
    assert.equal(html.includes('id="hero-open-file"'), true);
    assert.equal(html.includes('id="encoding-ready"'), true);
    assert.equal(STRINGS.ko.tryExample, '예시로 바로 고쳐보기');
    assert.equal(STRINGS.en.tryExample, 'Try an example');
    assert.equal(STRINGS.en.heroTitle, 'Fix garbled CSV files and formula errors in your browser');
  });

  it('keeps one header privacy badge, three trust chips, and a single example button', () => {
    assert.equal((html.match(/id="privacy-badge"/g) || []).length, 1);
    assert.equal((html.match(/id="try-example"/g) || []).length, 1);
    assert.equal(html.includes('id="load-sample-encoding"'), false);
    assert.equal(html.includes('id="load-sample-cleaner"'), false);
    assert.equal(html.includes('id="load-sample-converter"'), false);
    assert.equal(html.includes('data-i18n="dropHint"'), false);
    assert.match(html, /data-i18n="trustNoUpload"/);
    assert.match(html, /data-i18n="trustNoSignup"/);
    assert.match(html, /class="trust-row"[\s\S]*data-i18n="noNetwork"/);
    assert.match(css, /\.empty \{[\s\S]*min-height:\s*72px/);
    assert.match(css, /word-break:\s*keep-all/);
    assert.match(css, /--sticky-header:\s*79px/);
    assert.match(main, /try-example/);
    assert.match(main, /runCurrentExample/);
    assert.match(html, /id="apps-script-actions"/);
    assert.match(html, /id="settlement-actions"/);
    assert.match(main, /'apps-script': 'apps-script-actions'/);
    assert.match(main, /settlement: 'settlement-actions'/);
  });

  it('does not add trackers, remote fonts, or extra Gumroad links', () => {
    assert.equal(/googletagmanager|google-analytics|gtag\(|fonts\.googleapis/i.test(html), false);
    assert.equal((html.match(/https:\/\/jinkim6\.gumroad\.com/g) || []).length, 3);
    assert.equal(html.includes('connect-src \'none\''), true);
  });
});
