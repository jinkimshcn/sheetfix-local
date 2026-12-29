// Real CP949 / Windows-949 bytes for a Korean CSV sample.
// Generated from Unicode text encoded as CP949 so the recovery path can be tested offline.
export const GARBLED_KOREAN_CSV_CP949 = Uint8Array.from([
  192, 204, 184, 167, 44, 186, 206, 188, 173, 44, 193, 246, 191, 170, 44, 184, 222, 184, 240, 10,
  177, 232, 199, 207, 180, 195, 44, 191, 181, 190, 247, 44, 188, 173, 191, 239, 44, 49, 186, 208, 177, 226, 32, 189, 199, 192, 251, 10,
  185, 218, 188, 173, 193, 216, 44, 176, 179, 185, 223, 44, 198, 199, 177, 179, 44, 196, 218, 181, 229, 32, 184, 174, 186, 228, 10,
  192, 204, 181, 181, 192, 177, 44, 181, 240, 192, 218, 192, 206, 44, 186, 206, 187, 234, 44, 186, 234, 183, 163, 181, 229, 32, 176, 161, 192, 204, 181, 229, 10,
  193, 164, 199, 207, 192, 186, 44, 191, 238, 191, 181, 44, 180, 235, 192, 252, 44, 192, 231, 176, 237, 32, 193, 161, 176, 203, 10
]);

export const GARBLED_KOREAN_CSV_TEXT = `이름,부서,지역,메모
김하늘,영업,서울,1분기 실적
박서준,개발,판교,코드 리뷰
이도윤,디자인,부산,브랜드 가이드
정하은,운영,대전,재고 점검
`;

// Windows-1252 bytes for an English CSV whose accented names break when Excel guesses UTF-8.
export const GARBLED_WESTERN_CSV_WIN1252 = Uint8Array.from([
  110, 97, 109, 101, 44, 99, 105, 116, 121, 44, 110, 111, 116, 101, 10,
  74, 111, 115, 233, 32, 193, 108, 118, 97, 114, 101, 122, 44, 90, 252, 114, 105, 99, 104, 44, 67, 97, 102, 233, 32, 111, 114, 100, 101, 114, 10,
  77, 252, 108, 108, 101, 114, 44, 77, 97, 108, 109, 246, 44, 81, 49, 32, 114, 101, 118, 105, 101, 119, 10,
  82, 101, 110, 233, 101, 44, 83, 227, 111, 32, 80, 97, 117, 108, 111, 44, 70, 111, 108, 108, 111, 119, 45, 117, 112, 10
]);

export const GARBLED_WESTERN_CSV_TEXT = `name,city,note
José Álvarez,Zürich,Café order
Müller,Malmö,Q1 review
Renée,São Paulo,Follow-up
`;

export function getEncodingSample(lang) {
  if (lang === 'en') {
    return {
      bytes: GARBLED_WESTERN_CSV_WIN1252,
      fileName: 'garbled-windows-1252.csv',
      recoveredNeedle: 'José'
    };
  }
  return {
    bytes: GARBLED_KOREAN_CSV_CP949,
    fileName: 'garbled-korean-cp949.csv',
    recoveredNeedle: '김하늘'
  };
}

export function getCleanerSample(lang) {
  if (lang === 'en') {
    return [
      'Name, Start Date ,Salary,Team,Notes',
      ' Alice\u00A0 ,2026.01.05,"$3,200",Sales,Q1 kickoff',
      'Bob,2026/1/5,"$4,500",Engineering,Onboarding',
      'Cara,2026-03-12,"$2,800",Design,Brand pass',
      ' Alice\u00A0 ,2026.01.05,"$3,200",Sales,Q1 kickoff',
      ',,,,',
      'Devon,March 2, "$1,150" ,Support,Needs date fix'
    ].join('\n');
  }

  return [
    '이름, 입사일 ,급여,부서,메모',
    ' 김민수\u00A0 ,2026.01.05,"₩3,200,000",영업,1분기 킥오프',
    '이서연,2026/1/5,"₩4,500,000",개발,온보딩',
    '박지훈,2026년 3월 12일,"₩2,800,000",마케팅,브랜드 점검',
    ' 김민수\u00A0 ,2026.01.05,"₩3,200,000",영업,1분기 킥오프',
    ',,,,',
    '최유진,2024.07.22,"₩3,750,000",인사,날짜 정리'
  ].join('\n');
}

export function getConverterSample(lang) {
  if (lang === 'en') {
    return `name,team,start_date,salary
Alice,Sales,2026-01-05,3200
Bob,Engineering,2026-01-05,4500
Cara,Design,2026-03-12,2800`;
  }
  return `이름,부서,입사일,급여
김하늘,영업,2026-01-05,3200000
박서준,개발,2026-01-05,4500000
이도윤,디자인,2026-03-12,2800000`;
}
