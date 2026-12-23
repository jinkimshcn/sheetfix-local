import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {
  APPS_SCRIPT_TEMPLATES,
  escapeJsString,
  generateAppsScript,
  getAppsScriptChecklist,
  getAppsScriptDefaults,
  getAppsScriptTemplates,
  jsString,
  resolveAppsScriptInputs
} from '../src/lib/apps-script.js';

function assertValidJs(code, label) {
  assert.doesNotThrow(() => new vm.Script(code, { filename: label }), `${label} is not valid JavaScript`);
}

describe('Apps Script generator', () => {
  it('exposes five bilingual templates without trailing periods', () => {
    assert.equal(APPS_SCRIPT_TEMPLATES.length, 5);
    for (const lang of ['ko', 'en']) {
      const templates = getAppsScriptTemplates(lang);
      assert.equal(templates.length, 5);
      for (const template of templates) {
        assert.equal(template.label.endsWith('.'), false, template.label);
        assert.ok(template.filename.endsWith('.gs'));
        assert.ok(template.fields.includes('sheetName'));
      }
    }
    assert.equal(getAppsScriptTemplates('ko')[0].label, '구글폼 응답 즉시 이메일 알림');
    assert.equal(getAppsScriptTemplates('en')[0].label, 'Google Form → Instant Email Alert');
    assert.equal(getAppsScriptTemplates('ko')[1].label, '상태 변경 시 Slack·Discord 웹훅 알림');
    assert.equal(getAppsScriptTemplates('en')[4].label, 'Weekly Timestamped Sheet Backup');
  });

  it('escapes quotes, backslashes, and line breaks so string literals stay valid', () => {
    const samples = [
      `O'Brien "Q1"`,
      'path\\to\\sheet',
      'line1\nline2',
      'tab\there',
      'crlf\r\nnext',
      `mix '\\ "' \n`,
      'unicode 시트',
      `sep${'\u2028'}and${'\u2029'}end`
    ];
    for (const sample of samples) {
      const literal = jsString(sample);
      assertValidJs(`const value = ${literal};`, sample);
      const recovered = vm.runInNewContext(literal);
      assert.equal(recovered, sample);
      assert.equal(escapeJsString(sample).includes('\n'), false);
    }
  });

  it('fills blank fields with language-specific defaults', () => {
    const ko = resolveAppsScriptInputs('form-email', { sheetName: '  ', recipientEmail: '' }, 'ko');
    assert.equal(ko.sheetName, getAppsScriptDefaults('ko').sheetName);
    assert.equal(ko.recipientEmail, 'you@example.com');

    const en = resolveAppsScriptInputs('status-webhook', { triggerValue: 'Shipped' }, 'en');
    assert.equal(en.statusColumn, 'Status');
    assert.equal(en.triggerValue, 'Shipped');
    assert.equal(en.webhookPropertyKey, 'WEBHOOK_URL');
  });

  it('generates syntactically valid V8 code for every template in Korean and English', () => {
    for (const lang of ['ko', 'en']) {
      for (const template of APPS_SCRIPT_TEMPLATES) {
        const result = generateAppsScript(template.id, {}, lang);
        assert.equal(result.templateId, template.id);
        assert.match(result.code, /SpreadsheetApp/);
        assertValidJs(result.code, `${lang}:${template.id}`);
        assert.equal(result.checklist.length, 3);
      }
    }
  });

  it('keeps generated JavaScript valid when inputs contain quotes and backslashes', () => {
    const hostile = {
      sheetName: `Team's "Q1" \\ board`,
      recipientEmail: `ops+alerts@example.com`,
      statusColumn: `Status "Now"`,
      triggerValue: `Done's`,
      webhookPropertyKey: `WEBHOOK_URL`,
      dueDateColumn: `Due Date`,
      assigneeEmailColumn: `Owner Email`,
      doneValue: `완료'`,
      metricColumn: `KPI`,
      valueColumn: `값`,
      backupPrefix: `Backup "weekly"`
    };

    for (const template of APPS_SCRIPT_TEMPLATES) {
      const result = generateAppsScript(template.id, hostile, 'en');
      assertValidJs(result.code, template.id);
      assert.equal(result.code.includes(hostile.sheetName), false);
      assert.match(result.code, /Team\\'s \\"Q1\\" \\\\ board/);
    }

    const form = generateAppsScript('form-email', hostile, 'en');
    assert.match(form.code, /onFormSubmitAlert/);
    assert.match(form.code, /MailApp\.sendEmail/);

    const webhook = generateAppsScript('status-webhook', hostile, 'ko');
    assert.match(webhook.code, /UrlFetchApp\.fetch/);
    assert.match(webhook.code, /PropertiesService\.getScriptProperties/);
    assert.match(webhook.code, /Done\\'s/);

    const kpi = generateAppsScript('kpi-digest', hostile, 'en');
    assert.match(kpi.code, /sendDailyKpiDigest/);

    const overdue = generateAppsScript('overdue-reminder', hostile, 'ko');
    assert.match(overdue.code, /sendOverdueTaskReminders/);
    assert.match(overdue.code, /완료\\'/);

    const backup = generateAppsScript('weekly-backup', hostile, 'en');
    assert.match(backup.code, /weeklyTimestampedBackup/);
    assert.match(backup.code, /DriveApp/);
    assert.match(backup.code, /Backup \\"weekly\\"/);
  });

  it('returns a three-step setup checklist in both languages', () => {
    const ko = getAppsScriptChecklist('ko');
    const en = getAppsScriptChecklist('en');
    assert.equal(ko.length, 3);
    assert.equal(en.length, 3);
    assert.match(ko[0], /Apps Script/);
    assert.match(en[0], /Extensions → Apps Script/);
    for (const step of [...ko, ...en]) {
      assert.equal(step.endsWith('.'), false, step);
    }
  });
});
