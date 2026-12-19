import { useState } from 'react';
import { Bike, BookOpen, Check, ChevronRight, ClipboardCheck, CreditCard, FileCheck, FileText, Globe, Percent, Phone, ShieldCheck, SquareParking, TriangleAlert, type LucideIcon } from 'lucide-react';
import { languageNames, languages, type Language } from '@/guide-content';
import { chapterEntries, chapterNumbers, chapterTitleId, guideText, hasContent, phonesOf, type Entry } from '@/vehicle-guide';
import { uiLabels } from '@/vehicle-guide/ui-labels';

const chapterIcons: Record<number, LucideIcon> = { 1: Percent, 2: FileCheck, 3: Bike, 4: ClipboardCheck, 5: ShieldCheck, 6: SquareParking, 7: TriangleAlert, 8: CreditCard };
const two = (n: number) => String(n).padStart(2, '0');

export function LanguageButton({ language, label, onClick }: { language: Language; label: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} aria-label={label} title={label} className="inline-flex h-11 shrink-0 cursor-pointer items-center">
    <span className="inline-flex items-center gap-1 rounded-full border border-guide/25 bg-guide-soft px-2.5 py-1.5 text-xs font-bold text-guide"><Globe aria-hidden="true" className="h-3.5 w-3.5" />{language.toUpperCase()}</span>
  </button>;
}

export function LanguageSheet({ language, title, onPick, onClose }: { language: Language; title: string; onPick: (lang: Language) => void; onClose: () => void }) {
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="guide-sheet w-full max-w-[560px] rounded-t-3xl bg-card px-5 pb-8 pt-3">
      <div aria-hidden="true" className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
      <ul className="space-y-1.5">{languages.map((lang) => <li key={lang}>
        <button type="button" lang={lang} aria-pressed={lang === language} onClick={() => { onPick(lang); onClose(); }} className={`flex min-h-14 w-full cursor-pointer items-center justify-between rounded-2xl border px-5 text-left text-lg font-bold transition-colors duration-200 ${lang === language ? 'border-guide bg-guide-soft text-guide' : 'border-transparent text-foreground hover:bg-guide-soft'}`}>
          <span className="flex items-center gap-3"><span aria-hidden="true" className={`flex h-7 w-9 items-center justify-center rounded-lg text-xs font-bold ${lang === language ? 'bg-guide text-white' : 'bg-guide-soft text-guide'}`}>{lang.toUpperCase()}</span>{languageNames[lang]}</span>{lang === language && <Check aria-hidden="true" className="h-5 w-5" />}
        </button>
      </li>)}</ul>
    </div>
  </div>;
}

function Preface({ language }: { language: Language }) {
  const text = guideText(language, '0.00');
  return text ? <p className="text-center text-xs leading-relaxed text-muted-foreground">{text}</p> : null;
}

function IconTile({ icon: Icon, inverted = false }: { icon: LucideIcon; inverted?: boolean }) {
  return <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${inverted ? 'bg-white/20 text-white' : 'bg-guide-soft text-guide'}`}><Icon aria-hidden="true" className="h-5 w-5" /></span>;
}

export function GuideHome({ language, onApply, onGuide }: { language: Language; onApply: () => void; onGuide: () => void }) {
  const l = uiLabels[language];
  return <>
    <div className="space-y-3">
      <button type="button" onClick={onApply} className="guide-stagger flex min-h-[5.5rem] w-full cursor-pointer items-center gap-4 rounded-[18px] bg-guide px-5 py-4 text-left text-white transition-transform duration-200 active:scale-[0.98]">
        <IconTile icon={FileText} inverted /><span className="min-w-0 flex-1 text-xl font-bold leading-snug">{l.apply}</span><ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0" />
      </button>
      <button type="button" onClick={onGuide} style={{ animationDelay: '60ms' }} className="guide-stagger flex min-h-[5.5rem] w-full cursor-pointer items-center gap-4 rounded-[18px] border border-guide-line bg-card px-5 py-4 text-left text-foreground transition-[transform,border-color] duration-200 hover:border-guide active:scale-[0.98]">
        <IconTile icon={BookOpen} /><span className="min-w-0 flex-1 text-xl font-bold leading-snug">{l.guide}</span><ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-guide" />
      </button>
    </div>
    <div className="mt-auto pt-10"><Preface language={language} /></div>
  </>;
}

export function GuideList({ language, onOpen }: { language: Language; onOpen: (chapter: number, origin: string) => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  return <>
    <ul className="grid grid-cols-2 gap-3">{chapterNumbers.map((n) => {
      const Icon = chapterIcons[n] ?? FileText;
      const ready = hasContent(n);
      const on = selected === n;
      return <li key={n} className="flex">
        <button type="button" disabled={!ready || selected !== null} onClick={(e) => {
          const card = e.currentTarget.getBoundingClientRect();
          const box = e.currentTarget.closest('main')?.getBoundingClientRect();
          const origin = box ? `${card.left + card.width / 2 - box.left}px ${card.top + card.height / 2 - box.top}px` : 'center';
          setSelected(n);
          window.setTimeout(() => onOpen(n, origin), 200);
        }} className={`flex min-h-[8.5rem] w-full flex-col rounded-[18px] border bg-card p-4 text-left transition-[border-color,box-shadow,background-color] duration-200 ${on ? 'border-guide bg-guide-soft shadow-[0_0_0_3px_var(--guide-ring)]' : 'border-guide-line'} ${ready ? 'cursor-pointer hover:border-guide' : 'opacity-45'}`}>
          <span className="flex items-start justify-between"><IconTile icon={Icon} /><span className="text-xs font-bold tabular-nums text-muted-foreground">{two(n)}</span></span>
          <span className="mt-3 text-base font-bold leading-snug text-foreground">{guideText(language, chapterTitleId(n))}</span>
        </button>
      </li>;
    })}</ul>
    <div className="mt-auto pt-10"><Preface language={language} /></div>
  </>;
}

const tel = (n: string) => `tel:${n.replaceAll('-', '')}`;

/** 문의 줄: 글자는 그대로, 번호마다 전화 버튼. 번호가 여러 개면 줄에 적힌 번호 글자를 버튼에 그대로 보여 준다. */
function Contact({ text }: { text: string }) {
  const phones = phonesOf(text);
  const [only] = phones;
  if (phones.length === 1 && only) return <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
    <p className="min-w-0 text-base font-bold leading-snug text-foreground">{text}</p>
    <a href={tel(only.tel)} aria-label={only.tel} title={only.tel} className="flex h-12 w-14 shrink-0 items-center justify-center rounded-2xl bg-guide text-white transition-transform duration-200 active:scale-95"><Phone aria-hidden="true" className="h-5 w-5" /></a>
  </div>;
  return <div className="space-y-2.5">
    <p className="text-base font-bold leading-snug text-foreground">{text}</p>
    <div className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2">{phones.map((p) => <a key={p.tel} href={tel(p.tel)} aria-label={p.tel} title={p.tel} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-guide px-2 text-[0.9rem] whitespace-nowrap font-bold tabular-nums text-white transition-transform duration-200 active:scale-95"><Phone aria-hidden="true" className="h-4 w-4 shrink-0" />{p.label}</a>)}</div>
  </div>;
}

type Row = Entry & { text: string };
type Tone = 'plain' | 'soft' | 'warn';
type Block = { contact: Row } | { tone: Tone; rows: Row[] };
const toneOf = (r: Row): Tone => r.warn ? 'warn' : r.kind === 'note' ? 'soft' : 'plain';
const cardTone: Record<Tone, string> = {
  plain: 'divide-guide-line border-guide-line bg-card text-foreground',
  soft: 'divide-guide-line border-guide-line bg-guide-soft text-foreground',
  warn: 'divide-warn-line border-warn-line bg-warn-soft text-warn',
};

/** 한 줄을 그린다. 글자는 그대로 두고, " | "로 나뉜 표 줄만 칸마다 줄을 바꿔 배치한다. */
function Line({ row }: { row: Row }) {
  const base = 'whitespace-pre-line text-[0.95rem] leading-relaxed [overflow-wrap:anywhere]';
  if (row.kind === 'heading') return <p className={`${base} py-4 font-extrabold`}>{row.text}</p>;
  const cells = row.kind === 'row' ? row.text.split(' | ') : [row.text];
  const [first, ...rest] = cells;
  if (rest.length === 0) return <p className={`${base} py-4 font-medium`}>{first}</p>;
  return <div className="py-3.5"><p className={`${base} font-bold`}>{first}</p>{rest.map((cell, i) => <p key={i} className={`${base} mt-0.5 font-medium`}>{cell}</p>)}</div>;
}

export function GuideDetail({ language, chapter, onChapter }: { language: Language; chapter: number; onChapter: (chapter: number) => void }) {
  const rows: Row[] = chapterEntries(chapter).flatMap((e) => { const text = guideText(language, e.id); return text ? [{ ...e, text }] : []; });
  const contacts = rows.filter((r) => r.kind === 'contact');
  // 문의가 하나면 화면 아래에 고정하고, 여러 개(1·2장)면 책자처럼 각 내용 바로 아래에 둔다.
  const inlineContacts = contacts.length > 1;
  // 책자 순서대로 카드로 묶는다(글자는 그대로): 제목·※ 줄·새 굵은 항목은 새 카드, 표 줄 뒤의 일반 줄도 새 카드.
  const blocks: Block[] = [];
  for (const r of rows) {
    if (r.kind === 'contact') { if (inlineContacts) blocks.push({ contact: r }); continue; }
    const last = blocks.at(-1);
    const prev = last && 'rows' in last ? last.rows.at(-1) : undefined;
    const joins = last && 'rows' in last && prev && last.tone === toneOf(r) && r.kind !== 'heading' && r.kind !== 'note' && prev.kind !== 'note' && !r.section && !(r.kind === 'item' && prev.kind === 'row');
    if (joins) last.rows.push(r); else blocks.push({ tone: toneOf(r), rows: [r] });
  }
  return <>
    <nav className="grid grid-cols-8 gap-1.5">{chapterNumbers.map((n) => <button key={n} type="button" disabled={!hasContent(n)} aria-current={n === chapter ? 'page' : undefined} aria-label={guideText(language, chapterTitleId(n))} onClick={() => onChapter(n)} className={`flex h-11 items-center justify-center rounded-full border text-sm font-bold tabular-nums transition-colors duration-200 ${n === chapter ? 'border-guide bg-guide text-white' : 'border-guide-line bg-card text-muted-foreground'} ${hasContent(n) ? 'cursor-pointer' : 'opacity-45'}`}>{n}</button>)}</nav>
    <p className="mt-6 text-sm font-bold tabular-nums text-guide">{two(chapter)}</p>
    <h1 className="mt-1 text-[1.6rem] font-extrabold leading-snug text-foreground [overflow-wrap:anywhere]">{guideText(language, chapterTitleId(chapter))}</h1>
    <div className="mt-5 space-y-3">{blocks.map((b) => 'contact' in b
      ? <div key={b.contact.id} className="rounded-[18px] border border-guide/25 bg-card px-5 py-4"><Contact text={b.contact.text} /></div>
      : <div key={b.rows[0]?.id} className={`divide-y rounded-[18px] border px-5 ${cardTone[b.tone]}`}>{b.rows.map((r) => <Line key={r.id} row={r} />)}</div>)}</div>
    <div className="mt-auto pb-5 pt-10"><Preface language={language} /></div>
    {!inlineContacts && contacts.length > 0 && <div className="sticky bottom-0 -mx-6 -mb-8 space-y-2 border-t border-guide-line bg-card px-6 py-3 sm:-mx-9 sm:px-9">{contacts.map((r) => <Contact key={r.id} text={r.text} />)}</div>}
  </>;
}
