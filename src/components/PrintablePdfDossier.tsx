import React from 'react';
import { CASE_METADATA, FINANCIAL_CLAIMS } from '../data/legalCaseData';
import { SANAD_GRIEVANCE_LETTER, COURT_CHECKLIST_ITEMS } from '../data/grievanceData';
import { BANGLA_LEGAL_RESEARCH } from '../data/banglaResearchData';
import { DEFAULT_VERITAS_EVIDENCE } from '../data/veritasEvidenceData';
import {
  CaseMetadata,
  CourtPetitionDraft,
  CustomCaseNote,
  ExportLanguage,
  ExportScopeOptions,
  Language,
  LegalResearchEntry,
  VeritasEvidenceItem,
} from '../types/legal';
import { SubLedgerFacsimile } from './facsimiles/SubLedgerFacsimile';
import { DesertionFacsimile } from './facsimiles/DesertionFacsimile';
import { ResidentCardsFacsimile } from './facsimiles/ResidentCardsFacsimile';
import { OoredooNoticeFacsimile } from './facsimiles/OoredooNoticeFacsimile';
import { BankMuscatWpsFacsimile } from './facsimiles/BankMuscatWpsFacsimile';
import { DriveEvidenceTablet } from './DriveEvidenceTablet';
import { Printer, X, CheckSquare, Square, ShieldCheck } from 'lucide-react';

interface PrintablePdfDossierProps {
  onClosePreview?: () => void;
  isPreviewMode?: boolean;
  molNoAmountsMode?: boolean;
  onToggleMolNoAmounts?: (val: boolean) => void;
  checkedChecklistIds?: Record<string, boolean>;
  customNotes?: CustomCaseNote[];
  uiLang?: Language;
  printLang?: ExportLanguage;
  onChangePrintLang?: (lang: ExportLanguage) => void;
  exportScope?: ExportScopeOptions;
  caseMetadata?: CaseMetadata;
  veritasEvidence?: VeritasEvidenceItem[];
  researchEntries?: LegalResearchEntry[];
  courtPetitionDraft?: CourtPetitionDraft;
  driveFolderUrl?: string;
}

const DEFAULT_SCOPE: ExportScopeOptions = {
  includeResearch: true,
  includePetition: true,
  includeEvidence: true,
  includeClaims: true,
  includeNotes: true,
};

export const PrintablePdfDossier: React.FC<PrintablePdfDossierProps> = ({
  onClosePreview,
  isPreviewMode = false,
  molNoAmountsMode = false,
  onToggleMolNoAmounts,
  checkedChecklistIds,
  customNotes = [],
  uiLang = 'bn',
  printLang = 'ar',
  onChangePrintLang,
  exportScope = DEFAULT_SCOPE,
  caseMetadata = CASE_METADATA,
  veritasEvidence = DEFAULT_VERITAS_EVIDENCE,
  researchEntries = [],
  courtPetitionDraft,
  driveFolderUrl,
}) => {
  const totalClaim = FINANCIAL_CLAIMS.reduce((acc, curr) => acc + curr.amountOMR, 0);

  const containerClasses = isPreviewMode
    ? 'fixed inset-0 z-50 bg-stone-950/90 overflow-y-auto p-4 sm:p-6'
    : 'print-only';

  const dir = printLang === 'ar' ? 'rtl' : 'ltr';

  const judgeArabicSpeech = `سَعَادَةَ القَاضِي / البَاحِثَ العُمَالِيَّ:
قَامَ الكَفِيلُ بِتَقْدِيمِ بَلاَغِ هَرُوبٍ كَاذِبٍ برَقْمِ (${caseMetadata.desertionRefApproved}) بِتَارِيخِ 02/08/2026.
عَلْماً بِأَنَّنِي قُمْتُ بِتَسْجِيلِ شَكْوَى عُمَالِيَّةٍ رَسْمِيَّةٍ برَقْمِ (${caseMetadata.molComplaintRef}) بِتَارِيخِ 15/03/2026، وَالدَّعْوَى مُتَدَاوَلَةٌ فِي المَحْكَمَةِ (${caseMetadata.sjcCaseNo}).
أَطَالِبُ بِإِلْغَاءِ بَلاَغِ الهَرُوبِ لِأَنَّهُ جَاءَ كَيْدِيّاً كَيْ يَتَهَرَّبَ الكَفِيلُ مِنْ دَفْعِ مُسْتَحَقَّاتِي المَالِيَّةِ.`;

  const pickResearchTitle = (r: LegalResearchEntry) => {
    if (printLang === 'bn') return r.titleBn || r.title;
    if (printLang === 'ar') return r.titleAr || r.title;
    if (printLang === 'all') return Array.from(new Set([r.titleAr, r.titleBn, r.title].filter(Boolean))).join(' | ');
    return r.title;
  };

  const pickResearchRef = (r: LegalResearchEntry) => {
    if (printLang === 'bn') return r.statutoryRefBn || r.statutoryRef;
    if (printLang === 'ar') return r.statutoryRefAr || r.statutoryRef;
    if (printLang === 'all') return Array.from(new Set([r.statutoryRefAr, r.statutoryRefBn, r.statutoryRef].filter(Boolean))).join(' | ');
    return r.statutoryRef;
  };

  const pickResearchSummary = (r: LegalResearchEntry) => {
    if (printLang === 'bn') return r.summaryBn || r.summary;
    if (printLang === 'ar') return r.summaryAr || r.summary;
    if (printLang === 'all') {
      return [r.summaryAr ? `[AR] ${r.summaryAr}` : '', r.summaryBn ? `[BN] ${r.summaryBn}` : '', `[EN] ${r.summary}`]
        .filter(Boolean)
        .join('\n\n');
    }
    return r.summary;
  };

  return (
    <div className={containerClasses} dir={dir}>
      {isPreviewMode && (
        <div
          dir={uiLang === 'ar' ? 'rtl' : 'ltr'}
          className="no-print max-w-4xl mx-auto mb-4 flex flex-wrap items-center justify-between gap-3 bg-stone-800 text-white p-3.5 rounded-xl shadow-lg font-arabic-heading"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-amber-400">
              {uiLang === 'bn'
                ? 'প্রিন্ট প্রিভিউ (নিচের কাগজটি শুধু আরবি A4)'
                : uiLang === 'en'
                ? 'A4 Color PDF Print Preview'
                : 'معاينة ملف PDF الرسمي للطباعة الملونة (A4)'}
            </span>
            {onChangePrintLang && (
              <div className="flex items-center bg-stone-900 p-0.5 rounded-lg border border-stone-700 text-[11px]">
                {(
                  [
                    { id: 'ar', label: uiLang === 'bn' ? 'শুধু আরবি (AR)' : 'العربية' },
                    { id: 'bn', label: 'বাংলা' },
                    { id: 'en', label: 'English' },
                    { id: 'all', label: 'AR+BN+EN' },
                  ] as { id: ExportLanguage; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => onChangePrintLang(opt.id)}
                    className={`px-2 py-1 rounded font-bold transition-colors ${
                      printLang === opt.id ? 'bg-amber-600 text-white' : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onToggleMolNoAmounts && (
              <button
                onClick={() => onToggleMolNoAmounts(!molNoAmountsMode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  molNoAmountsMode
                    ? 'bg-emerald-700 border-emerald-500 text-white'
                    : 'bg-stone-700 border-stone-600 text-stone-200 hover:bg-stone-600'
                }`}
              >
                {molNoAmountsMode
                  ? uiLang === 'bn'
                    ? 'MOL মোড: টাকা ছাড়া'
                    : 'وضع وزارة العمل: بدون مبالغ'
                  : uiLang === 'bn'
                  ? 'আর্থিক হিসাব সহ'
                  : 'تضمين جدول المبالغ'}
              </button>
            )}
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>
                {uiLang === 'bn' ? 'আরবি PDF প্রিন্ট / সেভ করুন' : uiLang === 'en' ? 'Print A4 PDF' : 'طباعة الملف الآن (Print A4 PDF)'}
              </span>
            </button>
            {onClosePreview && (
              <button
                onClick={onClosePreview}
                className="p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Printable Document Sheet */}
      <div className="max-w-[210mm] mx-auto bg-white text-stone-900 p-8 sm:p-12 shadow-2xl rounded-none text-xs leading-relaxed space-y-10 font-arabic-heading print:p-0 print:shadow-none">
        {/* Mandatory A4 Legal Draft Stamp */}
        <div
          dir="rtl"
          className="border-2 border-amber-700 bg-amber-50/80 text-amber-950 px-4 py-2 rounded-lg flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-bold"
        >
          <span>مسودة أولية مُعدة آلياً — تخضع لمراجعة محامٍ عُماني مرخص</span>
          <span className="font-mono">AI-Generated Draft — Pending Review by Licensed Omani Lawyer</span>
        </div>

        {/* ================= SECTION 1: FORMAL MOL & COURT LEGAL MEMORANDUM ================= */}
        <div className="avoid-break space-y-5 border-b-2 border-emerald-900 pb-8" dir="rtl">
          <div className="text-center border-b-2 border-emerald-900 pb-4 space-y-1.5">
            <div className="text-sm font-bold font-arabic-calligraphy text-emerald-950">
              سَلْطَنَةُ عُمَان — وِزَارَةُ العَمَل / المَجْلِسُ الأَعْلَى لِلْقَضَاءِ
            </div>
            <div className="text-xs font-bold font-arabic-calligraphy text-stone-700">
              {caseMetadata.sjcCourtNameAr} — دائرة تسوية منازعات العمل
            </div>
            <h1 className="text-2xl font-bold font-arabic-calligraphy text-stone-950 pt-2">
              {printLang === 'bn'
                ? 'ওমান শ্রম আদালত ও মন্ত্রণালয় — আইনি গবেষণা, প্রমাণ ও চূড়ান্ত পিটিশন নথি'
                : printLang === 'en'
                ? 'Oman Labour Court Legal Dossier — Research, Evidence & Final Petition'
                : molNoAmountsMode
                ? 'مذكرة تظلم ومشروعية قانونية وإثبات بطلان بلاغ الهروب الكيدي (دون مبالغ متنازع عليها)'
                : 'مذكرة مطالبة عمالية وبسط وقائع وتفنيد لبلاغ الهروب والعجز المالي'}
            </h1>
            <div className="flex flex-wrap justify-center gap-4 text-[10px] text-stone-700 pt-1 font-mono">
              <span>{printLang === 'ar' ? 'شكاوى وزارة العمل:' : 'MOL:'} <strong>{caseMetadata.molComplaintRef} / REF2607290085</strong></span>
              <span>·</span>
              <span>{printLang === 'ar' ? 'التظلم:' : 'Grievance:'} <strong>REFXG 20261009001</strong></span>
              <span>·</span>
              <span>{printLang === 'ar' ? 'الدعوى:' : 'Case:'} <strong>{caseMetadata.sjcCaseNo}</strong></span>
              <span>·</span>
              <span>{printLang === 'ar' ? 'الرقم المدني:' : 'Civil ID:'} <strong>{caseMetadata.civilId}</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-stone-50 p-3.5 rounded-lg border border-stone-300 text-[11px]">
            <div>
              <strong className="block font-arabic-calligraphy text-sm text-emerald-950">المدعي (العامل المتظلم):</strong>
              <p className="font-bold text-stone-900">
                {printLang === 'ar' ? caseMetadata.workerNameAr : `${caseMetadata.workerNameAr} (${caseMetadata.workerNameEn})`}
              </p>
              <p className="text-stone-600 font-mono">
                {printLang === 'ar'
                  ? `الرقم المدني: ${caseMetadata.civilId} · تصريح العمل: ${caseMetadata.workPermitNo}`
                  : `Civil ID: ${caseMetadata.civilId} · Permit: ${caseMetadata.workPermitNo}`}
              </p>
              <p className="text-stone-700">
                {printLang === 'ar'
                  ? `تاريخ الالتحاق: ${caseMetadata.employmentStartDate} (${caseMetadata.serviceYears} سنة)`
                  : `Start Date: ${caseMetadata.employmentStartDate} (${caseMetadata.serviceYears} Years)`}
              </p>
            </div>
            <div>
              <strong className="block font-arabic-calligraphy text-sm text-stone-900">المدعى عليها (صاحب العمل):</strong>
              <p className="font-bold text-stone-900">{caseMetadata.employerNameAr}</p>
              <p className="text-stone-600 font-mono">
                {printLang === 'ar' ? `السجل التجاري: ${caseMetadata.commercialRegNo}` : `CR: ${caseMetadata.commercialRegNo}`}
              </p>
              <p className="text-stone-700">
                {printLang === 'ar' ? `بلاغ الهروب: ${caseMetadata.desertionRefApproved}` : `Huroob: ${caseMetadata.desertionRefApproved}`}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-lg border-2 border-amber-700/40 bg-amber-50/40 space-y-2">
            <h2 className="text-sm font-bold font-arabic-calligraphy text-amber-950">
              النص الموجّه لفضيلة القاضي والباحث العمالي بوزارة العمل:
            </h2>
            <p className="font-arabic-calligraphy text-base leading-loose text-stone-950 bg-white p-3.5 rounded border border-amber-200 whitespace-pre-line">
              {judgeArabicSpeech}
            </p>
          </div>
        </div>

        {/* ================= SECTION 1B: VERIFIED LEGAL RESEARCH RESULTS ================= */}
        {exportScope.includeResearch && (researchEntries.length > 0 || printLang === 'bn' || printLang === 'all') && (
          <div className="page-break space-y-4 border-b-2 border-stone-800 pb-8" dir={dir}>
            <h2 className="text-lg font-bold text-stone-950 border-b-2 border-emerald-800 pb-2">
              {printLang === 'bn'
                ? '১. যাচাইকৃত ওমান শ্রম আইন গবেষণা ফলাফল (রাজকীয় ডিক্রি ৫৩/২০২৩)'
                : printLang === 'en'
                ? '1. Verified Legal Research Results (Royal Decree 53/2023)'
                : printLang === 'all'
                ? '1. نتائج البحث القانوني / আইনি গবেষণা / Legal Research (RD 53/2023)'
                : '١. نتائج البحث القانوني المعتمد (المرسوم السلطاني ٥٣ / ٢٠٢٣)'}
            </h2>

            <div className="space-y-3">
              {researchEntries.map((entry, idx) => (
                <div key={entry.id} className="avoid-break p-3.5 rounded-lg border border-stone-300 bg-stone-50 space-y-1">
                  <strong className="text-xs text-[#0c2340] block">
                    {idx + 1}. {pickResearchTitle(entry)}
                  </strong>
                  <div className="text-[10.5px] font-mono text-emerald-800 font-bold">
                    {pickResearchRef(entry)}
                  </div>
                  <p className="text-[11.5px] text-stone-800 whitespace-pre-line leading-relaxed">
                    {pickResearchSummary(entry)}
                  </p>
                </div>
              ))}
            </div>

            {(printLang === 'bn' || printLang === 'all') && (
              <div className="space-y-2.5 pt-2" dir="ltr">
                <h3 className="text-sm font-bold text-emerald-900">
                  ওমান শ্রম আইন রিসার্চ ও কৌশলগত সুরক্ষা (বাংলা সারাংশ):
                </h3>
                {BANGLA_LEGAL_RESEARCH.map((b) => (
                  <div key={b.id} className="avoid-break p-3 rounded-lg border border-emerald-200 bg-emerald-50/40 space-y-1 text-[11px]">
                    <div className="flex justify-between font-bold text-stone-900">
                      <span>{b.issueTitleBn}</span>
                      <span className="text-emerald-800">{b.legalStatusBn}</span>
                    </div>
                    <p className="text-stone-700"><strong>আইনি বিধান:</strong> {b.lawRuleBn}</p>
                    <p className="text-stone-900"><strong>করণীয়:</strong> {b.tacticalStepBn}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= SECTION 1C: EDITABLE VERITAS EVIDENCE MATRIX & CROPPED SCANS ================= */}
        {exportScope.includeEvidence && veritasEvidence.length > 0 && (
          <div className="page-break space-y-4 border-b-2 border-stone-800 pb-8" dir={dir}>
            <h2 className="text-lg font-bold text-stone-950 border-b-2 border-[#0c2340] pb-2">
              {printLang === 'bn'
                ? `২. সম্পূর্ণ প্রমাণ তালিকা, OCR ও ক্রপ করা স্ক্যান (${veritasEvidence.length}টি)`
                : printLang === 'en'
                ? `2. Complete Veritas Evidence Matrix & OCR Scans (${veritasEvidence.length} Items)`
                : `٢. مصفوفة الأدلة المحدثة ونصوص OCR والصور المرفقة (${veritasEvidence.length} عنصراً)`}
            </h2>
            <table className="w-full border-collapse border border-stone-300 text-[11px]">
              <thead className="bg-stone-100 font-bold">
                <tr>
                  <th className="p-2 border border-stone-300">ID</th>
                  <th className="p-2 border border-stone-300">
                    {printLang === 'bn' ? 'প্রমাণ / ডকুমেন্ট' : printLang === 'en' ? 'Document' : 'المستند'}
                  </th>
                  <th className="p-2 border border-stone-300">
                    {printLang === 'bn' ? 'অবস্থা' : printLang === 'en' ? 'Status' : 'الحالة'}
                  </th>
                  <th className="p-2 border border-stone-300">
                    {printLang === 'bn' ? 'উৎস / OCR / স্ক্যান' : printLang === 'en' ? 'Source / OCR / Scan' : 'المصدر و OCR'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {veritasEvidence.map((ev) => (
                  <tr key={ev.id} className="avoid-break">
                    <td className="p-2 border border-stone-300 font-mono font-bold align-top">{ev.id}</td>
                    <td className="p-2 border border-stone-300 align-top">
                      <div className="font-bold text-stone-900">
                        {printLang === 'ar' ? ev.titleAr : `${ev.title} — ${ev.titleAr}`}
                      </div>
                      <div className="text-[10px] font-mono text-stone-500">{ev.category} · {ev.driveFolder}</div>
                      {ev.note && <div className="text-[10.5px] text-stone-700 mt-1">{ev.note}</div>}
                    </td>
                    <td className="p-2 border border-stone-300 font-mono font-bold align-top">{ev.status}</td>
                    <td className="p-2 border border-stone-300 align-top space-y-1">
                      <div>{ev.source}{ev.date ? ` (${ev.date})` : ''}</div>
                      {ev.ocrText && (
                        <div className="bg-blue-50/70 p-1.5 rounded border border-blue-200 text-[10px] text-blue-950">
                          <strong>OCR:</strong> {ev.ocrText}
                        </div>
                      )}
                      {ev.sha256 && (
                        <div className="font-mono text-[9.5px] text-stone-500">
                          SHA-256: {ev.sha256.slice(0, 22)}...
                        </div>
                      )}
                      {ev.croppedImageUrl && (
                        <img
                          src={ev.croppedImageUrl}
                          alt={ev.id}
                          className="w-24 h-16 object-cover rounded border border-stone-300 mt-1"
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ================= SECTION 1D: FINAL EDITABLE COURT PETITION ================= */}
        {exportScope.includePetition && courtPetitionDraft && (
          <div className="page-break space-y-4 border-b-2 border-stone-800 pb-8" dir="rtl">
            <div className="border-b-2 border-[#0c2340] pb-2">
              <h2 className="text-lg font-bold font-arabic-calligraphy text-stone-950">
                صحيفة الدعوى النهائية والمذكرة الختامية — {courtPetitionDraft.courtName} ({courtPetitionDraft.caseNumber})
              </h2>
              <p className="text-xs font-bold text-[#0c2340] mt-1">{courtPetitionDraft.subject}</p>
            </div>
            <div className="p-4 rounded-lg border border-stone-300 bg-[#faf8f3] whitespace-pre-line text-[11.5px] leading-relaxed">
              {courtPetitionDraft.factsAndChronology}
            </div>
            <div className="p-4 rounded-lg border border-stone-300 bg-white whitespace-pre-line text-[11.5px] leading-relaxed">
              {courtPetitionDraft.statutoryGrounds}
            </div>
            <div className="p-4 rounded-lg border border-amber-300 bg-amber-50/50 text-[11.5px] space-y-1.5">
              <strong className="block text-amber-950 font-arabic-calligraphy text-sm">رابعاً — الطلبات الختامية:</strong>
              <ol className="list-decimal list-inside space-y-1">
                {courtPetitionDraft.prayersList.map((prayer, i) => (
                  <li key={i}>{prayer}</li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {/* ================= SECTION 2: SANAD GRIEVANCE LETTER (DESERTION) ================= */}
        {exportScope.includePetition && (
          <div className="page-break avoid-break space-y-5 border-b-2 border-stone-800 pb-10" dir="rtl">
            <div className="text-center border-b border-stone-300 pb-3">
              <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider block">
                صيغة التظلم المعتمدة للتقديم عبر مكاتب سند وبوابة وزارة العمل (REFXG 20261009001)
              </span>
              <h2 className="text-xl font-bold text-stone-950 font-arabic-calligraphy mt-1">
                طلب عاجل وتظلم من بلاغ ترك العمل الكيدي رقم ({caseMetadata.desertionRefApproved})
              </h2>
            </div>

            <div className="bg-stone-50 p-5 rounded-lg border border-stone-300 text-stone-900 whitespace-pre-line text-[12px] leading-loose text-justify font-arabic-heading">
              {SANAD_GRIEVANCE_LETTER.bodyAr}
            </div>
          </div>
        )}

        {/* ================= SECTION 3: BARKA COURT EVIDENCE CHECKLIST ================= */}
        {exportScope.includeEvidence && (
          <div className="page-break avoid-break space-y-4 border-b-2 border-stone-800 pb-10 text-xs" dir="rtl">
            <div className="flex justify-between items-center border-b-2 border-stone-800 pb-2">
              <div>
                <h2 className="text-lg font-bold text-stone-950 font-arabic-calligraphy">
                  قائمة المستندات والوثائق المعتمدة لجلسة المحكمة الابتدائية بالسيب
                </h2>
                {printLang !== 'ar' && (
                  <p className="text-[10px] text-stone-500 font-mono">Al Seeb Primary Court — Master Evidence Checklist</p>
                )}
              </div>
              <span className="font-mono text-[10px] bg-stone-100 px-2 py-1 rounded border">
                {printLang === 'ar'
                  ? `الدعوى: ${caseMetadata.sjcCaseNo} · ٣ نسخ لكل مستند`
                  : `Case: ${caseMetadata.sjcCaseNo} · 3 Copies Each`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
              {COURT_CHECKLIST_ITEMS.map((item) => {
                const isChecked = checkedChecklistIds ? !!checkedChecklistIds[item.id] : true;
                return (
                  <div key={item.id} className="p-2.5 rounded bg-stone-50 border border-stone-200 flex items-start gap-2">
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-0.5">
                      {printLang === 'ar' ? (
                        <strong className="block text-stone-900 text-[11.5px] font-arabic-calligraphy font-bold">
                          {item.arabicTitle}
                        </strong>
                      ) : (
                        <>
                          <strong className="block text-stone-900 text-[11px]">{item.title}</strong>
                          <div className="text-amber-900 text-[10.5px] font-arabic-calligraphy font-bold">{item.arabicTitle}</div>
                          <p className="text-[10px] text-stone-600 leading-tight">{item.description}</p>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= SECTION 4: DRIVE EVIDENCE TABLET & QR CODE ================= */}
        {exportScope.includeEvidence && (
          <div className="page-break avoid-break space-y-4 border-b-2 border-stone-800 pb-10" dir="rtl">
            <div className="flex justify-between items-center border-b border-stone-800 pb-2">
              <div>
                <h2 className="text-lg font-bold text-stone-950 font-arabic-calligraphy">
                  أرشيف الأدلة والمستندات السحابية (Google Drive QR Code Hub)
                </h2>
                {printLang !== 'ar' && (
                  <p className="text-[10px] text-stone-500 font-mono">Cloud Evidence Archive & Digital Ledger Links</p>
                )}
              </div>
              <span className="text-[10px] text-emerald-700 font-bold font-mono">
                {printLang === 'ar' ? 'سجلات ٢٠١٨ - ٢٠٢٦' : '2018 - 2026 Records'}
              </span>
            </div>

            <DriveEvidenceTablet
              lang={printLang === 'bn' ? 'bn' : printLang === 'en' ? 'en' : 'ar'}
              driveFolderUrl={driveFolderUrl}
            />
          </div>
        )}

        {/* ================= SECTION 5 & 6: FACSIMILES ================= */}
        {exportScope.includeEvidence && (
          <>
            <div className="page-break avoid-break space-y-5 border-b-2 border-stone-800 pb-10" dir="rtl">
              <div className="border-b border-stone-800 pb-2 flex justify-between items-center">
                <h2 className="font-bold text-base font-arabic-calligraphy text-stone-950">
                  المستند رقم (1) ورقم (2): كشف الحساب الفرعي وسجل بلاغات الهروب
                </h2>
                <span className="text-[10px] font-mono text-stone-500">
                  {printLang === 'ar' ? 'صور طبق الأصل للمستندات (١ و ٢)' : 'Exhibits 1 & 2 Facsimiles'}
                </span>
              </div>
              <SubLedgerFacsimile />
              <DesertionFacsimile />
            </div>

            <div className="page-break avoid-break space-y-5 border-b-2 border-stone-800 pb-10" dir="rtl">
              <div className="border-b border-stone-800 pb-2 flex justify-between items-center">
                <h2 className="font-bold text-base font-arabic-calligraphy text-stone-950">
                  المستند رقم (3) و(4) و(5): بطاقات المقيم وإنذار أوريدو وبنك مسقط
                </h2>
                <span className="text-[10px] font-mono text-stone-500">
                  {printLang === 'ar' ? 'صور طبق الأصل للمستندات (٣ و ٤ و ٥)' : 'Exhibits 3, 4 & 5 Facsimiles'}
                </span>
              </div>
              <ResidentCardsFacsimile />
              <OoredooNoticeFacsimile />
              <BankMuscatWpsFacsimile />
            </div>
          </>
        )}

        {/* ================= SECTION 7: FINANCIAL AUDIT & CUSTOM NOTES & SIGNATURE ================= */}
        <div className="page-break avoid-break space-y-6" dir="rtl">
          {exportScope.includeClaims && (
            <>
              <div className="border-b-2 border-stone-800 pb-2 flex justify-between items-center">
                <h2 className="text-lg font-bold text-stone-950 font-arabic-calligraphy">
                  {molNoAmountsMode
                    ? 'الطلبات الختامية أمام وزارة العمل (تقتصر على المشروعية دون مبالغ مالية)'
                    : 'جدول تصفية المطالبات المالية العمالية الإجمالية'}
                </h2>
                <span className="text-[10px] font-mono text-stone-500">
                  {printLang === 'ar'
                    ? molNoAmountsMode
                      ? 'المشروعية القانونية فقط'
                      : 'التدقيق المالي'
                    : molNoAmountsMode
                    ? 'MOL Legality Only'
                    : 'Financial Audit'}
                </span>
              </div>

              {!molNoAmountsMode ? (
                <table className="w-full text-right border-collapse border border-stone-300 text-xs">
                  <thead className="bg-stone-100 font-bold border-b border-stone-300">
                    <tr>
                      <th className="p-2 border-l border-stone-300 text-center font-arabic-calligraphy">م</th>
                      <th className="p-2 border-l border-stone-300 font-arabic-calligraphy">بند المطالبة</th>
                      <th className="p-2 border-l border-stone-300 font-arabic-calligraphy">الأساس الحسابي والقانوني</th>
                      <th className="p-2 text-center font-arabic-calligraphy">المبلغ المستحق</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {FINANCIAL_CLAIMS.map((claim) => (
                      <tr key={claim.id}>
                        <td className="p-2 border-l border-stone-200 text-center font-mono font-bold">{claim.itemNumber}</td>
                        <td className="p-2 border-l border-stone-200 font-bold">{claim.categoryAr}</td>
                        <td className="p-2 border-l border-stone-200 text-stone-700 text-[11px]">{claim.calculationMethodAr}</td>
                        <td className="p-2 text-center font-bold font-mono text-emerald-800 text-xs">{claim.amountOMR.toFixed(3)} ر.ع</td>
                      </tr>
                    ))}
                    <tr className="bg-stone-900 text-white font-bold text-xs">
                      <td colSpan={3} className="p-2.5 text-right">
                        إجمالي المستحقات العمالية الواجبة الأداء:
                      </td>
                      <td className="p-2.5 text-center font-mono text-amber-400 text-sm">
                        {totalClaim.toFixed(3)} ر.ع
                      </td>
                    </tr>
                  </tbody>
                </table>
              ) : (
                <div className="p-4 rounded-lg border border-emerald-300 bg-emerald-50/40 text-xs text-emerald-950 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    هذه النسخة مخصصة لإجراءات وزارة العمل (MOL) وتقتصر حصرياً على إثبات المشروعية القانونية وإلغاء بلاغ الهروب وبراءة الذمة من العجز وتطبيق المرسوم السلطاني 53/2023 دون إدراج مبالغ المطالبات المالية المتنازع عليها.
                  </span>
                </div>
              )}
            </>
          )}

          {exportScope.includeNotes && customNotes.length > 0 && (
            <div className="space-y-2 border border-stone-300 rounded-lg p-4 bg-stone-50">
              <h3 className="font-bold font-arabic-calligraphy text-sm text-stone-950 border-b border-stone-200 pb-1">
                ملاحظات وإضافات خاصة بملف المدعي ({customNotes.length}):
              </h3>
              <div className="space-y-2">
                {customNotes.map((note) => (
                  <div key={note.id} className="p-2.5 bg-white rounded border border-stone-200">
                    <div className="flex justify-between text-[11px] font-bold text-stone-900">
                      <span>{note.title}</span>
                      <span className="font-mono text-[10px] text-stone-500">{note.category.toUpperCase()} · {note.createdAt.slice(0, 10)}</span>
                    </div>
                    <p className="text-[11px] text-stone-700 mt-1 whitespace-pre-line">{note.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Signature Box */}
          <div className="pt-4 flex justify-between items-end text-xs">
            <div className="space-y-1">
              <p className="text-stone-500">مقدمه لعدالة المحكمة / وزارة العمل:</p>
              <p className="font-bold font-arabic-calligraphy text-sm text-stone-950">{caseMetadata.workerNameAr} ({caseMetadata.workerNickname})</p>
              <p className="text-stone-600 font-mono">الرقم المدني: {caseMetadata.civilId} · الهاتف: 96522902</p>
            </div>

            <div className="text-center p-3 border border-stone-400 rounded min-w-[180px]">
              <span className="block text-[10px] text-stone-400 mb-4">التوقيع / البصمة</span>
              <span className="font-arabic-calligraphy text-base font-bold text-stone-900">حبيب الرحمن</span>
              <span className="block text-[9px] text-stone-400 font-mono mt-1">تاريخ الملف: {new Date().toISOString().slice(0, 10)}</span>
            </div>
          </div>

          <div
            dir="rtl"
            className="border border-amber-700/60 bg-amber-50/50 text-amber-950 px-3 py-1.5 rounded text-[10px] font-bold flex flex-wrap items-center justify-between gap-2"
          >
            <span>مسودة أولية — تخضع لمراجعة محامٍ عُماني مرخص</span>
            <span className="font-mono">AI-Generated Draft — Pending Review by Licensed Omani Lawyer</span>
          </div>
        </div>
      </div>
    </div>
  );
};
