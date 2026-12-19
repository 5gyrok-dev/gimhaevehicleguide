// 자동 생성 파일 — 손으로 고치지 않는다. 원문: 검수표.xlsx
export type EntryKind = 'preface' | 'title' | 'item' | 'note' | 'contact';
/** pages: 책자 쪽수 [KO, EN, ZH, VI, UZ] */
export type Entry = { id: string; chapter: number; name: string; pages: number[]; kind: EntryKind };
export const entries: Entry[] = [
  {"id": "0.00", "chapter": 0, "name": "머리말(참고용·법적 책임 없음)", "pages": [3, 7, 12, 16, 20], "kind": "preface"},
  {"id": "1.00", "chapter": 1, "name": "장 제목", "pages": [3, 7, 12, 16, 20], "kind": "title"},
  {"id": "2.00", "chapter": 2, "name": "장 제목", "pages": [4, 8, 13, 17, 21], "kind": "title"},
  {"id": "3.00", "chapter": 3, "name": "장 제목", "pages": [4, 9, 13, 17, 21], "kind": "title"},
  {"id": "4.00", "chapter": 4, "name": "장 제목", "pages": [5, 9, 14, 18, 22], "kind": "title"},
  {"id": "4.01", "chapter": 4, "name": "정기검사 대상·목적", "pages": [5, 9, 14, 18, 22], "kind": "item"},
  {"id": "4.02", "chapter": 4, "name": "준비물", "pages": [5, 9, 14, 18, 22], "kind": "item"},
  {"id": "4.03", "chapter": 4, "name": "검사주기", "pages": [5, 9, 14, 18, 22], "kind": "item"},
  {"id": "4.04", "chapter": 4, "name": "검사기간", "pages": [5, 9, 14, 18, 22], "kind": "item"},
  {"id": "4.05", "chapter": 4, "name": "검사기간 알림 서비스", "pages": [5, 9, 14, 18, 22], "kind": "item"},
  {"id": "4.06", "chapter": 4, "name": "미검사 과태료", "pages": [5, 9, 14, 18, 22], "kind": "note"},
  {"id": "4.07", "chapter": 4, "name": "문의(정기검사)", "pages": [5, 9, 14, 18, 22], "kind": "contact"},
  {"id": "5.00", "chapter": 5, "name": "장 제목", "pages": [5, 9, 14, 18, 22], "kind": "title"},
  {"id": "6.00", "chapter": 6, "name": "장 제목", "pages": [5, 10, 14, 18, 22], "kind": "title"},
  {"id": "7.00", "chapter": 7, "name": "장 제목", "pages": [6, 11, 15, 19, 23], "kind": "title"},
  {"id": "8.00", "chapter": 8, "name": "장 제목", "pages": [6, 11, 15, 19, 23], "kind": "title"},
];
/** 책자 정오표 적용 */
export const errata: { id: string; lang: string; printed: string; shown: string }[] = [{"id": "7.03", "lang": "uz", "printed": "0,12%", "shown": "1,2%"}];
