import React, { useState } from 'react';
import {
  Landmark,
  Copy,
  Check,
  Printer,
  AlertCircle,
  FolderOpen,
  ShieldAlert,
  Edit3,
  Trash2,
  Plus,
  Save,
  X,
} from 'lucide-react';
import {
  VERIFIED_OMAN_LEGAL_ISSUES,
  DEVILS_ADVOCATE_AUDIT_RULES,
  VERITAS_DRIVE_FOLDERS,
} from '../data/veritasEvidenceData';
import {
  CaseMetadata,
  ChainOfCustodyEntry,
  EvidenceStatus,
  Language,
  VeritasEvidenceItem,
} from '../types/legal';
import { GoogleDriveEvidencePanel } from './GoogleDriveEvidencePanel';

export interface LegalMemorandumPageProps {
  lang: Language;
  caseMetadata: CaseMetadata;
  molNoAmountsMode: boolean;
  onToggleMolNoAmounts: (val: boolean) => void;
  onOpenPrintDossier: () => void;
  evidence: VeritasEvidenceItem[];
  custodyLog: ChainOfCustodyEntry[];
  onUpdateEvidenceStatus: (id: string, status: EvidenceStatus) => void;
  onUpdateEvidenceItem: (item: VeritasEvidenceItem) => void;
  onAddEvidenceItem: (item: Omit<VeritasEvidenceItem, 'id'> & { id?: string }) => void;
  onDeleteEvidenceItem: (id: string) => void;
  onRecordEvidenceFile: (payload: {
    evidenceId: string;
    fileName: string;
    sha256: string;
    source: string;
    driveFolder: string;
    driveFileId?: string;
    driveFileUrl?: string;
    notes?: string;
  }) => void;
}

const STATUS_OPTIONS: EvidenceStatus[] = [
  'UNVERIFIED',
  'EXTRACTED',
  'REVIEWED',
  'VERIFIED',
  'CONTRADICTED',
];

const STATUS_STYLES: Record<EvidenceStatus, string> = {
  UNVERIFIED: 'bg-stone-200 text-stone-800 border-stone-300',
  EXTRACTED: 'bg-blue-50 text-blue-900 border-blue-200',
  REVIEWED: 'bg-amber-50 text-amber-900 border-amber-300',
  VERIFIED: 'bg-emerald-50 text-emerald-900 border-emerald-300',
  CONTRADICTED: 'bg-rose-50 text-rose-900 border-rose-300',
};

export const LegalMemorandumPage: React.FC<LegalMemorandumPageProps> = ({
  lang,
  caseMetadata,
  molNoAmountsMode,
  onToggleMolNoAmounts,
  onOpenPrintDossier,
  evidence,
  custodyLog,
  onUpdateEvidenceStatus,
  onUpdateEvidenceItem,
  onAddEvidenceItem,
  onDeleteEvidenceItem,
  onRecordEvidenceFile,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [evidenceFilter, setEvidenceFilter] = useState<EvidenceStatus | 'ALL'>('ALL');
  const [editingItem, setEditingItem] = useState<VeritasEvidenceItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newItem, setNewItem] = useState({
    title: '',
    titleAr: '',
    category: 'Custom Evidence',
    driveFolder: '02_MOL_FILINGS',
    source: 'Original document uploaded by party',
    date: '',
    note: '',
    ocrText: '',
  });

  const proposedArabicRequest = `سعادة القاضي المحترم، ألتمس من عدالتكم التحقق من التسلسل الزمني بين النزاع العمالي القائم وبلاغ ترك العمل رقم ${caseMetadata.desertionRefApproved}، ومراجعة المستندات الرسمية التي تثبت وجود الشكوى والدعوى قبل البلاغ، واتخاذ ما ترونه مناسباً قانوناً إذا ثبت أن البلاغ استُخدم على نحو مخالف للقانون أو بقصد الإضرار بحقوق العامل في التقاضي.`;

  const judgeArabicSpeech = `سَعَادَةَ القَاضِي / البَاحِثَ العُمَالِيَّ:
قَامَ الكَفِيلُ بِتَقْدِيمِ بَلاَغِ هَرُوبٍ كَاذِبٍ برَقْمِ (${caseMetadata.desertionRefApproved}) بِتَارِيخِ 02/08/2026.
عَلْماً بِأَنَّنِي قُمْتُ بِتَسْجِيلِ شَكْوَى عُمَالِيَّةٍ رَسْمِيَّةٍ برَقْمِ (${caseMetadata.molComplaintRef}) بِتَارِيخِ 15/03/2026، وَالدَّعْوَى مُتَدَاوَلَةٌ فِي المَحْكَمَةِ (${caseMetadata.sjcCaseNo}).
أَطَالِبُ بِإِلْغَاءِ بَلاَغِ الهَرُوبِ لِأَنَّهُ جَاءَ كَيْدِيّاً كَيْ يَتَهَرَّبَ الكَفِيلُ مِنْ دَفْعِ مُسْتَحَقَّاتِي المَالِيَّةِ.`;

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  const handleCopyPage = () => {
    const el = document.getElementById('mol-formal-memorandum-sheet');
    if (el) {
      handleCopy('full-page', el.innerText);
    }
  };

  const verifiedCount = evidence.filter((item) => item.status === 'VERIFIED').length;
  const reviewedCount = evidence.filter((item) => item.status === 'REVIEWED').length;
  const unverifiedCount = evidence.filter((item) => item.status === 'UNVERIFIED').length;

  const visibleEvidence =
    evidenceFilter === 'ALL'
      ? evidence
      : evidence.filter((item) => item.status === evidenceFilter);

  const handleCreateEvidence = () => {
    if (!newItem.title.trim() && !newItem.titleAr.trim()) return;
    onAddEvidenceItem({
      title: newItem.title.trim() || newItem.titleAr.trim(),
      titleAr: newItem.titleAr.trim() || newItem.title.trim(),
      category: newItem.category.trim() || 'Custom Evidence',
      driveFolder: newItem.driveFolder,
      status: 'UNVERIFIED',
      source: newItem.source.trim() || 'Party submission',
      date: newItem.date.trim() || undefined,
      note: newItem.note.trim() || undefined,
      ocrText: newItem.ocrText.trim() || undefined,
      isCustom: true,
    });
    setNewItem({
      title: '',
      titleAr: '',
      category: 'Custom Evidence',
      driveFolder: '02_MOL_FILINGS',
      source: 'Original document uploaded by party',
      date: '',
      note: '',
      ocrText: '',
    });
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Control Toolbar (Non-Print) */}
      <div className="no-print bg-white rounded-xl border border-stone-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0c2340] border border-[#c6a44b]/60 flex items-center justify-center text-[#c6a44b]">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-stone-900 font-arabic-heading">
              {lang === 'ar'
                ? 'صحيفة وزارة العمل ومحكمة بركاء — نظام التحقق البشري (Veritas Control Plane)'
                : lang === 'bn'
                ? 'শ্রম মন্ত্রণালয় ও আদালত মেমোরেন্ডাম (ভেরিটাস কন্ট্রোল প্লেন)'
                : 'Oman Labour Court Evidence & Legal Dossier — Veritas Control Plane'}
            </h3>
            <p className="text-xs text-stone-500">
              Royal Decree 53/2023 (mol.gov.om/Laborlaw) · {verifiedCount} Verified ·{' '}
              {reviewedCount} Reviewed · {unverifiedCount} Unverified · {evidence.length} Items
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onToggleMolNoAmounts(!molNoAmountsMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
              molNoAmountsMode
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-stone-100 text-stone-700 border-stone-300 hover:bg-stone-200'
            }`}
          >
            {molNoAmountsMode
              ? 'وضع الوزارة: المشروعية والمرسوم فقط (بدون مبالغ)'
              : 'إظهار المبالغ والمطالبات المالية'}
          </button>

          <button
            onClick={handleCopyPage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-medium border border-stone-200 transition-colors whitespace-nowrap"
          >
            {copiedKey === 'full-page' ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedKey === 'full-page' ? 'تم النسخ' : 'نسخ الصحيفة'}</span>
          </button>

          <button
            onClick={onOpenPrintDossier}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#0c2340] hover:bg-[#15355e] text-white rounded-lg text-xs font-bold transition-colors shadow-sm whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 text-[#c6a44b]" />
            <span>معاينة وطباعة ملونة A4</span>
          </button>
        </div>
      </div>

      {/* Crystal-Clean Light Formal Memorandum Sheet (Veritas Control Plane Style) */}
      <article
        id="mol-formal-memorandum-sheet"
        className="bg-white rounded-2xl border border-[#d8d0c1] shadow-md overflow-hidden text-[#17202a] font-arabic-heading"
      >
        {/* Judicial Navy & Gold Header */}
        <header className="bg-[#0c2340] text-white px-6 sm:px-9 py-7 border-b-[6px] border-[#c6a44b] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold tracking-wide text-[#e5e7eb]">
            <span>سلطنة عُمان — وزارة العمل والمجلس الأعلى للقضاء</span>
            <span className="font-mono text-[#c6a44b]">
              Veritas Control Plane · Royal Decree 53/2023
            </span>
          </div>

          <div>
            <h1 className="font-arabic-calligraphy text-2xl sm:text-3xl lg:text-4xl font-bold leading-snug text-white">
              مذكرة قانونية بشأن بلاغ ترك العمل والنزاع العمالي وملف الأدلة
            </h1>
            <p className="text-xs sm:text-sm text-stone-300 mt-1.5">
              مقدمة إلى {caseMetadata.sjcCourtNameAr} — ملف منظم وفق منهج الأدلة والتحقق البشري (Human-Controlled Verification)
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/15 text-xs sm:text-sm">
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <span className="text-stone-300 block text-[11px]">رقم الدعوى القضائية</span>
              <strong className="font-mono text-[#c6a44b] text-base">
                {caseMetadata.sjcCaseNo}
              </strong>
            </div>
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <span className="text-stone-300 block text-[11px]">طالب المذكرة (العامل)</span>
              <strong className="text-white">
                {caseMetadata.workerNameAr} ({caseMetadata.civilId})
              </strong>
            </div>
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <span className="text-stone-300 block text-[11px]">المدعى عليها (صاحب العمل)</span>
              <strong className="text-white">
                {caseMetadata.employerNameAr} (CR: {caseMetadata.commercialRegNo})
              </strong>
            </div>
          </div>
        </header>

        {/* Verification Policy Banner */}
        <div className="px-6 sm:px-9 py-3.5 bg-[#faf8f3] border-b border-[#e7e2d8] text-xs text-[#78350f] flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-[#b45309] shrink-0" />
          <span>
            <strong>تنبيه منهجي (سياسة Veritas):</strong> هذه نسخة عمل مبنية على المعلومات المقدمة من
            صاحب الشأن؛ كل واقعة مدعاة تبقى بحالة <strong className="font-mono">UNVERIFIED</strong> إلى
            حين إدخال المستند الأصلي أو النسخة الرسمية ومراجعتها والتحقق منها بشرياً.
          </span>
        </div>

        <div className="divide-y divide-[#e7e2d8]">
          {/* Section 1: Subject & Proposed Prayer */}
          <section className="p-6 sm:px-9 space-y-4">
            <h2 className="font-arabic-calligraphy text-xl sm:text-2xl font-bold text-[#0c2340]">
              ١. موضوع المذكرة وصياغة الطلب الأساسية
            </h2>
            <p className="text-sm leading-loose text-stone-800 text-justify">
              تتمحور هذه المذكرة حول طلب فحص ومراجعة مشروعية بلاغ ترك العمل المشار إليه بالرقم{' '}
              <strong className="font-mono">{caseMetadata.desertionRefApproved}</strong> في ضوء
              التسلسل الزمني للنزاع العمالي القائم، ولا سيما الدعوى رقم{' '}
              <strong className="font-mono">{caseMetadata.sjcCaseNo}</strong> والشكاوى العمالية
              المذكورة في الملف. والمطلوب هو مقارنة التواريخ والسجلات الرسمية وتحديد الأثر القانوني
              الذي تراه الجهة المختصة وفق القانون العماني.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#faf8f3] border border-[#e4ddcf] border-r-[5px] border-r-[#c6a44b] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-xs font-bold text-[#0c2340]">
                    صياغة عربية مقترحة (للمراجعة القضائية المحايدة):
                  </strong>
                  <button
                    onClick={() => handleCopy('proposed-prayer', proposedArabicRequest)}
                    className="no-print inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-stone-300 rounded text-[11px] text-stone-700 hover:bg-stone-100"
                  >
                    {copiedKey === 'proposed-prayer' ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedKey === 'proposed-prayer' ? 'تم النسخ' : 'نسخ'}</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-stone-900">
                  «{proposedArabicRequest}»
                </p>
              </div>

              <div className="rounded-xl bg-amber-50/50 border border-amber-200 border-r-[5px] border-r-amber-700 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-xs font-bold text-amber-950">
                    النص الشفهي المباشر أمام القاضي والباحث العمالي:
                  </strong>
                  <button
                    onClick={() => handleCopy('judge-speech', judgeArabicSpeech)}
                    className="no-print inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-amber-300 rounded text-[11px] text-amber-900 hover:bg-amber-100"
                  >
                    {copiedKey === 'judge-speech' ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedKey === 'judge-speech' ? 'تم النسخ' : 'نسخ'}</span>
                  </button>
                </div>
                <blockquote className="font-arabic-calligraphy text-base leading-loose text-stone-950 whitespace-pre-line">
                  {judgeArabicSpeech}
                </blockquote>
              </div>
            </div>
          </section>

          {/* Section 2: Procedural Chronology Table */}
          <section className="p-6 sm:px-9 space-y-4">
            <h2 className="font-arabic-calligraphy text-xl sm:text-2xl font-bold text-[#0c2340]">
              ٢. التسلسل الإجرائي محل الإثبات بالمستند الرسمي
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse border border-[#e5e0d7] text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#0c2340] text-white">
                    <th className="p-2.5">المرحلة الإجرائية</th>
                    <th className="p-2.5">المرجع الرسمي</th>
                    <th className="p-2.5">التاريخ المسجل</th>
                    <th className="p-2.5">متطلب الإثبات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e0d7]">
                  <tr>
                    <td className="p-2.5 font-semibold">تاريخ الالتحاق بالعمل (استمارة بيانات عامل)</td>
                    <td className="p-2.5 font-mono font-bold text-emerald-900">Permit {caseMetadata.workPermitNo} / Contract 3791415</td>
                    <td className="p-2.5 font-mono">{caseMetadata.employmentStartDate}</td>
                    <td className="p-2.5 text-xs text-stone-700">استمارة بيانات عامل الرسمية (E-19)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">شكوى عمالية أولى بوزارة العمل</td>
                    <td className="p-2.5 font-mono font-bold text-[#0c2340]">{caseMetadata.molComplaintRef}</td>
                    <td className="p-2.5 font-mono">{caseMetadata.molComplaintDate}</td>
                    <td className="p-2.5 text-xs text-stone-700">إيصال القيد الرسمي (E-03)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">بلاغ ترك العمل الأول (مرفوض إدارياً)</td>
                    <td className="p-2.5 font-mono font-bold">DCA-20260615063</td>
                    <td className="p-2.5 font-mono">2026-06-15</td>
                    <td className="p-2.5 text-xs text-stone-700">لقطة بوابة وزارة العمل (Rejected)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">دعوى المحكمة الابتدائية ببركاء</td>
                    <td className="p-2.5 font-mono font-bold text-rose-800">{caseMetadata.sjcCaseNo}</td>
                    <td className="p-2.5 font-mono">{caseMetadata.sjcHearingDate}</td>
                    <td className="p-2.5 text-xs text-stone-700">إشعار وقيد المحكمة (E-07)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">شكوى / إعادة فتح بوزارة العمل</td>
                    <td className="p-2.5 font-mono font-bold">REF2607290085</td>
                    <td className="p-2.5 font-mono">2026-07-29</td>
                    <td className="p-2.5 text-xs text-stone-700">إيصال الشكوى الثاني (E-04)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">بلاغ ترك العمل الثاني المطعون فيه</td>
                    <td className="p-2.5 font-mono font-bold text-rose-800">{caseMetadata.desertionRefApproved}</td>
                    <td className="p-2.5 font-mono">{caseMetadata.desertionSubmitDate} (حالة 09/08)</td>
                    <td className="p-2.5 text-xs text-stone-700">نسخة البلاغ الرسمية (E-06 / E-19)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold">التظلم الرسمي لإلغاء بلاغ الهروب</td>
                    <td className="p-2.5 font-mono font-bold text-emerald-900">REFXG 20261009001</td>
                    <td className="p-2.5 font-mono">2026-10-09</td>
                    <td className="p-2.5 text-xs text-stone-700">تأكيد التظلم الرسمي (E-05)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 3: Official Legal Basis (Royal Decree 53/2023) */}
          <section className="p-6 sm:px-9 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-arabic-calligraphy text-xl sm:text-2xl font-bold text-[#0c2340]">
                ٣. الأساس القانوني المستند إلى النص الرسمي (المرسوم السلطاني ٥٣ / ٢٠٢٣)
              </h2>
              <span className="text-[11px] font-mono text-stone-500">
                Source: https://www.mol.gov.om/Laborlaw
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse border border-[#e5e0d7] text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#0c2340] text-white">
                    <th className="p-3 w-40">الموضوع</th>
                    <th className="p-3">النص الرسمي (المرسوم السلطاني 53/2023)</th>
                    <th className="p-3">التطبيق على الملف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e0d7]">
                  {VERIFIED_OMAN_LEGAL_ISSUES.map((issue) => (
                    <tr key={issue.id} className="bg-white hover:bg-[#faf8f3]">
                      <td className="p-3 font-bold text-[#0c2340] align-top">
                        <div>{issue.titleAr}</div>
                        <div className="text-[11px] font-mono text-stone-500 mt-0.5">
                          {issue.article}
                        </div>
                      </td>
                      <td className="p-3 text-stone-800 align-top leading-relaxed">
                        <div className="font-semibold text-stone-950">{issue.articleAr}</div>
                        <p className="text-xs text-stone-600 mt-1">{issue.proposition}</p>
                      </td>
                      <td className="p-3 text-stone-800 align-top leading-relaxed">
                        <div>{issue.applicationAr}</div>
                        <p className="text-xs text-stone-500 mt-1">{issue.application}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 4: Fully Editable Human-Controlled Evidence Matrix */}
          <section className="p-6 sm:px-9 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-arabic-calligraphy text-xl sm:text-2xl font-bold text-[#0c2340]">
                  ٤. مصفوفة الأدلة القابلة للتعديل والحذف والإضافة ({evidence.length} عنصراً)
                </h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  تعديل كامل لكل دليل أو إضافة دليل جديد أو حذفه مع حفظ نصوص OCR والصور المقصوصة وبصمة SHA-256:
                </p>
              </div>

              <div className="no-print flex flex-wrap items-center gap-1.5 text-[11px]">
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة دليل جديد</span>
                </button>
                {(['ALL', ...STATUS_OPTIONS] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setEvidenceFilter(st)}
                    className={`px-2.5 py-1 rounded border font-mono transition-colors ${
                      evidenceFilter === st
                        ? 'bg-[#0c2340] text-white border-[#0c2340]'
                        : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Add Custom Evidence Drawer */}
            {showAddForm && (
              <div className="no-print p-4 rounded-xl border border-emerald-300 bg-emerald-50/50 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-emerald-950">إضافة مستند / دليل مخصص جديد:</strong>
                  <button onClick={() => setShowAddForm(false)} className="text-stone-500 hover:text-stone-800">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    value={newItem.titleAr}
                    onChange={(e) => setNewItem({ ...newItem, titleAr: e.target.value })}
                    placeholder="عنوان الدليل بالعربية..."
                    className="px-3 py-2 rounded border border-stone-300 bg-white"
                  />
                  <input
                    type="text"
                    value={newItem.title}
                    onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                    placeholder="English Title..."
                    className="px-3 py-2 rounded border border-stone-300 bg-white"
                  />
                  <input
                    type="text"
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    placeholder="Category..."
                    className="px-3 py-2 rounded border border-stone-300 bg-white"
                  />
                  <select
                    value={newItem.driveFolder}
                    onChange={(e) => setNewItem({ ...newItem, driveFolder: e.target.value })}
                    className="px-2.5 py-2 rounded border border-stone-300 bg-white font-mono"
                  >
                    {VERITAS_DRIVE_FOLDERS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={newItem.source}
                    onChange={(e) => setNewItem({ ...newItem, source: e.target.value })}
                    placeholder="المصدر الرسمي..."
                    className="px-3 py-2 rounded border border-stone-300 bg-white"
                  />
                  <input
                    type="text"
                    value={newItem.date}
                    onChange={(e) => setNewItem({ ...newItem, date: e.target.value })}
                    placeholder="التاريخ (YYYY-MM-DD)..."
                    className="px-3 py-2 rounded border border-stone-300 bg-white font-mono"
                  />
                </div>
                <textarea
                  rows={2}
                  value={newItem.ocrText}
                  onChange={(e) => setNewItem({ ...newItem, ocrText: e.target.value })}
                  placeholder="نص OCR المستخرج أو الملاحظات..."
                  className="w-full px-3 py-2 rounded border border-stone-300 bg-white"
                />
                <button
                  onClick={handleCreateEvidence}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-bold"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>حفظ الدليل في المصفوفة</span>
                </button>
              </div>
            )}

            {/* Inline Edit Modal/Box */}
            {editingItem && (
              <div className="no-print p-4 rounded-xl border-2 border-[#0c2340] bg-[#faf8f3] space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-[#0c2340]">تعديل الدليل: {editingItem.id}</strong>
                  <button onClick={() => setEditingItem(null)} className="text-stone-500 hover:text-stone-900">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    value={editingItem.titleAr}
                    onChange={(e) => setEditingItem({ ...editingItem, titleAr: e.target.value })}
                    className="px-3 py-2 rounded border border-stone-300 bg-white"
                  />
                  <input
                    type="text"
                    value={editingItem.title}
                    onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                    className="px-3 py-2 rounded border border-stone-300 bg-white"
                  />
                  <input
                    type="text"
                    value={editingItem.source}
                    onChange={(e) => setEditingItem({ ...editingItem, source: e.target.value })}
                    className="px-3 py-2 rounded border border-stone-300 bg-white"
                  />
                  <select
                    value={editingItem.driveFolder}
                    onChange={(e) => setEditingItem({ ...editingItem, driveFolder: e.target.value })}
                    className="px-2.5 py-2 rounded border border-stone-300 bg-white font-mono"
                  >
                    {VERITAS_DRIVE_FOLDERS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={editingItem.date || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, date: e.target.value })}
                    placeholder="التاريخ (YYYY-MM-DD)"
                    className="px-3 py-2 rounded border border-stone-300 bg-white font-mono"
                  />
                  <input
                    type="text"
                    value={editingItem.note || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, note: e.target.value })}
                    placeholder="ملاحظة المراجع..."
                    className="px-3 py-2 rounded border border-stone-300 bg-white"
                  />
                </div>
                <textarea
                  rows={3}
                  value={editingItem.ocrText || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, ocrText: e.target.value })}
                  placeholder="نص OCR المستخرج من المستند..."
                  className="w-full px-3 py-2 rounded border border-stone-300 bg-white"
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onUpdateEvidenceItem(editingItem);
                      setEditingItem(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0c2340] hover:bg-[#173a66] text-white font-bold"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>حفظ التعديلات</span>
                  </button>
                  <button
                    onClick={() => setEditingItem(null)}
                    className="px-3 py-2 rounded border border-stone-300 bg-white text-stone-700 font-semibold"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse border border-[#e5e0d7] text-xs">
                <thead>
                  <tr className="bg-[#0c2340] text-white">
                    <th className="p-2.5 w-16">المعرف</th>
                    <th className="p-2.5">المستند وملخص OCR</th>
                    <th className="p-2.5">التصنيف ومجلد Drive</th>
                    <th className="p-2.5">حالة التحقق</th>
                    <th className="p-2.5">المصدر وبصمة SHA-256</th>
                    <th className="no-print p-2.5 w-24 text-center">تحكم</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e0d7]">
                  {visibleEvidence.map((item) => (
                    <tr key={item.id} className="hover:bg-[#faf8f3]">
                      <td className="p-2.5 font-mono font-bold text-[#0c2340] align-top">
                        {item.id}
                      </td>
                      <td className="p-2.5 align-top space-y-1">
                        <div className="font-bold text-stone-950">{item.titleAr}</div>
                        <div className="text-[11px] text-stone-500">{item.title}</div>
                        {item.note && (
                          <div className="text-[11px] text-stone-700 bg-stone-50 px-2 py-1 rounded border border-stone-200">
                            {item.note}
                          </div>
                        )}
                        {item.ocrText && (
                          <div className="text-[10.5px] text-blue-950 bg-blue-50/60 px-2 py-1 rounded border border-blue-200 line-clamp-3">
                            <strong>OCR:</strong> {item.ocrText}
                          </div>
                        )}
                      </td>
                      <td className="p-2.5 align-top">
                        <div className="font-semibold text-stone-800">{item.category}</div>
                        <div className="text-[10px] font-mono text-stone-500">
                          {item.driveFolder}
                        </div>
                        {item.croppedImageUrl && (
                          <img
                            src={item.croppedImageUrl}
                            alt={item.title}
                            className="mt-1.5 w-16 h-12 object-cover rounded border border-stone-300"
                            referrerPolicy="no-referrer"
                          />
                        )}
                      </td>
                      <td className="p-2.5 align-top">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            onUpdateEvidenceStatus(item.id, e.target.value as EvidenceStatus)
                          }
                          className={`no-print px-2 py-1 rounded border text-[11px] font-mono font-bold ${STATUS_STYLES[item.status]}`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        <span
                          className={`hidden print:inline-block px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${STATUS_STYLES[item.status]}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="p-2.5 align-top">
                        <div className="text-stone-700">{item.source}</div>
                        {item.fileName && (
                          <div className="text-[11px] font-medium text-emerald-900 mt-0.5">
                            {item.driveFileUrl ? (
                              <a
                                href={item.driveFileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="underline"
                              >
                                {item.fileName}
                              </a>
                            ) : (
                              item.fileName
                            )}
                          </div>
                        )}
                        {item.sha256 && (
                          <div className="text-[10px] font-mono text-stone-500 mt-0.5">
                            SHA-256: {item.sha256.slice(0, 16)}...
                          </div>
                        )}
                      </td>
                      <td className="no-print p-2.5 align-top text-center">
                        {confirmDeleteId === item.id ? (
                          <div className="flex flex-col gap-1">
                            <button
                              onClick={() => {
                                onDeleteEvidenceItem(item.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 rounded bg-rose-700 text-white text-[10px] font-bold"
                            >
                              تأكيد حذف
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded bg-stone-200 text-stone-800 text-[10px]"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => setEditingItem(item)}
                              className="p-1.5 rounded hover:bg-stone-200 text-stone-700"
                              title="تعديل الدليل"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 rounded hover:bg-rose-100 text-rose-700"
                              title="حذف الدليل"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 5: Three Physical Folder Sets */}
          <section className="p-6 sm:px-9 space-y-4">
            <h2 className="font-arabic-calligraphy text-xl sm:text-2xl font-bold text-[#0c2340] flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-[#c6a44b]" />
              <span>٥. تنظيم ٣ مجلدات ورقية متطابقة للمحكمة والوزارة والخصم</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="rounded-xl border border-[#e4ddcf] bg-[#faf8f3] p-4 space-y-2">
                <h3 className="font-bold text-sm text-[#0c2340] border-b border-stone-200 pb-1.5">
                  المجموعة ١ — القاضي / موظف الوزارة
                </h3>
                <ul className="list-disc list-inside space-y-1 text-stone-700">
                  <li>فهرس القضية (Cover Index)</li>
                  <li>المذكرة القانونية الرسمية</li>
                  <li>المستندات الرسمية وإشعارات الوزارة والمحكمة</li>
                  <li>كشوف حماية الأجور (WPS) وبنك مسقط</li>
                  <li>المراسلات والشكاوى وتظلم بلاغ الهروب</li>
                  <li>الأدلة المحاسبية والملاحق المرقمة</li>
                </ul>
              </div>

              <div className="rounded-xl border border-[#e4ddcf] bg-[#faf8f3] p-4 space-y-2">
                <h3 className="font-bold text-sm text-[#0c2340] border-b border-stone-200 pb-1.5">
                  المجموعة ٢ — الطرف الآخر / ملف الخصم
                </h3>
                <ul className="list-disc list-inside space-y-1 text-stone-700">
                  <li>نسخة من المذكرة القانونية</li>
                  <li>نسخ الأدلة المسموح بتقديمها رسمياً</li>
                  <li>فهرس الملاحق والوثائق المقدمة</li>
                  <li>عدم تسليم أصول المستندات نهائياً</li>
                </ul>
              </div>

              <div className="rounded-xl border border-[#e4ddcf] bg-[#faf8f3] p-4 space-y-2">
                <h3 className="font-bold text-sm text-[#0c2340] border-b border-stone-200 pb-1.5">
                  المجموعة ٣ — نسخة العامل + الأصول
                </h3>
                <ul className="list-disc list-inside space-y-1 text-stone-700">
                  <li>نسخة كاملة مطابقة لنسخة القاضي</li>
                  <li>الأصول محفوظة منفصلة في ملف آمن</li>
                  <li>سجل التسليم والاستلام وسلسلة الحيازة</li>
                  <li>نسخة رقمية مؤرشفة مع بصمة SHA-256</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section 6: Google Drive Repository & Veritas Chain of Custody */}
          <section className="no-print p-6 sm:px-9">
            <GoogleDriveEvidencePanel
              lang={lang}
              evidenceItems={evidence}
              custodyLog={custodyLog}
              onRecordEvidenceFile={onRecordEvidenceFile}
            />
          </section>

          {/* Section 7: Devil's Advocate Pre-Filing Audit & Formal Requests */}
          <section className="p-6 sm:px-9 space-y-5">
            <div className="rounded-xl border border-amber-300 bg-amber-50/60 p-4 space-y-2.5">
              <h3 className="font-bold text-sm text-amber-950 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-700" />
                <span>٦. مراجعة ما قبل الإيداع والتحقق الصارم (Devil’s Advocate Audit)</span>
              </h3>
              <ul className="list-disc list-inside space-y-1 text-xs text-stone-800 leading-relaxed">
                {DEVILS_ADVOCATE_AUDIT_RULES.map((rule) => (
                  <li key={rule.id}>
                    {lang === 'ar' ? rule.titleAr : `${rule.titleEn} — ${rule.titleAr}`}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="font-arabic-calligraphy text-xl sm:text-2xl font-bold text-[#0c2340]">
                ٧. الطلبات الختامية
              </h2>
              <ol className="list-decimal list-inside space-y-2 text-sm leading-relaxed text-stone-900">
                <li>إثبات التسلسل الزمني الرسمي بين الشكاوى والدعوى العمالية وبلاغ ترك العمل.</li>
                <li>
                  فحص مشروعية البلاغ رقم ({caseMetadata.desertionRefApproved}) في ضوء الوقائع والسجلات الرسمية، وعدم افتراض عدم مشروعيته دون التحقق.
                </li>
                <li>اعتماد المستندات الأصلية والنسخ الرسمية وربط كل ادعاء بالدليل المؤيد له.</li>
                <li>فحص أي خصومات أو مطالبات مالية على ضوء إجراءات التحقيق والحدود القانونية (المواد 63–68).</li>
                <li>إثبات الأجر ومدة الخدمة والمسمى والمهام الفعلية من خلال السجلات الرسمية والبنكية والوظيفية (المادتان 53 و 61).</li>
                <li>اتخاذ ما تراه المحكمة والجهة المختصة من إجراءات لحماية الحقوق العمالية وفق القانون (بما في ذلك استرداد جواز السفر ونقل الكفالة).</li>
              </ol>
            </div>

            {!molNoAmountsMode && (
              <div className="rounded-lg border border-stone-300 bg-stone-50 p-3 text-xs text-stone-700">
                ملاحظة وضع الوزارة: يمكنك تفعيل وضع <strong>&quot;المشروعية والمرسوم فقط&quot;</strong> من أعلى الصفحة لحصر المستند على الدفوع القانونية دون إدراج مبالغ متنازع عليها.
              </div>
            )}
          </section>
        </div>

        {/* Footer Signature & Veritas Stamp */}
        <footer className="bg-[#0c2340] text-stone-200 px-6 sm:px-9 py-6 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="font-arabic-calligraphy text-lg text-white font-bold">
              مذكرة أدلة — Veritas Control Plane
            </div>
            <div className="text-stone-300">
              نسخة عمل تعتمد على المستندات الأصلية التي يتم تحميلها والتحقق منها؛ أي عنصر غير موثق يبقى بحالة UNVERIFIED.
            </div>
          </div>
          <div className="text-left font-mono text-[11px] text-[#c6a44b]">
            <div>{caseMetadata.workerNameEn}</div>
            <div>Civil ID: {caseMetadata.civilId} · Permit: {caseMetadata.workPermitNo}</div>
          </div>
        </footer>
      </article>
    </div>
  );
};
export default LegalMemorandumPage;
