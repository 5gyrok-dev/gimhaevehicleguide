// 「자동차 종합 안내」 화면. 글자·전화번호·링크·금액은 모두 src/data/guideContent.ts 에서만 가져온다.
import { useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { languageNames, languages, type Language } from '@/guide-content';
import { CONTACTS, FINES, GUIDE, LINKS, telHref, type GuideText } from '@/data/guideContent';

export const guideText = (language: Language): GuideText => GUIDE[language] ?? GUIDE.ko;

export function LanguageButton({ language, label, onClick }: { language: Language; label: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} aria-label={label} title={label} className="inline-flex h-11 shrink-0 cursor-pointer items-center">
    <span className="inline-flex items-center gap-1 rounded-full border border-guide/25 bg-guide-soft px-2 py-1 text-[11.5px] font-bold leading-normal text-guide"><Globe aria-hidden="true" className="h-[13px] w-[13px]" />{language.toUpperCase()}</span>
  </button>;
}

export function LanguageSheet({ language, title, onPick, onClose }: { language: Language; title: string; onPick: (lang: Language) => void; onClose: () => void }) {
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="guide-sheet w-full max-w-[480px] rounded-t-3xl bg-card px-5 pb-8 pt-3">
      <div aria-hidden="true" className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
      <ul className="space-y-1.5">{languages.map((lang) => <li key={lang}>
        <button type="button" lang={lang} aria-pressed={lang === language} onClick={() => { onPick(lang); onClose(); }} className={`flex min-h-14 w-full cursor-pointer items-center justify-between rounded-2xl border px-5 text-left text-lg font-bold transition-colors duration-200 ${lang === language ? 'border-guide bg-guide-soft text-guide' : 'border-transparent text-foreground hover:bg-guide-soft'}`}>
          <span className="flex items-center gap-3"><span aria-hidden="true" className={`flex h-7 w-9 items-center justify-center rounded-lg text-xs font-bold ${lang === language ? 'bg-guide text-white' : 'bg-guide-soft text-guide'}`}>{lang.toUpperCase()}</span>{languageNames[lang]}</span>{lang === language && <Check aria-hidden="true" className="h-5 w-5" />}
        </button>
      </li>)}</ul>
    </div>
  </div>;
}

/* ───────── 아이콘 (시안 부록 A·B의 경로 그대로) ───────── */
const TILE_ICONS = [
  '<circle cx="12" cy="12" r="9"/><path d="M7.5 8.5l2 7 2.5-6 2.5 6 2-7M6.5 11.5h11M6.5 14h11"/>',
  '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/><path d="m9 15 2 2 4-4"/>',
  '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/>',
  '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h2.5l2 6.5M5.5 17.5 9 9h6l3.5 8.5M9 9 8 6H6"/>',
  '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
  '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
];
const FORBID_ICONS = [
  '<path d="M8 21V11a4 4 0 0 1 8 0v10"/><path d="M6 21h12"/><path d="M12 7V4.5M10 4.5h4"/><path d="M8 14H5.5v3H8M16 14h2.5v3H16"/>',
  '<path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6"/>',
  '<rect x="4" y="3.5" width="16" height="14" rx="2.5"/><path d="M4 11h16"/><path d="M8 17.5V21M16 17.5V21"/><circle cx="8" cy="14.3" r=".9"/><circle cx="16" cy="14.3" r=".9"/>',
  '<rect x="4" y="3" width="16" height="3.2" rx=".6"/><rect x="4" y="8.4" width="16" height="3.2" rx=".6"/><rect x="4" y="13.8" width="16" height="3.2" rx=".6"/><path d="M4 20h16"/>',
  '<circle cx="12" cy="4.8" r="1.9"/><path d="M12 8.5v6M8 11l4-2.5 4 2.5"/><path d="M12 14.5 9.5 21M12 14.5l2.5 6.5"/>',
];
const I = {
  form: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h8"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  external: '<path d="M14 3h7v7"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
};
function Icon({ d, w = 2, className }: { d: string; w?: number; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={className ?? ''} dangerouslySetInnerHTML={{ __html: d }} />;
}

/** 문구 안의 표시 처리: **굵게**, {{파란 숫자}}, \n 줄바꿈. 글자 자체는 바꾸지 않는다. */
export function RichText({ text }: { text: string }) {
  return <>{text.split('\n').map((line, i) => <span key={i}>{i > 0 && <br />}{line.split(/(\*\*.+?\*\*|\{\{.+?\}\})/).map((part, j) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? <b key={j}>{part.slice(2, -2)}</b>
      : part.startsWith('{{') && part.endsWith('}}') && part.length > 4 ? <span key={j} className="vg-hl">{part.slice(2, -2)}</span>
        : part)}</span>)}</>;
}

type Call = { n: string; label?: string };
function Contact({ t, calls, bare = false, stacked = false }: { t: GuideText; calls: Call[]; bare?: boolean; stacked?: boolean }) {
  return <div className={`vg-contact${bare ? ' bare' : ''}`}>
    <div className="vg-contact-h">{t.common.call}</div>
    <div className={`vg-calls${stacked ? ' stacked' : ''}`}>{calls.map((c) => <a key={c.n} className="vg-call" href={telHref(c.n)}><Icon d={I.phone} />{c.label ? <span><small>{c.label}</small>{c.n}</span> : c.n}</a>)}</div>
  </div>;
}
const Notice = ({ text, info = false }: { text: string; info?: boolean }) => <div className={`vg-notice${info ? ' info' : ''}`}><RichText text={text} /></div>;
const K = ({ children, rowSpan }: { children: React.ReactNode; rowSpan?: number }) => <td className="k" {...(rowSpan ? { rowSpan } : {})}><div className="kin">{children}</div></td>;
function Seg({ labels, value, onChange }: { labels: [string, string]; value: number; onChange: (i: number) => void }) {
  return <div className="vg-seg" role="tablist">{labels.map((label, i) => <button key={i} type="button" role="tab" aria-selected={value === i} className={value === i ? 'on' : ''} onClick={() => onChange(i)}>{label}</button>)}</div>;
}
const Footer = ({ t }: { t: GuideText }) => <footer className="vg-footer">{t.common.footer}</footer>;
const delinquentCalls = (t: GuideText): Call[] => [{ n: CONTACTS.delinquentTax, label: t.common.labelTax }, { n: CONTACTS.delinquentFine, label: t.common.labelFine }];
const won = (n: number) => n.toLocaleString('en-US');

export function GuideHome({ language, onApply, onOpen }: { language: Language; onApply: () => void; onOpen: (page: number) => void }) {
  const t = guideText(language);
  return <>
    <button type="button" className="vg-home" onClick={onApply}>
      <span className="t"><Icon d={I.form} w={1.6} /></span>
      <span className="tx"><b>{t.common.formTitle}</b><small>{t.common.formSub}</small></span>
      <Icon d={I.right} className="go" />
    </button>
    <h2 className="vg-sec-h">{t.common.guideTitle}</h2>
    <div className="vg-fill">{t.tiles.map((name, i) => <button key={i} type="button" className="vg-tile" onClick={() => onOpen(i + 1)}><Icon d={TILE_ICONS[i] ?? ''} w={1.7} /><b>{name}</b></button>)}</div>
    <Footer t={t} />
  </>;
}

function P1({ t }: { t: GuideText }) {
  const [tab, setTab] = useState(0);
  const p = t.p1;
  return <>
    <Seg labels={[p.tabTax, p.tabCar]} value={tab} onChange={setTab} />
    {tab === 0 ? <div className="vg-card">
      <p className="vg-big-row">{p.taxLead}</p>
      <dl className="vg-kv vg-emphasis-labels mt"><div><dt>{p.deadlineLabel}</dt><dd><RichText text={p.deadline} /><small>{p.deadlineSub}</small></dd></div></dl>
      <Notice text={p.taxWarn} />
      <Contact t={t} calls={CONTACTS.acquisitionTax.map((n) => ({ n }))} stacked />
    </div> : <div className="vg-card">
      <p className="vg-big-row">{p.carLead}</p>
      <Notice text={p.carWarn} />
      <Contact t={t} calls={CONTACTS.vehicleTax.map((n) => ({ n }))} stacked />
    </div>}
  </>;
}
function P2({ t }: { t: GuideText }) {
  const p = t.p2;
  return <>
    <p className="vg-lead"><RichText text={p.lead} /></p>
    <div className="vg-card">
      <table className="vg-tbl c3">
        <thead><tr><th className="c">{p.colType}</th><th>{p.colDeadline}</th><th>{p.colBase}</th></tr></thead>
        <tbody>{t.common.reasons.map((r, i) => <tr key={i}><K>{r.name}</K><td><span className="n">{r.days}</span></td><td className="b">{p.bases[i] ?? ''}</td></tr>)}</tbody>
      </table>
      <Notice text={p.warn} />
      <details className="vg-details">
        <summary>{p.docsTitle}<Icon d={I.down} /></summary>
        <div className="in">
          <div className="doc"><b>{p.docCommonLabel}</b>{p.docCommon}</div>
          <div className="doc"><b>{p.docBuyerLabel}</b>{p.docBuyer}</div>
          <div className="doc"><b>{p.docSellerLabel}</b>{p.docSeller}</div>
        </div>
      </details>
      <Contact t={t} calls={[{ n: CONTACTS.transferPenalty, label: p.labelPenalty }, { n: CONTACTS.transferRegistration, label: p.labelRegistration }]} />
    </div>
  </>;
}
function P3({ t }: { t: GuideText }) {
  const p = t.p3;
  return <>
    <p className="vg-lead"><RichText text={p.lead} /></p>
    <div className="vg-card">
      <dl className="vg-kv vg-emphasis-labels"><div><dt>{p.label}</dt><dd className="lg"><RichText text={p.value} /><small>{p.sub}</small></dd></div></dl>
      <Notice text={p.warn} />
      <details className="vg-details">
        <summary>{p.docsTitle}<Icon d={I.down} /></summary>
        <div className="in"><ol className="docs">{p.docs.map((d, i) => <li key={i}>{d}</li>)}</ol></div>
      </details>
      <Contact t={t} calls={[{ n: CONTACTS.deregistration }]} />
    </div>
  </>;
}
function P4({ t }: { t: GuideText }) {
  const p = t.p4;
  const reasons = t.common.reasons;
  return <div className="vg-card">
    <table className="vg-tbl c3 grp">
      <thead><tr><th className="c">{p.colReport}</th><th>{p.colType}</th><th>{p.colDeadline}</th></tr></thead>
      <tbody>
        <tr><K>{p.use}</K><td colSpan={2} className="b"><RichText text={p.useText} /></td></tr>
        {reasons.map((r, i) => <tr key={i} className={i === 0 ? 'g' : ''}>{i === 0 && <K rowSpan={reasons.length}>{p.change}<small>{p.changeSub}</small></K>}<td className="b">{r.name}</td><td><span className="n">{r.days}</span></td></tr>)}
        <tr className="g"><K>{p.close}</K><td className="b"><RichText text={p.closeText} /></td><td><span className="n">{p.closeDays}</span></td></tr>
      </tbody>
    </table>
    <Notice text={p.warn} />
    <Contact t={t} calls={[{ n: CONTACTS.twoWheeler }]} />
  </div>;
}
function P5({ t }: { t: GuideText }) {
  const p = t.p5;
  return <>
    <p className="vg-lead"><RichText text={p.lead} /><small><RichText text={p.note} /></small></p>
    <div className="vg-card">
      <dl className="vg-kv vg-inspection-kv">
        <div><dt>{p.labelPrep}</dt><dd><RichText text={p.prep} /></dd></div>
        <div><dt>{p.labelCycle}</dt><dd>{p.cycle.map((c, i) => <div key={i} className={i > 0 ? 'gap' : ''}>{c.t}<small>{c.s}</small></div>)}</dd></div>
        <div><dt>{p.labelPeriod}</dt><dd><RichText text={p.period} /><small>{p.periodSub}</small></dd></div>
        <div><dt>{p.labelAlert}</dt><dd><RichText text={p.alert} /><small>{p.alertSub}</small></dd></div>
      </dl>
      <Notice text={p.warn} />
      <Contact t={t} calls={[{ n: CONTACTS.inspection }]} />
    </div>
  </>;
}
function P6({ t }: { t: GuideText }) {
  const p = t.p6;
  const rows: [string, string[]][] = [[p.moto, [p.pill1, p.pillProp]], [p.private, [p.pill1, p.pillProp]], [p.business, [p.pill1, p.pill2, p.pillProp]]];
  return <>
    <p className="vg-lead"><RichText text={p.lead} /></p>
    <div className="vg-card">
      {rows.map(([name, pills], i) => <div key={i} className={`vg-vrow${name === p.business ? ' business' : ''}`}><b>{name}</b><div>{pills.map((x, j) => <span key={j}>{x}</span>)}</div></div>)}
      <Notice text={p.info} info />
      <Notice text={p.warn} />
      <Contact t={t} calls={[{ n: CONTACTS.insurance }]} />
    </div>
  </>;
}
function P7({ t }: { t: GuideText }) {
  const [tab, setTab] = useState(0);
  const p = t.p7;
  const fines: [string, readonly (readonly [number, number])[]][] = [[p.placeGeneral, [FINES.general.car, FINES.general.van]], [p.placeChild, [FINES.child.car, FINES.child.van]]];
  const cars = [p.carPassenger, p.carVan];
  return <>
    <p className="vg-lead"><RichText text={p.lead} /></p>
    <Seg labels={[p.tabFine, p.tabRoad]} value={tab} onChange={setTab} />
    <div className="vg-card">
      {tab === 0 ? <>
        <p className="vg-desc">{p.unit}<span className="sep" aria-hidden="true">|</span>{p.discount}</p>
        <table className="vg-tbl c4">
          <thead><tr><th className="c">{p.colPlace}</th><th className="c">{p.colCar}</th><th className="c">{p.colFine}</th><th className="c">{p.colPay}</th></tr></thead>
          <tbody>{fines.map(([place, list], gi) => list.map(([fine, pay], i) => <tr key={`${gi}-${i}`}>{i === 0 && <K rowSpan={list.length}><RichText text={place} /></K>}<td className="c">{cars[i] ?? ''}</td><td className="c num">{won(fine)}</td><td className="c num sub">{won(pay)}</td></tr>))}</tbody>
        </table>
      </> : <>
        <table className="vg-tbl">
          <tbody>{p.road.map((r, i) => <tr key={i}><td>{r.line}</td><td className="c"><span className="rule">{r.rule}</span>{r.sub && <small>{r.sub}</small>}</td></tr>)}</tbody>
        </table>
        <div className="vg-forbid">
          <div className="gh"><i /><b>{p.forbidTitle}</b><i /></div>
          <div className="gr">{p.forbid.map((label, i) => <div key={i}><Icon d={FORBID_ICONS[i] ?? ''} w={1.7} /><span>{label}</span></div>)}</div>
        </div>
      </>}
      <Contact t={t} calls={[{ n: CONTACTS.parking }]} />
    </div>
    <a className="vg-link" href={LINKS.parkingSms} target="_blank" rel="noopener noreferrer">
      <span className="t"><b>{p.linkTitle}</b><small>{p.linkSub}</small></span>
      <span className="pill">{p.linkPill}<Icon d={I.external} /></span>
    </a>
  </>;
}
function P8({ t }: { t: GuideText }) {
  const p = t.p8;
  return <>
    <p className="vg-lead"><RichText text={p.lead} /></p>
    {p.items.map((item, i) => <div key={i} className="vg-row"><em>{String(i + 1).padStart(2, '0')}</em><div><h3>{item.t}</h3>{item.d && <p><RichText text={item.d} /></p>}</div></div>)}
    <div className="vg-card after-rows"><Contact t={t} calls={delinquentCalls(t)} bare /></div>
  </>;
}
function P9({ t }: { t: GuideText }) {
  const p = t.p9;
  return <div className="vg-card">
    <table className="vg-tbl">
      <thead><tr><th className="c">{p.colMethod}</th><th>{p.colInfo}</th></tr></thead>
      <tbody>
        <tr><K>{p.direct}</K><td><RichText text={p.directText} /></td></tr>
        <tr><K>{p.virtual}</K><td><RichText text={p.virtualText} /></td></tr>
        <tr><K>{p.card}</K><td><RichText text={p.cardTitle} /><small>{p.cardSub}</small></td></tr>
        <tr><K>{p.wetax}</K><td>
          <ol className="st">{p.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          <a className="wl" href={LINKS.wetax} target="_blank" rel="noopener noreferrer">{LINKS.wetaxLabel}<Icon d={I.external} /></a>
        </td></tr>
      </tbody>
    </table>
    <Contact t={t} calls={delinquentCalls(t)} />
  </div>;
}

const PAGES = [P1, P2, P3, P4, P5, P6, P7, P8, P9];
export const guidePageCount = PAGES.length;

export function GuideDetail({ language, page, onPage }: { language: Language; page: number; onPage: (page: number) => void }) {
  const t = guideText(language);
  const Page = PAGES[page - 1] ?? P1;
  return <>
    <nav className="vg-tabs">{PAGES.map((_, i) => <button key={i} type="button" aria-current={i + 1 === page ? 'page' : undefined} aria-label={t.titles[i] ?? String(i + 1)} className={i + 1 === page ? 'on' : ''} onClick={() => onPage(i + 1)}>{i + 1}</button>)}</nav>
    <div className="vg-ptitle"><small>{String(page).padStart(2, '0')}</small><h2>{t.titles[page - 1] ?? ''}</h2></div>
    <Page key={page} t={t} />
    <div className="vg-pager">
      {page > 1 && <button type="button" className="prev" onClick={() => onPage(page - 1)}>← {t.common.prev}</button>}
      {page < PAGES.length && <button type="button" className="next" onClick={() => onPage(page + 1)}>{t.common.next} →</button>}
    </div>
    <Footer t={t} />
  </>;
}
