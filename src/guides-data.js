export const SITE = 'https://jinkimshcn.github.io/sheetfix-local';

export const FREE_PACK = {
  en: 'https://jinkim6.gumroad.com/l/sheets-na-query-cheatsheet-free',
  ko: 'https://jinkim6.gumroad.com/l/workflowkr-na-cheatsheet-free'
};

export const PAID_PACK = {
  formula: {
    en: { href: 'https://jinkim6.gumroad.com/l/sheets-error-query-fix-kit', price: '$12' },
    ko: { href: 'https://jinkim6.gumroad.com/l/workflowkr-sheets-automation-pack', price: '$9.90' }
  },
  script: {
    en: { href: 'https://jinkim6.gumroad.com/l/apps-script-zero-cost-automation-pack', price: '$14' },
    ko: { href: 'https://jinkim6.gumroad.com/l/workflowkr-apps-script-automation-pack', price: '$11.90' }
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
    related: ['google-sheets-query-parse-error', 'google-sheets-value-ref-error-fix', 'google-sheets-remove-duplicates-csv']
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
    related: ['google-sheets-na-error-fix', 'google-sheets-value-ref-error-fix', 'google-sheets-apps-script-email-alert']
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
    related: ['google-sheets-na-error-fix', 'google-sheets-query-parse-error', 'google-sheets-remove-duplicates-csv']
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
    related: ['kr-sheets-query-error', 'kr-sheets-value-ref-error', 'kr-csv-duplicate-cleaner']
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
    related: ['kr-sheets-na-error', 'kr-sheets-value-ref-error', 'kr-apps-script-auto-email']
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
    related: ['kr-sheets-na-error', 'kr-sheets-query-error', 'kr-csv-duplicate-cleaner']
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
  }
];

export function getGuide(slug) {
  return GUIDES.find((guide) => guide.slug === slug) || null;
}

export function guidesForLang(lang) {
  return GUIDES.filter((guide) => guide.lang === lang);
}
