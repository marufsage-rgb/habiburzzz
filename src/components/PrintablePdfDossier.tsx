import React from 'react';
import { CASE_METADATA, FINANCIAL_CLAIMS } from '../data/legalCaseData';
import { SANAD_GRIEVANCE_LETTER, COURT_CHECKLIST_ITEMS } from '../data/grievanceData';
import { CustomCaseNote } from '../types/legal';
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
}

export const PrintablePdfDossier: React.FC<PrintablePdfDossierProps> = ({
  onClosePreview,
  isPreviewMode = false,
  molNoAmountsMode = false,
  onToggleMolNoAmounts,
  checkedChecklistIds,
  customNotes = []
}) => {
  const totalClaim = FINANCIAL_CLAIMS.reduce((acc, curr) => acc + curr.amountOMR, 0);

  const containerClasses = isPreviewMode
    ? "fixed inset-0 z-50 bg-stone-950/90 overflow-y-auto p-4 sm:p-6"
    : "print-only";

  const judgeArabicSpeech = `سَعَادَةَ القَاضِي / البَاحِثَ العُمَالِيَّ:
قَامَ الكَفِيلُ بِتَقْدِيمِ بَلاَغِ هَرُوبٍ كَاذِبٍ برَقْمِ (DCA-20260802114) بِتَارِيخِ 02/08/2026.
عَلْماً بِأَنَّنِي قُمْتُ بِتَسْجِيلِ شَكْوَى عُمَالِيَّةٍ رَسْمِيَّةٍ برَقْمِ (REF2603150080) بِتَارِيخِ 15/03/2026، وَالدَّعْوَى مُتَدَاوَلَةٌ فِي المَحْكَمَةِ (1005/1215/2026).
أَطَالِبُ بِإِلْغَاءِ بَلاَغِ الهَرُوبِ لِأَنَّهُ جَاءَ كَيْدِيّاً كَيْ يَتَهَرَّبَ الكَفِيلُ مِنْ دَفْعِ مُسْتَحَقَّاتِي المَالِيَّةِ.`;

  return (
    <div className={containerClasses} dir="rtl">
      {isPreviewMode && (
        <div className="no-print max-w-4xl mx-auto mb-4 flex flex-wrap items-center justify-between gap-3 bg-stone-800 text-white p-3.5 rounded-xl shadow-lg font-arabic-heading">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-amber-400">معاينة ملف PDF الرسمي للطباعة الملونة (A4 Light Print)</span>
            <span className="text-stone-400">· العناوين بخط Amiri والمتن بخط Cairo</span>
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
                {molNoAmountsMode ? 'وضع وزارة العمل: المشروعية فقط (بدون مبالغ)' : 'تضمين جدول المبالغ الكامل'}
              </button>
            )}
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة الملف الآن (Print A4 PDF)</span>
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

      {/* Main Printable Document Sheet (Crystal-clean light pages: Amiri headers, Cairo body) */}
      <div className="max-w-[210mm] mx-auto bg-white text-stone-900 p-8 sm:p-12 shadow-2xl rounded-none text-xs leading-relaxed space-y-12 font-arabic-heading print:p-0 print:shadow-none">
        
        {/* ================= SECTION 1: FORMAL MOL & COURT LEGAL MEMORANDUM ================= */}
        <div className="avoid-break space-y-6 border-b-2 border-emerald-900 pb-10">
          <div className="text-center border-b-2 border-emerald-900 pb-4 space-y-1.5">
            <div className="text-sm font-bold font-arabic-calligraphy text-emerald-950">
              سَلْطَنَةُ عُمَان — وِزَارَةُ العَمَل / المَجْلِسُ الأَعْلَى لِلْقَضَاءِ
            </div>
            <div className="text-xs font-bold font-arabic-calligraphy text-stone-700">
              دائرة تسوية منازعات العمل (مسقط) — المحكمة الابتدائية ببركاء (الدائرة العمالية / فردي مدني)
            </div>
            <h1 className="text-2xl font-bold font-arabic-calligraphy text-stone-950 pt-2">
              {molNoAmountsMode
                ? 'مذكرة تظلم ومشروعية قانونية وإثبات بطلان بلاغ الهروب الكيدي (دون مبالغ متنازع عليها)'
                : 'مذكرة مطالبة عمالية وبسط وقائع وتفنيد لبلاغ الهروب والعجز المالي'}
            </h1>
            <div className="flex flex-wrap justify-center gap-4 text-[10px] text-stone-700 pt-1 font-mono">
              <span>رقم الشكوى: <strong>{CASE_METADATA.molComplaintRef} / REF2607290085</strong></span>
              <span>·</span>
              <span>التظلم: <strong>REFXG 20261009001</strong></span>
              <span>·</span>
              <span>الدعوى: <strong>{CASE_METADATA.sjcCaseNo}</strong></span>
              <span>·</span>
              <span>الرقم المدني: <strong>{CASE_METADATA.civilId}</strong></span>
            </div>
          </div>

          {/* Litigants */}
          <div className="grid grid-cols-2 gap-4 bg-stone-50 p-3.5 rounded-lg border border-stone-300 text-[11px]">
            <div>
              <strong className="block font-arabic-calligraphy text-sm text-emerald-950">المدعي (العامل المتظلم):</strong>
              <p className="font-bold text-stone-900">{CASE_METADATA.workerNameAr} ({CASE_METADATA.workerNickname})</p>
              <p className="text-stone-600 font-mono">الرقم المدني: {CASE_METADATA.civilId} · تصريح العمل: {CASE_METADATA.workPermitNo}</p>
              <p className="text-stone-700">المهنة الفعلية: مدير فرع بركاء ومسؤول مبيعات أول (11 سنة خدمة)</p>
            </div>
            <div>
              <strong className="block font-arabic-calligraphy text-sm text-stone-900">المدعى عليها (صاحب العمل):</strong>
              <p className="font-bold text-stone-900">{CASE_METADATA.employerNameAr}</p>
              <p className="text-stone-600 font-mono">السجل التجاري (CR): {CASE_METADATA.commercialRegNo}</p>
              <p className="text-stone-700">النشاط: تجارة وتصنيع مقاطع الألمنيوم والزجاج والحديد</p>
            </div>
          </div>

          {/* Exact Arabic Speech to the Judge / Labor Researcher */}
          <div className="p-4 rounded-lg border-2 border-amber-700/40 bg-amber-50/40 space-y-2">
            <h2 className="text-sm font-bold font-arabic-calligraphy text-amber-950">
              النص الموجّه لفضيلة القاضي والباحث العمالي بوزارة العمل:
            </h2>
            <p className="font-arabic-calligraphy text-base leading-loose text-stone-950 bg-white p-3.5 rounded border border-amber-200 whitespace-pre-line">
              {judgeArabicSpeech}
            </p>
          </div>

          {/* Core Facts & Statutory Legality */}
          <div className="space-y-3 text-justify text-[12.5px] leading-loose">
            <h2 className="font-bold text-base font-arabic-calligraphy text-emerald-950 border-b border-stone-300 pb-1">
              أولاً: خلاصة المشروعية القانونية وأحكام المرسوم السلطاني رقم (٥٣ / ٢٠٢٣)
            </h2>
            <p>
              1. التحق العامل بالعمل لدى المدعى عليها في يوليو 2015م (11 عاماً متواصلة) وتولى في 2018م تأسيس وإدارة فرع الشركة في &quot;صناعية بركاء&quot; وحقق مبيعات بلغت ذروتها <strong>53,000 ريال عماني شهرياً</strong>.
            </p>
            <p>
              2. <strong>بطلان بلاغ الهروب الكيدي رقم (DCA-20260802114):</strong> قيد العامل شكواه الرسمية بوزارة العمل بتاريخ <strong>15/03/2026م</strong> برقم <code>{CASE_METADATA.molComplaintRef}</code> (ثم <code>REF2607290085</code>) أي قبل تاريخ الهروب المزعوم (30/03/2026م) بنصف شهر! وبموجب المادة (12/3) من قانون العمل (مرسوم سلطاني 53/2023) لا يجوز اتخاذ إجراء انتقامي ضد العامل بسبب شكواه أو دعواه، كما سبق للوزارة رفض البلاغ الأول (DCA-20260615063) في 15/06/2026م، وقُيد التظلم الرسمي برقم <code>REFXG 20261009001</code>، وحضر العامل جلسة المحكمة ببركاء بتاريخ 29/06/2026م.
            </p>
            <p>
              3. <strong>براءة الذمة من العجز المالي المزعوم (Shortage Rebuttal):</strong> يثبت كشف الحساب الفرعي لنظام الشركة (MARUF LOAN A/C) أن رصيد العامل بتاريخ <strong>06/07/2024</strong> كان <strong>رصيداً دائناً لصالح العامل (+21.80 OMR Credit)</strong>. كما قامت الشركة بدس سلفيات موظفين آخرين (شاه جهان وحافظ) في حسابه، واصطنعت عجزاً بعد تغيير كلمة سر النظام (Master Password) أثناء إجازة العامل لتحميله مخاطر التجارة وديون الزبائن بالمخالفة للمواد (63–68) التي تشترط الإخطار والتحقيق وحق الدفاع وتقصر الاقتطاع (حد 25% في المادة 68) على الفقد أو الإتلاف المتعمد الثابت.
            </p>
            <p>
              4. <strong>بطلان العقد الصوري (60 ريالاً)، مخالفة المهنة (المادة 53) والإجازة المرضية (المادة 82) وحجز الجواز:</strong> العبرة في القانون بأجر نظام حماية الأجور (WPS) الفعلي المحول عبر بنك مسقط وليس بالعقد الصوري المسجل بـ 60 ريالاً وبمهنة (نادل طعام / عامل شحن) بالمخالفة للمادة (53) والمادتين (29 و114). كما تكفل المادة (82) نسب الأجر المستحقة للإجازة المرضية الموثقة، وتحتجز الشركة جواز السفر الأصلي بالمخالفة الصريحة للقانون.
            </p>
          </div>
        </div>

        {/* ================= SECTION 2: SANAD GRIEVANCE LETTER (DESERTION) ================= */}
        <div className="page-break avoid-break space-y-5 border-b-2 border-stone-800 pb-10">
          <div className="text-center border-b border-stone-300 pb-3">
            <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider block">
              صيغة التظلم المعتمدة للتقديم عبر مكاتب سند وبوابة وزارة العمل (REFXG 20261009001)
            </span>
            <h2 className="text-xl font-bold text-stone-950 font-arabic-calligraphy mt-1">
              طلب عاجل وتظلم من بلاغ ترك العمل الكيدي رقم (DCA-20260802114)
            </h2>
            <div className="text-[10px] text-stone-600 font-mono mt-1">
              Grievance of Communication Left to Work (Desertion Appeal)
            </div>
          </div>

          <div className="bg-stone-50 p-5 rounded-lg border border-stone-300 text-stone-900 whitespace-pre-line text-[12px] leading-loose text-justify font-arabic-heading">
            {SANAD_GRIEVANCE_LETTER.bodyAr}
          </div>

          <div className="flex justify-between items-center text-[11px] pt-2 border-t border-stone-200">
            <span>العامل المتظلم: <strong className="font-arabic-calligraphy text-sm">{CASE_METADATA.workerNameAr}</strong></span>
            <span className="font-mono">Civil ID: {CASE_METADATA.civilId} · Phone: 96522902</span>
          </div>
        </div>

        {/* ================= SECTION 3: BARKA COURT EVIDENCE CHECKLIST ================= */}
        <div className="page-break avoid-break space-y-4 border-b-2 border-stone-800 pb-10 text-xs">
          <div className="flex justify-between items-center border-b-2 border-stone-800 pb-2">
            <div>
              <h2 className="text-lg font-bold text-stone-950 font-arabic-calligraphy">
                قائمة المستندات والوثائق المعتمدة لجلسة المحكمة الابتدائية ببركاء
              </h2>
              <p className="text-[10px] text-stone-500 font-mono">Barka Primary Court — Master Evidence Checklist</p>
            </div>
            <span className="font-mono text-[10px] bg-stone-100 px-2 py-1 rounded border">
              Case: 1005/1215/2026 · 3 Copies Each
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
                    <strong className="block text-stone-900 text-[11px]">{item.title}</strong>
                    <div className="text-amber-900 text-[10.5px] font-arabic-calligraphy font-bold">{item.arabicTitle}</div>
                    <p className="text-[10px] text-stone-600 leading-tight">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ================= SECTION 4: DRIVE EVIDENCE TABLET & QR CODE ================= */}
        <div className="page-break avoid-break space-y-4 border-b-2 border-stone-800 pb-10">
          <div className="flex justify-between items-center border-b border-stone-800 pb-2">
            <div>
              <h2 className="text-lg font-bold text-stone-950 font-arabic-calligraphy">
                أرشيف الأدلة والمستندات السحابية (Google Drive QR Code Hub)
              </h2>
              <p className="text-[10px] text-stone-500 font-mono">Cloud Evidence Archive & Digital Ledger Links</p>
            </div>
            <span className="text-[10px] text-emerald-700 font-bold font-mono">2018 - 2026 Records Verified</span>
          </div>

          <DriveEvidenceTablet lang="ar" />
        </div>

        {/* ================= SECTION 5: EXHIBITS 1 & 2 FACSIMILES ================= */}
        <div className="page-break avoid-break space-y-5 border-b-2 border-stone-800 pb-10">
          <div className="border-b border-stone-800 pb-2 flex justify-between items-center">
            <h2 className="font-bold text-base font-arabic-calligraphy text-stone-950">
              المستند رقم (1) ورقم (2): كشف الحساب الفرعي وسجل بلاغات الهروب
            </h2>
            <span className="text-[10px] font-mono text-stone-500">Exhibits 1 & 2 Facsimiles</span>
          </div>

          <SubLedgerFacsimile />
          <DesertionFacsimile />
        </div>

        {/* ================= SECTION 6: EXHIBITS 3, 4 & 5 FACSIMILES ================= */}
        <div className="page-break avoid-break space-y-5 border-b-2 border-stone-800 pb-10">
          <div className="border-b border-stone-800 pb-2 flex justify-between items-center">
            <h2 className="font-bold text-base font-arabic-calligraphy text-stone-950">
              المستند رقم (3) و(4) و(5): بطاقات المقيم وإنذار أوريدو وبنك مسقط
            </h2>
            <span className="text-[10px] font-mono text-stone-500">Exhibits 3, 4 & 5 Facsimiles</span>
          </div>

          <ResidentCardsFacsimile />
          <OoredooNoticeFacsimile />
          <BankMuscatWpsFacsimile />
        </div>

        {/* ================= SECTION 7: FINANCIAL AUDIT (OMITTED IN MOL-LEGALITY-ONLY MODE) & FINAL PRAYERS ================= */}
        <div className="page-break avoid-break space-y-6">
          <div className="border-b-2 border-stone-800 pb-2 flex justify-between items-center">
            <h2 className="text-lg font-bold text-stone-950 font-arabic-calligraphy">
              {molNoAmountsMode
                ? 'الطلبات الختامية أمام وزارة العمل (تقتصر على المشروعية دون مبالغ مالية)'
                : 'جدول تصفية المطالبات المالية العمالية الإجمالية والطلبات الختامية'}
            </h2>
            <span className="text-[10px] font-mono text-stone-500">
              {molNoAmountsMode ? 'MOL Legality & Status Prayers' : 'Financial Audit & Formal Prayers'}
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

          {/* Custom User Notes if any */}
          {customNotes.length > 0 && (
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

          {/* Formal Prayers */}
          <div className="p-4 bg-amber-50/50 border border-amber-300 rounded text-xs space-y-2 leading-relaxed text-stone-900">
            <h4 className="font-bold text-amber-950 font-arabic-calligraphy text-base border-b border-amber-200 pb-1">
              الطلبات الختامية المرفوعة أمام عدالة المحكمة ووزارة العمل:
            </h4>
            <ol className="list-decimal list-inside space-y-1 pr-1">
              <li>الحكم والقرار بـ <strong>إلغاء وشطب بلاغ ترك العمل (الهروب) الكيدي رقم (DCA-20260802114)</strong> لثبوت بطلانه وأسبقية الشكوى العمالية.</li>
              <li>إلزام الشركة بـ <strong>تسليم جواز السفر الأصلي</strong> فوراً دون قيد أو شرط.</li>
              {!molNoAmountsMode && (
                <li>الحكم بـ <strong>إلزام المدعى عليها بأن تؤدي للعامل مبلغاً قدره ({totalClaim.toFixed(3)} ر.ع)</strong> شاملاً مكافأة نهاية الخدمة والرواتب ورد الخصومات.</li>
              )}
              <li>الحكم بـ <strong>رفض ادعاء الشركة بوجود عجز مالي</strong> لثبوت كيديته وتناقضه مع السجلات المحاسبية الرسمية.</li>
              <li>منح العامل ترخيص <strong>نقل الكفالة (التنازل)</strong> لتمكينه من العمل وإعالة أسرته.</li>
            </ol>
          </div>

          {/* Signature Box */}
          <div className="pt-4 flex justify-between items-end text-xs">
            <div className="space-y-1">
              <p className="text-stone-500">مقدمه لعدالة المحكمة / وزارة العمل:</p>
              <p className="font-bold font-arabic-calligraphy text-sm text-stone-950">{CASE_METADATA.workerNameAr} ({CASE_METADATA.workerNickname})</p>
              <p className="text-stone-600 font-mono">الرقم المدني: {CASE_METADATA.civilId} · الهاتف: 96522902</p>
            </div>

            <div className="text-center p-3 border border-stone-400 rounded min-w-[180px]">
              <span className="block text-[10px] text-stone-400 mb-4">التوقيع / البصمة</span>
              <span className="font-arabic-calligraphy text-base font-bold text-stone-900">حبيب الرحمن</span>
              <span className="block text-[9px] text-stone-400 font-mono mt-1">تاريخ التقديم: 2026/09/14</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
