import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Download, FileText, Image as ImageIcon, ArrowRight, Car, ChevronLeft, ChevronRight, Coins, ListChecks, Receipt, Route as RouteIcon, RotateCcw, Share2, SquareParking, X, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GuideDetail, GuideHome, LanguageButton, LanguageSheet, guideText } from '@/components/vehicle-guide/GuideScreens';
import { documentFields, documentTitle, fieldText, languageNames, downloadText, languages, previewSize, t, type DocumentKey, type Language } from '@/guide-content';
import transferBothPreview from '@/assets/form_transfer_both.png.asset.json';
import transferSellerPreview from '@/assets/form_transfer_seller.png.asset.json';
import transferRepresentativePreview from '@/assets/form_transfer_representative.png.asset.json';
import certificatePreview from '@/assets/form_certificate.png.asset.json';
import numberPreview from '@/assets/form_number_form.png.asset.json';
import flowImage from '@/assets/registration_guide_icon.png.asset.json';
import kioskImage from '@/assets/form_to_ticket.png.asset.json';
import transferBothPdf from '@/assets/transfer_both_dl.pdf.asset.json';
import transferSellerPdf from '@/assets/transfer_seller_dl.pdf.asset.json';
import transferRepresentativePdf from '@/assets/transfer_rep_dl.pdf.asset.json';
import certificatePdf from '@/assets/certificate_dl.pdf.asset.json';
import numberPdf from '@/assets/number_dl.pdf.asset.json';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: '김해시 외국인 자동차 등록 안내' },
    { name: 'description', content: '외국인 주민을 위한 김해시 자동차 명의 이전·번호 변경 신청서 작성 안내' },
    { property: 'og:title', content: '김해시 외국인 자동차 등록 안내' },
    { property: 'og:description', content: '5개 언어로 확인하는 차량 명의 이전·번호 변경 신청서 작성 안내' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Guide,
});

type Step = 'start' | 'language' | 'home' | 'guideDetail' | 'service' | 'visitor' | 'preparation' | 'insurance' | 'insuranceNote' | 'check' | 'checkNote' | 'address' | 'addressNote' | 'example' | 'finish';
type Service = 'transfer' | 'number';
type Visitor = 'together' | 'seller' | 'buyer' | 'representative';
const docs: Record<DocumentKey, { preview: string; pdf: string; file: string }> = {
  transferBoth: { preview: transferBothPreview.url, pdf: transferBothPdf.url, file: '이전등록신청서' },
  transferSeller: { preview: transferSellerPreview.url, pdf: transferSellerPdf.url, file: '이전등록신청서_양도인만_방문' },
  transferRepresentative: { preview: transferRepresentativePreview.url, pdf: transferRepresentativePdf.url, file: '이전등록신청서_대리인만_방문' },
  certificate: { preview: certificatePreview.url, pdf: certificatePdf.url, file: '자동차양도증명서' },
  numberForm: { preview: numberPreview.url, pdf: numberPdf.url, file: '자동차변경등록신청서' },
};

const SHARE_URL = 'https://gimhaevehicleguide.lovable.app';

async function saveFile(url: string, name: string, type: string) {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  try {
    const blob = await (await fetch(url)).blob();
    const file = new File([blob], name, { type });
    if (isIOS && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    }
    const href = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 60000);
  } catch {
    window.open(url, '_blank');
  }
}

function FormWithLabels({ doc, language, alt, onDoubleClick }: { doc: DocumentKey; language: Language; alt: string; onDoubleClick?: () => void }) {
  return <div className="relative w-full select-none" onDoubleClick={onDoubleClick}>
    <img src={docs[doc].preview} alt={alt} draggable={false} className="block h-auto w-full" />
    {language !== 'ko' && documentFields[doc].map((m, i) => <span key={i} className="pointer-events-none absolute whitespace-nowrap rounded-[0.3em] border border-primary/35 bg-card/95 px-[0.4em] py-[0.05em] text-[clamp(7px,1.75cqw,14px)] font-bold leading-tight text-primary shadow-[0_1px_3px_var(--shadow-app)]" style={{ top: `${m.y / previewSize.h * 100}%`, ...(m.a === 'l' ? { right: `${100 - m.x / previewSize.w * 100}%` } : { left: `${m.x / previewSize.w * 100}%` }) }}>{fieldText(m.f, language)}</span>)}
  </div>;
}

function Guide() {
  const [step, setStep] = useState<Step>('start');
  const [history, setHistory] = useState<Step[]>([]);
  const [language, setLanguage] = useState<Language>('ko');
  const [service, setService] = useState<Service | null>(null);
  const [visitor, setVisitor] = useState<Visitor | null>(null);
  const [insurance, setInsurance] = useState<boolean | null>(null);
  const [knowsAddress, setKnowsAddress] = useState<boolean | null>(null);
  const [docIndex, setDocIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [chapter, setChapter] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
  const c = t(language);
  const dl = downloadText[language];
  const selectedDocs: DocumentKey[] = service === 'number' ? ['numberForm'] : visitor === 'representative' ? ['transferRepresentative', 'certificate'] : visitor === 'seller' ? ['transferSeller', 'certificate'] : ['transferBoth', 'certificate'];
  const currentDoc: DocumentKey = selectedDocs[docIndex] ?? 'transferBoth';
  const docName = (d: DocumentKey) => c[documentTitle[d]];
  const exampleSteps: Step[] = selectedDocs.map(() => 'example');
  const sequence: Step[] = service === 'number' ? ['language', 'service', ...exampleSteps, 'finish'] : ['language', 'service', ...([ 'visitor' as Step, ...(visitor && visitor !== 'together' ? ['preparation' as Step] : []), 'insurance' as Step, ...(insurance === false ? ['insuranceNote' as Step] : []), 'check' as Step, 'address' as Step, ...(knowsAddress === false ? ['addressNote' as Step] : []), ...exampleSteps, 'finish' as Step])];
  const progress = Math.max(1, sequence.indexOf(step === 'checkNote' ? 'check' : step === 'insuranceNote' ? 'insurance' : step === 'addressNote' ? 'address' : step) + 1 + (step === 'example' ? docIndex : 0));

  const go = (next: Step) => {
    setHistory(prev => [...prev, step]);
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const back = () => {
    if (step === 'example' && docIndex > 0) { setDocIndex(i => i - 1); return; }
    const previous = history.at(-1);
    if (previous) { setHistory(h => h.slice(0, -1)); setStep(previous); window.scrollTo({ top: 0, behavior: 'instant' }); }
  };
  const reset = () => { setStep('start'); setHistory([]); setLanguage('ko'); setService(null); setVisitor(null); setInsurance(null); setKnowsAddress(null); setDocIndex(0); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const shareLink = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: c.app, text: c.shareText, url: SHARE_URL }); return; }
      await navigator.clipboard.writeText(SHARE_URL); toast(c.shareCopied);
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      try { await navigator.clipboard.writeText(SHARE_URL); toast(c.shareCopied); } catch { window.open(SHARE_URL, '_blank'); }
    }
  };
  const isGuide = step === 'home' || step === 'guideDetail';
  const g = guideText(language);
  const openZoom = () => { setZoom(1); setOffset({ x: 0, y: 0 }); setZoomed(true); };
  useEffect(() => {
    if (!zoomed) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setZoomed(false); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [zoomed]);
  const imageAlt = `${docName(currentDoc)} — ${c.original}`;

  const Primary = ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => <Button size="guide" variant="guide" onClick={onClick} className="w-full justify-between text-left"><span>{children}</span><ArrowRight aria-hidden="true" /></Button>;
  const Choice = ({ title, detail, onClick, i = 0 }: { title: string; detail?: string; onClick: () => void; i?: number }) => <Button variant="choice" size="choice" onClick={onClick} className="guide-stagger w-full justify-between text-left" style={{ animationDelay: `${i * 60}ms` }}><span className="min-w-0 flex-1 whitespace-normal"><span className="block text-xl font-bold leading-snug">{title}</span>{detail && <span className="mt-1 block text-xs font-normal leading-snug text-muted-foreground">{detail}</span>}</span><ChevronRight aria-hidden="true" className="ml-3 shrink-0" /></Button>;

  return <div className="min-h-screen bg-app">
    <div lang={isGuide ? language : undefined} className={`mx-auto flex min-h-screen w-full flex-col bg-app shadow-[0_8px_48px_var(--shadow-app)] ${isGuide ? 'vg max-w-[480px]' : 'max-w-[560px]'}`}>
      {isGuide ? <header className="vg-top">
        <button type="button" onClick={back} aria-label={c.back} title={c.back} className="vg-back"><ChevronLeft aria-hidden="true" /></button>
        <h1 className={step === 'home' ? 'home' : ''}>{step === 'home' ? g.common.appTitle : g.common.guideTitle}</h1>
        <div className="justify-self-end"><LanguageButton language={language} label={c.language} onClick={() => setLangOpen(true)} /></div>
      </header> : <header className="px-6 pt-6 sm:px-9">
        <div className="flex min-h-11 items-center justify-between gap-3">
          {step !== 'start' ? <Button variant="ghost" size="icon" onClick={back} aria-label={c.back} title={c.back} className="-ml-2 shrink-0"><ArrowLeft /></Button> : <div className="h-9 w-9 shrink-0" />}
          <span className="text-center text-sm font-bold leading-snug text-muted-foreground [word-break:keep-all]">{c.app}</span>
          <div className="flex min-w-9 shrink-0 items-center justify-end gap-2">{step !== 'start' && !isGuide && <span className="whitespace-nowrap text-right text-sm font-semibold tabular-nums text-muted-foreground">{`${progress} / ${sequence.length}`}</span>}{step !== 'start' && step !== 'language' && <LanguageButton language={language} label={c.language} onClick={() => setLangOpen(true)} />}</div>
        </div>
        {step !== 'start' && !isGuide && <div role="progressbar" aria-valuenow={progress} aria-valuemin={1} aria-valuemax={sequence.length} className="mt-4 h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${progress / sequence.length * 100}%` }} /></div>}
      </header>}
      <main key={`${step}-${docIndex}`} className={isGuide ? 'vg-main' : 'guide-enter flex w-full flex-1 flex-col px-6 pb-8 pt-9 sm:px-9'}>
        {step === 'start' && <div className="flex flex-1 flex-col justify-center pb-14 pt-0">
          <div className="mx-auto mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-bold tracking-wider text-secondary-foreground"><span className="h-2.5 w-2.5 rounded-full bg-primary" />VEHICLE REGISTRATION</div>
          <h1 className="text-center text-[2.2rem] font-extrabold leading-tight text-foreground">{c.startTitle}</h1>
          <div className="my-6 flex justify-center"><img src={flowImage.url} alt="" draggable={false} className="h-auto w-full max-w-[420px]" /></div>
          <div className="mt-6"><Primary onClick={() => go('language')}>START</Primary></div>
        </div>}
        {step === 'language' && <>
          <p className="mb-2 text-xs font-bold uppercase text-primary">LANGUAGE</p><h1 className="mb-8 text-[1.9rem] font-extrabold leading-snug">{c.language}</h1>
          <div className="space-y-3">{languages.map((lang, i) => <Choice key={lang} i={i} title={languageNames[lang]} onClick={() => { setLanguage(lang); go('home'); }} />)}</div>
          <div className="mt-auto" />
        </>}
        {step === 'home' && <GuideHome language={language} onApply={() => go('service')} onOpen={(n) => { setChapter(n); go('guideDetail'); }} />}
        {step === 'guideDetail' && <GuideDetail language={language} page={chapter} onPage={(n) => { setChapter(n); window.scrollTo({ top: 0, behavior: 'instant' }); }} />}
        {step === 'service' && <>
          <p className="mb-2 text-xs font-bold uppercase text-primary">01 · SERVICE</p><h1 className="mb-8 text-[1.9rem] font-extrabold leading-snug">{c.service}</h1>
          <div className="space-y-4"><Choice title={c.transfer} detail={c.transferDetail} onClick={() => { if (service !== 'transfer') { setService('transfer'); setVisitor(null); setInsurance(null); setKnowsAddress(null); } setDocIndex(0); go('visitor'); }} /><Choice i={1} title={c.number} detail={c.numberDetail} onClick={() => { if (service !== 'number') { setService('number'); setVisitor(null); setInsurance(null); setKnowsAddress(null); } setDocIndex(0); go('example'); }} /></div>
          <div className="mt-auto" />
        </>}
        {step === 'visitor' && <>
          <p className="mb-2 text-xs font-bold uppercase text-primary">02 · VISIT</p><h1 className="mb-7 whitespace-nowrap text-[1.55rem] font-extrabold leading-snug">{c.visitor}</h1>
          <div className="space-y-3"><Choice title={c.together} onClick={() => { setVisitor('together'); setDocIndex(0); go('insurance'); }} /><Choice i={1} title={c.seller} onClick={() => { setVisitor('seller'); setDocIndex(0); go('preparation'); }} /><Choice i={2} title={c.buyer} onClick={() => { setVisitor('buyer'); setDocIndex(0); go('preparation'); }} /><Choice i={3} title={c.representative} detail={c.representativeDetail} onClick={() => { setVisitor('representative'); setDocIndex(0); go('preparation'); }} /></div>
          <div className="mt-6 space-y-2 rounded-2xl border border-primary/35 bg-cream px-5 py-4 text-center">{[c.roleSeller, c.roleBuyer].map(r => <p key={r} className="text-lg font-bold leading-snug text-foreground">{r}</p>)}</div>
          <div className="mt-auto" />
        </>}
        {step === 'preparation' && <>
          <p className="mb-2 text-xs font-bold uppercase text-primary">03 · PREPARATION</p><h1 className={`whitespace-pre-line font-extrabold leading-snug ${visitor === 'seller' ? 'text-[1.7rem] sm:text-[1.9rem]' : visitor === 'representative' ? 'text-[1.15rem] sm:text-[1.5rem]' : 'text-[1.35rem] sm:text-[1.9rem]'} ${visitor === 'buyer' ? 'mb-4' : 'mb-7'}`}>{visitor === 'representative' ? c.representativeNeed : visitor === 'seller' ? c.sellerNeed : c.buyerNeed}</h1>
          {visitor === 'buyer' && <p className="text-base font-medium text-muted-foreground">{c.buyerNeedNote}</p>}
          <div className="mt-8 rounded-2xl border border-primary/30 bg-cream px-5 py-5"><p className="mb-3 text-lg font-bold">{c.docsTitle}</p><ol className="list-inside list-decimal space-y-2 text-lg font-semibold leading-snug"><li>{c.transferForm}</li><li>{c.certificate}</li></ol></div>
          <div className="mt-auto" />
          <div className="pt-6"><Primary onClick={() => go('insurance')}>{c.understood}</Primary></div>
        </>}
        {step === 'insurance' && <>
          <p className="mb-2 text-xs font-bold uppercase text-primary">03 · INSURANCE</p><h1 className="mb-8 text-[1.9rem] font-extrabold leading-snug">{c.insurance}</h1>
          <div className="space-y-3"><Choice title={c.yes} onClick={() => { setInsurance(true); go('check'); }} /><Choice i={1} title={c.no} onClick={() => { setInsurance(false); go('insuranceNote'); }} /></div>
          <div className="mt-auto" />
        </>}
        {step === 'insuranceNote' && <>
          <p className="mb-2 text-xs font-bold uppercase text-primary">03 · INSURANCE</p><h1 className="text-[1.9rem] font-extrabold leading-snug">{c.insuranceNote}</h1>
          <div className="mt-auto" />
          <div className="pt-6"><Primary onClick={() => go('check')}>{c.continue}</Primary></div>
        </>}
        {step === 'check' && <>
          <p className="mb-2 text-xs font-bold uppercase text-primary">04 · CHECK</p><h1 className="mb-3 whitespace-pre-line text-[1.6rem] font-extrabold leading-snug">{c.check}</h1>
          <p className="mb-7 text-sm font-medium text-muted-foreground">{c.checkSub}</p>
          <div className="space-y-3"><Choice title={c.checkYes} onClick={() => go('address')} /><Choice i={1} title={c.checkNo} onClick={() => go('checkNote')} /></div>
          <div className="mt-auto" />
        </>}
        {step === 'checkNote' && <>
          <p className="mb-2 text-xs font-bold uppercase text-primary">04 · CHECK</p><h1 className={`text-[1.45rem] font-extrabold leading-snug ${language === 'ko' ? 'whitespace-nowrap' : ''}`}>{c.checkNoteTitle}</h1>
          <div className="mt-5 space-y-3"><div className="rounded-2xl border border-primary/30 bg-cream px-5 py-4"><p className="flex items-start gap-2 text-lg font-bold leading-snug"><span className="shrink-0 text-primary">①</span><span className="whitespace-pre-line">{c.checkStep1}</span></p><p className="mt-1.5 text-center text-sm font-medium text-muted-foreground">{c.checkStep1Sub}</p></div><div className="rounded-2xl border border-primary/30 bg-cream px-5 py-4"><p className="flex items-start gap-2 text-lg font-bold leading-snug"><span className="shrink-0 text-primary">②</span><span className="whitespace-pre-line">{c.checkStep2}</span></p></div></div>
          <div className="mt-5 rounded-2xl border border-primary/30 bg-primary/5 px-5 py-4"><p className="flex items-center gap-2 text-lg font-bold leading-snug"><ListChecks aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />{c.checkListTitle}</p><ul className="mt-2 space-y-1.5">{(c.checkItems as readonly string[]).map((item, idx) => { const icons: typeof Receipt[] = [Receipt, Coins, Car, SquareParking, RouteIcon]; const Icon = icons[idx] ?? Receipt; return <li key={item} className="flex items-center gap-2 text-base font-semibold leading-snug"><Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />{item}</li>; })}</ul></div>
          <div className="pt-6"><Primary onClick={() => go('address')}>{c.understood}</Primary></div>
        </>}
        {step === 'address' && <>
          <p className="mb-2 text-xs font-bold uppercase text-primary">05 · ADDRESS</p><h1 className="mb-8 text-[1.4rem] font-extrabold leading-snug sm:text-[1.9rem]">{c.address}</h1>
          <div className="space-y-3"><Choice title={c.addressYes} onClick={() => { setKnowsAddress(true); setDocIndex(0); go('example'); }} /><Choice i={1} title={c.addressNo} onClick={() => { setKnowsAddress(false); go('addressNote'); }} /></div>
          <div className="mt-auto" />
        </>}
        {step === 'addressNote' && <>
          <p className="mb-2 text-xs font-bold uppercase text-primary">05 · ADDRESS</p><h1 className="text-[1.9rem] font-extrabold leading-snug">{c.addressTitle}</h1>
          <p className="mt-5 whitespace-nowrap text-center text-[0.95rem] font-semibold leading-snug">{c.addressBody}</p>
          <p className="mt-4 whitespace-nowrap rounded-xl bg-cream px-3 py-3 text-center text-[0.9rem] font-medium">{c.addressHelp}</p>
          <div className="mt-auto" />
          <div className="pt-6"><Primary onClick={() => { setDocIndex(0); go('example'); }}>{c.addressDone}</Primary></div>
        </>}
        {step === 'example' && <>
          <div className="mb-5 flex items-start justify-between gap-3"><div><p className="mb-2 text-xs font-bold uppercase text-primary">{service === 'number' ? '02' : '06'} · FORMS</p><h1 className="text-[1.8rem] font-extrabold leading-snug">{c.examples}</h1></div><div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary/10"><FileText aria-hidden="true" className="h-8 w-8 text-primary" /></div></div>
          <div className="mb-4 flex items-center gap-3"><span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{docIndex + 1} / {selectedDocs.length}</span><span className="min-w-0 text-lg font-bold leading-snug">{docName(currentDoc)}</span></div>
          <Button variant="paper" size="paper" onClick={openZoom} className="group w-full overflow-hidden" aria-label={`${docName(currentDoc)} ${c.zoom}`}><div className="w-full [container-type:inline-size]"><FormWithLabels doc={currentDoc} language={language} alt={imageAlt} /></div></Button>
          <div className="mt-3 grid grid-cols-2 gap-2"><Button variant="outline" onClick={openZoom} className="h-11 min-w-0 px-2 text-base"><ZoomIn /><span className="truncate">{c.zoom}</span></Button><Button variant="outline" onClick={() => setSaveOpen(true)} className="h-11 min-w-0 border-primary/40 bg-primary/15 px-2 text-base text-primary hover:bg-primary/25 hover:text-primary"><Download /><span className="truncate">{dl.download}</span></Button></div>
          <div className="mt-8"><Primary onClick={() => { if (docIndex < selectedDocs.length - 1) { setDocIndex(i => i + 1); window.scrollTo({ top: 0, behavior: 'instant' }); } else go('finish'); }}>{docIndex < selectedDocs.length - 1 ? c.nextDoc : c.afterWrite}</Primary></div>
        </>}
        {step === 'finish' && <>
          <p className="mb-2 text-xs font-bold uppercase text-primary">{service === 'number' ? '03' : '07'} · FINAL STEP</p><h1 className="mb-5 mt-16 whitespace-pre-line text-center text-[1.7rem] font-extrabold leading-snug sm:text-[1.9rem]">{c.finishLead}</h1>
          <p className="mt-3 text-center text-base text-muted-foreground">{c.finishNote}</p>
          <div className="my-8 flex justify-center"><img src={kioskImage.url} alt="" draggable={false} className="h-44 w-auto" /></div>
          <Button variant="guide" size="guide" onClick={reset} className="w-full justify-center text-center"><span className="flex items-center gap-2"><RotateCcw aria-hidden="true" />{c.restart}</span></Button>
          <Button variant="outline" size="guide" onClick={shareLink} className="mt-3 w-full justify-center border-primary/45 bg-card text-primary hover:bg-primary/5 hover:text-primary"><span className="flex items-center gap-2"><Share2 aria-hidden="true" />{c.share}</span></Button>
          <div className="flex-1" />
        </>}
      </main>
    </div>
    {langOpen && <LanguageSheet language={language} title={c.language} onPick={setLanguage} onClose={() => setLangOpen(false)} />}
    {saveOpen && <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40" onClick={() => setSaveOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label={dl.title} onClick={e => e.stopPropagation()} className="guide-enter w-full max-w-[560px] rounded-t-3xl bg-card px-6 pb-8 pt-6 shadow-[0_-8px_32px_var(--shadow-app)]">
        <p className="mb-5 text-center text-lg font-bold">{dl.title}</p>
        <div className="space-y-3">
          <Button variant="outline" className="h-14 w-full justify-start gap-3 text-base font-bold" onClick={() => { setSaveOpen(false); toast(dl.pdfToast); void saveFile(docs[currentDoc].pdf, `${docs[currentDoc].file}.pdf`, 'application/pdf'); }}><FileText className="text-primary" />{dl.pdf}</Button>
          <Button variant="outline" className="h-14 w-full justify-start gap-3 text-base font-bold" onClick={() => { setSaveOpen(false); toast(dl.imageToast); void saveFile(docs[currentDoc].preview, `${docs[currentDoc].file}.png`, 'image/png'); }}><ImageIcon className="text-primary" />{dl.image}</Button>
          <Button variant="ghost" className="h-12 w-full text-base" onClick={() => setSaveOpen(false)}>{dl.cancel}</Button>
        </div>
      </div>
    </div>}
    {zoomed && <div role="dialog" aria-modal="true" aria-label={`${docName(currentDoc)} ${c.zoom}`} className="fixed inset-0 z-50 flex flex-col bg-background">
      <div className="flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-3"><span className="min-w-0 truncate text-base font-bold">{docName(currentDoc)}</span><Button variant="ghost" size="icon" aria-label={c.close} onClick={() => setZoomed(false)}><X /></Button></div>
      <div className="relative flex flex-1 touch-none items-center justify-center overflow-hidden bg-muted" onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY, startX: offset.x, startY: offset.y }; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e => { if (drag.current) setOffset({ x: drag.current.startX + e.clientX - drag.current.x, y: drag.current.startY + e.clientY - drag.current.y }); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}><div className="w-[min(100%,calc((100dvh-140px)*0.7077))] [container-type:inline-size]" style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}><FormWithLabels doc={currentDoc} language={language} alt={imageAlt} onDoubleClick={() => { setZoom(z => z >= 3 ? 1 : 2); setOffset({ x: 0, y: 0 }); }} /></div></div>
      <div className="flex items-center justify-center gap-4 border-t border-border bg-card p-3"><Button variant="outline" size="icon" aria-label={c.zoomOut} onClick={() => setZoom(z => Math.max(1, +(z - .5).toFixed(1)))}><ZoomOut /></Button><span className="min-w-14 text-center text-sm font-bold tabular-nums">{Math.round(zoom * 100)}%</span><Button variant="outline" size="icon" aria-label={c.zoomIn} onClick={() => setZoom(z => Math.min(4, +(z + .5).toFixed(1)))}><ZoomIn /></Button></div>
    </div>}
  </div>;
}
