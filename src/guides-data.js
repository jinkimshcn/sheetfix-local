import { SISTER_TOOLS, STORE, sisterFooterLinksHtml } from './lib/store.js';

export const SITE = 'https://jinkimshcn.github.io/sheetfix-local';
export { SISTER_TOOLS, sisterFooterLinksHtml };

export const FREE_PACK = {
  en: STORE.free.en.href,
  ko: STORE.free.ko.href
};

export const PAID_PACK = {
  formula: {
    en: { href: STORE.formula.en.href, price: STORE.formula.en.price },
    ko: { href: STORE.formula.ko.href, price: STORE.formula.ko.price }
  },
  script: {
    en: { href: STORE.script.en.href, price: STORE.script.en.price },
    ko: { href: STORE.script.ko.href, price: STORE.script.ko.price }
  }
};

export const PACK3 = {
  en: { href: STORE.pack3.en.href, price: STORE.pack3.en.price, title: STORE.pack3.en.title },
  ko: { href: STORE.pack3.ko.href, price: STORE.pack3.ko.price, title: STORE.pack3.ko.title }
};

export const BUNDLE = {
  en: {
    href: STORE.bundle.en.href,
    price: STORE.bundle.en.price,
    save: STORE.bundle.en.save,
    compare: STORE.bundle.en.compare,
    title: STORE.bundle.en.title
  },
  ko: {
    href: STORE.bundle.ko.href,
    price: STORE.bundle.ko.price,
    save: STORE.bundle.ko.save,
    compare: STORE.bundle.ko.compare,
    title: STORE.bundle.ko.title
  }
};

export const GUIDES = [
  {
    slug: 'google-sheets-na-error-fix',
    lang: 'en',
    pair: 'kr-sheets-na-error',
    tab: 'formula',
    pack: 'formula',
    title: 'Fix #N/A Error in Google Sheets VLOOKUP & XLOOKUP',
    description: 'Fix Google Sheets and Excel #N/A errors in VLOOKUP and XLOOKUP. See the top 3 causes, copy a before and after formula, and diagnose the lookup locally in SheetFix Local',
    h1: 'Fix #N/A Error in Google Sheets VLOOKUP & XLOOKUP',
    lead: 'A #N/A result usually means the lookup key never matched the source column. The cells can look identical and still fail because of hidden spaces, a text-versus-number mismatch, or a missing key',
    toolLabel: 'Open Formula & QUERY Fixer',
    causesTitle: 'Top 3 root causes',
    causes: [
      {
        title: 'Hidden spaces or CHAR(160) NBSP',
        body: 'Keys copied from the web, PDFs, or another sheet often carry a trailing space or a non-breaking space. TRIM alone leaves CHAR(160) in place, so VLOOKUP and XLOOKUP still return #N/A'
      },
      {
        title: 'Text and number look the same',
        body: 'A lookup value stored as text such as 1042 will not match a numeric 1042. SKUs, zip codes, and IDs imported from CSV often flip type without changing how the cell looks'
      },
      {
        title: 'Missing key, wrong range, or approximate match',
        body: 'The key may be absent from the first column, the range may start on the wrong sheet, or VLOOKUP may be using TRUE approximate match. XLOOKUP also returns #N/A when the lookup array and return array have different lengths'
      }
    ],
    tableTitle: 'Copyable before and after formulas',
    tableHeaders: ['Problem', 'Before', 'After'],
    tableRows: [
      [
        'Hidden space or NBSP',
        '=VLOOKUP(A2,Employees!A:C,2,FALSE)',
        '=IFNA(INDEX(Employees!B:B,MATCH(TRIM(SUBSTITUTE(A2,CHAR(160),"")),INDEX(TRIM(SUBSTITUTE(Employees!A:A,CHAR(160),"")),0),0)),"")'
      ],
      [
        'XLOOKUP with the same cleanup',
        '=XLOOKUP(A2,Employees!A:A,Employees!B:B)',
        '=XLOOKUP(TRIM(SUBSTITUTE(A2,CHAR(160),"")),INDEX(TRIM(SUBSTITUTE(Employees!A:A,CHAR(160),"")),0),Employees!B:B,"")'
      ],
      [
        'Text and number mismatch',
        '=VLOOKUP(A2,Products!A:C,2,FALSE)',
        '=IFNA(XLOOKUP(TEXT(A2,"0"),TEXT(Products!A:A,"0"),Products!B:B),"")'
      ]
    ],
    howtoTitle: 'How to fix the #N/A lookup',
    howto: [
      'Paste the broken VLOOKUP or XLOOKUP into the Formula & QUERY Fixer and leave the error type on Auto-detect or #N/A',
      'Confirm whether the cause is a hidden space, a type mismatch, or a missing key',
      'Copy the cleaned INDEX MATCH or XLOOKUP formula back into Google Sheets or Excel and check one known key'
    ],
    faq: [
      {
        q: 'Why does VLOOKUP return #N/A when the value looks identical',
        a: 'The displayed text can hide a trailing space, CHAR(160), or a text-versus-number mismatch. Clean both the lookup key and the source column, then match again with exact match'
      },
      {
        q: 'Does TRIM remove CHAR(160) non-breaking spaces',
        a: 'TRIM removes regular leading and trailing spaces. CHAR(160) needs SUBSTITUTE before TRIM, which is why a key copied from a web page still fails after TRIM alone'
      },
      {
        q: 'Should I wrap every lookup in IFNA',
        a: 'IFNA is useful after the keys are cleaned, so a truly missing value shows a blank or a label instead of #N/A. It does not repair a dirty key by itself'
      }
    ],
    related: ['google-sheets-xlookup-guide', 'google-sheets-query-parse-error', 'google-sheets-importrange-error-fix']
  },
  {
    slug: 'google-sheets-query-parse-error',
    lang: 'en',
    pair: 'kr-sheets-query-error',
    tab: 'formula',
    pack: 'formula',
    title: 'Fix Google Sheets QUERY Formula Parse Error',
    description: 'Fix Google Sheets QUERY parse errors caused by Col1 references, unquoted strings, date literals, and missing GROUP BY. Copy a corrected QUERY and diagnose it locally',
    h1: 'Fix Google Sheets QUERY Formula Parse Error',
    lead: 'QUERY fails with a parse error when the language inside the quotes does not match how Google Sheets reads a sheet range. Column letters, quotes, dates, and GROUP BY are the usual breakpoints',
    toolLabel: 'Open Formula & QUERY Fixer',
    causesTitle: 'Top 3 root causes',
    causes: [
      {
        title: 'Col1 used on a sheet range',
        body: 'QUERY on an imported or array source can use Col1, Col2, Col3. A normal sheet range such as A1:D must use column letters A, B, C, D. Mixing the two styles produces a parse error'
      },
      {
        title: 'Strings and dates quoted the wrong way',
        body: 'QUERY strings need single quotes inside the double-quoted formula. Dates need the date \'YYYY-MM-DD\' literal. A value such as 2026/1/5 or an unquoted Sales label will not parse'
      },
      {
        title: 'SELECT mixes SUM with a plain column',
        body: 'If SELECT asks for A, SUM(C), every non-aggregated column must appear in GROUP BY. Without GROUP BY, QUERY cannot decide how to collapse the rows'
      }
    ],
    tableTitle: 'Copyable before and after QUERY formulas',
    tableHeaders: ['Problem', 'Before', 'After'],
    tableRows: [
      [
        'Col1 on a sheet range',
        '=QUERY(A1:D,"select Col1, Col3 where Col2 = Sales",1)',
        '=QUERY(A1:D,"select A, C where B = \'Sales\'",1)'
      ],
      [
        'Date literal',
        '=QUERY(A1:D,"select A, D where D >= 2026-01-05",1)',
        '=QUERY(A1:D,"select A, D where D >= date \'2026-01-05\'",1)'
      ],
      [
        'SUM without GROUP BY',
        '=QUERY(A1:D,"select A, SUM(C)",1)',
        '=QUERY(A1:D,"select A, SUM(C) group by A",1)'
      ]
    ],
    howtoTitle: 'How to fix a QUERY parse error',
    howto: [
      'Paste the broken QUERY into the Formula & QUERY Fixer and choose QUERY syntax if Auto-detect misses it',
      'Check column letters, single quotes, date literals, and GROUP BY against the diagnosed cause',
      'Copy the corrected QUERY into Google Sheets and confirm the header row count matches the last argument'
    ],
    faq: [
      {
        q: 'Why does QUERY reject Col1 on my sheet',
        a: 'Col1 syntax belongs to array and some imported sources. A sheet range uses A, B, C column letters, so rewrite Col1 as A and Col2 as B'
      },
      {
        q: 'How should a QUERY date filter be written',
        a: 'Use date \'YYYY-MM-DD\' inside the QUERY string. Mixed dates such as 2026.01.05 often stay text and never compare as dates'
      },
      {
        q: 'When does QUERY need GROUP BY',
        a: 'GROUP BY is required when SELECT includes both an aggregate such as SUM or COUNT and a plain column. Every plain selected column must be listed in GROUP BY'
      }
    ],
    related: ['google-sheets-na-error-fix', 'google-sheets-name-error-fix', 'google-sheets-importrange-error-fix']
  },
  {
    slug: 'excel-csv-utf8-garbled-fix',
    lang: 'en',
    pair: 'kr-csv-utf8-encoding-fix',
    tab: 'encoding',
    pack: 'formula',
    title: 'Fix Garbled UTF-8 Characters in Excel CSV Files',
    description: 'Fix garbled UTF-8 characters in Excel CSV files. Recover Hangul, accents, and other text by detecting CP949, Windows-1252, or Shift-JIS, then save Excel-safe UTF-8 BOM locally',
    h1: 'Fix Garbled UTF-8 Characters in Excel CSV Files',
    lead: 'Garbled CSV text is usually an encoding mismatch, not damaged data. Excel guesses a local code page when the file has no UTF-8 BOM, so the same bytes render as mojibake',
    toolLabel: 'Open Fix Garbled CSV',
    causesTitle: 'Top 3 root causes',
    causes: [
      {
        title: 'Excel opens a BOM-less CSV as ANSI',
        body: 'On Korean Windows, Excel often reads a CSV without a BOM as CP949. UTF-8 Hangul bytes do not match CP949, so names turn into broken characters. Other locales guess Windows-1252 or Shift-JIS'
      },
      {
        title: 'The file was saved in EUC-KR or CP949',
        body: 'A CSV exported from older Excel or a Korean desktop tool may actually be CP949. Opening that file as UTF-8 in a browser, Mac app, or Google Sheets produces a different kind of garbled text'
      },
      {
        title: 'The file was converted twice',
        body: 'Saving a misread file again writes the already-broken characters as new text. At that point the original bytes are gone, so the fix is to recover from the original export, not from the re-saved copy'
      }
    ],
    tableTitle: 'Encoding symptoms and the local fix',
    tableHeaders: ['Symptom', 'Likely cause', 'Fix'],
    tableRows: [
      [
        'Hangul becomes mojibake in Excel',
        'UTF-8 CSV opened as CP949',
        'Detect the source encoding, then download Excel-safe UTF-8 BOM CSV'
      ],
      [
        'Hangul looks broken in Sheets or on Mac',
        'CP949 CSV read as UTF-8',
        'Open the original file as EUC-KR / CP949, then save UTF-8'
      ],
      [
        'Accented names become Â or Ã sequences',
        'UTF-8 CSV opened as Windows-1252',
        'Decode as UTF-8 and re-save with a BOM for Excel'
      ]
    ],
    howtoTitle: 'How to recover garbled CSV text locally',
    howto: [
      'Open the original CSV in Fix Garbled CSV, or load the sample garbled file',
      'Confirm the detected encoding and check that the table preview shows readable names',
      'Download Excel-safe UTF-8 BOM CSV, or copy TSV if you will paste into Google Sheets'
    ],
    faq: [
      {
        q: 'Why does Excel garble a UTF-8 CSV that looks fine in Sheets',
        a: 'Google Sheets reads UTF-8 by default. Excel often falls back to the system ANSI code page unless the file starts with a UTF-8 BOM'
      },
      {
        q: 'What does a UTF-8 BOM do for Excel',
        a: 'The BOM is the EF BB BF byte sequence at the start of the file. Excel uses it as a hint to read the CSV as UTF-8'
      },
      {
        q: 'Can I repair a CSV after Excel already saved the garbled text',
        a: 'If the broken characters were saved as new text, recover from the original export. SheetFix Local can only decode the bytes that are still in the file'
      }
    ],
    related: ['google-sheets-remove-duplicates-csv', 'google-sheets-na-error-fix', 'google-sheets-query-parse-error']
  },
  {
    slug: 'google-sheets-value-ref-error-fix',
    lang: 'en',
    pair: 'kr-sheets-value-ref-error',
    tab: 'formula',
    pack: 'formula',
    title: 'Fix #VALUE!, #REF!, and #DIV/0! Errors in Sheets',
    description: 'Fix Google Sheets and Excel #VALUE!, #REF!, and #DIV/0! errors. See the top 3 causes, copy before and after formulas, and diagnose the broken formula locally',
    h1: 'Fix #VALUE!, #REF!, and #DIV/0! Errors in Sheets',
    lead: '#VALUE!, #REF!, and #DIV/0! point to different breaks: the wrong type, a missing reference, or a zero divisor. Cleaning the formula starts by naming which of those three you actually have',
    toolLabel: 'Open Formula & QUERY Fixer',
    causesTitle: 'Top 3 root causes',
    causes: [
      {
        title: '#VALUE! from text in a math formula',
        body: 'Adding or multiplying a cell that still contains currency marks, units, or a blank-looking space returns #VALUE!. VALUE and SUBSTITUTE can turn "$1,200" back into a number before the math runs'
      },
      {
        title: '#REF! from a deleted column, row, or sheet',
        body: 'A formula keeps pointing at a range that no longer exists after someone deletes a column or renames a sheet. ARRAYFORMULA results can also spill into a blocked cell and surface as #REF!'
      },
      {
        title: '#DIV/0! from a zero or empty divisor',
        body: 'A rate, average, or percent formula divides by a cell that is 0 or blank. Guard the divisor with IF or IFERROR after you confirm the denominator is supposed to be empty'
      }
    ],
    tableTitle: 'Copyable before and after formulas',
    tableHeaders: ['Error', 'Before', 'After'],
    tableRows: [
      [
        '#VALUE!',
        '=A2+B2',
        '=VALUE(SUBSTITUTE(SUBSTITUTE(A2,"$",""),",",""))+VALUE(SUBSTITUTE(SUBSTITUTE(B2,"$",""),",",""))'
      ],
      [
        '#REF!',
        '=VLOOKUP(A2,Sheet2!A:C,4,FALSE)',
        '=VLOOKUP(A2,Sheet2!A:C,3,FALSE)'
      ],
      [
        '#DIV/0!',
        '=C2/B2',
        '=IF(B2=0,"",C2/B2)'
      ]
    ],
    howtoTitle: 'How to fix #VALUE!, #REF!, and #DIV/0!',
    howto: [
      'Paste the broken formula or the error token into the Formula & QUERY Fixer',
      'Read the detected cause and confirm whether the break is type, reference, or divisor',
      'Copy the repaired formula, restore any deleted range, and recheck one sample row'
    ],
    faq: [
      {
        q: 'Why does a currency cell cause #VALUE!',
        a: 'Sheets stores "$1,200" as text unless the cell is a true number. Math on that text returns #VALUE! until VALUE and SUBSTITUTE strip the symbol and thousands separator'
      },
      {
        q: 'How do I repair a #REF! after deleting a column',
        a: 'Undo the delete if you can. Otherwise rewrite the formula against the columns that still exist, and check that VLOOKUP column indexes still sit inside the range'
      },
      {
        q: 'Should #DIV/0! always be hidden with IFERROR',
        a: 'IFERROR hides every error, including a real formula bug. Prefer IF on the divisor so a zero or blank denominator stays intentional and other errors still show'
      }
    ],
    related: ['google-sheets-ref-error-fix', 'google-sheets-value-error-fix', 'google-sheets-div0-error-fix']
  },
  {
    slug: 'google-sheets-remove-duplicates-csv',
    lang: 'en',
    pair: 'kr-csv-duplicate-cleaner',
    tab: 'cleaner',
    pack: 'formula',
    title: 'Clean Duplicate Rows & Blank Lines in CSV Locally',
    description: 'Remove duplicate rows and blank lines from a CSV without uploading the file. Trim hidden spaces, drop exact duplicates, and download a cleaned UTF-8 BOM CSV locally',
    h1: 'Clean Duplicate Rows & Blank Lines in CSV Locally',
    lead: 'Duplicate rows and blank lines usually come from exports, copy-paste, or trailing spaces that make two identical records look different. Clean the file on this device before it goes back into Sheets or Excel',
    toolLabel: 'Open Sheet & CSV Cleaner',
    causesTitle: 'Top 3 root causes',
    causes: [
      {
        title: 'The same export was appended twice',
        body: 'Weekly CRM or form dumps often get pasted under last week\'s rows. Exact duplicate rows then inflate counts, QUERY totals, and mail-merge lists'
      },
      {
        title: 'Blank lines from Excel or a text editor',
        body: 'Saving or copying a sheet can leave empty rows between records. Those blanks break charts, ARRAYFORMULA ranges, and CSV imports that expect one record per line'
      },
      {
        title: 'Trailing spaces hide a duplicate',
        body: 'Two rows can look identical while one key ends with a space or CHAR(160). Deduping before trim leaves both rows in place, so trim first and then drop exact duplicates'
      }
    ],
    tableTitle: 'Before and after cleaning',
    tableHeaders: ['Before', 'What changed', 'After'],
    tableRows: [
      [
        'Kim, Sales<space>',
        'Trim hidden trailing space',
        'Kim, Sales'
      ],
      [
        'Kim, Sales / Kim, Sales',
        'Drop the exact duplicate row',
        'Kim, Sales'
      ],
      [
        'A blank line between records',
        'Remove the empty row',
        'The next real record moves up'
      ]
    ],
    howtoTitle: 'How to clean duplicates and blank lines locally',
    howto: [
      'Paste the CSV or sheet table into the Sheet & CSV Cleaner, or drop the file',
      'Leave trim, blank-row removal, and exact dedupe turned on, then check the removed-row counts',
      'Copy TSV for Google Sheets or download Excel-safe UTF-8 BOM CSV'
    ],
    faq: [
      {
        q: 'Does the cleaner upload my CSV to a server',
        a: 'The Sheet & CSV Cleaner reads the pasted table or file in the browser. There is no upload, account, or external API'
      },
      {
        q: 'Why did duplicate rows survive the first pass',
        a: 'A trailing space or CHAR(160) makes two rows different. Trim hidden whitespace first, then remove exact duplicate rows'
      },
      {
        q: 'Will blank-line removal delete a row that has one filled cell',
        a: 'A blank row means every cell is empty after trim. A row with any remaining value stays in the cleaned table'
      }
    ],
    related: ['excel-csv-utf8-garbled-fix', 'google-sheets-na-error-fix', 'google-sheets-query-parse-error']
  },
  {
    slug: 'google-sheets-apps-script-email-alert',
    lang: 'en',
    pair: 'kr-apps-script-auto-email',
    tab: 'apps-script',
    pack: 'script',
    title: 'Free Google Sheets Apps Script Email & Slack Alerts',
    description: 'Build free Google Sheets Apps Script email and Slack alerts with zero subscription cost. Generate escaped V8 code locally, then copy or download a .gs file',
    h1: 'Free Google Sheets Apps Script Email & Slack Alerts',
    lead: 'You can send a form alert or a Slack webhook from Google Sheets without a paid add-on. Generate the Apps Script locally, paste it into the bound project, and install the trigger yourself',
    toolLabel: 'Open Apps Script Generator',
    causesTitle: 'Top 3 setup mistakes',
    causes: [
      {
        title: 'The script is saved but no trigger is installed',
        body: 'onFormSubmit and onEdit only run after you add an installable trigger. Pasting the code into the editor is not enough for a form email or a status webhook'
      },
      {
        title: 'The webhook URL is hard-coded in the file',
        body: 'A Slack or Discord URL inside the script is easy to leak when the sheet is shared. Store the URL in Script Properties and read it by key at runtime'
      },
      {
        title: 'MailApp quota or a missing authorization step',
        body: 'The first run must be authorized by the sheet owner. Consumer Gmail accounts also have a daily MailApp quota, so a noisy trigger can stop sending until the next day'
      }
    ],
    tableTitle: 'Before and after Apps Script setup',
    tableHeaders: ['Step', 'Fragile setup', 'Safer setup'],
    tableRows: [
      [
        'Alert destination',
        'Webhook URL pasted into the .gs file',
        'PropertiesService.getScriptProperties().getProperty(\'SLACK_WEBHOOK\')'
      ],
      [
        'When it runs',
        'Only a manual Run from the editor',
        'Installable trigger on form submit or edit'
      ],
      [
        'Sheet values in code',
        'Unescaped quotes in a sheet name',
        'Generator-escaped strings such as \'Ops \\"Night\\" board\''
      ]
    ],
    howtoTitle: 'How to generate a free email or Slack alert',
    howto: [
      'Open the Apps Script Generator and pick Google Form Instant Email Alert or Row Status Change Slack webhook',
      'Fill the sheet name, recipient, status column, and property key, then copy the generated code',
      'Paste the code into Extensions → Apps Script, store any webhook in Script Properties, and add the installable trigger'
    ],
    faq: [
      {
        q: 'Do I need a paid add-on to email from Google Sheets',
        a: 'Apps Script MailApp or GmailApp can send the alert from the bound project. SheetFix Local only generates the code in the browser and never sends the email itself'
      },
      {
        q: 'Where should a Slack webhook URL live',
        a: 'Store it in Script Properties under a key such as SLACK_WEBHOOK. The generated script reads that key and keeps the raw URL out of the shared sheet file'
      },
      {
        q: 'Why did the form email script never fire',
        a: 'Install an onFormSubmit trigger after you authorize the script. A saved function does not run on form submit until that trigger exists'
      }
    ],
    related: ['google-sheets-query-parse-error', 'google-sheets-na-error-fix', 'google-sheets-remove-duplicates-csv']
  },
  {
    slug: 'kr-sheets-na-error',
    lang: 'ko',
    pair: 'google-sheets-na-error-fix',
    tab: 'formula',
    pack: 'formula',
    title: '구글시트·엑셀 #N/A VLOOKUP 오류 10초 해결 가이드',
    description: '구글시트와 엑셀 VLOOKUP·XLOOKUP #N/A 오류의 대표 원인 3가지와 복사 가능한 수정 수식을 정리했습니다. SheetFix Local에서 조회 키를 로컬로 진단합니다',
    h1: '구글시트·엑셀 #N/A VLOOKUP 오류 10초 해결 가이드',
    lead: '#N/A는 조회 키가 원본 열과 맞지 않을 때 납니다. 화면에는 같아 보여도 숨은 공백, 텍스트와 숫자 형식 차이, 없는 키 때문에 실패하는 경우가 많습니다',
    toolLabel: '수식·QUERY 오류 진단기 열기',
    causesTitle: '대표 원인 3가지',
    causes: [
      {
        title: '숨은 공백 또는 CHAR(160) NBSP',
        body: '웹, PDF, 다른 시트에서 복사한 키에는 끝 공백이나 줄바꿈 없는 공백이 붙는 경우가 많습니다. TRIM만으로는 CHAR(160)이 남아 VLOOKUP과 XLOOKUP이 계속 #N/A를 반환합니다'
      },
      {
        title: '텍스트와 숫자가 같아 보이는 경우',
        body: '텍스트 1042와 숫자 1042는 조회에서 서로 다른 값입니다. CSV에서 가져온 SKU, 우편번호, 사번은 화면은 그대로인데 형식만 바뀌는 일이 흔합니다'
      },
      {
        title: '없는 키, 잘못된 범위, 유사 일치',
        body: '키가 첫 열에 없거나 범위가 다른 시트를 가리키거나 VLOOKUP이 TRUE 유사 일치를 쓰면 #N/A가 납니다. XLOOKUP은 조회 배열과 반환 배열 길이가 달라도 실패합니다'
      }
    ],
    tableTitle: '복사 가능한 수정 전후 수식',
    tableHeaders: ['문제', '수정 전', '수정 후'],
    tableRows: [
      [
        '숨은 공백 또는 NBSP',
        '=VLOOKUP(A2,Employees!A:C,2,FALSE)',
        '=IFNA(INDEX(Employees!B:B,MATCH(TRIM(SUBSTITUTE(A2,CHAR(160),"")),INDEX(TRIM(SUBSTITUTE(Employees!A:A,CHAR(160),"")),0),0)),"")'
      ],
      [
        '같은 정리를 적용한 XLOOKUP',
        '=XLOOKUP(A2,Employees!A:A,Employees!B:B)',
        '=XLOOKUP(TRIM(SUBSTITUTE(A2,CHAR(160),"")),INDEX(TRIM(SUBSTITUTE(Employees!A:A,CHAR(160),"")),0),Employees!B:B,"")'
      ],
      [
        '텍스트와 숫자 불일치',
        '=VLOOKUP(A2,Products!A:C,2,FALSE)',
        '=IFNA(XLOOKUP(TEXT(A2,"0"),TEXT(Products!A:A,"0"),Products!B:B),"")'
      ]
    ],
    howtoTitle: '#N/A 조회 오류를 고치는 순서',
    howto: [
      '깨진 VLOOKUP 또는 XLOOKUP을 수식·QUERY 오류 진단기에 붙여 넣고 오류 유형을 자동 감지 또는 #N/A로 둡니다',
      '원인이 숨은 공백인지, 형식 차이인지, 없는 키인지 확인합니다',
      '정리된 INDEX MATCH 또는 XLOOKUP 수식을 구글시트나 엑셀에 붙여 넣고 알고 있는 키 하나로 결과를 확인합니다'
    ],
    faq: [
      {
        q: '값이 같아 보이는데 VLOOKUP이 #N/A를 내는 이유는 무엇인가요',
        a: '화면 글자 뒤에 공백, CHAR(160), 텍스트와 숫자 형식 차이가 숨어 있을 수 있습니다. 조회 키와 원본 열을 같이 정리한 뒤 정확히 일치로 다시 찾으세요'
      },
      {
        q: 'TRIM만으로 CHAR(160)이 지워지나요',
        a: 'TRIM은 일반 앞뒤 공백만 지웁니다. CHAR(160)은 SUBSTITUTE로 먼저 바꿔야 해서, 웹에서 복사한 키는 TRIM 뒤에도 실패할 수 있습니다'
      },
      {
        q: '모든 조회를 IFNA로 감싸면 해결되나요',
        a: 'IFNA는 키를 정리한 뒤 정말 없는 값을 빈칸으로 보여 줄 때 유용합니다. 더러운 키 자체를 고쳐 주지는 않습니다'
      }
    ],
    related: ['google-sheets-xlookup-guide-kr', 'kr-sheets-query-error', 'google-sheets-importrange-error-fix-kr']
  },
  {
    slug: 'kr-sheets-query-error',
    lang: 'ko',
    pair: 'google-sheets-query-parse-error',
    tab: 'formula',
    pack: 'formula',
    title: '구글시트 QUERY 함수 구문 오류 해결 가이드',
    description: '구글시트 QUERY 구문 오류의 대표 원인인 Col1 참조, 따옴표, 날짜 리터럴, GROUP BY 누락을 정리했습니다. 고친 QUERY를 복사하고 로컬에서 진단합니다',
    h1: '구글시트 QUERY 함수 구문 오류 해결 가이드',
    lead: 'QUERY 구문 오류는 따옴표 안의 문장이 시트 범위를 읽는 방식과 다를 때 납니다. 열 문자, 따옴표, 날짜, GROUP BY가 가장 자주 깨지는 지점입니다',
    toolLabel: '수식·QUERY 오류 진단기 열기',
    causesTitle: '대표 원인 3가지',
    causes: [
      {
        title: '시트 범위에 Col1을 쓴 경우',
        body: '배열이나 일부 가져온 데이터는 Col1, Col2, Col3을 쓸 수 있습니다. A1:D 같은 일반 시트 범위는 A, B, C, D 열 문자를 써야 하며, 두 방식을 섞으면 구문 오류가 납니다'
      },
      {
        title: '문자열과 날짜 따옴표가 잘못된 경우',
        body: 'QUERY 문자열은 수식의 큰따옴표 안에서 작은따옴표로 감싸야 합니다. 날짜는 date \'YYYY-MM-DD\' 리터럴이 필요하고, 2026/1/5나 따옴표 없는 영업 값은 파싱되지 않습니다'
      },
      {
        title: 'SUM과 일반 열을 GROUP BY 없이 함께 쓴 경우',
        body: 'SELECT에 A, SUM(C)가 있으면 집계하지 않은 열은 모두 GROUP BY에 있어야 합니다. GROUP BY가 없으면 QUERY가 행을 어떻게 묶을지 결정하지 못합니다'
      }
    ],
    tableTitle: '복사 가능한 QUERY 수정 전후',
    tableHeaders: ['문제', '수정 전', '수정 후'],
    tableRows: [
      [
        '시트 범위의 Col1',
        '=QUERY(A1:D,"select Col1, Col3 where Col2 = 영업",1)',
        '=QUERY(A1:D,"select A, C where B = \'영업\'",1)'
      ],
      [
        '날짜 리터럴',
        '=QUERY(A1:D,"select A, D where D >= 2026-01-05",1)',
        '=QUERY(A1:D,"select A, D where D >= date \'2026-01-05\'",1)'
      ],
      [
        'GROUP BY 없는 SUM',
        '=QUERY(A1:D,"select A, SUM(C)",1)',
        '=QUERY(A1:D,"select A, SUM(C) group by A",1)'
      ]
    ],
    howtoTitle: 'QUERY 구문 오류를 고치는 순서',
    howto: [
      '깨진 QUERY를 수식·QUERY 오류 진단기에 붙여 넣고, 자동 감지가 놓치면 QUERY 문법을 고릅니다',
      '열 문자, 작은따옴표, 날짜 리터럴, GROUP BY를 진단된 원인과 맞춰 확인합니다',
      '고친 QUERY를 구글시트에 붙여 넣고 마지막 인자의 헤더 행 수가 맞는지 확인합니다'
    ],
    faq: [
      {
        q: '시트에서 QUERY가 Col1을 거부하는 이유는 무엇인가요',
        a: 'Col1 문법은 배열과 일부 가져온 원본에 해당합니다. 시트 범위는 A, B, C 열 문자를 쓰므로 Col1은 A, Col2는 B로 바꾸세요'
      },
      {
        q: 'QUERY 날짜 조건은 어떻게 쓰나요',
        a: 'QUERY 문자열 안에 date \'YYYY-MM-DD\'를 씁니다. 2026.01.05처럼 표기가 섞이면 값이 텍스트로 남아 날짜 비교가 되지 않는 경우가 많습니다'
      },
      {
        q: 'QUERY에 GROUP BY가 필요한 때는 언제인가요',
        a: 'SELECT에 SUM, COUNT 같은 집계와 일반 열이 함께 있으면 GROUP BY가 필요합니다. 집계하지 않은 선택 열은 모두 GROUP BY에 넣어야 합니다'
      }
    ],
    related: ['kr-sheets-na-error', 'google-sheets-name-error-fix-kr', 'google-sheets-importrange-error-fix-kr']
  },
  {
    slug: 'kr-csv-utf8-encoding-fix',
    lang: 'ko',
    pair: 'excel-csv-utf8-garbled-fix',
    tab: 'encoding',
    pack: 'formula',
    title: '엑셀 CSV 한글 깨짐(UTF-8 BOM / EUC-KR) 무료 해결',
    description: '엑셀 CSV 한글 깨짐을 UTF-8 BOM과 EUC-KR·CP949 감지로 로컬에서 복구합니다. 파일을 서버에 올리지 않고 Excel용 UTF-8 BOM CSV로 저장합니다',
    h1: '엑셀 CSV 한글 깨짐(UTF-8 BOM / EUC-KR) 무료 해결',
    lead: 'CSV 한글이 깨져 보이면 데이터가 손상됐다기보다 인코딩을 잘못 읽은 경우가 많습니다. BOM이 없으면 Excel이 지역 코드 페이지를 가정해 같은 바이트를 다른 글자로 보여 줍니다',
    toolLabel: 'CSV 한글·문자 깨짐 복구 열기',
    causesTitle: '대표 원인 3가지',
    causes: [
      {
        title: 'BOM 없는 CSV를 Excel이 ANSI로 연 경우',
        body: '한국어 Windows의 Excel은 BOM이 없는 CSV를 CP949로 읽는 경우가 많습니다. UTF-8 한글 바이트는 CP949와 맞지 않아 이름이 깨집니다. 다른 지역에서는 Windows-1252나 Shift-JIS로 잘못 읽습니다'
      },
      {
        title: '파일 자체가 EUC-KR 또는 CP949인 경우',
        body: '예전 Excel이나 국내 업무 도구가 저장한 CSV는 실제로 CP949일 수 있습니다. 이 파일을 브라우저, Mac, 구글시트가 UTF-8로 열면 또 다른 형태의 깨진 글자가 나옵니다'
      },
      {
        title: '깨진 파일을 다시 저장한 경우',
        body: '잘못 읽은 글자를 그대로 다시 저장하면 깨진 문자가 새 텍스트가 됩니다. 이때는 다시 저장한 사본이 아니라 원본 내보내기 파일에서 복구해야 합니다'
      }
    ],
    tableTitle: '증상과 로컬 해결',
    tableHeaders: ['증상', '가능한 원인', '해결'],
    tableRows: [
      [
        'Excel에서 한글이 깨짐',
        'UTF-8 CSV를 CP949로 염',
        '원본 인코딩을 확인한 뒤 Excel용 UTF-8 BOM CSV로 저장'
      ],
      [
        'Sheets나 Mac에서 한글이 깨짐',
        'CP949 CSV를 UTF-8로 읽음',
        '원본을 EUC-KR / CP949로 연 뒤 UTF-8로 저장'
      ],
      [
        '영문 이름이 Â, Ã처럼 보임',
        'UTF-8 CSV를 Windows-1252로 염',
        'UTF-8로 다시 읽고 Excel용 BOM을 붙여 저장'
      ]
    ],
    howtoTitle: '깨진 CSV를 로컬에서 복구하는 순서',
    howto: [
      '원본 CSV를 CSV 한글·문자 깨짐 복구 탭에서 열거나 깨진 한글 샘플을 불러옵니다',
      '감지된 인코딩을 확인하고 표 미리보기에 이름이 읽히는지 봅니다',
      'Excel용 UTF-8 BOM CSV를 받거나, 구글시트에 붙일 때는 시트용 TSV를 복사합니다'
    ],
    faq: [
      {
        q: 'Sheets에서는 보이는데 Excel에서만 한글이 깨지는 이유는 무엇인가요',
        a: '구글시트는 UTF-8을 기본으로 읽습니다. Excel은 파일 앞에 UTF-8 BOM이 없으면 시스템 ANSI 코드 페이지로 여는 경우가 많습니다'
      },
      {
        q: 'UTF-8 BOM은 Excel에서 무엇을 하나요',
        a: 'BOM은 파일 맨 앞의 EF BB BF 바이트입니다. Excel은 이 표시를 보고 CSV를 UTF-8로 읽습니다'
      },
      {
        q: 'Excel이 깨진 글자를 이미 저장했다면 복구할 수 있나요',
        a: '깨진 문자가 새 텍스트로 저장됐다면 원본 내보내기 파일에서 다시 복구해야 합니다. SheetFix Local은 파일에 남아 있는 바이트만 해석합니다'
      }
    ],
    related: ['kr-csv-duplicate-cleaner', 'kr-sheets-na-error', 'kr-sheets-query-error']
  },
  {
    slug: 'kr-sheets-value-ref-error',
    lang: 'ko',
    pair: 'google-sheets-value-ref-error-fix',
    tab: 'formula',
    pack: 'formula',
    title: '구글시트 #VALUE!·#REF!·#DIV/0! 오류 해결 가이드',
    description: '구글시트와 엑셀 #VALUE!, #REF!, #DIV/0! 오류의 대표 원인 3가지와 복사 가능한 수정 수식을 정리했습니다. 깨진 수식을 브라우저에서 로컬로 진단합니다',
    h1: '구글시트 #VALUE!·#REF!·#DIV/0! 오류 해결 가이드',
    lead: '#VALUE!, #REF!, #DIV/0!는 각각 형식, 참조, 0으로 나누기 문제입니다. 수식을 고치려면 먼저 셋 중 어떤 오류인지부터 가려야 합니다',
    toolLabel: '수식·QUERY 오류 진단기 열기',
    causesTitle: '대표 원인 3가지',
    causes: [
      {
        title: '텍스트가 계산에 들어가 #VALUE!가 난 경우',
        body: '통화 기호, 단위, 빈칸처럼 보이는 공백이 남은 칸을 더하거나 곱하면 #VALUE!가 납니다. VALUE와 SUBSTITUTE로 "$1,200"을 숫자로 되돌린 뒤 계산해야 합니다'
      },
      {
        title: '열, 행, 시트가 사라져 #REF!가 난 경우',
        body: '누군가 열을 지우거나 시트 이름을 바꾸면 수식은 없어진 범위를 계속 가리킵니다. ARRAYFORMULA 결과가 막힌 칸으로 펼쳐져도 #REF!가 날 수 있습니다'
      },
      {
        title: '나누는 값이 0이거나 비어 #DIV/0!가 난 경우',
        body: '비율, 평균, 퍼센트 수식이 0 또는 빈 칸으로 나눕니다. 분모가 비어 있어도 되는 값인지 확인한 뒤 IF나 IFERROR로 보호합니다'
      }
    ],
    tableTitle: '복사 가능한 수정 전후 수식',
    tableHeaders: ['오류', '수정 전', '수정 후'],
    tableRows: [
      [
        '#VALUE!',
        '=A2+B2',
        '=VALUE(SUBSTITUTE(SUBSTITUTE(A2,"$",""),",",""))+VALUE(SUBSTITUTE(SUBSTITUTE(B2,"$",""),",",""))'
      ],
      [
        '#REF!',
        '=VLOOKUP(A2,Sheet2!A:C,4,FALSE)',
        '=VLOOKUP(A2,Sheet2!A:C,3,FALSE)'
      ],
      [
        '#DIV/0!',
        '=C2/B2',
        '=IF(B2=0,"",C2/B2)'
      ]
    ],
    howtoTitle: '#VALUE!, #REF!, #DIV/0!를 고치는 순서',
    howto: [
      '깨진 수식이나 오류 표시를 수식·QUERY 오류 진단기에 붙여 넣습니다',
      '감지된 원인을 읽고 형식, 참조, 나누는 값 중 어디가 깨졌는지 확인합니다',
      '고친 수식을 복사하고, 삭제된 범위가 있으면 되돌린 뒤 샘플 행 하나를 다시 확인합니다'
    ],
    faq: [
      {
        q: '통화 칸이 #VALUE!를 내는 이유는 무엇인가요',
        a: '"$1,200"은 진짜 숫자가 아니면 텍스트로 저장됩니다. VALUE와 SUBSTITUTE로 기호와 천 단위 쉼표를 지우기 전에는 계산이 #VALUE!가 됩니다'
      },
      {
        q: '열을 지운 뒤 난 #REF!는 어떻게 고치나요',
        a: '가능하면 삭제를 취소하세요. 아니면 남아 있는 열에 맞춰 수식을 다시 쓰고, VLOOKUP 열 번호가 범위 안에 있는지 확인합니다'
      },
      {
        q: '#DIV/0!는 항상 IFERROR로 숨기면 되나요',
        a: 'IFERROR는 진짜 수식 버그까지 가립니다. 분모가 0이거나 빈 경우만 IF로 처리하면 다른 오류는 그대로 보입니다'
      }
    ],
    related: ['google-sheets-ref-error-fix-kr', 'google-sheets-value-error-fix-kr', 'google-sheets-div0-error-fix-kr']
  },
  {
    slug: 'kr-csv-duplicate-cleaner',
    lang: 'ko',
    pair: 'google-sheets-remove-duplicates-csv',
    tab: 'cleaner',
    pack: 'formula',
    title: 'CSV 중복 행·빈 줄 서버 업로드 없이 로컬 정리',
    description: 'CSV 중복 행과 빈 줄을 서버에 올리지 않고 브라우저에서 정리합니다. 숨은 공백을 지우고 완전히 같은 행을 제거한 뒤 UTF-8 BOM CSV로 저장합니다',
    h1: 'CSV 중복 행·빈 줄 서버 업로드 없이 로컬 정리',
    lead: '중복 행과 빈 줄은 내보내기, 복사 붙여넣기, 끝 공백 때문에 같은 기록이 달라 보일 때 생깁니다. 시트나 엑셀로 되돌리기 전에 이 기기에서 파일을 정리하세요',
    toolLabel: '시트·CSV 클리너 열기',
    causesTitle: '대표 원인 3가지',
    causes: [
      {
        title: '같은 내보내기를 두 번 붙인 경우',
        body: '주간 CRM이나 설문 결과를 지난주 행 아래에 다시 붙이면 완전히 같은 행이 쌓입니다. 그러면 건수, QUERY 합계, 메일 머지 목록이 부풀어 오릅니다'
      },
      {
        title: 'Excel이나 편집기가 남긴 빈 줄',
        body: '시트를 저장하거나 복사하면 기록 사이에 빈 행이 남을 수 있습니다. 빈 줄은 차트, ARRAYFORMULA 범위, 한 줄에 한 기록을 기대하는 CSV 가져오기를 깨뜨립니다'
      },
      {
        title: '끝 공백이 중복을 숨긴 경우',
        body: '두 행이 같아 보여도 한쪽 키 끝에 공백이나 CHAR(160)이 있으면 다른 행으로 남습니다. 공백을 먼저 정리한 뒤 완전히 같은 행을 지워야 합니다'
      }
    ],
    tableTitle: '정리 전후',
    tableHeaders: ['정리 전', '바뀐 점', '정리 후'],
    tableRows: [
      [
        '김하늘, 영업<끝 공백>',
        '숨은 끝 공백 제거',
        '김하늘, 영업'
      ],
      [
        '김하늘, 영업 / 김하늘, 영업',
        '완전히 같은 행 제거',
        '김하늘, 영업'
      ],
      [
        '기록 사이의 빈 줄',
        '빈 행 제거',
        '다음 실제 기록이 위로 올라옴'
      ]
    ],
    howtoTitle: '중복과 빈 줄을 로컬에서 정리하는 순서',
    howto: [
      'CSV나 시트 표를 시트·CSV 클리너에 붙여 넣거나 파일을 놓습니다',
      '공백 정리, 빈 행 제거, 완전 중복 제거를 켠 뒤 제거된 행 수를 확인합니다',
      '구글시트용이면 TSV를 복사하고, Excel용이면 UTF-8 BOM CSV를 받습니다'
    ],
    faq: [
      {
        q: '클리너가 CSV를 서버로 올리나요',
        a: '시트·CSV 클리너는 붙여 넣은 표나 파일을 브라우저에서만 읽습니다. 업로드, 계정, 외부 API가 없습니다'
      },
      {
        q: '첫 정리 뒤에도 중복 행이 남는 이유는 무엇인가요',
        a: '끝 공백이나 CHAR(160)이 있으면 두 행이 서로 다른 값이 됩니다. 숨은 공백을 먼저 지운 뒤 완전히 같은 행을 제거하세요'
      },
      {
        q: '빈 줄 제거가 값이 하나라도 있는 행을 지우나요',
        a: '빈 행은 공백 정리 뒤 모든 칸이 비어 있는 행입니다. 값이 하나라도 남아 있으면 정리된 표에 그대로 둡니다'
      }
    ],
    related: ['kr-csv-utf8-encoding-fix', 'kr-sheets-na-error', 'kr-sheets-query-error']
  },
  {
    slug: 'kr-apps-script-auto-email',
    lang: 'ko',
    pair: 'google-sheets-apps-script-email-alert',
    tab: 'apps-script',
    pack: 'script',
    title: '구독료 0원 구글시트 Apps Script 이메일·웹훅 자동화',
    description: '구독료 없이 구글시트 Apps Script로 이메일과 슬랙 웹훅 알림을 만듭니다. 이스케이프된 V8 코드를 로컬에서 생성하고 복사하거나 .gs 파일로 받습니다',
    h1: '구독료 0원 구글시트 Apps Script 이메일·웹훅 자동화',
    lead: '유료 애드온 없이 구글시트에서 설문 알림이나 슬랙 웹훅을 보낼 수 있습니다. Apps Script를 로컬에서 생성한 뒤 연결된 프로젝트에 붙여 넣고 트리거를 직접 설치하면 됩니다',
    toolLabel: 'Apps Script 코드 생성기 열기',
    causesTitle: '자주 막히는 설정 3가지',
    causes: [
      {
        title: '코드만 저장하고 트리거를 설치하지 않은 경우',
        body: 'onFormSubmit과 onEdit는 설치형 트리거를 추가한 뒤에만 실행됩니다. 편집기에 코드를 붙여 넣는 것만으로는 설문 메일이나 상태 웹훅이 동작하지 않습니다'
      },
      {
        title: '웹훅 URL을 파일에 직접 적은 경우',
        body: '슬랙이나 디스코드 URL을 스크립트에 넣으면 시트를 공유할 때 새기 쉽습니다. URL은 스크립트 속성에 저장하고 실행 때 키로 읽어야 합니다'
      },
      {
        title: 'MailApp 한도 또는 권한 승인을 건너뛴 경우',
        body: '첫 실행은 시트 소유자가 권한을 승인해야 합니다. 개인 Gmail 계정은 MailApp 하루 한도가 있어, 트리거가 너무 자주 돌면 다음 날까지 발송이 멈출 수 있습니다'
      }
    ],
    tableTitle: 'Apps Script 설정 전후',
    tableHeaders: ['단계', '불안정한 설정', '더 안전한 설정'],
    tableRows: [
      [
        '알림 대상',
        '.gs 파일에 웹훅 URL을 직접 붙여 넣음',
        'PropertiesService.getScriptProperties().getProperty(\'SLACK_WEBHOOK\')'
      ],
      [
        '실행 시점',
        '편집기에서 수동 실행만 함',
        '설문 제출 또는 수정 설치형 트리거'
      ],
      [
        '코드 속 시트 값',
        '시트 이름의 따옴표를 이스케이프하지 않음',
        '\'Ops \\"Night\\" board\'처럼 생성기가 이스케이프한 문자열'
      ]
    ],
    howtoTitle: '무료 이메일·슬랙 알림을 만드는 순서',
    howto: [
      'Apps Script 코드 생성기에서 구글폼 즉시 이메일 알림 또는 행 상태 변경 슬랙 웹훅을 고릅니다',
      '시트 이름, 받는 사람, 상태 열, 속성 키를 넣고 생성된 코드를 복사합니다',
      '확장 프로그램 → Apps Script에 붙여 넣고, 웹훅은 스크립트 속성에 저장한 뒤 설치형 트리거를 추가합니다'
    ],
    faq: [
      {
        q: '구글시트에서 메일을 보내려면 유료 애드온이 필요한가요',
        a: '연결된 프로젝트의 Apps Script MailApp 또는 GmailApp으로 알림을 보낼 수 있습니다. SheetFix Local은 브라우저에서 코드만 만들며 메일을 직접 보내지는 않습니다'
      },
      {
        q: '슬랙 웹훅 URL은 어디에 두어야 하나요',
        a: 'SLACK_WEBHOOK 같은 키로 스크립트 속성에 저장하세요. 생성된 스크립트는 그 키를 읽고, 공유 시트 파일에는 원문 URL을 남기지 않습니다'
      },
      {
        q: '설문 메일 스크립트가 실행되지 않는 이유는 무엇인가요',
        a: '스크립트 권한을 승인한 뒤 onFormSubmit 트리거를 설치하세요. 함수만 저장해서는 설문 제출 때 실행되지 않습니다'
      }
    ],
    related: ['kr-sheets-query-error', 'kr-sheets-na-error', 'kr-csv-duplicate-cleaner']
  },
  {
    slug: 'google-sheets-ref-error-fix',
    lang: 'en',
    pair: 'google-sheets-ref-error-fix-kr',
    tab: 'formula',
    pack: 'formula',
    title: 'Fix #REF! Error in Google Sheets Formulas',
    description: 'Fix Google Sheets and Excel #REF! errors from deleted columns, renamed sheets, broken VLOOKUP indexes, and blocked ARRAYFORMULA spills. Copy a repaired formula and diagnose it locally',
    h1: 'Fix #REF! Error in Google Sheets Formulas',
    lead: 'A #REF! result means the formula still points at a cell, range, or sheet that no longer exists. The break usually appears after a delete, a rename, or a spill that cannot land',
    toolLabel: 'Open Formula & QUERY Fixer',
    causesTitle: 'Top 3 root causes',
    causes: [
      {
        title: 'A column, row, or sheet was deleted',
        body: 'VLOOKUP, INDEX, and plain cell references keep the old address after someone deletes the source column or sheet. Sheets then rewrites the missing piece as #REF! inside the formula'
      },
      {
        title: 'The lookup index sits outside the range',
        body: 'VLOOKUP returns #REF! when the column index is larger than the width of the range. A range of A:C only has columns 1, 2, and 3, so index 4 is already past the last column'
      },
      {
        title: 'ARRAYFORMULA cannot spill into a blocked cell',
        body: 'An ARRAYFORMULA or FILTER result needs empty cells below or to the right. A leftover value, a merged cell, or a protected range in the spill path surfaces as #REF!'
      }
    ],
    tableTitle: 'Copyable before and after formulas',
    tableHeaders: ['Problem', 'Before', 'After'],
    tableRows: [
      [
        'Deleted lookup range',
        '=VLOOKUP(A2,#REF!,2,FALSE)',
        '=IFNA(VLOOKUP(A2,Employees!A:C,2,FALSE),"")'
      ],
      [
        'Index past the last column',
        '=VLOOKUP(A2,Sheet2!A:C,4,FALSE)',
        '=VLOOKUP(A2,Sheet2!A:C,3,FALSE)'
      ],
      [
        'ARRAYFORMULA spill blocked',
        '=ARRAYFORMULA(A2:A*B2:B)',
        '=ARRAYFORMULA(IF(A2:A="","",A2:A*B2:B))'
      ]
    ],
    howtoTitle: 'How to fix a #REF! formula',
    howto: [
      'Paste the broken formula or the #REF! token into the Formula & QUERY Fixer and leave the error type on Auto-detect or #REF!',
      'Find the deleted sheet, column, or spill blocker, then restore the range or rewrite the formula against columns that still exist',
      'Copy the repaired formula back into Google Sheets or Excel and confirm one sample row no longer shows #REF!'
    ],
    faq: [
      {
        q: 'Why did a working formula turn into #REF! overnight',
        a: 'Someone deleted or moved the referenced column, row, or sheet. Undo the delete if you can, or point the formula at the range that still holds the data'
      },
      {
        q: 'Does VLOOKUP return #REF! or #N/A for a bad column index',
        a: 'An index larger than the range width returns #REF!. A missing lookup key returns #N/A. Check the index against the last column in the range first'
      },
      {
        q: 'Should I hide every #REF! with IFERROR',
        a: 'IFERROR hides a deleted range and a real formula bug the same way. Restore the reference first, then use IFERROR only for a missing optional lookup'
      }
    ],
    related: ['google-sheets-value-ref-error-fix', 'google-sheets-value-error-fix', 'google-sheets-importrange-error-fix']
  },
  {
    slug: 'google-sheets-value-error-fix',
    lang: 'en',
    pair: 'google-sheets-value-error-fix-kr',
    tab: 'formula',
    pack: 'formula',
    title: 'Fix #VALUE! Error in Google Sheets Math Formulas',
    description: 'Fix Google Sheets and Excel #VALUE! errors from currency text, units, dates stored as text, and mismatched array sizes. Copy a cleaned formula and diagnose it locally',
    h1: 'Fix #VALUE! Error in Google Sheets Math Formulas',
    lead: 'A #VALUE! result means the formula received the wrong type of value. The cell can look numeric and still be text because of a currency mark, a unit, or a date that never parsed',
    toolLabel: 'Open Formula & QUERY Fixer',
    causesTitle: 'Top 3 root causes',
    causes: [
      {
        title: 'Currency marks or units stored as text',
        body: 'Adding "$1,200" or "12 kg" treats the cell as text. VALUE and SUBSTITUTE strip the symbol, thousands separator, and unit so the math can run on a real number'
      },
      {
        title: 'A date or time is still text',
        body: 'Imported dates such as 2026.01.05 or 5 Jan 2026 can stay text. DATEVALUE or a cleaned ISO date turns them into serial numbers before subtraction or comparison'
      },
      {
        title: 'Array sizes or argument types do not match',
        body: 'FILTER, ARRAYFORMULA, and some math on ranges return #VALUE! when the arrays have different lengths or when a function expected a number and received a range of labels'
      }
    ],
    tableTitle: 'Copyable before and after formulas',
    tableHeaders: ['Problem', 'Before', 'After'],
    tableRows: [
      [
        'Currency text in a sum',
        '=A2+B2',
        '=VALUE(SUBSTITUTE(SUBSTITUTE(A2,"$",""),",",""))+VALUE(SUBSTITUTE(SUBSTITUTE(B2,"$",""),",",""))'
      ],
      [
        'Won amount with a thousands comma',
        '=C2*1.1',
        '=VALUE(SUBSTITUTE(SUBSTITUTE(C2,"₩",""),",",""))*1.1'
      ],
      [
        'Text date minus a real date',
        '=B2-A2',
        '=DATEVALUE(A2)-DATEVALUE(B2)'
      ]
    ],
    howtoTitle: 'How to fix a #VALUE! formula',
    howto: [
      'Paste the broken formula into the Formula & QUERY Fixer and leave the error type on Auto-detect or #VALUE!',
      'Check whether the cause is currency text, a text date, a unit, or an array size mismatch',
      'Copy the cleaned VALUE or DATEVALUE formula back into Google Sheets or Excel and recheck one sample row'
    ],
    faq: [
      {
        q: 'Why does a cell that looks like a number still cause #VALUE!',
        a: 'Sheets stores "$1,200" and "12 kg" as text unless the cell is a true number. Math on that text returns #VALUE! until VALUE and SUBSTITUTE strip the extra characters'
      },
      {
        q: 'Does N() or VALUE() fix every #VALUE! error',
        a: 'VALUE converts a numeric text string. It does not repair a missing quote, a broken range, or two arrays of different lengths. Name the type break first'
      },
      {
        q: 'Should I wrap the whole formula in IFERROR',
        a: 'IFERROR hides #VALUE! and also hides a wrong range. Clean the text or fix the array first, then use IFERROR only when a blank input is expected'
      }
    ],
    related: ['google-sheets-value-ref-error-fix', 'google-sheets-div0-error-fix', 'google-sheets-name-error-fix']
  },
  {
    slug: 'google-sheets-name-error-fix',
    lang: 'en',
    pair: 'google-sheets-name-error-fix-kr',
    tab: 'formula',
    pack: 'formula',
    title: 'Fix #NAME? Error in Google Sheets and Excel',
    description: 'Fix Google Sheets and Excel #NAME? errors from misspelled functions, missing quotes, unknown named ranges, and QUERY used in Excel. Copy a corrected formula and diagnose it locally',
    h1: 'Fix #NAME? Error in Google Sheets and Excel',
    lead: 'A #NAME? result means Sheets or Excel does not recognize a name in the formula. The usual causes are a function typo, a missing quote, or a function that belongs to the other app',
    toolLabel: 'Open Formula & QUERY Fixer',
    causesTitle: 'Top 3 root causes',
    causes: [
      {
        title: 'The function name is misspelled',
        body: 'VLOKUP, SUMM, and QUREY are not real functions. Sheets treats the unknown word as a name and returns #NAME? until the spelling matches VLOOKUP, SUM, or QUERY'
      },
      {
        title: 'A string is missing its quotes',
        body: 'A label such as Sales without quotes is read as a named range. If that name does not exist, the formula returns #NAME?. Wrap the label in quotes or point at the cell that holds it'
      },
      {
        title: 'QUERY or another Sheets-only function is used in Excel',
        body: 'QUERY, IMPORTRANGE, and ARRAYFORMULA are Google Sheets functions. Excel does not know those names, so the same formula returns #NAME? after a CSV or XLSX round trip'
      }
    ],
    tableTitle: 'Copyable before and after formulas',
    tableHeaders: ['Problem', 'Before', 'After'],
    tableRows: [
      [
        'Misspelled VLOOKUP',
        '=VLOKUP(A2,Employees!A:C,2,FALSE)',
        '=VLOOKUP(A2,Employees!A:C,2,FALSE)'
      ],
      [
        'Unquoted text label',
        '=IF(B2=Sales,1,0)',
        '=IF(B2="Sales",1,0)'
      ],
      [
        'QUERY opened in Excel',
        '=QUERY(A1:D,"select A, C",1)',
        '=FILTER(A1:C,A1:A<>"")'
      ]
    ],
    howtoTitle: 'How to fix a #NAME? formula',
    howto: [
      'Paste the broken formula into the Formula & QUERY Fixer and leave the error type on Auto-detect or #NAME?',
      'Check the function spelling, missing quotes, named ranges, and whether the formula uses a Sheets-only function in Excel',
      'Copy the corrected formula back into the matching app and confirm the cell calculates instead of showing #NAME?'
    ],
    faq: [
      {
        q: 'Why does a formula return #NAME? after I paste it from another sheet',
        a: 'The paste can drop quotes, keep a named range that does not exist in the new file, or carry QUERY into Excel. Check spelling and quotes before you rebuild the range'
      },
      {
        q: 'Does #NAME? mean the lookup key is missing',
        a: 'A missing key returns #N/A. #NAME? means the app does not recognize a function, named range, or unquoted word in the formula'
      },
      {
        q: 'Can a locale setting cause #NAME?',
        a: 'Some locales expect a semicolon argument separator. A formula copied from a comma locale can fail to parse. Match the separator your sheet uses, then recheck the function name'
      }
    ],
    related: ['google-sheets-query-parse-error', 'google-sheets-xlookup-guide', 'google-sheets-value-error-fix']
  },
  {
    slug: 'google-sheets-div0-error-fix',
    lang: 'en',
    pair: 'google-sheets-div0-error-fix-kr',
    tab: 'formula',
    pack: 'formula',
    title: 'Fix #DIV/0! Error in Google Sheets Averages and Rates',
    description: 'Fix Google Sheets and Excel #DIV/0! errors from zero or blank denominators in rates, averages, and percent formulas. Copy a guarded formula and diagnose it locally',
    h1: 'Fix #DIV/0! Error in Google Sheets Averages and Rates',
    lead: 'A #DIV/0! result means the formula divided by 0 or by a blank cell. Rates, conversion percents, and AVERAGE on an empty range are the usual places this shows up',
    toolLabel: 'Open Formula & QUERY Fixer',
    causesTitle: 'Top 3 root causes',
    causes: [
      {
        title: 'The denominator is 0',
        body: 'A conversion rate such as orders divided by visits returns #DIV/0! when visits is 0. Guard the divisor with IF after you confirm that a zero visit count is a real state'
      },
      {
        title: 'The denominator cell is blank',
        body: 'Sheets treats a blank divisor as 0 in division. A percent formula on an unfinished row then shows #DIV/0! even though the numerator is filled'
      },
      {
        title: 'AVERAGE or a ratio ran on an empty range',
        body: 'AVERAGE of a range with no numbers returns #DIV/0!. COUNT the values first, or wrap the average so an empty filter result stays blank instead of an error'
      }
    ],
    tableTitle: 'Copyable before and after formulas',
    tableHeaders: ['Problem', 'Before', 'After'],
    tableRows: [
      [
        'Divide by a zero or blank cell',
        '=C2/B2',
        '=IF(B2=0,"",C2/B2)'
      ],
      [
        'Percent of a missing total',
        '=D2/E2',
        '=IF(E2="", "", D2/E2)'
      ],
      [
        'AVERAGE on an empty filter',
        '=AVERAGE(FILTER(C2:C,A2:A=G2))',
        '=IFERROR(AVERAGE(FILTER(C2:C,A2:A=G2)),"")'
      ]
    ],
    howtoTitle: 'How to fix a #DIV/0! formula',
    howto: [
      'Paste the broken formula into the Formula & QUERY Fixer and leave the error type on Auto-detect or #DIV/0!',
      'Confirm whether the denominator is 0, blank, or an empty AVERAGE range',
      'Copy the guarded IF formula back into Google Sheets or Excel and check one row that used to show #DIV/0!'
    ],
    faq: [
      {
        q: 'Why does a blank cell cause #DIV/0! instead of a blank result',
        a: 'Division treats a blank denominator as 0. Guard the divisor with IF so an unfinished row stays blank and a real zero stays intentional'
      },
      {
        q: 'Should #DIV/0! always be hidden with IFERROR',
        a: 'IFERROR hides every error, including a #REF! or #VALUE! sitting in the same formula. Prefer IF on the divisor so other errors still show'
      },
      {
        q: 'Does AVERAGE ignore blank cells',
        a: 'AVERAGE skips blank cells, but it still returns #DIV/0! when the range has no numeric values at all. Count the numbers before you average a filtered list'
      }
    ],
    related: ['google-sheets-value-error-fix', 'google-sheets-value-ref-error-fix', 'google-sheets-na-error-fix']
  },
  {
    slug: 'google-sheets-importrange-error-fix',
    lang: 'en',
    pair: 'google-sheets-importrange-error-fix-kr',
    tab: 'formula',
    pack: 'formula',
    title: 'Fix IMPORTRANGE Errors, Permissions, and Refresh in Sheets',
    description: 'Fix Google Sheets IMPORTRANGE #REF! permission errors, wrong spreadsheet keys, bad range strings, and stale refresh results. Copy a working IMPORTRANGE formula and diagnose it locally',
    h1: 'Fix IMPORTRANGE Errors, Permissions, and Refresh in Sheets',
    lead: 'IMPORTRANGE fails when the destination sheet cannot read the source file, the spreadsheet key is wrong, or the range string does not match the source tab. Refresh delays can also make a good formula look empty',
    toolLabel: 'Open Formula & QUERY Fixer',
    causesTitle: 'Top 3 root causes',
    causes: [
      {
        title: 'The destination sheet has not been allowed to connect',
        body: 'The first IMPORTRANGE to a new source file returns #REF! with a prompt to allow access. Until the owner clicks Allow access, every dependent formula stays broken'
      },
      {
        title: 'The spreadsheet URL, key, or range string is wrong',
        body: 'IMPORTRANGE needs the source spreadsheet key or full URL and a range such as Sheet1!A:C. A renamed tab, a missing bang, or a copied URL with extra query text returns #REF!'
      },
      {
        title: 'The imported range is stale, filtered, or wrapped badly',
        body: 'IMPORTRANGE refreshes on a delay and can look empty while it loads. Wrapping it in QUERY without Col1 syntax, or importing a closed range that no longer covers new rows, also looks like a failed import'
      }
    ],
    tableTitle: 'Copyable before and after formulas',
    tableHeaders: ['Problem', 'Before', 'After'],
    tableRows: [
      [
        'Permission not granted yet',
        '=IMPORTRANGE("source-key","Sheet1!A:C")',
        '=IFERROR(IMPORTRANGE("https://docs.google.com/spreadsheets/d/source-key","Sheet1!A:C"),"Allow access")'
      ],
      [
        'Tab name with a space',
        '=IMPORTRANGE("source-key","Sales Data!A:C")',
        '=IMPORTRANGE("source-key","\'Sales Data\'!A:C")'
      ],
      [
        'QUERY on an imported range',
        '=QUERY(IMPORTRANGE("source-key","Sheet1!A:C"),"select A, C",1)',
        '=QUERY(IMPORTRANGE("source-key","Sheet1!A:C"),"select Col1, Col3",1)'
      ]
    ],
    howtoTitle: 'How to fix IMPORTRANGE permissions and refresh',
    howto: [
      'Paste the broken IMPORTRANGE formula into the Formula & QUERY Fixer and check whether the error is #REF!, a permission prompt, or a range string problem',
      'Open the destination sheet as an editor, click Allow access on the first import, and confirm the source key and tab name',
      'Copy the repaired IMPORTRANGE or QUERY wrapper back into Google Sheets and wait for the imported rows to refresh'
    ],
    faq: [
      {
        q: 'Why does IMPORTRANGE return #REF! even though the URL is correct',
        a: 'The destination file has not been granted access to the source file. Open the cell, click Allow access, and wait for the first refresh'
      },
      {
        q: 'Should IMPORTRANGE use the full URL or only the spreadsheet key',
        a: 'Both work. The key is the long id between /d/ and /edit. Keep the range string in a second argument, such as Sheet1!A:C'
      },
      {
        q: 'Why does QUERY on IMPORTRANGE fail after the import works',
        a: 'IMPORTRANGE returns an array, so QUERY must use Col1, Col2, Col3 rather than sheet letters A, B, C. The import can be healthy while the QUERY wrapper still fails'
      }
    ],
    related: ['google-sheets-ref-error-fix', 'google-sheets-query-parse-error', 'google-sheets-xlookup-guide']
  },
  {
    slug: 'google-sheets-xlookup-guide',
    lang: 'en',
    pair: 'google-sheets-xlookup-guide-kr',
    tab: 'formula',
    pack: 'formula',
    title: 'XLOOKUP vs VLOOKUP and How to Fix #N/A After Migration',
    description: 'Compare Google Sheets XLOOKUP and VLOOKUP, then fix #N/A after migration. See exact match defaults, return columns, if_not_found, and copy a cleaned lookup locally',
    h1: 'XLOOKUP vs VLOOKUP and How to Fix #N/A After Migration',
    lead: 'XLOOKUP can search any column and return any other column, while VLOOKUP only looks in the first column of a range. After a migration, #N/A usually means the key is still dirty or the old column index no longer matches',
    toolLabel: 'Open Formula & QUERY Fixer',
    causesTitle: 'Top 3 migration breaks',
    causes: [
      {
        title: 'VLOOKUP still depends on a left-most lookup column',
        body: 'VLOOKUP cannot look to the left. If the return value sits before the key, the old formula needed INDEX MATCH or a rearranged range. XLOOKUP can search the key column and return a column on either side'
      },
      {
        title: 'The fourth VLOOKUP argument was omitted',
        body: 'VLOOKUP defaults to approximate match when the last argument is missing. XLOOKUP defaults to exact match. A migrated formula can change results even when both functions find a nearby key'
      },
      {
        title: 'The lookup key is still dirty after the rewrite',
        body: 'Hidden spaces, CHAR(160), and text-versus-number mismatches still return #N/A in XLOOKUP. Clean both the lookup value and the lookup array, then set if_not_found to a blank or a label'
      }
    ],
    tableTitle: 'Copyable VLOOKUP to XLOOKUP formulas',
    tableHeaders: ['Task', 'VLOOKUP', 'XLOOKUP'],
    tableRows: [
      [
        'Exact match with a missing-key fallback',
        '=IFNA(VLOOKUP(A2,Employees!A:C,2,FALSE),"")',
        '=XLOOKUP(A2,Employees!A:A,Employees!B:B,"")'
      ],
      [
        'Return a column to the left of the key',
        '=INDEX(Employees!A:A,MATCH(B2,Employees!B:B,0))',
        '=XLOOKUP(B2,Employees!B:B,Employees!A:A,"")'
      ],
      [
        'Clean spaces and CHAR(160) before the match',
        '=VLOOKUP(TRIM(SUBSTITUTE(A2,CHAR(160),"")),Employees!A:C,2,FALSE)',
        '=XLOOKUP(TRIM(SUBSTITUTE(A2,CHAR(160),"")),INDEX(TRIM(SUBSTITUTE(Employees!A:A,CHAR(160),"")),0),Employees!B:B,"")'
      ]
    ],
    howtoTitle: 'How to migrate VLOOKUP to XLOOKUP without #N/A',
    howto: [
      'Paste the old VLOOKUP or the new XLOOKUP into the Formula & QUERY Fixer and leave the error type on Auto-detect or #N/A',
      'Confirm the lookup column, the return column, exact match, and whether hidden spaces or a type mismatch still block the key',
      'Copy the cleaned XLOOKUP with an if_not_found value back into Google Sheets and check one known key plus one missing key'
    ],
    faq: [
      {
        q: 'Is XLOOKUP always better than VLOOKUP',
        a: 'XLOOKUP is clearer for exact match, left lookups, and a built-in missing-key fallback. VLOOKUP still works when the key is the first column and the last argument is FALSE'
      },
      {
        q: 'Why does XLOOKUP return #N/A after I replaced VLOOKUP',
        a: 'The key may still have a hidden space, a text-versus-number mismatch, or a lookup array that does not include the value. Clean both sides, then set if_not_found if a blank is acceptable'
      },
      {
        q: 'Do the lookup array and return array need the same length',
        a: 'XLOOKUP returns #VALUE! or #N/A when the lookup array and return array have different lengths. Keep both ranges aligned to the same rows'
      }
    ],
    related: ['google-sheets-na-error-fix', 'google-sheets-name-error-fix', 'google-sheets-importrange-error-fix']
  },
  {
    slug: 'google-sheets-ref-error-fix-kr',
    lang: 'ko',
    pair: 'google-sheets-ref-error-fix',
    tab: 'formula',
    pack: 'formula',
    title: '구글시트 #REF! 오류 원인과 해결 가이드',
    description: '구글시트와 엑셀 #REF! 오류의 대표 원인인 삭제된 열, 바뀐 시트 이름, 잘못된 VLOOKUP 열 번호, 막힌 ARRAYFORMULA를 정리했습니다. 고친 수식을 복사하고 로컬에서 진단합니다',
    h1: '구글시트 #REF! 오류 원인과 해결 가이드',
    lead: '#REF!는 수식이 이제 없는 칸, 범위, 시트를 가리킬 때 납니다. 삭제, 이름 변경, 펼쳐질 자리가 없는 배열 결과가 가장 흔한 원인입니다',
    toolLabel: '수식·QUERY 오류 진단기 열기',
    causesTitle: '대표 원인 3가지',
    causes: [
      {
        title: '열, 행, 시트가 삭제된 경우',
        body: 'VLOOKUP, INDEX, 일반 칸 참조는 원본 열이나 시트가 지워져도 예전 주소를 유지합니다. 시트는 없어진 부분을 수식 안의 #REF!로 바꿉니다'
      },
      {
        title: '조회 열 번호가 범위 너비를 넘은 경우',
        body: 'VLOOKUP 열 번호가 범위 너비보다 크면 #REF!가 납니다. A:C 범위는 1, 2, 3열만 있으므로 4는 마지막 열을 벗어납니다'
      },
      {
        title: 'ARRAYFORMULA가 막힌 칸으로 펼쳐지는 경우',
        body: 'ARRAYFORMULA나 FILTER 결과는 아래나 오른쪽의 빈 칸이 필요합니다. 남은 값, 병합 칸, 보호 범위가 있으면 #REF!가 납니다'
      }
    ],
    tableTitle: '복사 가능한 수정 전후 수식',
    tableHeaders: ['문제', '수정 전', '수정 후'],
    tableRows: [
      [
        '삭제된 조회 범위',
        '=VLOOKUP(A2,#REF!,2,FALSE)',
        '=IFNA(VLOOKUP(A2,Employees!A:C,2,FALSE),"")'
      ],
      [
        '범위를 벗어난 열 번호',
        '=VLOOKUP(A2,Sheet2!A:C,4,FALSE)',
        '=VLOOKUP(A2,Sheet2!A:C,3,FALSE)'
      ],
      [
        '막힌 ARRAYFORMULA 펼침',
        '=ARRAYFORMULA(A2:A*B2:B)',
        '=ARRAYFORMULA(IF(A2:A="","",A2:A*B2:B))'
      ]
    ],
    howtoTitle: '#REF! 수식을 고치는 순서',
    howto: [
      '깨진 수식이나 #REF! 표시를 수식·QUERY 오류 진단기에 붙여 넣고 오류 유형을 자동 감지 또는 #REF!로 둡니다',
      '삭제된 시트, 열, 펼침을 막는 칸을 찾은 뒤 범위를 되돌리거나 남아 있는 열에 맞춰 수식을 다시 씁니다',
      '고친 수식을 구글시트나 엑셀에 붙여 넣고 샘플 행 하나에서 #REF!가 사라졌는지 확인합니다'
    ],
    faq: [
      {
        q: '잘 되던 수식이 갑자기 #REF!가 된 이유는 무엇인가요',
        a: '참조하던 열, 행, 시트가 삭제되거나 옮겨졌을 가능성이 큽니다. 가능하면 삭제를 취소하고, 아니면 데이터가 남아 있는 범위를 다시 가리키세요'
      },
      {
        q: '잘못된 열 번호는 #REF!인가요, #N/A인가요',
        a: '범위 너비보다 큰 열 번호는 #REF!입니다. 없는 조회 키는 #N/A입니다. 먼저 열 번호가 범위의 마지막 열 안에 있는지 확인하세요'
      },
      {
        q: '#REF!를 항상 IFERROR로 숨기면 되나요',
        a: 'IFERROR는 삭제된 범위와 진짜 수식 버그를 같이 가립니다. 참조를 먼저 되돌린 뒤, 없어도 되는 조회에만 IFERROR를 쓰세요'
      }
    ],
    related: ['kr-sheets-value-ref-error', 'google-sheets-value-error-fix-kr', 'google-sheets-importrange-error-fix-kr']
  },
  {
    slug: 'google-sheets-value-error-fix-kr',
    lang: 'ko',
    pair: 'google-sheets-value-error-fix',
    tab: 'formula',
    pack: 'formula',
    title: '구글시트 #VALUE! 계산 오류 해결 가이드',
    description: '구글시트와 엑셀 #VALUE! 오류의 대표 원인인 통화 텍스트, 단위, 텍스트 날짜, 배열 길이 불일치를 정리했습니다. 정리된 수식을 복사하고 로컬에서 진단합니다',
    h1: '구글시트 #VALUE! 계산 오류 해결 가이드',
    lead: '#VALUE!는 수식이 기대한 형식이 아닌 값을 받았을 때 납니다. 통화 기호, 단위, 파싱되지 않은 날짜 때문에 숫자처럼 보여도 텍스트인 칸이 많습니다',
    toolLabel: '수식·QUERY 오류 진단기 열기',
    causesTitle: '대표 원인 3가지',
    causes: [
      {
        title: '통화 기호나 단위가 텍스트로 남은 경우',
        body: '"$1,200"이나 "12 kg"를 더하면 칸이 텍스트로 계산됩니다. VALUE와 SUBSTITUTE로 기호, 천 단위 쉼표, 단위를 지운 뒤 숫자로 계산해야 합니다'
      },
      {
        title: '날짜나 시간이 아직 텍스트인 경우',
        body: '가져온 2026.01.05나 5 Jan 2026은 텍스트로 남을 수 있습니다. 빼기나 비교 전에 DATEVALUE나 정리된 ISO 날짜로 바꿔야 합니다'
      },
      {
        title: '배열 길이나 인자 형식이 맞지 않는 경우',
        body: 'FILTER, ARRAYFORMULA, 범위 계산은 배열 길이가 다르거나 숫자가 필요한 자리에 라벨이 오면 #VALUE!를 반환합니다'
      }
    ],
    tableTitle: '복사 가능한 수정 전후 수식',
    tableHeaders: ['문제', '수정 전', '수정 후'],
    tableRows: [
      [
        '통화 텍스트 덧셈',
        '=A2+B2',
        '=VALUE(SUBSTITUTE(SUBSTITUTE(A2,"$",""),",",""))+VALUE(SUBSTITUTE(SUBSTITUTE(B2,"$",""),",",""))'
      ],
      [
        '천 단위 쉼표가 있는 원화',
        '=C2*1.1',
        '=VALUE(SUBSTITUTE(SUBSTITUTE(C2,"₩",""),",",""))*1.1'
      ],
      [
        '텍스트 날짜 빼기',
        '=B2-A2',
        '=DATEVALUE(A2)-DATEVALUE(B2)'
      ]
    ],
    howtoTitle: '#VALUE! 수식을 고치는 순서',
    howto: [
      '깨진 수식을 수식·QUERY 오류 진단기에 붙여 넣고 오류 유형을 자동 감지 또는 #VALUE!로 둡니다',
      '원인이 통화 텍스트인지, 텍스트 날짜인지, 단위인지, 배열 길이 차이인지 확인합니다',
      '정리된 VALUE 또는 DATEVALUE 수식을 구글시트나 엑셀에 붙여 넣고 샘플 행 하나를 다시 확인합니다'
    ],
    faq: [
      {
        q: '숫자처럼 보이는 칸이 #VALUE!를 내는 이유는 무엇인가요',
        a: '"$1,200"과 "12 kg"는 진짜 숫자가 아니면 텍스트로 저장됩니다. VALUE와 SUBSTITUTE로 남은 글자를 지우기 전에는 계산이 #VALUE!가 됩니다'
      },
      {
        q: 'N()이나 VALUE()로 모든 #VALUE!가 해결되나요',
        a: 'VALUE는 숫자 텍스트를 바꿉니다. 빠진 따옴표, 깨진 범위, 길이가 다른 두 배열은 고치지 못합니다. 형식 문제를 먼저 가리세요'
      },
      {
        q: '수식 전체를 IFERROR로 감싸면 되나요',
        a: 'IFERROR는 #VALUE!와 함께 잘못된 범위도 가립니다. 텍스트나 배열을 먼저 고친 뒤, 빈 입력이 예상될 때만 IFERROR를 쓰세요'
      }
    ],
    related: ['kr-sheets-value-ref-error', 'google-sheets-div0-error-fix-kr', 'google-sheets-name-error-fix-kr']
  },
  {
    slug: 'google-sheets-name-error-fix-kr',
    lang: 'ko',
    pair: 'google-sheets-name-error-fix',
    tab: 'formula',
    pack: 'formula',
    title: '구글시트·엑셀 #NAME? 함수 이름 오류 해결 가이드',
    description: '구글시트와 엑셀 #NAME? 오류의 대표 원인인 함수 오타, 빠진 따옴표, 없는 이름 범위, 엑셀에서 쓴 QUERY를 정리했습니다. 고친 수식을 복사하고 로컬에서 진단합니다',
    h1: '구글시트·엑셀 #NAME? 함수 이름 오류 해결 가이드',
    lead: '#NAME?는 시트나 엑셀이 수식 안의 이름을 모를 때 납니다. 함수 철자 오류, 빠진 따옴표, 다른 앱 전용 함수가 가장 흔합니다',
    toolLabel: '수식·QUERY 오류 진단기 열기',
    causesTitle: '대표 원인 3가지',
    causes: [
      {
        title: '함수 이름 철자가 틀린 경우',
        body: 'VLOKUP, SUMM, QUREY는 실제 함수가 아닙니다. 시트는 모르는 단어를 이름으로 보고, 철자가 VLOOKUP, SUM, QUERY와 맞을 때까지 #NAME?를 반환합니다'
      },
      {
        title: '문자열 따옴표가 빠진 경우',
        body: '따옴표 없는 영업 같은 라벨은 이름 범위로 읽힙니다. 그 이름이 없으면 #NAME?가 납니다. 라벨을 따옴표로 감싸거나 그 값이 있는 칸을 가리키세요'
      },
      {
        title: '엑셀에서 QUERY 같은 시트 전용 함수를 쓴 경우',
        body: 'QUERY, IMPORTRANGE, ARRAYFORMULA는 구글시트 함수입니다. 엑셀은 그 이름을 모르므로 CSV나 XLSX로 옮긴 같은 수식이 #NAME?가 됩니다'
      }
    ],
    tableTitle: '복사 가능한 수정 전후 수식',
    tableHeaders: ['문제', '수정 전', '수정 후'],
    tableRows: [
      [
        '잘못된 VLOOKUP 철자',
        '=VLOKUP(A2,Employees!A:C,2,FALSE)',
        '=VLOOKUP(A2,Employees!A:C,2,FALSE)'
      ],
      [
        '따옴표 없는 텍스트 라벨',
        '=IF(B2=영업,1,0)',
        '=IF(B2="영업",1,0)'
      ],
      [
        '엑셀에서 연 QUERY',
        '=QUERY(A1:D,"select A, C",1)',
        '=FILTER(A1:C,A1:A<>"")'
      ]
    ],
    howtoTitle: '#NAME? 수식을 고치는 순서',
    howto: [
      '깨진 수식을 수식·QUERY 오류 진단기에 붙여 넣고 오류 유형을 자동 감지 또는 #NAME?로 둡니다',
      '함수 철자, 빠진 따옴표, 이름 범위, 엑셀에서 시트 전용 함수를 썼는지 확인합니다',
      '고친 수식을 해당 앱에 붙여 넣고 칸이 #NAME? 대신 계산되는지 확인합니다'
    ],
    faq: [
      {
        q: '다른 시트에서 붙여 넣은 수식이 #NAME?가 되는 이유는 무엇인가요',
        a: '붙여 넣기 과정에서 따옴표가 빠지거나, 새 파일에 없는 이름 범위가 남거나, QUERY가 엑셀로 옮겨질 수 있습니다. 범위를 다시 만들기 전에 철자와 따옴표를 확인하세요'
      },
      {
        q: '#NAME?는 조회 키가 없다는 뜻인가요',
        a: '없는 키는 #N/A입니다. #NAME?는 앱이 함수, 이름 범위, 따옴표 없는 단어를 모른다는 뜻입니다'
      },
      {
        q: '지역 설정 때문에 #NAME?가 날 수 있나요',
        a: '일부 지역은 인수 구분 기호로 세미콜론을 씁니다. 쉼표 지역에서 복사한 수식은 파싱에 실패할 수 있습니다. 시트가 쓰는 구분 기호를 맞춘 뒤 함수 이름을 다시 확인하세요'
      }
    ],
    related: ['kr-sheets-query-error', 'google-sheets-xlookup-guide-kr', 'google-sheets-value-error-fix-kr']
  },
  {
    slug: 'google-sheets-div0-error-fix-kr',
    lang: 'ko',
    pair: 'google-sheets-div0-error-fix',
    tab: 'formula',
    pack: 'formula',
    title: '구글시트 #DIV/0! 나누기 오류 해결 가이드',
    description: '구글시트와 엑셀 #DIV/0! 오류의 대표 원인인 0 또는 빈 분모, 비율, 평균 수식을 정리했습니다. 보호된 수식을 복사하고 로컬에서 진단합니다',
    h1: '구글시트 #DIV/0! 나누기 오류 해결 가이드',
    lead: '#DIV/0!는 수식이 0이나 빈 칸으로 나눌 때 납니다. 비율, 전환율, 빈 범위의 AVERAGE에서 자주 보입니다',
    toolLabel: '수식·QUERY 오류 진단기 열기',
    causesTitle: '대표 원인 3가지',
    causes: [
      {
        title: '분모가 0인 경우',
        body: '주문 수를 방문 수로 나누는 전환율은 방문이 0이면 #DIV/0!가 납니다. 방문 0이 실제 상태인지 확인한 뒤 IF로 분모를 보호합니다'
      },
      {
        title: '분모 칸이 비어 있는 경우',
        body: '시트는 나눗셈에서 빈 분모를 0으로 봅니다. 아직 끝나지 않은 행의 퍼센트 수식은 분자가 있어도 #DIV/0!를 보여 줍니다'
      },
      {
        title: '빈 범위에서 AVERAGE나 비율을 계산한 경우',
        body: '숫자가 없는 범위의 AVERAGE는 #DIV/0!를 반환합니다. 값 개수를 먼저 세거나, 빈 필터 결과가 오류 대신 빈칸이 되게 감싸세요'
      }
    ],
    tableTitle: '복사 가능한 수정 전후 수식',
    tableHeaders: ['문제', '수정 전', '수정 후'],
    tableRows: [
      [
        '0이거나 빈 칸으로 나눔',
        '=C2/B2',
        '=IF(B2=0,"",C2/B2)'
      ],
      [
        '합계가 없는 퍼센트',
        '=D2/E2',
        '=IF(E2="", "", D2/E2)'
      ],
      [
        '빈 필터의 AVERAGE',
        '=AVERAGE(FILTER(C2:C,A2:A=G2))',
        '=IFERROR(AVERAGE(FILTER(C2:C,A2:A=G2)),"")'
      ]
    ],
    howtoTitle: '#DIV/0! 수식을 고치는 순서',
    howto: [
      '깨진 수식을 수식·QUERY 오류 진단기에 붙여 넣고 오류 유형을 자동 감지 또는 #DIV/0!로 둡니다',
      '분모가 0인지, 빈칸인지, 빈 AVERAGE 범위인지 확인합니다',
      'IF로 보호한 수식을 구글시트나 엑셀에 붙여 넣고 #DIV/0!가 나던 행 하나를 확인합니다'
    ],
    faq: [
      {
        q: '빈 칸이 빈 결과 대신 #DIV/0!를 내는 이유는 무엇인가요',
        a: '나눗셈은 빈 분모를 0으로 봅니다. IF로 분모를 보호하면 끝나지 않은 행은 빈칸으로 남고, 진짜 0은 의도한 값으로 유지됩니다'
      },
      {
        q: '#DIV/0!는 항상 IFERROR로 숨기면 되나요',
        a: 'IFERROR는 같은 수식 안의 #REF!나 #VALUE!까지 가립니다. 분모만 IF로 처리하면 다른 오류는 그대로 보입니다'
      },
      {
        q: 'AVERAGE는 빈 칸을 무시하나요',
        a: 'AVERAGE는 빈 칸을 건너뛰지만, 범위에 숫자가 하나도 없으면 #DIV/0!를 반환합니다. 필터된 목록을 평균하기 전에 숫자 개수를 세세요'
      }
    ],
    related: ['google-sheets-value-error-fix-kr', 'kr-sheets-value-ref-error', 'kr-sheets-na-error']
  },
  {
    slug: 'google-sheets-importrange-error-fix-kr',
    lang: 'ko',
    pair: 'google-sheets-importrange-error-fix',
    tab: 'formula',
    pack: 'formula',
    title: '구글시트 IMPORTRANGE 오류·권한·새로고침 해결 가이드',
    description: '구글시트 IMPORTRANGE #REF! 권한 오류, 잘못된 스프레드시트 키, 범위 문자열, 늦은 새로고침을 정리했습니다. 동작하는 IMPORTRANGE 수식을 복사하고 로컬에서 진단합니다',
    h1: '구글시트 IMPORTRANGE 오류·권한·새로고침 해결 가이드',
    lead: 'IMPORTRANGE는 대상 시트가 원본 파일을 읽지 못하거나, 스프레드시트 키가 틀리거나, 범위 문자열이 원본 탭과 다를 때 실패합니다. 새로고침이 늦으면 정상 수식도 비어 보일 수 있습니다',
    toolLabel: '수식·QUERY 오류 진단기 열기',
    causesTitle: '대표 원인 3가지',
    causes: [
      {
        title: '대상 시트에 연결 허용이 아직 없는 경우',
        body: '새 원본 파일에 대한 첫 IMPORTRANGE는 액세스 허용을 묻는 #REF!를 반환합니다. 소유자가 액세스 허용을 누르기 전에는 의존 수식이 모두 깨진 상태로 남습니다'
      },
      {
        title: '스프레드시트 URL, 키, 범위 문자열이 잘못된 경우',
        body: 'IMPORTRANGE는 원본 스프레드시트 키나 전체 URL과 Sheet1!A:C 같은 범위가 필요합니다. 바뀐 탭 이름, 빠진 느낌표, 쿼리가 붙은 URL은 #REF!가 됩니다'
      },
      {
        title: '가져온 범위가 오래됐거나 QUERY로 잘못 감싼 경우',
        body: 'IMPORTRANGE는 늦게 새로고침되며 불러오는 동안 비어 보일 수 있습니다. Col1 문법 없이 QUERY로 감싸거나, 새 행을 담지 못하는 닫힌 범위를 가져와도 가져오기가 실패한 것처럼 보입니다'
      }
    ],
    tableTitle: '복사 가능한 수정 전후 수식',
    tableHeaders: ['문제', '수정 전', '수정 후'],
    tableRows: [
      [
        '아직 권한이 없는 경우',
        '=IMPORTRANGE("source-key","Sheet1!A:C")',
        '=IFERROR(IMPORTRANGE("https://docs.google.com/spreadsheets/d/source-key","Sheet1!A:C"),"액세스 허용 필요")'
      ],
      [
        '공백이 있는 탭 이름',
        '=IMPORTRANGE("source-key","Sales Data!A:C")',
        '=IMPORTRANGE("source-key","\'Sales Data\'!A:C")'
      ],
      [
        '가져온 범위 위의 QUERY',
        '=QUERY(IMPORTRANGE("source-key","Sheet1!A:C"),"select A, C",1)',
        '=QUERY(IMPORTRANGE("source-key","Sheet1!A:C"),"select Col1, Col3",1)'
      ]
    ],
    howtoTitle: 'IMPORTRANGE 권한과 새로고침을 고치는 순서',
    howto: [
      '깨진 IMPORTRANGE 수식을 수식·QUERY 오류 진단기에 붙여 넣고 오류가 #REF!인지, 권한 요청인지, 범위 문자열 문제인지 확인합니다',
      '대상 시트를 편집자로 열고 첫 가져오기에서 액세스 허용을 누른 뒤 원본 키와 탭 이름을 확인합니다',
      '고친 IMPORTRANGE 또는 QUERY 감싼 수식을 구글시트에 붙여 넣고 가져온 행이 새로고침될 때까지 기다립니다'
    ],
    faq: [
      {
        q: 'URL이 맞는데 IMPORTRANGE가 #REF!를 내는 이유는 무엇인가요',
        a: '대상 파일이 원본 파일 접근 권한을 아직 받지 못했습니다. 칸을 열고 액세스 허용을 누른 뒤 첫 새로고침을 기다리세요'
      },
      {
        q: 'IMPORTRANGE에는 전체 URL과 스프레드시트 키 중 무엇을 쓰나요',
        a: '둘 다 됩니다. 키는 /d/ 와 /edit 사이의 긴 id입니다. 범위 문자열은 Sheet1!A:C처럼 두 번째 인수에 넣습니다'
      },
      {
        q: '가져오기는 되는데 IMPORTRANGE 위 QUERY가 실패하는 이유는 무엇인가요',
        a: 'IMPORTRANGE는 배열을 반환하므로 QUERY는 시트 문자 A, B, C 대신 Col1, Col2, Col3을 써야 합니다. 가져오기는 정상이어도 QUERY 감싸기는 실패할 수 있습니다'
      }
    ],
    related: ['google-sheets-ref-error-fix-kr', 'kr-sheets-query-error', 'google-sheets-xlookup-guide-kr']
  },
  {
    slug: 'google-sheets-xlookup-guide-kr',
    lang: 'ko',
    pair: 'google-sheets-xlookup-guide',
    tab: 'formula',
    pack: 'formula',
    title: 'XLOOKUP과 VLOOKUP 차이와 #N/A 이전 가이드',
    description: '구글시트 XLOOKUP과 VLOOKUP 차이를 비교하고 이전 뒤 #N/A를 고칩니다. 정확히 일치 기본값, 반환 열, if_not_found를 정리하고 정리된 조회 수식을 로컬에서 복사합니다',
    h1: 'XLOOKUP과 VLOOKUP 차이와 #N/A 이전 가이드',
    lead: 'XLOOKUP은 아무 열이나 찾아 다른 열을 반환할 수 있고, VLOOKUP은 범위의 첫 열만 찾습니다. 이전 뒤 #N/A는 키가 아직 지저분하거나 예전 열 번호가 더 이상 맞지 않을 때 자주 납니다',
    toolLabel: '수식·QUERY 오류 진단기 열기',
    causesTitle: '이전할 때 자주 깨지는 3가지',
    causes: [
      {
        title: 'VLOOKUP이 왼쪽 첫 열에만 의존하는 경우',
        body: 'VLOOKUP은 왼쪽을 찾지 못합니다. 반환 값이 키보다 앞에 있으면 예전 수식은 INDEX MATCH나 열 재배치가 필요했습니다. XLOOKUP은 키 열을 찾고 양쪽 열을 반환할 수 있습니다'
      },
      {
        title: 'VLOOKUP 네 번째 인수를 빼먹은 경우',
        body: 'VLOOKUP은 마지막 인수가 없으면 유사 일치가 기본입니다. XLOOKUP은 정확히 일치가 기본입니다. 두 함수가 비슷한 키를 찾아도 이전한 수식의 결과가 달라질 수 있습니다'
      },
      {
        title: '다시 쓴 뒤에도 조회 키가 지저분한 경우',
        body: '숨은 공백, CHAR(160), 텍스트와 숫자 차이는 XLOOKUP에서도 #N/A를 반환합니다. 조회 값과 조회 배열을 같이 정리한 뒤 if_not_found를 빈칸이나 라벨로 두세요'
      }
    ],
    tableTitle: '복사 가능한 VLOOKUP에서 XLOOKUP 수식',
    tableHeaders: ['작업', 'VLOOKUP', 'XLOOKUP'],
    tableRows: [
      [
        '없는 키를 빈칸으로 두는 정확히 일치',
        '=IFNA(VLOOKUP(A2,Employees!A:C,2,FALSE),"")',
        '=XLOOKUP(A2,Employees!A:A,Employees!B:B,"")'
      ],
      [
        '키보다 왼쪽 열 반환',
        '=INDEX(Employees!A:A,MATCH(B2,Employees!B:B,0))',
        '=XLOOKUP(B2,Employees!B:B,Employees!A:A,"")'
      ],
      [
        '공백과 CHAR(160)을 정리한 뒤 찾기',
        '=VLOOKUP(TRIM(SUBSTITUTE(A2,CHAR(160),"")),Employees!A:C,2,FALSE)',
        '=XLOOKUP(TRIM(SUBSTITUTE(A2,CHAR(160),"")),INDEX(TRIM(SUBSTITUTE(Employees!A:A,CHAR(160),"")),0),Employees!B:B,"")'
      ]
    ],
    howtoTitle: '#N/A 없이 VLOOKUP을 XLOOKUP으로 옮기는 순서',
    howto: [
      '예전 VLOOKUP이나 새 XLOOKUP을 수식·QUERY 오류 진단기에 붙여 넣고 오류 유형을 자동 감지 또는 #N/A로 둡니다',
      '조회 열, 반환 열, 정확히 일치, 숨은 공백이나 형식 차이가 키를 막는지 확인합니다',
      'if_not_found 값이 있는 정리된 XLOOKUP을 구글시트에 붙여 넣고 알고 있는 키와 없는 키를 각각 확인합니다'
    ],
    faq: [
      {
        q: 'XLOOKUP이 항상 VLOOKUP보다 나은가요',
        a: 'XLOOKUP은 정확히 일치, 왼쪽 조회, 없는 키 대체 값이 더 분명합니다. 키가 첫 열이고 마지막 인수가 FALSE이면 VLOOKUP도 그대로 동작합니다'
      },
      {
        q: 'VLOOKUP을 바꾼 뒤 XLOOKUP이 #N/A를 내는 이유는 무엇인가요',
        a: '키에 숨은 공백이 있거나, 텍스트와 숫자 형식이 다르거나, 조회 배열에 값이 없을 수 있습니다. 양쪽을 정리한 뒤 빈칸이 괜찮으면 if_not_found를 지정하세요'
      },
      {
        q: '조회 배열과 반환 배열 길이가 같아야 하나요',
        a: 'XLOOKUP은 조회 배열과 반환 배열 길이가 다르면 #VALUE!나 #N/A를 반환합니다. 두 범위가 같은 행에 맞춰져 있는지 확인하세요'
      }
    ],
    related: ['kr-sheets-na-error', 'google-sheets-name-error-fix-kr', 'google-sheets-importrange-error-fix-kr']
  }
];

export function getGuide(slug) {
  return GUIDES.find((guide) => guide.slug === slug) || null;
}

export function guidesForLang(lang) {
  return GUIDES.filter((guide) => guide.lang === lang);
}
