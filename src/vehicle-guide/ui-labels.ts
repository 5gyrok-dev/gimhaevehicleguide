// ⚠ 네이티브 검수 필요 — 검수표(책자)에 없는 새 버튼 문구.
// ko는 담당자 지정 문구. apply의 4개 언어는 기존 앱 문구("신청서 작성")와 같은 표현.
// guide의 4개 언어는 책자 표지·제목의 낱말(vehicle / 车辆 / xe ô tô / avtomobil, information / thông tin / ma’lumot)에 맞춰 새로 번역.
import type { Language } from '@/guide-content';

export const uiLabels: Record<Language, { apply: string; guide: string }> = {
  ko: { apply: '신청서 작성하기', guide: '차량 안내' },
  en: { apply: 'Fill out the form', guide: 'Vehicle Information' },
  zh: { apply: '填写申请表', guide: '车辆信息' },
  vi: { apply: 'Điền đơn', guide: 'Thông tin về xe ô tô' },
  uz: { apply: 'Arizani to‘ldirish', guide: 'Avtomobil haqida ma’lumot' },
};
/** /review 에 "새로 번역한 문구"로 표시할 항목 */
export const newlyTranslated: { key: 'apply' | 'guide'; langs: Language[] }[] = [{ key: 'guide', langs: ['en', 'zh', 'vi', 'uz'] }];
