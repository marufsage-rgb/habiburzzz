import React, { useState } from 'react';
import { Scale, Landmark, Copy, Check, Printer, ShieldCheck, FileText, BookOpen, AlertCircle } from 'lucide-react';
import { CASE_METADATA } from '../data/legalCaseData';
import { Language } from '../types/legal';

interface LegalMemorandumPageProps {
  lang: Language;
  molNoAmountsMode: boolean;
  onToggleMolNoAmounts: (val: boolean) => void;
  onOpenPrintDossier: () => void;
}

export const LegalMemorandumPage: React.FC<LegalMemorandumPageProps> = ({
  lang,
  molNoAmountsMode,
  onToggleMolNoAmounts,
  onOpenPrintDossier,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const judgeArabicSpeech = `سَعَادَةَ القَاضِي / البَاحِثَ العُمَالِيَّ:
قَامَ الكَفِيلُ بِتَقْدِيمِ بَلاَغِ هَرُوبٍ كَاذِبٍ برَقْمِ (DCA-20260802114) بِتَارِيخِ 02/08/2026.
عَلْماً بِأَنَّنِي قُمْتُ بِتَسْجِيلِ شَكْوَى عُمَالِيَّةٍ رَسْمِيَّةٍ برَقْمِ (REF2603150080) بِتَارِيخِ 15/03/2026، وَالدَّعْوَى مُتَدَاوَلَةٌ فِي المَحْكَمَةِ (1005/1215/2026).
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

  return (
    <div className="space-y-6" dir="rtl">
      {/* Control Toolbar (Non-Print) */}
      <div className="no-print bg-white rounded-xl border border-stone-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-stone-900 font-arabic-heading">
              {lang === 'ar'
                ? 'صحيفة وزارة العمل الرسمية (المرسوم السلطاني 53/2023)'
                : lang === 'bn'
                ? 'ওমান শ্রম মন্ত্রণালয়ের অফিশিয়াল মেমোরেন্ডাম (আইন ও ডিক্রি)'
                : 'Oman Ministry of Labour (MOL) Official Memorandum'}
            </h3>
            <p className="text-xs text-stone-500">
              صفحة بيضاء صافية مهيأة للطباعة الملونة بخط الأميري للعناوين والقاهرة للمتن
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Toggle MOL Legality Only (No Monetary Amounts) */}
          <button
            onClick={() => onToggleMolNoAmounts(!molNoAmountsMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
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
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-medium border border-stone-200 transition-colors"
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
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-amber-400" />
            <span>معاينة وطباعة ملونة A4</span>
          </button>
        </div>
      </div>

      {/* Crystal-Clean Light Formal Memorandum Page */}
      <article
        id="mol-formal-memorandum-sheet"
        className="bg-white rounded-2xl border border-stone-300 shadow-sm p-6 sm:p-10 lg:p-12 text-stone-900 space-y-8 font-arabic-heading"
      >
        {/* Official Oman Ministry of Labour Header */}
        <header className="border-b-2 border-emerald-900 pb-6 space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <div className="text-center sm:text-right space-y-1">
              <div className="text-base sm:text-lg font-bold font-arabic-calligraphy text-emerald-950">
                سَلْطَنَةُ عُمَان
              </div>
              <div className="text-sm sm:text-base font-bold font-arabic-calligraphy text-stone-800">
                وِزَارَةُ العَمَل — المَدِيرِيَّةُ العَامَّةُ لِلرِّعَايَةِ العُمَّالِيَّة
              </div>
              <div className="text-xs text-stone-600">
                دائرة تسوية منازعات العمل · ودائرة متابعة بلاغات ترك العمل والتظلمات
              </div>
            </div>

            {/* Official Emblem / Seal Box */}
            <div className="flex flex-col items-center justify-center px-5 py-3 rounded-xl border-2 border-emerald-800/40 bg-emerald-50/40 text-center">
              <Scale className="w-7 h-7 text-emerald-900 mb-1" />
              <span className="text-[11px] font-bold font-arabic-calligraphy text-emerald-950">
                المرسوم السلطاني رقم ٥٣ / ٢٠٢٣
              </span>
              <span className="text-[10px] font-mono text-stone-600">
                Oman Labour Law · Royal Decree 53/2023
              </span>
            </div>

            <div className="text-center sm:text-left font-mono text-xs text-stone-700 space-y-1">
              <div>
                <span className="text-stone-500">Complaint Ref: </span>
                <strong className="text-emerald-900">{CASE_METADATA.molComplaintRef}</strong>
              </div>
              <div>
                <span className="text-stone-500">Re-opened Ref: </span>
                <strong className="text-stone-900">REF2607290085</strong>
              </div>
              <div>
                <span className="text-stone-500">Grievance Ref: </span>
                <strong className="text-amber-800">REFXG 20261009001</strong>
              </div>
              <div>
                <span className="text-stone-500">Barka Court: </span>
                <strong className="text-rose-800">{CASE_METADATA.sjcCaseNo}</strong>
              </div>
            </div>
          </div>

          <div className="text-center pt-2 space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold font-arabic-calligraphy text-stone-950 leading-snug">
              مُذَكِّرَةُ تَظَلُّمٍ قَانُونِيَّةٍ وَدَفْعٍ بِبُطْلَانِ بَلَاغِ تَرْكِ العَمَلِ (الهُرُوبِ) وَتَفْنِيدِ العَجْزِ الوَهْمِي
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 max-w-3xl mx-auto">
              مذكرة مقتصرة على المشروعية القانونية وأحكام قانون العمل العماني وإثبات بطلان بلاغ الهروب الكيدي (DCA-20260802114) والعقد الصوري
            </p>
          </div>
        </header>

        {/* Parties Block */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-stone-50/70 p-4 rounded-xl border border-stone-200 text-xs sm:text-sm">
          <div className="space-y-1 md:border-l md:border-stone-200 md:pl-4">
            <h2 className="font-bold font-arabic-calligraphy text-base text-emerald-950">
              أولاً: بيانات العامل المتظلم (المدعي)
            </h2>
            <p><strong>الاسم الكامل:</strong> {CASE_METADATA.workerNameAr} ({CASE_METADATA.workerNickname})</p>
            <p className="font-mono text-xs text-stone-700">
              <strong>الرقم المدني:</strong> {CASE_METADATA.civilId} · <strong>تصريح العمل:</strong> {CASE_METADATA.workPermitNo}
            </p>
            <p><strong>مدة الخدمة الفعلية:</strong> {CASE_METADATA.serviceYears} سنة متواصلة (منذ يوليو ٢٠١٥م حتى ٢٠٢٦م)</p>
            <p><strong>العمل الفعلي الممارس:</strong> تأسيس وإدارة فرع بركاء ومبيعات الألمنيوم والزجاج</p>
          </div>
          <div className="space-y-1">
            <h2 className="font-bold font-arabic-calligraphy text-base text-stone-900">
              ثانياً: بيانات المنشأة المشكو ضدها (صاحب العمل)
            </h2>
            <p><strong>اسم الشركة:</strong> {CASE_METADATA.employerNameAr}</p>
            <p className="font-mono text-xs text-stone-700">
              <strong>السجل التجاري (CR):</strong> {CASE_METADATA.commercialRegNo}
            </p>
            <p><strong>البلاغ المطعون ببطلانه:</strong> {CASE_METADATA.desertionRefApproved} (مقدم بتاريخ 02/08/2026)</p>
            <p><strong>البلاغ السابق المرفوض إدارياً:</strong> DCA-20260615063 (مرفوض بتاريخ 15/06/2026)</p>
          </div>
        </section>

        {/* Mandatory Exact Arabic Phrasing Box for the Judge / MOL Officer */}
        <section className="rounded-xl border-2 border-amber-700/40 bg-amber-50/40 p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2">
            <h2 className="text-lg sm:text-xl font-bold font-arabic-calligraphy text-amber-950">
              النص الرسمي الموجّه لفضيلة القاضي والباحث العمالي بوزارة العمل
            </h2>
            <button
              onClick={() => handleCopy('judge-speech', judgeArabicSpeech)}
              className="no-print inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-amber-300 rounded-md text-xs text-amber-900 hover:bg-amber-100 transition-colors"
            >
              {copiedKey === 'judge-speech' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'judge-speech' ? 'تم النسخ' : 'نسخ النص'}</span>
            </button>
          </div>

          <blockquote className="font-arabic-calligraphy text-lg sm:text-xl leading-loose text-stone-950 bg-white p-5 rounded-lg border border-amber-200/80 whitespace-pre-line">
            {judgeArabicSpeech}
          </blockquote>
        </section>

        {/* Core Argument: Why Huroob/Desertion is Illegitimate */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold font-arabic-calligraphy text-emerald-950 border-b border-stone-300 pb-2">
            ثالثاً: الأسانيد القاطعة لبطلان بلاغ ترك العمل (الهروب) رقم (DCA-20260802114)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm leading-relaxed">
            <div className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 space-y-2">
              <h3 className="font-bold font-arabic-calligraphy text-base text-stone-900">
                ١. أسبقية قيد الشكوى العمالية والدعوى القضائية
              </h3>
              <p className="text-stone-700 text-justify">
                قُيدت الشكوى العمالية الرسمية بوزارة العمل تحت الرقم <strong>({CASE_METADATA.molComplaintRef})</strong> بتاريخ <strong>١٥ مارس ٢٠٢٦م</strong>، وتبعتها الشكوى رقم <strong>(REF2607290085)</strong>، ثم أُحيل النزاع إلى المحكمة الابتدائية ببركاء بالدعوى رقم <strong>({CASE_METADATA.sjcCaseNo})</strong>. بينما ادعى صاحب العمل زوراً أن الهروب حدث في <strong>٣٠ مارس ٢٠٢٦م</strong> (بعد الشكوى الرسمية بـ ١٥ يوماً)، مما يقطع بكيدية البلاغ وانعدام أركانه.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 space-y-2">
              <h3 className="font-bold font-arabic-calligraphy text-base text-stone-900">
                ٢. سابقة الرفض الإداري من وزارة العمل والحظر التنظيمي
              </h3>
              <p className="text-stone-700 text-justify">
                سبق لصاحب العمل تقديم بلاغ هروب أول برقم <strong>(DCA-20260615063)</strong> بتاريخ ١٥/٠٦/٢٠٢٦ وقامت الوزارة برفضه <strong>(Rejected)</strong> لوجود النزاع القائم. كما تنص القواعد التنظيمية بالوزارة على حظر اتخاذ أي إجراء انتقامي أو إنهاء خدمة ضد العامل الشاكي، وتم قيد التظلم الرسمي برقم <strong>(REFXG 20261009001)</strong> لإلغاء البلاغ الثاني المقدم بتاريخ ٠٢/٠٨/٢٠٢٦.
              </p>
            </div>
          </div>
        </section>

        {/* Refutation of Fake 60 OMR Agreement & Shortage */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold font-arabic-calligraphy text-emerald-950 border-b border-stone-300 pb-2">
            رابعاً: تفنيد العجز الوهمي وبطلان العقد الصوري (٦٠ ريالاً) وفق المرسوم السلطاني ٥٣/٢٠٢٣
          </h2>

          <div className="space-y-3 text-sm leading-loose text-justify text-stone-800">
            <p>
              <strong>١. بطلان العقد الصوري (٦٠ ريالاً) ومخالفة المهن:</strong> لم يوقع العامل يوماً بإرادته الحرة على تنازل عن أجره الفعلي، وإنما استغلت المنشأة حاجة العامل وسجلت له عقداً صورياً براتب <strong>٦٠ ريالاً</strong> ومهنة <strong>(نادل طعام ثم عامل شحن وتفريغ)</strong> للتحايل على قواعد التعمين والتزامات نهاية الخدمة، في حين تثبت كشوفات نظام حماية الأجور (WPS) في بنك مسقط وكشوفات الحساب الفرعي (250 DR) تقاضيه أجراً فعلياً أعلى وإدارته الكاملة لمبيعات فرع بركاء. وبموجب قانون العمل العماني فإن العبرة بالواقع الفعلي والأجر المصرفي المنتظم، وكل اتفاق ينتقص من حقوق العامل يقع باطلاً بقوة القانون.
            </p>
            <p>
              <strong>٢. براءة الذمة المحاسبية ودحض تهمة العجز (Shortage):</strong> يُظهر كشف الحساب الفرعي الصادر من نظام الشركة نفسه (MARUF LOAN A/C) أنه بتاريخ <strong>٠٦/٠٧/٢٠٢٤م</strong> كان الحساب دائناً لصالح العامل، وأن الإدارة قامت بتغيير كلمة السر الرئيسية للبرنامج (Master Password) أثناء إجازته ودسّت سلفيات موظفين آخرين وديون عملاء تجارية (Customer Baki) في عهدته، وهو ما تحظره نصوص القانون التي تمنع تحميل العامل مخاطر التجارة أو ديون الزبائن.
            </p>
            <p>
              <strong>٣. حجز جواز السفر ووثيقة الهوية:</strong> تحتفظ المنشأة بجواز السفر الأصلي للعامل بصفة غير قانونية منذ وصوله، في مخالفة صريحة للقرارات الوزارية واللوائح المعمول بها في سلطنة عمان التي تحظر حجز وثائق السفر إلا مؤقتاً ولأغراض تجديد الإقامة فقط.
            </p>
          </div>
        </section>

        {/* Oman MOL Rules & Royal Decree 53/2023 Reference Matrix */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold font-arabic-calligraphy text-emerald-950 border-b border-stone-300 pb-2">
            خامساً: مواد قانون العمل العماني (المرسوم السلطاني رقم ٥٣ / ٢٠٢٣) الحاكمة للنزاع
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse border border-stone-300 text-xs sm:text-sm">
              <thead className="bg-stone-100 text-stone-900 font-bold border-b border-stone-300">
                <tr>
                  <th className="p-3 border-l border-stone-300 w-36 font-arabic-calligraphy text-sm">المادة / القاعدة</th>
                  <th className="p-3 border-l border-stone-300 font-arabic-calligraphy text-sm">الحكم القانوني بموجب المرسوم السلطاني ٥٣/٢٠٢٣</th>
                  <th className="p-3 font-arabic-calligraphy text-sm">الانطباق على ملف العامل حبيب الرحمن</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-stone-800">
                <tr>
                  <td className="p-3 border-l border-stone-200 font-bold text-emerald-900">المادة (٣) و (٤)</td>
                  <td className="p-3 border-l border-stone-200">بطلان كل شرط أو اتفاق يخالف أحكام القانون أو ينتقص من حقوق العامل، وحظر الإجراءات الانتقامية ضد الشاكي.</td>
                  <td className="p-3">بطلان العقد الصوري (٦٠ ر.ع) وبطلان بلاغ الهروب الكيدي اللاحق للشكوى.</td>
                </tr>
                <tr>
                  <td className="p-3 border-l border-stone-200 font-bold text-emerald-900">المادة (٢٩) و (١١٤)</td>
                  <td className="p-3 border-l border-stone-200">عدم جواز تشغيل العامل في غير المهنة المرخص له بها أو التلاعب ببيانات العقود وتراخيص العمل.</td>
                  <td className="p-3">إثبات التلاعب بتسجيل العامل نادل طعام/عامل شحن وهو يدير فرع المبيعات.</td>
                </tr>
                <tr>
                  <td className="p-3 border-l border-stone-200 font-bold text-emerald-900">المادة (٥٣) و (٥٦)</td>
                  <td className="p-3 border-l border-stone-200">الاعتداد بأجر نظام حماية الأجور (WPS) وحظر الاستقطاع دون مسوغ قانوني أو حكم قضائي.</td>
                  <td className="p-3">إثبات الأجر المصرفي المنتظم وبطلان خصم فواتير الإنترنت ومصاريف الحجر والديون التجارية.</td>
                </tr>
                <tr>
                  <td className="p-3 border-l border-stone-200 font-bold text-emerald-900">المادة (٥٨) و (٥٩)</td>
                  <td className="p-3 border-l border-stone-200">الحد الأقصى القانوني لأي استقطاع هو ٢٥٪ فقط وبعد ثبوت الخطأ الجسيم، ولا تُنقل خسائر السوق إلى العامل.</td>
                  <td className="p-3">استقطاع الشركة لأكثر من ٧٠٪ من الأجر بدعوى ديون الزبائن يعد مصادرة غير مشروعة للأجر.</td>
                </tr>
                <tr>
                  <td className="p-3 border-l border-stone-200 font-bold text-emerald-900">المادة (٦١) و (٦٦)</td>
                  <td className="p-3 border-l border-stone-200">إلزامية مكافأة نهاية الخدمة والإجازة المرضية المدفوعة بموجب شهادة طبية معتمدة.</td>
                  <td className="p-3">استحقاق مكافأة ١١ سنة خدمة وبطلان الخصم على الإجازة المرضية المؤرخة ٢٧/٠١/٢٠٢٦.</td>
                </tr>
                <tr>
                  <td className="p-3 border-l border-stone-200 font-bold text-emerald-900">حجز الجواز ونقل الكفالة</td>
                  <td className="p-3 border-l border-stone-200">حظر احتجاز جواز سفر العامل، وأحقية نقل الكفالة عند إخلال الكفيل بالتزاماته أو انتهاء العقد.</td>
                  <td className="p-3">إلزام الشركة برد الجواز الأصلي فوراً ومنح العامل حرية نقل خدماته.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Conditional Section: Legality Only vs Financial Amounts */}
        {!molNoAmountsMode ? (
          <section className="rounded-xl border border-stone-300 bg-stone-50 p-4 text-xs text-stone-700 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                ملاحظة: يتم عرض أرقام المطالبات المالية في قسم (الحسابات والمطالبات). لتقديم صحيفة تقتصر على المشروعية والقانون فقط لوزارة العمل دون أرقام، فعّل خيار <strong>&quot;المشروعية والمرسوم فقط&quot;</strong> أعلى الصفحة.
              </span>
            </div>
          </section>
        ) : (
          <section className="rounded-xl border border-emerald-300 bg-emerald-50/50 p-4 text-xs text-emerald-950 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong>تم تفعيل وضع وزارة العمل الصافي:</strong> هذه الصحيفة مقتصرة بالكامل على بيان المشروعية القانونية، وتفنيد بلاغ الهروب الكيدي والعجز الوهمي، والمطالبة بإلغاء البلاغ واسترداد جواز السفر ونقل الكفالة دون إدراج أرقام مطالبات مالية متنازع عليها في مرحلة الوزارة.
            </span>
          </section>
        )}

        {/* Legal Conclusion & Prayers (Separated Legality Focus) */}
        <section className="pt-4 border-t-2 border-emerald-900 space-y-3">
          <h2 className="text-xl font-bold font-arabic-calligraphy text-emerald-950">
            سادساً: الطلبات القانونية الختامية (في نطاق اختصاص وزارة العمل والمحكمة)
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-sm leading-relaxed text-stone-900 pr-2">
            <li>
              <strong>إلغاء وشطب بلاغ ترك العمل (الهروب) رقم ({CASE_METADATA.desertionRefApproved})</strong> إدارياً وقضائياً استناداً إلى التظلم رقم (REFXG 20261009001) ولأسبقية الشكوى رقم ({CASE_METADATA.molComplaintRef}) والدعوى القضائية رقم ({CASE_METADATA.sjcCaseNo}).
            </li>
            <li>
              <strong>إقرار براءة ذمة العامل من العجز المالي المزعوم</strong> لخلوه من أي تدقيق قانوني معتمد ولثبوت الرصيد الدائن بكشف الحساب الفرعي للمنشأة.
            </li>
            <li>
              <strong>إلزام صاحب العمل بتسليم جواز السفر الأصلي للعامل فوراً</strong> ورفع أي قيد غير قانوني على وثائق هويته.
            </li>
            <li>
              <strong>الاعتداد بالأجر الفعلي المثبت مصرفياً عبر نظام حماية الأجور (WPS)</strong> وإبطال العقد الصوري المسجل بقيمة ٦٠ ريالاً لمخالفته للنظام العام وقانون العمل.
            </li>
            <li>
              <strong>الموافقة على نقل خدمات العامل (نقل الكفالة / التنازل)</strong> دون موافقة الكفيل المتعسف حفاظاً على استقراره القانوني والمعيشي.
            </li>
          </ol>
        </section>

        {/* Footer Signature */}
        <footer className="pt-6 border-t border-stone-300 flex flex-wrap items-end justify-between gap-4 text-xs">
          <div className="space-y-1">
            <p className="text-stone-500">مقدمه لوزارة العمل الموقرة وهيئة المحكمة:</p>
            <p className="font-bold font-arabic-calligraphy text-base text-stone-950">
              {CASE_METADATA.workerNameAr} ({CASE_METADATA.workerNickname})
            </p>
            <p className="font-mono text-stone-600">Civil ID: {CASE_METADATA.civilId} · Work Permit: {CASE_METADATA.workPermitNo}</p>
          </div>
          <div className="text-center px-6 py-3 border border-dashed border-stone-400 rounded-lg bg-stone-50">
            <span className="text-[10px] text-stone-400 block mb-3">التوقيع</span>
            <span className="font-arabic-calligraphy text-base font-bold text-stone-900">حبيب الرحمن عبد البارك</span>
          </div>
        </footer>
      </article>
    </div>
  );
};
