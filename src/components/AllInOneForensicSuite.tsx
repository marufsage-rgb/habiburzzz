import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  Activity,
  Calculator,
  Calendar,
  Check,
  Copy,
  Download,
  FileText,
  Mail,
  Plus,
  Scale,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CaseMetadata, DualLedgerEntry, Language } from '../types/legal';
import {
  FORENSIC_7_DEDUCTIONS,
  FORENSIC_TIMELINE_MILESTONES,
  STATUTORY_VIOLATIONS_5,
  STRATEGIC_LETTERS,
  SUB_LEDGER_CONTAMINATION_ROWS,
} from '../data/forensicData';

interface AllInOneForensicSuiteProps {
  lang: Language;
  caseMetadata: CaseMetadata;
  dualLedger: DualLedgerEntry[];
  onAddLedgerEntry: (entry: Omit<DualLedgerEntry, 'id' | 'short'>) => void;
  onDeleteLedgerEntry: (id: string) => void;
  onSendToAiLab: (promptText: string) => void;
  onInsertIntoPetition: (text: string) => void;
  onAddResearchEntry: (title: string, statutoryRef: string, summary: string, sourceProvider: string) => void;
}

type SuiteSubTab = 'timeline' | 'ledger' | 'calculator' | 'violations-letters';

export const AllInOneForensicSuite: React.FC<AllInOneForensicSuiteProps> = ({
  lang,
  caseMetadata,
  dualLedger,
  onAddLedgerEntry,
  onDeleteLedgerEntry,
  onSendToAiLab,
  onInsertIntoPetition,
  onAddResearchEntry,
}) => {
  const [subTab, setSubTab] = useState<SuiteSubTab>('timeline');

  // Timeline filter state
  const [timelineQuery, setTimelineQuery] = useState('');

  // Dual Ledger form state
  const [ledDate, setLedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [ledType, setLedType] = useState<'HABIBUR_PERSONAL' | 'OWNER_CORPORATE'>('HABIBUR_PERSONAL');
  const [ledSales, setLedSales] = useState<string>('0');
  const [ledDeposit, setLedDeposit] = useState<string>('0');
  const [ledExpenses, setLedExpenses] = useState<string>('0');
  const [ledDeduction, setLedDeduction] = useState<string>('0');
  const [ledVoucher, setLedVoucher] = useState<string>('');
  const [ledNote, setLedNote] = useState<string>('');
  const [ledgerFilter, setLedgerFilter] = useState<'ALL' | 'HABIBUR_PERSONAL' | 'OWNER_CORPORATE'>('ALL');
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Statutory Calculator state
  const [calcWage, setCalcWage] = useState<number>(caseMetadata.actualMonthlySalaryOMR || 250);
  const [calcYears, setCalcYears] = useState<number>(caseMetadata.serviceYears || 11);
  const [calcLeaveDays, setCalcLeaveDays] = useState<number>(330);
  const [calcDeductions, setCalcDeductions] = useState<number>(1947.7);
  const [includeCovidMonths, setIncludeCovidMonths] = useState<boolean>(false);
  const [eosbMethod, setEosbMethod] = useState<'art61' | 'legacy15_30'>('art61');

  // Strategic Letter state
  const [activeTrack, setActiveTrack] = useState<'track1' | 'track2'>('track1');
  const [letterLang, setLetterLang] = useState<'ar' | 'en'>(lang === 'ar' ? 'ar' : 'en');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Deductions Chart Data
  const deductionChartData = useMemo(
    () =>
      FORENSIC_7_DEDUCTIONS.map((d) => ({
        name:
          lang === 'bn'
            ? `#${d.itemNumber} ${d.label.bn.slice(0, 18)}..`
            : lang === 'ar'
            ? `#${d.itemNumber}`
            : `#${d.itemNumber} ${d.label.en.slice(0, 16)}..`,
        fullName: d.label[lang],
        amount: d.amountOMR,
        statutoryRef: d.statutoryRef,
      })),
    [lang]
  );

  // Jan/Feb 2026 Salary Reconstruction Chart Data
  const janSalaryChartData = useMemo(
    () => [
      { name: lang === 'bn' ? 'WPS আসল বেতন' : 'WPS Baseline', amount: 250.0, fill: '#0f172a' },
      { name: lang === 'bn' ? '২৯/০১ ব্যাংক জমা' : 'WPS Bank Paid', amount: 80.0, fill: '#d97706' },
      { name: lang === 'bn' ? '০২/০২ নগদ' : 'Cash Paid', amount: 77.3, fill: '#0284c7' },
      { name: lang === 'bn' ? 'মোট প্রাপ্তি' : 'Net Executed', amount: 157.3, fill: '#16a34a' },
      { name: lang === 'bn' ? 'অবৈধ কর্তন' : 'Unlawful Cuts', amount: 92.7, fill: '#dc2626' },
    ],
    [lang]
  );

  const filteredMilestones = useMemo(() => {
    const q = timelineQuery.trim().toLowerCase();
    if (!q) return FORENSIC_TIMELINE_MILESTONES;
    return FORENSIC_TIMELINE_MILESTONES.filter(
      (m) =>
        m.date.includes(q) ||
        m.badge.toLowerCase().includes(q) ||
        m.title[lang].toLowerCase().includes(q) ||
        m.detail[lang].toLowerCase().includes(q)
    );
  }, [timelineQuery, lang]);

  // Dual-Ledger computations
  const ledgerStats = useMemo(() => {
    return dualLedger.reduce(
      (acc, row) => {
        if (row.type === 'HABIBUR_PERSONAL') {
          acc.personalDeductions += row.deduction || 0;
        } else {
          acc.corporateLiability += (row.expenses || 0) + (row.deduction || 0);
        }
        acc.totalShort += row.short || 0;
        return acc;
      },
      { personalDeductions: 0, corporateLiability: 0, totalShort: 0 }
    );
  }, [dualLedger]);

  const filteredLedgerRows = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    return dualLedger.filter((row) => {
      if (ledgerFilter !== 'ALL' && row.type !== ledgerFilter) return false;
      if (!q) return true;
      return (
        row.date.toLowerCase().includes(q) ||
        row.note.toLowerCase().includes(q) ||
        (row.voucherRef || '').toLowerCase().includes(q) ||
        row.type.toLowerCase().includes(q)
      );
    });
  }, [dualLedger, ledgerFilter, ledgerSearch]);

  const handleCreateLedger = (e: React.FormEvent) => {
    e.preventDefault();
    const sales = Math.max(0, parseFloat(ledSales) || 0);
    const deposit = Math.max(0, parseFloat(ledDeposit) || 0);
    const expenses = Math.max(0, parseFloat(ledExpenses) || 0);
    const deduction = Math.max(0, parseFloat(ledDeduction) || 0);
    onAddLedgerEntry({
      date: ledDate || new Date().toISOString().slice(0, 10),
      type: ledType,
      sales,
      deposit,
      expenses,
      deduction,
      voucherRef: ledVoucher.trim() || undefined,
      note: ledNote.trim() || 'Recorded ledger entry',
    });
    setLedSales('0');
    setLedDeposit('0');
    setLedExpenses('0');
    setLedDeduction('0');
    setLedVoucher('');
    setLedNote('');
  };

  const handleExportLedgerCsv = () => {
    const header = ['ID', 'Date', 'LedgerType', 'VoucherRef', 'SalesOMR', 'DepositOMR', 'ExpensesOMR', 'ShortOMR', 'DeductionOMR', 'Note'];
    const rows = dualLedger.map((r) => [
      r.id,
      r.date,
      r.type,
      r.voucherRef || '',
      r.sales.toFixed(3),
      r.deposit.toFixed(3),
      r.expenses.toFixed(3),
      r.short.toFixed(3),
      r.deduction.toFixed(3),
      `"${(r.note || '').replace(/"/g, '""')}"`,
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Dual_Ledger_${caseMetadata.civilId}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Statutory Calculator formulas
  const eosbArt61OMR = calcYears * calcWage;
  const legacy15_30Days = Math.min(calcYears, 3) * 15 + Math.max(0, calcYears - 3) * 30;
  const eosbLegacyOMR = (legacy15_30Days / 30) * calcWage;
  const selectedEosbOMR = eosbMethod === 'art61' ? eosbArt61OMR : eosbLegacyOMR;
  const sham60ComparisonOMR =
    eosbMethod === 'art61' ? calcYears * 60 : (legacy15_30Days / 30) * 60;
  const leavePayOMR = (calcLeaveDays / 30) * calcWage;
  const covidWagesOMR = includeCovidMonths ? 2400.0 : 0;
  const totalCalculatedDemandOMR = selectedEosbOMR + leavePayOMR + calcDeductions + covidWagesOMR;

  const activeLetterObj =
    STRATEGIC_LETTERS.find((l) => l.id === activeTrack) || STRATEGIC_LETTERS[0];

  const handleInsertCalcPetition = () => {
    const formulaLabel =
      eosbMethod === 'art61'
        ? `المادة 61 من المرسوم 53/2023 (ما لا يقل عن أجر أساسي عن كل سنة × ${calcYears} سنة)`
        : `احتساب المقارنة 15/30 يوماً (${legacy15_30Days} يوماً)`;
    const block = `ملحق الحساب القانوني المحدث (على أساس الأجر الفعلي ${calcWage.toFixed(3)} ر.ع — مقارنة بالعقد الصوري 60.000 ر.ع):
• مكافأة نهاية الخدمة (${formulaLabel}): ${selectedEosbOMR.toFixed(3)} ر.ع (مقابل ${sham60ComparisonOMR.toFixed(3)} ر.ع فقط في العقد الصوري).
• بدل الإجازات السنوية (${calcLeaveDays} يوماً): ${leavePayOMR.toFixed(3)} ر.ع.
• استرداد الخصومات غير القانونية الموثقة (7 بنود): ${calcDeductions.toFixed(3)} ر.ع.${
      includeCovidMonths ? `\n• رواتب فترة الإغلاق القسري لكورونا (12 شهراً): ${covidWagesOMR.toFixed(3)} ر.ع.` : ''
    }
• الإجمالي المستحق للمراجعة والتدقيق: ${totalCalculatedDemandOMR.toFixed(3)} ر.ع (يُثبت بمستندات الأصل أمام عدالة المحكمة).`;
    onInsertIntoPetition(block);
  };

  return (
    <div className="space-y-6" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Unified Header + Segmented View Switch */}
      <div className="bg-white rounded-xl border border-stone-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-stone-500">
              {caseMetadata.sjcCaseNo}
              {caseMetadata.seebCaseNo ? ` · ${caseMetadata.seebCaseNo}` : ''}
              <span aria-hidden="true"> · </span>
              <span>{caseMetadata.molComplaintRef}</span>
              <span aria-hidden="true"> · </span>
              <span>RD 53/2023</span>
            </div>
            <h2 className="text-xl font-bold text-stone-950 flex items-center gap-2">
              <Activity className="w-5 h-5 text-amber-700 shrink-0" />
              <span>
                {lang === 'bn'
                  ? 'অল-ইন-ওয়ান ফরেনসিক অডিট, টাইমলাইন চার্ট, ডুয়াল-লেজার ও ক্যালকুলেটর'
                  : lang === 'ar'
                  ? 'جناح التدقيق الجنائي المتكامل، الجدول الزمني، دفتر الأستاذ وحاسبة الحقوق'
                  : 'All-In-One Forensic Audit, Case Timeline, Dual-Ledger & Statutory Calculator'}
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
            {(
              [
                {
                  id: 'timeline',
                  icon: Calendar,
                  bn: '১. টাইমলাইন ও চার্ট',
                  en: '1. Timeline & Charts',
                  ar: '١. الجدول والرسوم',
                },
                {
                  id: 'ledger',
                  icon: FileText,
                  bn: '২. ডুয়াল-লেজার ও অডিট',
                  en: '2. Dual-Ledger CRUD',
                  ar: '٢. دفتر الأستاذ والتدقيق',
                },
                {
                  id: 'calculator',
                  icon: Calculator,
                  bn: '৩. ক্ষতিপূরণ ক্যালকুলেটর',
                  en: '3. Statutory Calculator',
                  ar: '٣. حاسبة التعويض',
                },
                {
                  id: 'violations-letters',
                  icon: Mail,
                  bn: '৪. ৫ লঙ্ঘন ও চিঠি',
                  en: '4. Violations & Letters',
                  ar: '٤. المخالفات والخطابات',
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSubTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#0c2340] text-white shadow-xs'
                      : 'text-stone-700 hover:text-stone-950 hover:bg-stone-200/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Concise Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50/70 space-y-0.5">
            <div className="text-stone-500">
              {lang === 'bn' ? '৭-দফা অবৈধ কর্তন (অডিট)' : lang === 'ar' ? 'إجمالي الخصومات (7 بنود)' : '7-Point Forensic Audit'}
            </div>
            <div className="text-lg font-bold text-rose-700 font-mono tabular-nums">1,947.700 OMR</div>
          </div>
          <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50/70 space-y-0.5">
            <div className="text-stone-500">
              {lang === 'bn' ? 'সাব-লেজার ব্যালেন্স (০৬/০৭/২৪)' : lang === 'ar' ? 'رصيد MARUF LOAN A/C' : 'Sub-Ledger Closing (06/07/24)'}
            </div>
            <div className="text-lg font-bold text-emerald-700 font-mono tabular-nums">+21.800 OMR Credit</div>
          </div>
          <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50/70 space-y-0.5">
            <div className="text-stone-500">
              {lang === 'bn' ? 'জানু/ফেব্রু ২০২৬ নিট প্রাপ্তি' : lang === 'ar' ? 'صافي راتب يناير/فبراير 2026' : 'Jan/Feb 2026 Net Paid'}
            </div>
            <div className="text-lg font-bold text-amber-700 font-mono tabular-nums">157.300 / 250.000 OMR</div>
          </div>
          <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50/70 space-y-0.5">
            <div className="text-stone-500">
              {lang === 'bn' ? 'সর্বোচ্চ মাসিক ব্রাঞ্চ সেলস' : lang === 'ar' ? 'ذروة مبيعات الفرع شهرياً' : 'Peak Monthly Branch Sales'}
            </div>
            <div className="text-lg font-bold text-stone-900 font-mono tabular-nums">53,000.000 OMR</div>
          </div>
        </div>
      </div>

      {/* SUB-VIEW 1: TIMELINE & RECHARTS ANALYTICS */}
      {subTab === 'timeline' && (
        <div className="space-y-6">
          {/* Two Analytical Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
                <h3 className="font-bold text-sm text-stone-950">
                  {lang === 'bn'
                    ? '৭টি অবৈধ বেতন কর্তনের বিশ্লেষণ (মোট ১,৯৪৭.৭০০ রিয়াল)'
                    : lang === 'ar'
                    ? 'تفصيل الخصومات غير القانونية (١,٩٤٧.٧٠٠ ر.ع)'
                    : '7-Item Forensic Deduction Breakdown (1,947.700 OMR)'}
                </h3>
                <span className="text-xs font-mono text-stone-500">RD 53/2023 Art. 63–68</span>
              </div>
              <div className="h-64 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deductionChartData} margin={{ top: 10, right: 16, left: 0, bottom: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#57534e' }} interval={0} angle={-12} textAnchor="end" height={45} />
                    <YAxis tick={{ fontSize: 11, fill: '#57534e' }} />
                    <Tooltip
                      formatter={(val: unknown) => [`${Number(val).toFixed(3)} OMR`, 'Amount']}
                      labelFormatter={(_label, payload) => payload?.[0]?.payload?.fullName || ''}
                    />
                    <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                      {deductionChartData.map((_, i) => (
                        <Cell key={i} fill={i < 2 ? '#dc2626' : i === 2 ? '#d97706' : '#0c2340'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
                <h3 className="font-bold text-sm text-stone-950">
                  {lang === 'bn'
                    ? 'জানুয়ারি/ফেব্রুয়ারি ২০২৬ বেতন পুনর্গঠন (২৫০ বনাম ১৫৭.৩০০ রিয়াল)'
                    : lang === 'ar'
                    ? 'إعادة بناء أجر يناير/فبراير 2026 (250 مقابل 157.300 ر.ع)'
                    : 'Jan/Feb 2026 Wage Reconstruction (250 vs 157.300 OMR)'}
                </h3>
                <span className="text-xs font-mono text-stone-500">WPS 80 + Cash 77.300</span>
              </div>
              <div className="h-64 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={janSalaryChartData} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#57534e' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#57534e' }} />
                    <Tooltip formatter={(val: unknown) => [`${Number(val).toFixed(3)} OMR`, 'OMR']} />
                    <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                      {janSalaryChartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* 7-Item Forensic Table + Jan/Feb 2026 Monospace Audit */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-xl border border-stone-200 p-5 space-y-3">
              <h3 className="font-bold text-sm text-stone-950">
                {lang === 'bn'
                  ? '৭-দফা বেআইনি বেতন কর্তনের তালিকা'
                  : lang === 'ar'
                  ? 'كشف البنود السبعة للاقتطاعات غير النظامية'
                  : 'Itemized 7-Point Deduction Audit Table'}
              </h3>
              <div className="overflow-x-auto text-xs">
                <table className="w-full border-collapse">
                  <thead className="bg-stone-100 text-stone-700 border-b border-stone-200">
                    <tr>
                      <th className="p-2.5 text-start">#</th>
                      <th className="p-2.5 text-start">{lang === 'bn' ? 'বিবরণ ও প্রমাণ' : 'Description'}</th>
                      <th className="p-2.5 text-start">{lang === 'bn' ? 'ধারা' : 'Statute'}</th>
                      <th className="p-2.5 text-end">{lang === 'bn' ? 'পরিমাণ (OMR)' : 'Amount (OMR)'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {FORENSIC_7_DEDUCTIONS.map((d) => (
                      <tr key={d.id} className="hover:bg-stone-50">
                        <td className="p-2.5 font-mono font-bold text-stone-600">{d.itemNumber}</td>
                        <td className="p-2.5">
                          <div className="font-semibold text-stone-900">{d.label[lang]}</div>
                          <div className="text-[11px] text-stone-500">{d.classification[lang]}</div>
                        </td>
                        <td className="p-2.5 font-mono text-[11px] text-stone-600 whitespace-nowrap">
                          {d.statutoryRef}
                        </td>
                        <td className="p-2.5 text-end font-mono tabular-nums font-bold text-rose-700">
                          {d.amountOMR.toFixed(3)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-stone-900 text-white font-bold">
                      <td colSpan={3} className="p-2.5">
                        {lang === 'bn' ? 'মোট ফরেনসিক কর্তন (প্রমাণ সাপেক্ষে ফেরতযোগ্য)' : 'Total Forensic Audit Deductions'}
                      </td>
                      <td className="p-2.5 text-end font-mono tabular-nums text-amber-300">
                        1,947.700 OMR
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 bg-stone-950 text-stone-100 rounded-xl border border-stone-800 p-5 space-y-3" dir="ltr">
              <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                <h3 className="font-bold text-sm text-amber-300">
                  Jan / Feb 2026 Salary Reconstruction
                </h3>
                <button
                  onClick={() =>
                    onSendToAiLab(
                      'Audit the Jan/Feb 2026 salary reconstruction (250.000 WPS baseline minus 50.000 loan, 25.000 certified medical cut on 27/01/2026, 15.000 medical advance, 2.700 worker tax = 157.300 net paid as 80.000 WPS + 77.300 cash) under Oman RD 53/2023 Articles 63-68 and 82.'
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{lang === 'bn' ? 'AI ল্যাবে যাচাই করুন' : 'Analyze in AI Lab'}</span>
                </button>
              </div>
              <pre className="font-mono tabular-nums text-[11px] leading-relaxed text-stone-200 overflow-x-auto whitespace-pre">
{`(+) WPS Contractual Base Wage:     + 250.000 OMR
(-) Arbitrary Loan / Shortage:     -  50.000 OMR
(-) Sick Leave Cut (27/01/2026):   -  25.000 OMR (Art. 82)
(-) Coerced Medical Recovery:      -  15.000 OMR
(-) Unlawful "Worker Tax":         -   2.700 OMR
-------------------------------------------------
Total Deductions Confiscated:      -  92.700 OMR (37.1%)
=================================================
NET EXECUTED DISBURSEMENT:           157.300 OMR
 • Bank Muscat WPS (29/01/2026):    80.000 OMR
 • Cash After Protest (02/02/2026):  77.300 OMR`}
              </pre>
            </div>
          </div>

          {/* Interactive Case Milestones Timeline */}
          <div className="bg-white rounded-xl border border-stone-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
              <div>
                <h3 className="font-bold text-base text-stone-950">
                  {lang === 'bn'
                    ? 'মামলার সময়ক্রমিক টাইমলাইন (২০১৫–২০২৬) — সরাসরি AI বিশ্লেষণসহ'
                    : lang === 'ar'
                    ? 'الجدول الزمني الكامل للدعوى (2015–2026) مع الإحالة الفورية للذكاء الاصطناعي'
                    : 'Chronological Case Timeline (2015–2026) with Direct AI Lab Dispatch'}
                </h3>
                <p className="text-xs text-stone-500">
                  {lang === 'bn'
                    ? 'যেকোনো তারিখের পাশের বাটনে ক্লিক করে সরাসরি AI OCR ল্যাব বা গবেষণায় পাঠান।'
                    : 'Search milestones or click Analyze in AI Lab on any date to examine statutory rules.'}
                </p>
              </div>

              <div className="relative min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={timelineQuery}
                  onChange={(e) => setTimelineQuery(e.target.value)}
                  placeholder={lang === 'bn' ? 'তারিখ বা ঘটনা খুঁজুন...' : 'Filter date or milestone...'}
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-stone-300 bg-stone-50 text-xs"
                />
              </div>
            </div>

            <div className="space-y-3">
              {filteredMilestones.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-mono">
                      <span className="font-bold text-stone-900">{m.date}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          m.actor === 'employer'
                            ? 'text-rose-700 font-semibold'
                            : m.actor === 'court'
                            ? 'text-blue-800 font-semibold'
                            : 'text-emerald-800 font-semibold'
                        }
                      >
                        {m.badge}
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-stone-950">{m.title[lang]}</h4>
                    <p className="text-xs text-stone-700 leading-relaxed">{m.detail[lang]}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => onSendToAiLab(m.aiPrompt)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white text-xs font-bold whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#c6a44b]" />
                      <span>{lang === 'bn' ? 'AI ল্যাবে পাঠান' : 'Send to AI Lab'}</span>
                    </button>
                    <button
                      onClick={() =>
                        onAddResearchEntry(
                          `${m.date}: ${m.title[lang]}`,
                          m.badge,
                          m.detail[lang],
                          'Timeline Milestone'
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 text-xs font-semibold whitespace-nowrap"
                    >
                      <span>{lang === 'bn' ? 'গবেষণায় রাখুন' : 'Save Note'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: DUAL-LEDGER TRACKER (CRUD) & SUB-LEDGER CONTAMINATION */}
      {subTab === 'ledger' && (
        <div className="space-y-6">
          {/* Dual-Ledger KPIs & Add Entry Form */}
          <div className="bg-white rounded-xl border border-stone-200 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
              <div>
                <h3 className="font-bold text-base text-stone-950">
                  {lang === 'bn'
                    ? 'ডুয়াল-লেজার ট্র্যাকার: ব্যক্তিগত বনাম কোম্পানির খরচ আলাদা হিসাব'
                    : lang === 'ar'
                    ? 'دفتر الأستاذ المزدوج (فصل الحساب الشخصي عن مصروفات الشركة)'
                    : 'Dual-Ledger Separation Tracker (Personal vs Corporate CRUD)'}
                </h3>
                <p className="text-xs text-stone-500">
                  {lang === 'bn'
                    ? 'দৈনিক বিক্রি, ব্যাংক জমা ও কোম্পানির খরচ যোগ করলে স্বয়ংক্রিয়ভাবে শর্টেজ (Short = Sales - Deposit - Expenses) হিসাব হয় ও ব্যাকআপে সেভ থাকে।'
                    : 'Separates personal deductions from corporate operational expenses with automatic shortage reconciliation and CSV/JSON export.'}
                </p>
              </div>
              <button
                onClick={handleExportLedgerCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'লেজার CSV ডাউনলোড' : 'Export Ledger CSV'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50">
                <div className="text-stone-500">{lang === 'bn' ? 'ব্যক্তিগত বেতন কর্তন' : 'Personal Deductions'}</div>
                <div className="text-lg font-bold font-mono tabular-nums text-blue-900">
                  {ledgerStats.personalDeductions.toFixed(3)} OMR
                </div>
              </div>
              <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50">
                <div className="text-stone-500">{lang === 'bn' ? 'কোম্পানির খরচ ও দায়' : 'Corporate Liability'}</div>
                <div className="text-lg font-bold font-mono tabular-nums text-amber-800">
                  {ledgerStats.corporateLiability.toFixed(3)} OMR
                </div>
              </div>
              <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50">
                <div className="text-stone-500">{lang === 'bn' ? 'মোট হিসাবকৃত ঘাটতি' : 'Computed Short'}</div>
                <div className="text-lg font-bold font-mono tabular-nums text-rose-700">
                  {ledgerStats.totalShort.toFixed(3)} OMR
                </div>
              </div>
              <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50">
                <div className="text-stone-500">{lang === 'bn' ? 'মোট এন্ট্রি সংখ্যা' : 'Tracked Entries'}</div>
                <div className="text-lg font-bold font-mono tabular-nums text-emerald-800">
                  {dualLedger.length}
                </div>
              </div>
            </div>

            {/* Add Ledger Form */}
            <form
              onSubmit={handleCreateLedger}
              className="p-4 rounded-xl border border-stone-200 bg-stone-50 space-y-3 text-xs"
            >
              <div className="font-bold text-stone-900">
                {lang === 'bn' ? '+ নতুন ডুয়াল-লেজার এন্ট্রি যোগ করুন' : '+ Log New Dual-Ledger Entry'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                <div>
                  <label className="block font-semibold text-stone-600 mb-1">Date</label>
                  <input
                    type="date"
                    value={ledDate}
                    onChange={(e) => setLedDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-stone-300 bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-600 mb-1">Ledger Type</label>
                  <select
                    value={ledType}
                    onChange={(e) => setLedType(e.target.value as 'HABIBUR_PERSONAL' | 'OWNER_CORPORATE')}
                    className="w-full px-2 py-1.5 rounded border border-stone-300 bg-white font-mono"
                  >
                    <option value="HABIBUR_PERSONAL">HABIBUR_PERSONAL</option>
                    <option value="OWNER_CORPORATE">OWNER_CORPORATE</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-stone-600 mb-1">Sales (OMR)</label>
                  <input
                    type="number"
                    step="0.001"
                    value={ledSales}
                    onChange={(e) => setLedSales(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-stone-300 bg-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-600 mb-1">Deposit (OMR)</label>
                  <input
                    type="number"
                    step="0.001"
                    value={ledDeposit}
                    onChange={(e) => setLedDeposit(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-stone-300 bg-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-600 mb-1">Expenses (OMR)</label>
                  <input
                    type="number"
                    step="0.001"
                    value={ledExpenses}
                    onChange={(e) => setLedExpenses(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-stone-300 bg-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-600 mb-1">Deduction (OMR)</label>
                  <input
                    type="number"
                    step="0.001"
                    value={ledDeduction}
                    onChange={(e) => setLedDeduction(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-stone-300 bg-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-600 mb-1">Voucher / Ref</label>
                  <input
                    type="text"
                    value={ledVoucher}
                    onChange={(e) => setLedVoucher(e.target.value)}
                    placeholder="BM-88419..."
                    className="w-full px-2.5 py-1.5 rounded border border-stone-300 bg-white font-mono"
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={ledNote}
                  onChange={(e) => setLedNote(e.target.value)}
                  placeholder={lang === 'bn' ? 'বিস্তারিত নোট / স্লিপের বিবরণ লিখুন...' : 'Voucher or deposit note...'}
                  className="flex-1 px-3 py-1.5 rounded border border-stone-300 bg-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white font-bold whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'লেজারে সেভ করুন' : 'Save Entry'}</span>
                </button>
              </div>
            </form>

            {/* Filter & Search Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
                {(['ALL', 'HABIBUR_PERSONAL', 'OWNER_CORPORATE'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setLedgerFilter(f)}
                    className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                      ledgerFilter === f ? 'bg-white text-stone-950 shadow-xs' : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {f === 'ALL' ? (lang === 'bn' ? 'সবগুলো' : 'All') : f}
                  </button>
                ))}
              </div>
              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  value={ledgerSearch}
                  onChange={(e) => setLedgerSearch(e.target.value)}
                  placeholder={lang === 'bn' ? 'নোট বা ভাউচার খুঁজুন...' : 'Search voucher or note...'}
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs"
                />
              </div>
            </div>

            {/* Dual-Ledger Table */}
            <div className="overflow-x-auto text-xs">
              {filteredLedgerRows.length === 0 ? (
                <div className="p-6 text-center rounded-lg border border-stone-200 bg-stone-50 text-stone-500">
                  {lang === 'bn' ? 'কোনো লেজার এন্ট্রি পাওয়া যায়নি।' : 'No ledger entries match this filter.'}
                </div>
              ) : (
                <table className="w-full border-collapse">
                  <thead className="bg-stone-100 text-stone-700 border-b border-stone-200">
                    <tr>
                      <th className="p-2.5 text-start">Date</th>
                      <th className="p-2.5 text-start">Category</th>
                      <th className="p-2.5 text-end">Sales</th>
                      <th className="p-2.5 text-end">Deposit</th>
                      <th className="p-2.5 text-end">Expenses</th>
                      <th className="p-2.5 text-end">Short</th>
                      <th className="p-2.5 text-end">Deduction</th>
                      <th className="p-2.5 text-start">Voucher & Note</th>
                      <th className="p-2.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {filteredLedgerRows.map((row) => (
                      <tr key={row.id} className="hover:bg-stone-50">
                        <td className="p-2.5 font-mono whitespace-nowrap">{row.date}</td>
                        <td className="p-2.5 font-mono text-[11px] font-semibold">
                          <span className={row.type === 'HABIBUR_PERSONAL' ? 'text-blue-800' : 'text-amber-800'}>
                            {row.type}
                          </span>
                        </td>
                        <td className="p-2.5 text-end font-mono tabular-nums">{row.sales.toFixed(3)}</td>
                        <td className="p-2.5 text-end font-mono tabular-nums text-emerald-700 font-semibold">
                          {row.deposit.toFixed(3)}
                        </td>
                        <td className="p-2.5 text-end font-mono tabular-nums">{row.expenses.toFixed(3)}</td>
                        <td className="p-2.5 text-end font-mono tabular-nums text-rose-700 font-semibold">
                          {row.short.toFixed(3)}
                        </td>
                        <td className="p-2.5 text-end font-mono tabular-nums text-amber-800 font-semibold">
                          {row.deduction.toFixed(3)}
                        </td>
                        <td className="p-2.5 max-w-xs">
                          {row.voucherRef && (
                            <span className="font-mono text-[11px] font-bold text-stone-900 mr-1.5">
                              [{row.voucherRef}]
                            </span>
                          )}
                          <span className="text-stone-700">{row.note}</span>
                        </td>
                        <td className="p-2.5 text-center whitespace-nowrap">
                          {pendingDeleteId === row.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() => {
                                  onDeleteLedgerEntry(row.id);
                                  setPendingDeleteId(null);
                                }}
                                className="px-2 py-0.5 rounded bg-rose-700 text-white text-[10px] font-bold"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setPendingDeleteId(null)}
                                className="px-2 py-0.5 rounded bg-stone-200 text-stone-800 text-[10px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setPendingDeleteId(row.id)}
                              className="p-1 text-stone-400 hover:text-rose-700 rounded"
                              title="Delete entry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Sub-Ledger Contamination Audit */}
          <div className="bg-white rounded-xl border border-stone-200 p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <div>
                <h3 className="font-bold text-base text-stone-950">
                  {lang === 'bn'
                    ? 'সাব-লেজার জালিয়াতি প্রমাণ (MARUF LOAN A/C)'
                    : lang === 'ar'
                    ? 'كشف التلاعب وإدخال سلفيات الآخرين (MARUF LOAN A/C)'
                    : 'Sub-Ledger Contamination Audit Trail (MARUF LOAN A/C)'}
                </h3>
                <p className="text-xs text-stone-500">
                  {lang === 'bn'
                    ? 'কোম্পানির সফটওয়্যারেই প্রমাণিত: অন্য কর্মীর ৪০০ রিয়াল ঋণ ঢোকানোর পরেও ০৬/০৭/২০২৪ তারিখে আপনার ব্যালেন্স +২১.৮০০ রিয়াল ক্রেডিট ছিল।'
                    : 'Proves Shajahan (300 OMR) and Hafez (100 OMR) advances were injected, yet closing balance on 06-07-2024 was +21.800 OMR Credit.'}
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-800">
                +21.800 OMR Credit Confirmed
              </span>
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full border-collapse">
                <thead className="bg-stone-900 text-white">
                  <tr>
                    <th className="p-2.5 text-start">Date</th>
                    <th className="p-2.5 text-start">Voucher</th>
                    <th className="p-2.5 text-start">Narrative</th>
                    <th className="p-2.5 text-end">Debit (OMR)</th>
                    <th className="p-2.5 text-end">Credit (OMR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {SUB_LEDGER_CONTAMINATION_ROWS.map((r, i) => (
                    <tr
                      key={i}
                      className={
                        r.highlight === 'tampered'
                          ? 'bg-amber-50 font-semibold'
                          : r.highlight === 'credit'
                          ? 'bg-emerald-50 font-bold'
                          : ''
                      }
                    >
                      <td className="p-2.5 font-mono whitespace-nowrap">{r.date}</td>
                      <td className="p-2.5 font-mono">{r.voucher}</td>
                      <td className="p-2.5">
                        <div className="text-stone-900">{r.narrative}</div>
                        <div className="text-[11px] text-stone-600">{r.narrativeBn}</div>
                      </td>
                      <td className="p-2.5 text-end font-mono tabular-nums text-rose-700">
                        {r.debitOMR !== undefined ? r.debitOMR.toFixed(3) : '—'}
                      </td>
                      <td className="p-2.5 text-end font-mono tabular-nums text-emerald-800">
                        {r.creditOMR !== undefined
                          ? `${r.highlight === 'credit' ? '+' : ''}${r.creditOMR.toFixed(3)}`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: INTERACTIVE STATUTORY CALCULATOR */}
      {subTab === 'calculator' && (
        <div className="bg-white rounded-xl border border-stone-200 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
            <div>
              <h3 className="font-bold text-base text-stone-950 flex items-center gap-2">
                <Scale className="w-5 h-5 text-amber-700" />
                <span>
                  {lang === 'bn'
                    ? 'রয়্যাল ডিক্রি ৫৩/২০২৩ (ধারা ৬১) ক্ষতিপূরণ ও গ্র্যাচুইটি ক্যালকুলেটর'
                    : lang === 'ar'
                    ? 'حاسبة مكافأة نهاية الخدمة والحقوق (المرسوم 53/2023 — المادة 61)'
                    : 'Royal Decree 53/2023 Statutory Claim & EOSB Calculator'}
                </span>
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                {lang === 'bn'
                  ? 'নতুন শ্রম আইন ধারা ৬১ অনুযায়ী (প্রতি বছর অন্তত ১ মাসের মূল বেতন) বা তুলনামূলক ১৫/৩০ দিনের সূত্রে হিসাব যাচাই করুন।'
                  : 'Compare RD 53/2023 Article 61 official entitlement (>= 1 basic wage/yr) vs legacy 15/30-day reference and sham 60 OMR contract.'}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200 text-xs">
              <button
                onClick={() => setEosbMethod('art61')}
                className={`px-3 py-1 rounded font-bold whitespace-nowrap ${
                  eosbMethod === 'art61' ? 'bg-[#0c2340] text-white' : 'text-stone-700'
                }`}
              >
                {lang === 'bn' ? 'ধারা ৬১ (সরকারি আইন)' : 'Art. 61 (>=1 Wage/Yr)'}
              </button>
              <button
                onClick={() => setEosbMethod('legacy15_30')}
                className={`px-3 py-1 rounded font-bold whitespace-nowrap ${
                  eosbMethod === 'legacy15_30' ? 'bg-[#0c2340] text-white' : 'text-stone-700'
                }`}
              >
                {lang === 'bn' ? '১৫/৩০ দিন তুলনা' : '15/30-Day Comparison'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <label className="space-y-1">
              <span className="font-bold text-stone-700 block">
                {lang === 'bn' ? 'মূল মাসিক বেতন (WPS OMR):' : 'Basic Monthly Wage (OMR):'}
              </span>
              <input
                type="number"
                step="1"
                value={calcWage}
                onChange={(e) => setCalcWage(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono tabular-nums font-bold"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-stone-700 block">
                {lang === 'bn' ? 'মোট চাকরির বছর (Years):' : 'Continuous Service Years:'}
              </span>
              <input
                type="number"
                step="0.5"
                value={calcYears}
                onChange={(e) => setCalcYears(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono tabular-nums font-bold"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-stone-700 block">
                {lang === 'bn' ? 'অনাদায়ী বাৎসরিক ছুটি (দিন):' : 'Accrued Annual Leave (Days):'}
              </span>
              <input
                type="number"
                step="1"
                value={calcLeaveDays}
                onChange={(e) => setCalcLeaveDays(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono tabular-nums font-bold"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-stone-700 block">
                {lang === 'bn' ? 'নথিভুক্ত অবৈধ কর্তন (OMR):' : 'Documented Deductions (OMR):'}
              </span>
              <input
                type="number"
                step="0.001"
                value={calcDeductions}
                onChange={(e) => setCalcDeductions(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono tabular-nums font-bold"
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer">
            <input
              type="checkbox"
              checked={includeCovidMonths}
              onChange={(e) => setIncludeCovidMonths(e.target.checked)}
              className="w-4 h-4 accent-[#0c2340]"
            />
            <span>
              {lang === 'bn'
                ? 'কোভিড লকডাউন ১২ মাসের বকেয়া (+2,400.000 OMR) হিসাবের সাথে যোগ করুন'
                : 'Include 12 months COVID lockdown wage dispute (+2,400.000 OMR)'}
            </span>
          </label>

          {/* Breakdown Panel */}
          <div className="bg-stone-950 text-white rounded-xl p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2 leading-relaxed">
                <div className="text-amber-300 font-bold text-sm">
                  {lang === 'bn' ? 'হিসাবের ধাপসমূহ (Breakdown):' : 'Step-by-Step Calculation:'}
                </div>
                <div className="font-mono tabular-nums space-y-1.5 text-stone-200">
                  <div>
                    • EOSB ({eosbMethod === 'art61' ? 'RD 53/2023 Art. 61 >= 1 wage/yr' : `Legacy 15/30 (${legacy15_30Days}d)`}):{' '}
                    <strong className="text-emerald-400">{selectedEosbOMR.toFixed(3)} OMR</strong>
                  </div>
                  <div>
                    • Annual Leave Pay ({calcLeaveDays} / 30 × {calcWage}):{' '}
                    <strong className="text-emerald-400">{leavePayOMR.toFixed(3)} OMR</strong>
                  </div>
                  <div>
                    • Forensic Deductions Refund:{' '}
                    <strong className="text-amber-300">{calcDeductions.toFixed(3)} OMR</strong>
                  </div>
                  {includeCovidMonths && (
                    <div>
                      • COVID Lockdown Wages (12 mo):{' '}
                      <strong className="text-amber-300">{covidWagesOMR.toFixed(3)} OMR</strong>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-lg bg-stone-900 border border-stone-800 space-y-2 text-xs">
                <div className="text-stone-400 font-semibold">
                  {lang === 'bn'
                    ? 'ভুয়া ৬০ রিয়াল চুক্তির সাথে তুলনা (EOSB পার্থক্য):'
                    : 'Exposure vs Sham 60.000 OMR Contract (EOSB Only):'}
                </div>
                <div className="font-mono tabular-nums space-y-1">
                  <div>
                    Real WPS ({calcWage.toFixed(3)} OMR):{' '}
                    <strong className="text-emerald-400">{selectedEosbOMR.toFixed(3)} OMR</strong>
                  </div>
                  <div>
                    Sham Contract (60.000 OMR):{' '}
                    <strong className="text-rose-400">{sham60ComparisonOMR.toFixed(3)} OMR</strong>
                  </div>
                  <div className="pt-1 border-t border-stone-800">
                    Protected Gratuity Gap:{' '}
                    <strong className="text-amber-300">
                      +{(selectedEosbOMR - sham60ComparisonOMR).toFixed(3)} OMR
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-stone-400">
                  {lang === 'bn'
                    ? 'মোট হিসাবকৃত দাবি (মূল নথি যাচাই সাপেক্ষে):'
                    : 'Total Provisional Statutory Figure (Subject to Original Receipts):'}
                </div>
                <div className="text-2xl font-black font-mono tabular-nums text-amber-300">
                  {totalCalculatedDemandOMR.toFixed(3)} OMR
                </div>
              </div>

              <button
                onClick={handleInsertCalcPetition}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap"
              >
                <FileText className="w-4 h-4" />
                <span>
                  {lang === 'bn'
                    ? 'চূড়ান্ত আদালত পিটিশনে যোগ করুন'
                    : 'Insert Breakdown into Court Petition'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 4: 5 STATUTORY VIOLATIONS & STRATEGIC LETTERS (TRACK 1 & TRACK 2) */}
      {subTab === 'violations-letters' && (
        <div className="space-y-6">
          {/* 5 Violations Grid */}
          <div className="bg-white rounded-xl border border-stone-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <h3 className="font-bold text-base text-stone-950 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-700" />
                <span>
                  {lang === 'bn'
                    ? 'মালিকপক্ষের ৫টি প্রধান আইনি লঙ্ঘন (রাজকীয় ডিক্রি ৫৩/২০২৩ সংশোধিত)'
                    : lang === 'ar'
                    ? 'المخالفات القانونية الخمس الرئيسية لصاحب العمل (المرسوم 53/2023)'
                    : '5 Core Statutory Violations (Royal Decree 53/2023 Verified Citations)'}
                </span>
              </h3>
              <span className="text-xs font-mono text-stone-500">Art. 12(3), 53, 61, 63–68, 82</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {STATUTORY_VIOLATIONS_5.map((v) => (
                <div
                  key={v.id}
                  className="p-4 rounded-xl border border-stone-200 bg-stone-50/70 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-stone-500">
                    <span>{v.article}</span>
                    <span
                      className={
                        v.severity === 'critical'
                          ? 'text-rose-700 font-bold'
                          : v.severity === 'high'
                          ? 'text-amber-700 font-bold'
                          : 'text-blue-700 font-bold'
                      }
                    >
                      {v.severity.toUpperCase()}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-stone-950">{v.title[lang]}</h4>
                  <p className="text-stone-700 leading-relaxed">{v.summary[lang]}</p>
                  <div className="p-2.5 rounded bg-white border border-stone-200 text-stone-800 font-semibold">
                    {v.officialNote[lang]}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Track 1 & Track 2 Strategic Letters */}
          <div className="bg-white rounded-xl border border-stone-200 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
              <div>
                <h3 className="font-bold text-base text-stone-950">
                  {lang === 'bn'
                    ? 'কৌশলগত আইনি চিঠি (ট্র্যাক ১: সমঝোতা আপিল · ট্র্যাক ২: NOC / ট্রান্সফার)'
                    : lang === 'ar'
                    ? 'الخطابات الاستراتيجية (المسار الأول: التسوية · المسار الثاني: طلب NOC ونقل الكفالة)'
                    : 'Strategic Legal Letters (Track 1 Settlement Appeal & Track 2 NOC Release)'}
                </h3>
                <p className="text-xs text-stone-500">{activeLetterObj.subtitle[lang]}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
                  <button
                    onClick={() => setActiveTrack('track1')}
                    className={`px-3 py-1 rounded font-bold ${
                      activeTrack === 'track1' ? 'bg-[#0c2340] text-white' : 'text-stone-700'
                    }`}
                  >
                    Track 1: Appeal
                  </button>
                  <button
                    onClick={() => setActiveTrack('track2')}
                    className={`px-3 py-1 rounded font-bold ${
                      activeTrack === 'track2' ? 'bg-[#0c2340] text-white' : 'text-stone-700'
                    }`}
                  >
                    Track 2: NOC Release
                  </button>
                </div>

                <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
                  <button
                    onClick={() => setLetterLang('ar')}
                    className={`px-2.5 py-1 rounded font-bold ${
                      letterLang === 'ar' ? 'bg-amber-600 text-white' : 'text-stone-700'
                    }`}
                  >
                    العربية
                  </button>
                  <button
                    onClick={() => setLetterLang('en')}
                    className={`px-2.5 py-1 rounded font-bold ${
                      letterLang === 'en' ? 'bg-amber-600 text-white' : 'text-stone-700'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>
            </div>

            {lang === 'bn' && (
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 text-xs text-stone-700">
                <strong className="text-stone-900">বাংলা সারসংক্ষেপ: </strong>
                {activeLetterObj.summaryBn}
              </div>
            )}

            <pre
              dir={letterLang === 'ar' ? 'rtl' : 'ltr'}
              className="p-5 rounded-xl bg-stone-50 border border-stone-200 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-arabic-heading text-stone-900"
            >
              {letterLang === 'ar' ? activeLetterObj.bodyAr : activeLetterObj.bodyEn}
            </pre>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                onClick={() =>
                  handleCopy(
                    activeLetterObj.id,
                    letterLang === 'ar' ? activeLetterObj.bodyAr : activeLetterObj.bodyEn
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-bold"
              >
                {copiedId === activeLetterObj.id ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>
                  {copiedId === activeLetterObj.id
                    ? lang === 'bn'
                      ? 'চিঠি কপি হয়েছে'
                      : 'Copied Letter'
                    : lang === 'bn'
                    ? 'চিঠি কপি করুন'
                    : 'Copy Letter Text'}
                </span>
              </button>

              <button
                onClick={() =>
                  onInsertIntoPetition(
                    letterLang === 'ar' ? activeLetterObj.bodyAr : activeLetterObj.bodyEn
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  {lang === 'bn' ? 'আদালত পিটিশনে যুক্ত করুন' : 'Append to Court Petition'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
