import { createFileRoute, Link } from '@tanstack/react-router';
import { languageNames, languages, type Language } from '@/guide-content';
import { chapterTitleId, entries, errata, guideText, isErrata } from '@/vehicle-guide';
import { newlyTranslated, uiLabels } from '@/vehicle-guide/ui-labels';

// 검수용 숨은 페이지: 메뉴에 링크 없음. 데이터 파일의 글자를 그대로 보여 준다.
export const Route = createFileRoute('/review')({
  validateSearch: (search: Record<string, unknown>): { lang?: Language } => {
    const value = search['lang'];
    const lang = languages.find((l) => l === value);
    return lang ? { lang } : {};
  },
  head: () => ({ meta: [
    { title: '차량 안내 검수 — 김해시 외국인 자동차 등록 안내' },
    { name: 'description', content: '안내책자 검수표와 화면 문구를 대조하는 검수용 페이지' },
    { name: 'robots', content: 'noindex, nofollow' },
    { property: 'og:title', content: '차량 안내 검수' },
    { property: 'og:description', content: '안내책자 검수표와 화면 문구를 대조하는 검수용 페이지' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: Review,
});

const chapters = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const tab = (on: boolean) => `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-bold ${on ? 'border-guide bg-guide text-white' : 'border-guide-line bg-card text-foreground'}`;

function Review() {
  const { lang } = Route.useSearch();
  const shown: Language[] = lang ? [lang] : [...languages];
  const single = shown.length === 1;
  return <div className="min-h-screen bg-background px-4 py-8 text-foreground print:px-0 print:py-0">
    <div className="mx-auto max-w-[1400px]">
      <h1 className="text-2xl font-extrabold">차량 안내 검수 페이지</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">데이터 파일에 들어 있는 글자를 그대로 보여 줍니다. 책자 쪽수와 대조해 주세요. 현재 들어 있는 내용: 머리말과 1~8장 전체. 표 줄은 검수표처럼 “ | ”로 칸을 나눠 보여 줍니다(앱 화면에서는 칸마다 줄을 바꿔 배치).</p>
      <nav className="mt-5 flex flex-wrap gap-2 print:hidden">
        <Link to="/review" search={{}} className={tab(!lang)}>전체</Link>
        {languages.map((l) => <Link key={l} to="/review" search={{ lang: l }} className={tab(lang === l)}>{languageNames[l]}</Link>)}
      </nav>

      <section className="mt-8 rounded-2xl border border-guide-line p-5 break-inside-avoid">
        <h2 className="text-lg font-extrabold">정오표 (책자와 다르게 표시하는 곳)</h2>
        <ul className="mt-3 space-y-2">{errata.map((e) => <li key={`${e.id}-${e.lang}`} className="rounded-xl bg-review-mark px-4 py-3 text-sm font-semibold">
          {e.id} · {e.lang.toUpperCase()} — 책자 “{e.printed}” → 화면 “{e.shown}” {guideText(e.lang as Language, e.id) ? '(적용됨)' : '(아직 적용 안 됨)'}
        </li>)}</ul>
      </section>

      <section className="mt-6 rounded-2xl border border-guide-line p-5 break-inside-avoid">
        <h2 className="text-lg font-extrabold">검수표에 없는 버튼 문구 (원어민 확인 필요)</h2>
        <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead><tr>{languages.map((l) => <th key={l} className="border-b border-guide-line px-3 py-2 font-bold text-muted-foreground">{l.toUpperCase()}</th>)}</tr></thead>
          <tbody>{(['apply', 'guide'] as const).map((key) => <tr key={key}>{languages.map((l) => {
            const fresh = newlyTranslated.some((n) => n.key === key && n.langs.includes(l));
            return <td key={l} lang={l} className="border-b border-guide-line px-3 py-3 align-top text-base font-semibold">{uiLabels[l][key]}{fresh && <span className="mt-1 block w-fit rounded-md bg-guide-soft px-2 py-0.5 text-xs font-bold text-guide">새로 번역한 문구</span>}</td>;
          })}</tr>)}</tbody>
        </table></div>
      </section>

      {chapters.map((ch) => {
        const rows = entries.filter((e) => e.chapter === ch);
        if (rows.length === 0) return null;
        return <section key={ch} className="mt-10">
          <h2 className="border-b-2 border-foreground pb-2 text-xl font-extrabold">{ch === 0 ? '머리말' : guideText('ko', chapterTitleId(ch))}</h2>
          {rows.map((e) => <article key={e.id} className="break-inside-avoid border-b border-guide-line py-4">
            <p className="text-sm font-bold"><span className="mr-2 rounded-md bg-guide-soft px-2 py-0.5 tabular-nums text-guide">{e.id}</span>{e.name}</p>
            <div className={`mt-3 grid gap-3 ${single ? '' : 'md:grid-cols-5 print:grid-cols-5'}`}>{shown.map((l) => {
              const text = guideText(l, e.id);
              const marked = isErrata(l, e.id);
              return <div key={l} className={`rounded-xl border px-3 py-3 ${marked ? 'border-foreground/30 bg-review-mark' : 'border-guide-line'}`}>
                <p className="text-xs font-bold text-muted-foreground">{l.toUpperCase()} · 책자 {e.pages[languages.indexOf(l)]}쪽{marked && ' · 책자 정오표 적용'}</p>
                {text ? <p lang={l} className={`mt-1.5 whitespace-pre-line leading-relaxed ${single ? 'text-lg' : 'text-sm'}`}>{text}</p> : <p className="mt-1.5 text-sm text-muted-foreground">(이 언어 책자에 없음 — 화면에 표시하지 않음)</p>}
              </div>;
            })}</div>
          </article>)}
        </section>;
      })}
    </div>
  </div>;
}
