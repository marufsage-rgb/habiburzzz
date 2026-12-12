import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Copy, Check, ArrowRight } from 'lucide-react';
import { TAB_EXPLAINERS } from '../data/tabExplainersData';
import { Language } from '../types/legal';

interface MainWorkingExplainerProps {
  currentTab: string;
  lang: Language;
  onSelectTab: (tab: string) => void;
}

export const MainWorkingExplainer: React.FC<MainWorkingExplainerProps> = ({
  currentTab,
  lang,
  onSelectTab,
}) => {
  const [expanded, setExpanded] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const info = TAB_EXPLAINERS[currentTab] || TAB_EXPLAINERS['mol-memo'];

  const handleCopyExplainer = () => {
    const plain = [
      info.title[lang],
      '',
      `${lang === 'ar' ? 'آلية العمل' : lang === 'bn' ? 'কীভাবে কাজ করে' : 'How It Works'}: ${info.howItWorks[lang]}`,
      `${lang === 'ar' ? 'الفائدة القانونية' : lang === 'bn' ? 'মামলায় উপকারিতা' : 'Case Benefit'}: ${info.caseBenefit[lang]}`,
      `${lang === 'ar' ? 'الخطوة المستقبلية' : lang === 'bn' ? 'ভবিষ্যৎ করণীয়' : 'Future Action'}: ${info.futureAction[lang]}`,
    ].join('\n');
    navigator.clipboard.writeText(plain);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      className="no-print bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="px-4 sm:px-5 py-3 bg-stone-50/90 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Compass className="w-4 h-4 text-emerald-700 shrink-0" />
          <div className="min-w-0">
            <span className="text-[11px] font-mono text-stone-500 block">
              {lang === 'ar'
                ? 'دليل عمل الصفحة والخطوة المستقبلية'
                : lang === 'bn'
                ? 'মূল কাজের ব্যাখ্যা ও ভবিষ্যৎ দিকনির্দেশনা'
                : 'Active Workspace Guide & Future Action'}
            </span>
            <h2 className="text-xs sm:text-sm font-bold text-stone-900 truncate">
              {info.title[lang]}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleCopyExplainer}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 rounded text-xs font-medium transition-colors whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>
              {copied
                ? lang === 'ar'
                  ? 'تم النسخ'
                  : lang === 'bn'
                  ? 'কপি হয়েছে'
                  : 'Copied'
                : lang === 'ar'
                ? 'نسخ الشرح'
                : lang === 'bn'
                ? 'ব্যাখ্যা কপি'
                : 'Copy Text'}
            </span>
          </button>

          {currentTab !== 'bangla-hub' && (
            <button
              onClick={() => onSelectTab('bangla-hub')}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-700 hover:bg-emerald-600 text-white rounded text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>
                {lang === 'ar'
                  ? 'خطة المستقبل والبحث'
                  : lang === 'bn'
                  ? 'সব ফিচার ও ভবিষ্যৎ'
                  : 'All Future Plans'}
              </span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}

          <button
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2 py-1 text-stone-600 hover:text-stone-900 hover:bg-stone-200/70 rounded text-xs font-medium transition-colors whitespace-nowrap"
            aria-expanded={expanded}
          >
            <span>
              {expanded
                ? lang === 'ar'
                  ? 'إخفاء'
                  : lang === 'bn'
                  ? 'লুকান'
                  : 'Hide'
                : lang === 'ar'
                ? 'عرض'
                : lang === 'bn'
                ? 'দেখুন'
                : 'Explain'}
            </span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed">
          <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
            <strong className="text-stone-900 block">
              {lang === 'ar'
                ? '١. كيف يعمل هذا القسم:'
                : lang === 'bn'
                ? '১. এটি কীভাবে কাজ করে:'
                : '1. How This Section Works:'}
            </strong>
            <p className="text-stone-700">{info.howItWorks[lang]}</p>
          </div>

          <div className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200 space-y-1">
            <strong className="text-emerald-950 block">
              {lang === 'ar'
                ? '٢. الفائدة في قضيتك:'
                : lang === 'bn'
                ? '২. আপনার মামলায় উপকারিতা:'
                : '2. Benefit to Your Case:'}
            </strong>
            <p className="text-emerald-900">{info.caseBenefit[lang]}</p>
          </div>

          <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200 space-y-1">
            <strong className="text-amber-950 block">
              {lang === 'ar'
                ? '٣. الخطوة القادمة والمستقبل:'
                : lang === 'bn'
                ? '৩. পরবর্তী ধাপ ও ভবিষ্যৎ পরিকল্পনা:'
                : '3. Next Step & Future Plan:'}
            </strong>
            <p className="text-stone-800">{info.futureAction[lang]}</p>
          </div>
        </div>
      )}
    </section>
  );
};
