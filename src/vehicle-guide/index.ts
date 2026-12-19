// 「차량 안내」 데이터 접근. 안내 글자는 언어별 파일(검수표 원문)에서만 가져온다.
import type { Language } from '@/guide-content';
import { entries, errata, type Entry } from './entries';
import ko from './ko';
import en from './en';
import zh from './zh';
import vi from './vi';
import uz from './uz';

export { entries, errata, type Entry };
const texts: Record<Language, Record<string, string>> = { ko, en, zh, vi, uz };
/** 해당 언어 책자에 그 줄이 없으면 undefined (다른 언어 글자를 대신 쓰지 않는다). */
export const guideText = (lang: Language, id: string): string | undefined => texts[lang][id];
export const chapterNumbers = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const chapterTitleId = (chapter: number) => `${chapter}.00`;
export const chapterEntries = (chapter: number) => entries.filter((e) => e.chapter === chapter && e.kind !== 'title');
export const hasContent = (chapter: number) => chapterEntries(chapter).length > 0;
export const isErrata = (lang: Language, id: string) => errata.some((e) => e.lang === lang && e.id === id);

/** 문의 줄에서 전화번호를 뽑는다. label은 줄에 적힌 글자 그대로, tel은 전화 연결용("055-330-2925, 2928"처럼 줄여 적힌 번호에는 앞자리를 붙임). 화면 글자는 바꾸지 않는다. */
export function phonesOf(line: string): { label: string; tel: string }[] {
  const out: { label: string; tel: string }[] = [];
  let prefix = '';
  for (const m of line.matchAll(/(\d{2,3}-\d{3,4})-(\d{4})|(?<![\d-])(\d{4})(?![\d-])/g)) {
    if (m[1] && m[2]) { prefix = m[1]; out.push({ label: m[0], tel: `${m[1]}-${m[2]}` }); }
    else if (m[3] && prefix) out.push({ label: m[0], tel: `${prefix}-${m[3]}` });
  }
  return out;
}
