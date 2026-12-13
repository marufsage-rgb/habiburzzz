import {
  CaseMetadata,
  ControlSystemSettings,
  CourtPetitionDraft,
  LegalResearchEntry,
  VeritasEvidenceItem,
} from '../types/legal';

export interface MenuModuleDefinition {
  id: string;
  labelAr: string;
  labelEn: string;
  labelBn: string;
  description: string;
}

export const MENU_MODULE_DEFINITIONS: MenuModuleDefinition[] = [
  {
    id: 'mol-memo',
    labelAr: 'صحيفة وزارة العمل',
    labelEn: 'MOL Decree Memo',
    labelBn: 'শ্রম মন্ত্রণালয় পাতা',
    description: 'Veritas Control Plane formal memorandum, 19-item editable evidence matrix, Drive vault & Devil’s Advocate audit',
  },
  {
    id: 'ocr-lab',
    labelAr: 'قص الصور و AI OCR',
    labelEn: 'Crop OCR & AI Lab',
    labelBn: 'ছবি ক্রপ, OCR ও AI ল্যাব',
    description: 'Upload & crop any document image, enhance contrast, run separated Gemini / Groq / DeepSeek / OpenAI OCR & agents',
  },
  {
    id: 'petition-research',
    labelAr: 'البحث وعريضة المحكمة',
    labelEn: 'Research & Petition',
    labelBn: 'গবেষণা ও চূড়ান্ত পিটিশন',
    description: 'Verified RD 53/2023 legal research synthesis and final editable Barka Primary Court Petition generator',
  },
  {
    id: 'evidence',
    labelAr: 'الأدلة والصور',
    labelEn: 'Evidence Vault',
    labelBn: 'প্রমাণ ও ছবি',
    description: 'Editable Evidence repository, facsimiles, Google Drive QR hub, and Chain of Custody tracker',
  },
  {
    id: 'memo',
    labelAr: 'المذكرة الكاملة',
    labelEn: 'Full Memo',
    labelBn: 'পূর্ণ আবেদন',
    description: 'Complete factual, accounting, and legal petition document',
  },
  {
    id: 'rebuttal',
    labelAr: 'تفنيد الهروب',
    labelEn: 'Desertion',
    labelBn: 'হুরুপ খণ্ডন',
    description: 'Chronological rebuttal proving prior MOL complaint before alleged desertion',
  },
  {
    id: 'checklist',
    labelAr: 'قائمة المحكمة',
    labelEn: 'Checklist',
    labelBn: 'চেকলিস্ট',
    description: '16-point physical court bundle organizer (3 matching sets)',
  },
  {
    id: 'financial',
    labelAr: 'المطالبات',
    labelEn: 'Claims',
    labelBn: 'হিসাব',
    description: 'Financial claims worksheet, WPS reconciliation & shortage rebuttal',
  },
  {
    id: 'defense',
    labelAr: 'المرافعة',
    labelEn: 'Defense',
    labelBn: 'বক্তব্য',
    description: 'Arabic, Bangla & English verbal court defense script',
  },
  {
    id: 'master-prompt',
    labelAr: 'البرومبت الشامل',
    labelEn: 'Master Prompt',
    labelBn: 'মাস্টার প্রম্পট',
    description: 'Full copyable/downloadable case prompt for AI and legal tools',
  },
  {
    id: 'bangla-hub',
    labelAr: 'الدليل والبحث',
    labelEn: 'Bangla Hub',
    labelBn: 'বাংলা গাইড ও ভবিষ্যৎ',
    description: 'Bangla research explanations, working guide & 3-phase future roadmap',
  },
  {
    id: 'control-studio',
    labelAr: 'لوحة التحكم والإعدادات',
    labelEn: 'Control Panel',
    labelBn: 'কন্ট্রোল ও সেটিংস',
    description: 'Customize visible menu modules, hide/remove system blocks, edit case parties & configure AI Lab agents',
  },
];

export const DEFAULT_CONTROL_SETTINGS: ControlSystemSettings = {
  visibleTabs: MENU_MODULE_DEFINITIONS.reduce<Record<string, boolean>>((acc, item) => {
    acc[item.id] = true;
    return acc;
  }, {}),
  showHeroMarquee: true,
  showExplainerBanner: true,
  showHelplinesFooter: true,
  ocrDefaultLanguage: 'ar',
  aiProviders: {
    gemini: { enabled: true, model: 'gemini-4-hydrogen' },
    groq: { enabled: true, model: 'meta-llama/llama-4-scout-17b-16e-instruct' },
    deepseek: { enabled: true, model: 'deepseek-chat' },
    openai: { enabled: true, model: 'gpt-4o-mini' },
  },
};

export const DEFAULT_LEGAL_RESEARCH_ENTRIES: LegalResearchEntry[] = [
  {
    id: 'res-mol-worker-form',
    title: 'MOL Worker Data Form Cross-Check (Contract #3791415 & Joining 2015-09-08)',
    statutoryRef: 'RD 53/2023 Articles 53, 61 & Official MOL Verification 0c600712-f2a4-4ebb-a809-a701767052b6',
    summary:
      'Uploaded MOL electronic portal record confirms joining date 2015/09/08 under CR 1834525 (Al Yarmook Modern Trading), historical catering/food-prep registration (2015–2025, Activity 562901), downgraded 2025–2027 contract #3791415 as Loader (5331015) at 60.000 OMR, and absconding status dated 2026/08/09 — after March 15, 2026 complaint REF2603150080 and June 29, 2026 Barka Court session 1005/1215/2026.',
    createdAt: '2026-12-13T08:00:00.000Z',
    sourceProvider: 'Veritas Document Audit',
  },
  {
    id: 'res-retaliation-huroob',
    title: 'Chronology & Retaliation Protection Under Article 12(3)',
    statutoryRef: 'Oman Labour Law (Royal Decree 53/2023) — Article 12(3)',
    summary:
      'Article 12(3) establishes that adverse action because a worker filed a complaint, report, or lawsuit is unfair unless proven malicious. Comparing MOL receipt REF2603150080 (15/03/2026), rejected Huroob DCA-20260615063 (15/06/2026), Court Case 1005/1215/2026 (29/06/2026), and approved Huroob DCA-20260802114 (02/08/2026, status 09/08/2026) directly anchors the timeline audit.',
    createdAt: '2026-12-13T08:00:00.000Z',
    sourceProvider: 'Ministry Text (mol.gov.om/Laborlaw)',
  },
  {
    id: 'res-eosb-deductions-sick',
    title: 'Statutory Recalibration: Art. 61 EOSB, Art. 63–68 Deductions & Art. 82 Sick Leave',
    statutoryRef: 'RD 53/2023 — Articles 61, 63–68 & 82',
    summary:
      'EOSB rests in Article 61 (not Article 37): >= 1 basic wage per year for uncovered workers with pre-law service counted, subject to verified WPS wage (250 OMR vs sham 60 OMR) and exact service dates from 2015/09/08. Deductions require investigation, written notice, and defence (Arts. 63–66), with Art. 68 25% monthly cap applying strictly to proven intentional loss/damage. Certified sick leave falls under Article 82 (not 66).',
    createdAt: '2026-12-13T08:00:00.000Z',
    sourceProvider: 'Ministry Text (mol.gov.om/Laborlaw)',
  },
];

export function buildCourtPetitionDraft(
  meta: CaseMetadata,
  evidence: VeritasEvidenceItem[],
  research: LegalResearchEntry[]
): CourtPetitionDraft {
  const activeEvidenceLines = evidence
    .slice(0, 12)
    .map(
      (e) =>
        `• [${e.id}] ${e.titleAr} (${e.status})${e.date ? ` — تاريخ: ${e.date}` : ''}${e.ocrText ? ` | مقتطف: ${e.ocrText.slice(0, 120)}...` : ''}`
    )
    .join('\n');

  const researchSummaryLines = research
    .map((r, i) => `${i + 1}. ${r.title} (${r.statutoryRef}): ${r.summary}`)
    .join('\n');

  return {
    courtName: meta.sjcCourtNameAr,
    caseNumber: meta.sjcCaseNo,
    subject: `صحيفة دعوى معدلة ومذكرة مرافعة ختامية في الدعوى رقم (${meta.sjcCaseNo}) — إبطال بلاغ ترك العمل (${meta.desertionRefApproved}) والمطالبة بالحقوق العمالية الثابتة`,
    factsAndChronology: `فضيلة القاضي / رئيس الدائرة العمالية بـ ${meta.sjcCourtNameAr} حفظه الله،،

مقدمه / ${meta.workerNameAr} (${meta.nationalityAr}، رقم مدني: ${meta.civilId}، تصريح عمل: ${meta.workPermitNo})
ضد المدعى عليها / ${meta.employerNameAr} (سجل تجاري رقم: ${meta.commercialRegNo})

أولاً — الوقائع والتسلسل الزمني الموثق:
1. التحق المدعي بالعمل لدى المدعى عليها بتاريخ ${meta.employmentStartDate} (استمارة بيانات عامل الرسمية - العقد رقم 3791415)، واستمر في خدمتها لأكثر من ${meta.serviceYears} سنة متواصلة في إدارة ومبيعات فرع بركاء والمعبيلة، بينما سجلت الشركة عقده صورياً بمبلغ ${meta.contractRegisteredSalaryOMR.toFixed(3)} ر.ع وبمهنة (عامل شحن وتفريغ / تموين وإعاشة) في حين يثبت كشف بنك مسقط (WPS) أجره الفعلي (${meta.actualMonthlySalaryOMR.toFixed(3)} ر.ع + عمولة).
2. بتاريخ ${meta.molComplaintDate} قيد المدعي شكوى عمالية رسمية بوزارة العمل برقم (${meta.molComplaintRef}) ثم الشكوى (${'REF2607290085'}).
3. بتاريخ 15/06/2026 حاول صاحب العمل تسجيل بلاغ ترك العمل الأول (DCA-20260615063) فرفضته وزارة العمل لوجود النزاع القائم.
4. بتاريخ ${meta.sjcHearingDate} نُظرت الدعوى أمام عدالة المحكمة برقم (${meta.sjcCaseNo}) بحضور المدعي ومثوله داخل السلطنة.
5. رغم تداول الشكوى والدعوى، أعاد صاحب العمل بتاريخ ${meta.desertionSubmitDate} تقديم بلاغ ترك العمل رقم (${meta.desertionRefApproved}) زاعماً ترك العمل في ${meta.desertionAllegedDate} (تاريخ الحالة بالاستمارة 2026/08/09)، وقيّد العامل التظلم الرسمي (REFXG 20261009001).

ثانياً — حافظات الأدلة المرفقة بالملف (${evidence.length} عنصراً):
${activeEvidenceLines}`,
    statutoryGrounds: `ثالثاً — الأسانيد القانونية (قانون العمل الصادر بالمرسوم السلطاني رقم 53/2023):
1. المادة 12(3): يُعد اتخاذ إجراء إنهاء خدمة أو إجراء انتقامي ضد العامل بسبب تقديمه شكوى أو بلاغاً أو دعوى ضد صاحب العمل من أسباب الفصل التعسفي ما لم تكن كيدية.
2. المادة 53: عدم جواز مخالفة العقد أو تكليف العامل بعمل مختلف جوهرياً عن المتفق عليه أو المساس بحقوقه، مع الاحتكام للأجر الفعلي المحول عبر نظام حماية الأجور (WPS).
3. المواد 63–68: بطلان أي اقتطاعات من الأجر أو تحميل العامل عجزاً مالياً أو ديون زبائن أو نفقات تشغيلية (خط إنترنت Ooredoo أو حجر صحي) دون إخطار كتابي وتحقيق وسماع دفاع وفق المواد (63–66)، وقصر حد الـ 25% في المادة (68) على الفقد أو الإتلاف المتعمد الثابت.
4. المادة 61: استحقاق مكافأة نهاية الخدمة عن كامل سنوات الخدمة منذ تاريخ الالتحاق الفعلي (2015/09/08) وفق الأجر الأساسي الحقيقي المثبت، دون التذرع بالعقد الصوري.
5. المادة 82: استحقاق أجر الإجازة المرضية الموثقة بالشهادة الطبية المعتمدة وفق النسب القانونية المقررة.

ملخص البحث القانوني المعتمد بالملف:
${researchSummaryLines}`,
    prayersList: [
      `قبول الدعوى والمذكرة الختامية شكلاً، والحكم بإلغاء وشطب بلاغ ترك العمل رقم (${meta.desertionRefApproved}) الصادر أثناء تداول الشكوى (${meta.molComplaintRef}) والدعوى (${meta.sjcCaseNo}).`,
      'إلزام المدعى عليها بتسليم جواز السفر الأصلي (رقم A16392355) فوراً ودون قيد أو شرط.',
      'إثبات الأجر الفعلي وفق كشوف بنك مسقط (WPS) ومدة الخدمة الفعلية منذ 2015/09/08 وإبطال أثر الأجر الصوري (60 ر.ع) بالعقد رقم 3791415.',
      'رفض ادعاء المدعى عليها بوجود عجز مالي لانتفاء التحقيق القانوني (المواد 63–68) وثبوت الرصيد الدائن في كشف الحساب الفرعي، ورد المبالغ المستقطعة دون وجه حق.',
      'إلزام المدعى عليها بمكافأة نهاية الخدمة (المادة 61) وبدل الإجازات السنوية وأجر الإجازة المرضية الموثقة (المادة 82) بعد التدقيق المحاسبي للأصول.',
      'الترخيص للعامل بنقل خدماته (نقل الكفالة / التنازل) ووقف أي إجراءات ترحيل تعسفية، وإلزام المدعى عليها بالمصاريف.',
    ],
    updatedAt: new Date().toISOString(),
  };
}
