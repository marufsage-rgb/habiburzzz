import React, { useState } from 'react';
import {
  Compass,
  Scale,
  ArrowUpRight,
  Search,
  CheckCircle2,
  ShieldCheck,
  Briefcase,
  FileText,
  Download,
  Copy,
  Check,
} from 'lucide-react';
import {
  BANGLA_FEATURE_GUIDES,
  BANGLA_LEGAL_RESEARCH,
  BanglaFeatureGuide,
} from '../data/banglaResearchData';
import { FUTURE_ROADMAP_PHASES } from '../data/tabExplainersData';
import { CASE_METADATA } from '../data/legalCaseData';
import { Language } from '../types/legal';

interface BanglaResearchBenefitsHubProps {
  lang: Language;
  onSelectTab: (tab: string) => void;
  onOpenPdfPreview: () => void;
  onOpenSanadModal: () => void;
  onOpenBackupModal: () => void;
  onDownloadFullHtml: () => void;
}

export const BanglaResearchBenefitsHub: React.FC<BanglaResearchBenefitsHubProps> = ({
  lang,
  onSelectTab,
  onOpenPdfPreview,
  onOpenSanadModal,
  onOpenBackupModal,
  onDownloadFullHtml,
}) => {
  const [researchFilter, setResearchFilter] = useState<'all' | 'wage' | 'desertion' | 'rights' | 'future'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedFullText, setCopiedFullText] = useState(false);

  const handleFeatureAction = (guide: BanglaFeatureGuide) => {
    if (guide.actionType === 'tab' && guide.targetTab) {
      onSelectTab(guide.targetTab);
    } else if (guide.actionType === 'pdf') {
      onOpenPdfPreview();
    } else if (guide.actionType === 'sanad') {
      onOpenSanadModal();
    } else if (guide.actionType === 'backup') {
      onOpenBackupModal();
    } else if (guide.actionType === 'html') {
      onDownloadFullHtml();
    }
  };

  const handleCopyAllExplainedText = () => {
    const featuresTxt = BANGLA_FEATURE_GUIDES.map(
      (f) => `${f.titleBn} (${f.subtitleEn})\n- কীভাবে কাজ করে: ${f.howItWorksBn}\n- উপকারিতা: ${f.benefitBn}`
    ).join('\n\n');

    const researchTxt = BANGLA_LEGAL_RESEARCH.map(
      (r, i) =>
        `${i + 1}. ${r.issueTitleBn} [${r.legalStatusBn}]\n- সমস্যা: ${r.employerActionBn}\n- আইন ও প্রমাণ: ${r.lawRuleBn}\n- করণীয়: ${r.tacticalStepBn}`
    ).join('\n\n');

    const futureTxt = FUTURE_ROADMAP_PHASES.map(
      (p) =>
        `${p.phase[lang]} — ${p.title[lang]} (${p.timeline[lang]})\n${p.summary[lang]}\n${p.steps[lang]
          .map((s) => `  * ${s}`)
          .join('\n')}`
    ).join('\n\n');

    const full = `OMAN LABOUR COURT DOSSIER — MAIN WORKING, LEGAL RESEARCH & FUTURE OPTIONS EXPLAINED TEXT
Worker: ${CASE_METADATA.workerNameEn} (${CASE_METADATA.civilId}) | Case: ${CASE_METADATA.sjcCaseNo} | MOL: ${CASE_METADATA.molComplaintRef}

=== PART 1: HOW EVERY MAIN FEATURE WORKS & BENEFITS ===
${featuresTxt}

=== PART 2: OMAN LABOUR LAW RESEARCH & CASE PROTECTIONS (BANGLA) ===
${researchTxt}

=== PART 3: 3-PHASE FUTURE OPTIONS & ACTION ROADMAP ===
${futureTxt}`;

    navigator.clipboard.writeText(full);
    setCopiedFullText(true);
    setTimeout(() => setCopiedFullText(false), 2400);
  };

  const filteredResearch = BANGLA_LEGAL_RESEARCH.filter((item) => {
    const matchesCategory = researchFilter === 'all' || item.category === researchFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.issueTitleBn.toLowerCase().includes(q) ||
      item.employerActionBn.toLowerCase().includes(q) ||
      item.lawRuleBn.toLowerCase().includes(q) ||
      item.tacticalStepBn.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const filterButtons: { id: 'all' | 'wage' | 'desertion' | 'rights' | 'future'; label: string }[] = [
    { id: 'all', label: 'সকল রিসার্চ ও অধিকার' },
    { id: 'wage', label: 'বেতন, শর্টেজ ও বিল' },
    { id: 'desertion', label: 'হুরুপ ও প্রতিশোধ' },
    { id: 'rights', label: 'গ্র্যাচুইটি ও পাসপোর্ট' },
    { id: 'future', label: 'NOC, ভিসা ও ভবিষ্যৎ' },
  ];

  return (
    <div className="space-y-8 text-stone-900" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Intro Hero Banner */}
      <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-emerald-800 font-semibold">
              {lang === 'ar'
                ? 'الدليل الكامل · المرسوم ٥٣/٢٠٢٣ · خارطة العمل والمستقبل'
                : lang === 'en'
                ? 'Complete Explained Guide · Royal Decree 53/2023 · 2026 Future Strategy'
                : 'বাংলা পূর্ণাঙ্গ গাইড · রয়্যাল ডিক্রি ৫৩/২০২৩ · ২০২৬ শ্রম কৌশল ও ভবিষ্যৎ পরিকল্পনা'}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-950 leading-snug">
              {lang === 'ar'
                ? 'شرح آلية عمل كافة أقسام التطبيق، والبحث القانوني، وخيارات المستقبل'
                : lang === 'en'
                ? 'All App Features Explained, Legal Research & 3-Phase Future Options Hub'
                : 'অ্যাপের সকল ফিচার, ওমান শ্রম আইনের রিসার্চ, সুবিধা ও ভবিষ্যৎ কর্মপরিকল্পনা (বাংলায়)'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyAllExplainedText}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold transition-colors shadow-sm whitespace-nowrap"
            >
              {copiedFullText ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>
                {copiedFullText
                  ? lang === 'ar'
                    ? 'تم نسخ الشرح الكامل'
                    : lang === 'en'
                    ? 'Copied Full Text'
                    : 'সম্পূর্ণ লেখা কপি হয়েছে'
                  : lang === 'ar'
                  ? 'نسخ كل الشرح والمستقبل'
                  : lang === 'en'
                  ? 'Copy All Explained Text'
                  : 'সব ব্যাখ্যা ও ভবিষ্যৎ কপি'}
              </span>
            </button>
            <button
              onClick={onDownloadFullHtml}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition-colors shadow-sm whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تنزيل HTML الكامل' : lang === 'en' ? 'Download Full HTML' : 'অফলাইন HTML ডাউনলোড'}</span>
            </button>
            <button
              onClick={onOpenPdfPreview}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-bold transition-colors shadow-sm whitespace-nowrap"
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span>{lang === 'ar' ? 'معاينة A4 PDF' : lang === 'en' ? 'Color A4 PDF' : 'কালার A4 PDF প্রিভিউ'}</span>
            </button>
          </div>
        </div>

        <p className="text-sm text-stone-700 leading-relaxed max-w-4xl">
          {lang === 'ar' ? (
            <>
              الأخ معروف (الرقم المدني: <strong className="font-mono">{CASE_METADATA.civilId}</strong>)، تشرح هذه الصفحة كيفية عمل كل زر في الموقع، وحقوقك القانونية بموجب المرسوم السلطاني (٥٣/٢٠٢٣)، وخطة المراحل الثلاث لإلغاء الهروب ونقل الكفالة وبناء مستقبلك المهني.
            </>
          ) : lang === 'en' ? (
            <>
              Maruf (Civil ID: <strong className="font-mono">{CASE_METADATA.civilId}</strong>), this hub explains how every tool inside the application works, details the Omani labour law research protecting your 11-year service record, and outlines your 3-phase future roadmap from Huroob cancellation to unconditional NOC transfer and independent growth.
            </>
          ) : (
            <>
              মারুফ ভাই (সিভিল আইডি: <strong className="font-mono">{CASE_METADATA.civilId}</strong>), এই পাতায় আপনার মামলার পুরো ওয়েবসাইটের প্রতিটি বাটন কীভাবে কাজ করে, ওমানের শ্রম আইন (২০২৩/২০২৬) অনুযায়ী কোন কোন শক্তিশালী আইনি সুবিধা আপনার পক্ষে আছে, এবং হুরুপ বাতিল থেকে শুরু করে NOC ট্রান্সফার ও স্বাধীন কর্মজীবনে যাওয়ার ধাপগুলো সহজ বাংলায় সাজানো হয়েছে।
            </>
          )}
        </p>
      </section>

      {/* Part 1: App Features, Functionality & Benefits */}
      <section className="space-y-4" dir="ltr">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-2">
          <h3 className="text-lg font-bold text-stone-950 flex items-center gap-2">
            <Compass className="w-5 h-5 text-amber-700" />
            <span>অংশ ১: এই ওয়েব অ্যাপের ১০টি মূল ফিচার, কাজ করার নিয়ম ও আপনার উপকারিতা</span>
          </h3>
          <span className="text-xs text-stone-500 font-mono">Click any button to launch directly</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BANGLA_FEATURE_GUIDES.map((feat) => (
            <article
              key={feat.id}
              className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm flex flex-col justify-between space-y-4 hover:border-amber-400 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="border-b border-stone-100 pb-2">
                  <div className="text-[11px] font-mono text-stone-500">{feat.subtitleEn}</div>
                  <h4 className="font-bold text-sm sm:text-base text-stone-950 mt-0.5">{feat.titleBn}</h4>
                </div>

                <div className="text-xs text-stone-700 leading-relaxed space-y-2">
                  <p>
                    <strong className="text-stone-900">কীভাবে কাজ করে: </strong>
                    {feat.howItWorksBn}
                  </p>
                  <p className="bg-emerald-50/70 border border-emerald-200 p-2.5 rounded-lg text-emerald-950">
                    <strong className="text-emerald-900">আপনার লাভ / উপকারিতা: </strong>
                    {feat.benefitBn}
                  </p>
                </div>
              </div>

              <div className="pt-1">
                <button
                  onClick={() => handleFeatureAction(feat)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-stone-900 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors whitespace-nowrap"
                >
                  <span>{feat.buttonLabelBn}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Part 2: Detailed Legal Research & Case Benefits Matrix */}
      <section className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-5" dir="ltr">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-stone-950 flex items-center gap-2">
              <Scale className="w-5 h-5 text-emerald-700" />
              <span>অংশ ২: ওমান শ্রম আইন রিসার্চ ও আপনার মামলার আইনি সুবিধা ম্যাট্রিক্স</span>
            </h3>
            <p className="text-xs text-stone-600">
              কোম্পানির প্রতিটি বেআইনি পদক্ষেপের বিপরীতে ওমানের আইনে কী সুরক্ষা রয়েছে এবং আদালতে কী কৌশল নেবেন:
            </p>
          </div>

          <div className="relative min-w-[230px]">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="রিসার্চ খুঁজুন (যেমন: পাসপোর্ট, ৬০, হুরুপ)..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-600"
            />
          </div>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-stone-100 rounded-lg w-fit">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              onClick={() => setResearchFilter(btn.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors ${
                researchFilter === btn.id
                  ? 'bg-white text-stone-950 shadow-sm'
                  : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Research Cards */}
        <div className="space-y-4">
          {filteredResearch.length === 0 ? (
            <div className="p-6 text-center text-xs text-stone-500 bg-stone-50 rounded-xl border border-stone-200">
              আপনার সার্চ অনুযায়ী কোনো আইটেম পাওয়া যায়নি। ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।
            </div>
          ) : (
            filteredResearch.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-xl border border-stone-200 bg-stone-50/50 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2">
                  <div className="text-xs text-stone-500">
                    <span>{item.categoryLabelBn}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono text-amber-900 font-semibold">{item.financialImpactBn}</span>
                  </div>
                  <div className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>{item.legalStatusBn}</span>
                  </div>
                </div>

                <h4 className="font-bold text-base text-stone-950">{item.issueTitleBn}</h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed">
                  <div className="p-3 bg-white rounded-lg border border-stone-200">
                    <strong className="text-rose-800 block mb-1">কোম্পানির পদক্ষেপ / সমস্যা:</strong>
                    <p className="text-stone-700">{item.employerActionBn}</p>
                  </div>

                  <div className="p-3 bg-white rounded-lg border border-stone-200">
                    <strong className="text-emerald-900 block mb-1">ওমান শ্রম আইন ও প্রমাণ:</strong>
                    <p className="text-stone-700">{item.lawRuleBn}</p>
                  </div>

                  <div className="p-3 bg-amber-50/70 rounded-lg border border-amber-200">
                    <strong className="text-amber-950 block mb-1">আপনার কৌশলগত করণীয়:</strong>
                    <p className="text-stone-800">{item.tacticalStepBn}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Part 3: Future Options & Strategic Career Transition Roadmap (Trilingual) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-2">
          <h3 className="text-lg font-bold text-stone-950 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-blue-700" />
            <span>
              {lang === 'ar'
                ? 'القسم ٣: خارطة طريق المستقبل وخيارات الاستقرار المهني (٣ مراحل)'
                : lang === 'en'
                ? 'Part 3: 3-Phase Future Options & Career Independence Roadmap'
                : 'অংশ ৩: আপনার ভবিষ্যৎ অপশন ও নিরাপদ কর্মজীবন গড়ার ৩-ধাপ রোডম্যাপ'}
            </span>
          </h3>
          <span className="text-xs text-stone-500 font-mono">Strategic Future Options (2026+)</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {FUTURE_ROADMAP_PHASES.map((opt) => (
            <div
              key={opt.id}
              className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="text-xs text-stone-500 flex items-center justify-between border-b border-stone-100 pb-2">
                  <span className="font-bold text-blue-900">{opt.phase[lang]}</span>
                  <span className="font-mono">{opt.timeline[lang]}</span>
                </div>

                <h4 className="font-bold text-base text-stone-950">{opt.title[lang]}</h4>
                <p className="text-xs text-stone-600 leading-relaxed">{opt.summary[lang]}</p>

                <ul className="space-y-2 pt-2 border-t border-stone-100 text-xs text-stone-800">
                  {opt.steps[lang].map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
