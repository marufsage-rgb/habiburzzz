import React, { useState } from 'react';
import {
  Printer,
  FileSpreadsheet,
  FileText,
  FileCode2,
  X,
  CheckCircle2,
  Languages,
  Eye,
  FileDown,
} from 'lucide-react';
import {
  CaseMetadata,
  CourtPetitionDraft,
  CustomCaseNote,
  ExportFormat,
  ExportLanguage,
  ExportScopeOptions,
  Language,
  LegalResearchEntry,
  VeritasEvidenceItem,
} from '../types/legal';
import { downloadMultiFormatExport } from '../utils/multiFormatExporter';

interface ExportPrintCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  exportLang: ExportLanguage;
  onChangeExportLang: (l: ExportLanguage) => void;
  scope: ExportScopeOptions;
  onChangeScope: (next: ExportScopeOptions) => void;
  molNoAmountsMode: boolean;
  onToggleMolNoAmounts: (val: boolean) => void;
  caseMetadata: CaseMetadata;
  researchEntries: LegalResearchEntry[];
  courtPetitionDraft: CourtPetitionDraft;
  veritasEvidence: VeritasEvidenceItem[];
  customNotes: CustomCaseNote[];
  onOpenPdfPreview: () => void;
  onDirectPrintPdf: () => void;
}

export const ExportPrintCenterModal: React.FC<ExportPrintCenterModalProps> = ({
  isOpen,
  onClose,
  lang,
  exportLang,
  onChangeExportLang,
  scope,
  onChangeScope,
  molNoAmountsMode,
  onToggleMolNoAmounts,
  caseMetadata,
  researchEntries,
  courtPetitionDraft,
  veritasEvidence,
  customNotes,
  onOpenPdfPreview,
  onDirectPrintPdf,
}) => {
  const [downloadedNotice, setDownloadedNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const t = {
    title:
      lang === 'ar'
        ? 'مركز الطباعة والتصدير متعدد اللغات والصيغ'
        : lang === 'bn'
        ? 'বহুভাষিক প্রিন্ট ও এক্সপোর্ট সেন্টার (AR · BN · EN | PDF · Excel · CSV · Text · HTML)'
        : 'Multi-Language Print & Export Center (AR · BN · EN)',
    subtitle:
      lang === 'ar'
        ? 'اختر لغة التقرير ومحتوى البحث والعريضة والأدلة ثم صدّر بصيغة PDF أو Excel أو CSV أو Text أو HTML.'
        : lang === 'bn'
        ? 'আউটপুট ভাষা (আরবি, বাংলা, ইংরেজি বা একসাথে ৩ ভাষা) এবং গবেষণার ফলাফল, চূড়ান্ত পিটিশন ও প্রমাণ তালিকা বেছে নিয়ে PDF, Excel, CSV, Text বা HTML ডাউনলোড করুন।'
        : 'Choose output language and dossier sections, then print A4 PDF or export Excel, CSV, Text, or standalone HTML.',
    langStep:
      lang === 'ar'
        ? '١. اختر لغة الطباعة والتصدير:'
        : lang === 'bn'
        ? '১. প্রিন্ট ও ডাউনলোডের ভাষা নির্বাচন করুন:'
        : '1. Select Print / Export Language:',
    scopeStep:
      lang === 'ar'
        ? '٢. اختر الأقسام المراد تضمينها في الملف:'
        : lang === 'bn'
        ? '২. নথিতে কী কী অংশ থাকবে তা নির্বাচন করুন:'
        : '2. Select Sections to Include:',
    formatStep:
      lang === 'ar'
        ? '٣. اختر صيغة الطباعة أو التنزيل:'
        : lang === 'bn'
        ? '৩. প্রিন্ট বা ফাইল ফরম্যাট বেছে নিন:'
        : '3. Choose Print or Download Format:',
    researchLabel:
      lang === 'ar'
        ? `نتائج البحث القانوني (${researchEntries.length})`
        : lang === 'bn'
        ? `আইনি গবেষণার ফলাফল (${researchEntries.length}টি)`
        : `Legal Research Results (${researchEntries.length})`,
    petitionLabel:
      lang === 'ar'
        ? 'عريضة المحكمة النهائية (Court Petition)'
        : lang === 'bn'
        ? 'চূড়ান্ত আদালত পিটিশন (Court Petition)'
        : 'Final Court Petition',
    evidenceLabel:
      lang === 'ar'
        ? `كافة الأدلة ونصوص OCR والصور المقصوصة (${veritasEvidence.length})`
        : lang === 'bn'
        ? `সমস্ত প্রমাণ, OCR লেখা ও ক্রপ করা ছবি (${veritasEvidence.length}টি)`
        : `All Evidence, OCR & Cropped Scans (${veritasEvidence.length})`,
    claimsLabel:
      lang === 'ar'
        ? 'جدول المطالبات المالية العمالية'
        : lang === 'bn'
        ? 'আর্থিক পাওনা ও হিসাব তালিকা'
        : 'Financial Claims Worksheet',
    notesLabel:
      lang === 'ar'
        ? `الملاحظات الشخصية (${customNotes.length})`
        : lang === 'bn'
        ? `ব্যক্তিগত মামলার নোট (${customNotes.length}টি)`
        : `Custom Case Notes (${customNotes.length})`,
    molHideAmounts:
      lang === 'ar'
        ? 'وضع وزارة العمل: إخفاء المبالغ المالية (المشروعية فقط)'
        : lang === 'bn'
        ? 'শ্রম মন্ত্রণালয় মোড: টাকার অঙ্ক লুকিয়ে শুধু আইনি বৈধতা দেখান'
        : 'MOL Legality-Only Mode (omit disputed OMR amounts)',
  };

  const handleDownload = (format: Exclude<ExportFormat, 'pdf'>) => {
    const fileName = downloadMultiFormatExport(format, {
      exportLang,
      scope,
      molNoAmountsMode,
      caseMetadata,
      researchEntries,
      courtPetitionDraft,
      veritasEvidence,
      customNotes,
    });
    setDownloadedNotice(
      lang === 'bn'
        ? `ডাউনলোড সম্পন্ন: ${fileName}`
        : lang === 'ar'
        ? `تم التنزيل بنجاح: ${fileName}`
        : `Downloaded: ${fileName}`
    );
    setTimeout(() => setDownloadedNotice(null), 3500);
  };

  const langChoices: { id: ExportLanguage; label: string; sub: string }[] = [
    {
      id: 'ar',
      label: lang === 'bn' ? 'العربية — শুধুমাত্র আরবি' : 'العربية (Arabic Only)',
      sub: lang === 'bn' ? 'আদালত ও মন্ত্রণালয় প্রিন্ট (Default)' : 'Official Court / MOL Print',
    },
    { id: 'bn', label: 'বাংলা (BN)', sub: 'Bangla Research + Evidence' },
    { id: 'en', label: 'English (EN)', sub: 'English Brief & Audit' },
    { id: 'all', label: 'AR + BN + EN', sub: 'Trilingual Complete' },
  ];

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="bg-white w-full max-w-3xl rounded-2xl border border-stone-200 shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="bg-[#0c2340] text-white px-6 py-4 border-b-4 border-[#c6a44b] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#c6a44b]/20 border border-[#c6a44b]/50 flex items-center justify-center text-[#c6a44b] shrink-0">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg font-arabic-calligraphy">{t.title}</h2>
              <p className="text-xs text-stone-300 mt-0.5 leading-relaxed">{t.subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-xs sm:text-sm">
          {lang === 'bn' && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold">
              আপনার বোঝার সুবিধার জন্য পুরো অ্যাপটি <strong>বাংলায়</strong> রাখা হয়েছে, এবং ওমান আদালত ও শ্রম মন্ত্রণালয়ে জমা দেওয়ার জন্য প্রিন্ট/PDF ডিফল্টভাবে <strong>শুধুমাত্র আরবি (Arabic Only)</strong> সেট করা আছে।
            </div>
          )}

          {/* Step 1: Output Language */}
          <div className="space-y-2.5">
            <div className="font-bold text-stone-900 flex items-center gap-2">
              <Languages className="w-4 h-4 text-[#0c2340]" />
              <span>{t.langStep}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {langChoices.map((lc) => (
                <button
                  key={lc.id}
                  onClick={() => onChangeExportLang(lc.id)}
                  className={`p-3 rounded-xl border text-start transition-all ${
                    exportLang === lc.id
                      ? 'bg-[#0c2340] text-white border-[#0c2340] shadow-sm ring-2 ring-[#c6a44b]/60'
                      : 'bg-stone-50 text-stone-800 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <div className="font-bold text-xs sm:text-sm">{lc.label}</div>
                  <div
                    className={`text-[10px] mt-0.5 ${
                      exportLang === lc.id ? 'text-[#c6a44b]' : 'text-stone-500'
                    }`}
                  >
                    {lc.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Included Sections */}
          <div className="space-y-2.5">
            <div className="font-bold text-stone-900">{t.scopeStep}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={scope.includeResearch}
                  onChange={(e) => onChangeScope({ ...scope, includeResearch: e.target.checked })}
                  className="w-4 h-4 accent-[#0c2340]"
                />
                <span className="font-semibold text-stone-800">{t.researchLabel}</span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={scope.includePetition}
                  onChange={(e) => onChangeScope({ ...scope, includePetition: e.target.checked })}
                  className="w-4 h-4 accent-[#0c2340]"
                />
                <span className="font-semibold text-stone-800">{t.petitionLabel}</span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={scope.includeEvidence}
                  onChange={(e) => onChangeScope({ ...scope, includeEvidence: e.target.checked })}
                  className="w-4 h-4 accent-[#0c2340]"
                />
                <span className="font-semibold text-stone-800">{t.evidenceLabel}</span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={scope.includeClaims}
                  onChange={(e) => onChangeScope({ ...scope, includeClaims: e.target.checked })}
                  className="w-4 h-4 accent-[#0c2340]"
                />
                <span className="font-semibold text-stone-800">{t.claimsLabel}</span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={scope.includeNotes}
                  onChange={(e) => onChangeScope({ ...scope, includeNotes: e.target.checked })}
                  className="w-4 h-4 accent-[#0c2340]"
                />
                <span className="font-semibold text-stone-800">{t.notesLabel}</span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={molNoAmountsMode}
                  onChange={(e) => onToggleMolNoAmounts(e.target.checked)}
                  className="w-4 h-4 accent-emerald-700"
                />
                <span className="font-semibold text-emerald-950">{t.molHideAmounts}</span>
              </label>
            </div>
          </div>

          {/* Step 3: Export & Print Format Buttons */}
          <div className="space-y-3 pt-2 border-t border-stone-200">
            <div className="font-bold text-stone-900">{t.formatStep}</div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <button
                onClick={() => {
                  onClose();
                  onOpenPdfPreview();
                }}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold shadow-sm transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>
                  {lang === 'bn'
                    ? 'PDF প্রিভিউ (A4)'
                    : lang === 'ar'
                    ? 'معاينة PDF (A4)'
                    : 'Preview PDF (A4)'}
                </span>
              </button>

              <button
                onClick={() => {
                  onClose();
                  onDirectPrintPdf();
                }}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold shadow-sm transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>
                  {lang === 'bn'
                    ? 'সরাসরি প্রিন্ট / PDF'
                    : lang === 'ar'
                    ? 'طباعة PDF مباشرة'
                    : 'Print / Save PDF'}
                </span>
              </button>

              <button
                onClick={() => handleDownload('excel')}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold shadow-sm transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Excel (.xls)</span>
              </button>

              <button
                onClick={() => handleDownload('csv')}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-teal-700 hover:bg-teal-600 text-white font-bold shadow-sm transition-colors"
              >
                <FileDown className="w-4 h-4" />
                <span>CSV (.csv)</span>
              </button>

              <button
                onClick={() => handleDownload('txt')}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-white font-bold shadow-sm transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Text (.txt)</span>
              </button>

              <button
                onClick={() => handleDownload('html')}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-[#0c2340] hover:bg-[#173a66] text-white font-bold shadow-sm transition-colors border border-[#c6a44b]/50"
              >
                <FileCode2 className="w-4 h-4 text-[#c6a44b]" />
                <span>HTML (.html)</span>
              </button>
            </div>
          </div>

          {downloadedNotice && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{downloadedNotice}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
