import {
  CaseMetadata,
  ControlSystemSettings,
  CourtPetitionDraft,
  CustomAiAgent,
  DriveConnectionConfig,
  LegalResearchEntry,
  VeritasEvidenceItem,
} from '../types/legal';

export interface MenuModuleDefinition {
  id: string;
  labelAr: string;
  labelEn: string;
  labelBn: string;
  description: string;
  descriptionBn: string;
  descriptionAr: string;
}

export const MENU_MODULE_DEFINITIONS: MenuModuleDefinition[] = [
  {
    id: 'mol-memo',
    labelAr: 'صحيفة وزارة العمل',
    labelEn: 'MOL Decree Memo',
    labelBn: 'শ্রম মন্ত্রণালয় পাতা',
    description: 'Veritas Control Plane formal memorandum, 19-item editable evidence matrix, Drive vault & Devil’s Advocate audit',
    descriptionBn: 'ভেরিটাস কন্ট্রোল প্লেন মেমোরেন্ডাম, সম্পাদনাযোগ্য ১৯+ প্রমাণ তালিকা, ড্রাইভ ভল্ট ও প্রাক-জমা যাচাই',
    descriptionAr: 'صحيفة وزارة العمل ومنهج التحقق البشري ومصفوفة الأدلة القابلة للتعديل وربط Drive',
  },
  {
    id: 'ocr-lab',
    labelAr: 'قص الصور و AI OCR',
    labelEn: 'Crop OCR & AI Lab',
    labelBn: 'ছবি ক্রপ, OCR ও AI ল্যাব',
    description: 'Upload, camera-scan & crop any document image, run 100% free offline Tesseract OCR + free Veritas RD 53/2023 Engine & optional free-tier Gemini / Groq / OpenRouter :free agents',
    descriptionBn: 'ক্যামেরা বা ফাইল থেকে ছবি ক্রপ করুন এবং কোন টাকা ছাড়াই ফ্রি অফলাইন OCR ও ফ্রি ভেরিটাস আইনি ইঞ্জিন (+ ঐচ্ছিক ফ্রি Gemini / Groq / OpenRouter) ব্যবহার করুন',
    descriptionAr: 'تصوير وقص المستندات وتشغيل استخراج النصوص OCR المجاني بدون مفاتيح مدفوعة مع محرك التحليل القانوني المجاني',
  },
  {
    id: 'petition-research',
    labelAr: 'البحث وعريضة المحكمة',
    labelEn: 'Research & Petition',
    labelBn: 'গবেষণা ও চূড়ান্ত পিটিশন',
    description: 'Verified RD 53/2023 legal research synthesis and final editable Barka Primary Court Petition generator',
    descriptionBn: 'রাজকীয় ডিক্রি ৫৩/২০২৩ ভিত্তিক আইনি গবেষণা ও বারকা আদালতের চূড়ান্ত সম্পাদনাযোগ্য পিটিশন তৈরি',
    descriptionAr: 'البحث القانوني المعتمد وفق المرسوم 53/2023 وصياغة عريضة المحكمة النهائية القابلة للتعديل',
  },
  {
    id: 'evidence',
    labelAr: 'الأدلة والصور',
    labelEn: 'Evidence Vault',
    labelBn: 'প্রমাণ ও ছবি',
    description: 'Editable Evidence repository, facsimiles, Google Drive QR hub, and Chain of Custody tracker',
    descriptionBn: 'সম্পাদনাযোগ্য প্রমাণ ভল্ট, ব্যাংক/লেজার প্রতিলিপি, গুগল ড্রাইভ QR হাব ও চেইন অব কাস্টডি',
    descriptionAr: 'حافظة الأدلة والصور التوضيحية وروابط Google Drive وسجل الحيازة',
  },
  {
    id: 'memo',
    labelAr: 'المذكرة الكاملة',
    labelEn: 'Full Memo',
    labelBn: 'পূর্ণ আবেদন',
    description: 'Complete factual, accounting, and legal petition document',
    descriptionBn: 'মামলার ঘটনা, হিসাব ও আইনি যুক্তির পূর্ণাঙ্গ আরবি মেমোরেন্ডাম',
    descriptionAr: 'المذكرة القانونية الشاملة للوقائع والمحاسبة والأسانيد القانونية',
  },
  {
    id: 'rebuttal',
    labelAr: 'تفنيد الهروب',
    labelEn: 'Desertion',
    labelBn: 'হুরুপ খণ্ডন',
    description: 'Chronological rebuttal proving prior MOL complaint before alleged desertion',
    descriptionBn: 'হুরুপ অভিযোগের আগেই মামলা দায়েরের সময়ক্রমিক প্রমাণ ও সনদ অভিযোগপত্র',
    descriptionAr: 'تفنيد بلاغ ترك العمل زمنياً وإثبات أسبقية الشكوى العمالية',
  },
  {
    id: 'checklist',
    labelAr: 'قائمة المحكمة',
    labelEn: 'Checklist',
    labelBn: 'চেকলিস্ট',
    description: '16-point physical court bundle organizer (3 matching sets)',
    descriptionBn: 'আদালতের জন্য ৩ সেট কাগজ গোছানোর ১৬ দফা চেকলিস্ট',
    descriptionAr: 'قائمة التحقق من مستندات المحكمة (١٦ بنداً × ٣ ملفات متطابقة)',
  },
  {
    id: 'financial',
    labelAr: 'المطالبات',
    labelEn: 'Claims',
    labelBn: 'হিসাব',
    description: 'Financial claims worksheet, WPS reconciliation & shortage rebuttal',
    descriptionBn: 'বেতন, গ্র্যাচুইটি ও ভুয়া শর্টেজ খণ্ডনের আর্থিক হিসাব শিট',
    descriptionAr: 'كشف المطالبات المالية ومطابقة WPS وتفنيد العجز المزعوم',
  },
  {
    id: 'forensic-suite',
    labelAr: 'التدقيق والجدول الزمني',
    labelEn: 'Forensic & Ledger',
    labelBn: 'ফরেনসিক ও লেজার',
    description: 'All-in-one Case Timeline charts, Dual-Ledger CRUD, Sub-Ledger Contamination audit, Statutory Calculator & Track 1/2 Appeal Letters',
    descriptionBn: 'ইন্টারেক্টিভ টাইমলাইন চার্ট, ডুয়াল-লেজার ট্র্যাকার, সাব-লেজার অডিট, ক্ষতিপূরণ ক্যালকুলেটর ও NOC/আপস চিঠি',
    descriptionAr: 'رسوم بيانية للجدول الزمني، دفتر الأستاذ المزدوج، تدقيق التلاعب، حاسبة الحقوق القانونية، وخطابات التسوية والـ NOC',
  },
  {
    id: 'defense',
    labelAr: 'المرافعة',
    labelEn: 'Defense',
    labelBn: 'বক্তব্য',
    description: 'Arabic, Bangla & English verbal court defense script',
    descriptionBn: 'বিচারকের সামনে বলার আরবি, বাংলা ও ইংরেজি মৌখিক বক্তব্য গাইড',
    descriptionAr: 'دليل المرافعة الشفهية أمام القاضي باللغة العربية والبنغالية والإنجليزية',
  },
  {
    id: 'voice-chat',
    labelAr: 'المحادثة الصوتية AI',
    labelEn: 'Voices AI',
    labelBn: 'ভয়েস কথোপকথন',
    description: 'Live two-way AI voice conversation, courtroom judge simulator, Arabic-Bangla voice interpreter & Gemini Live / TTS',
    descriptionBn: 'সরাসরি কথা বলে AI-এর সাথে ভয়েস কথোপকথন, আদালতের বিচারক সিমুলেটর এবং আরবি-বাংলা দোভাষী',
    descriptionAr: 'محادثة صوتية تفاعلية مع محاكي القاضي والمترجم الفوري عربي/بنغالي/إنجليزي بالذكاء الاصطناعي',
  },
  {
    id: 'master-prompt',
    labelAr: 'البرومبت الشامل',
    labelEn: 'Master Prompt',
    labelBn: 'মাস্টার প্রম্পট',
    description: 'Full copyable/downloadable case prompt for AI and legal tools',
    descriptionBn: 'আইনজীবী ও AI-এর জন্য কপি/ডাউনলোডযোগ্য পূর্ণাঙ্গ মাস্টার প্রম্পট',
    descriptionAr: 'البرومبت الرئيسي الشامل الجاهز للنسخ والتنزيل',
  },
  {
    id: 'bangla-hub',
    labelAr: 'الدليل والبحث',
    labelEn: 'Bangla Hub',
    labelBn: 'বাংলা গাইড ও ভবিষ্যৎ',
    description: 'Bangla research explanations, working guide & 3-phase future roadmap',
    descriptionBn: 'বাংলায় সব ফিচারের ব্যাখ্যা, শ্রম আইন গবেষণা ও ৩-ধাপের ভবিষ্যৎ রোডম্যাপ',
    descriptionAr: 'الدليل البنغالي الشامل لشرح المزايا وخارطة الطريق المستقبلية',
  },
  {
    id: 'control-studio',
    labelAr: 'لوحة التحكم والإعدادات',
    labelEn: 'Control Panel',
    labelBn: 'কন্ট্রোল ও সেটিংস',
    description: 'Customize visible menu modules, hide/remove system blocks, edit case parties & configure AI Lab agents',
    descriptionBn: 'মেনু মডিউল চালু/বন্ধ, অপ্রয়োজনীয় সিস্টেম অংশ সরানো, তথ্য সম্পাদনা ও AI এজেন্ট সেটিংস',
    descriptionAr: 'تخصيص القوائم وإخفاء العناصر الافتراضية وتعديل بيانات الدعوى وإعدادات الذكاء الاصطناعي',
  },
];

export const DEFAULT_CUSTOM_WAI_AGENTS: CustomAiAgent[] = [
  {
    id: 'wai-agent-researcher',
    name: 'WAI ওমান শ্রম আইন বিশ্লেষক (Auto Engine)',
    role: 'legal-research',
    provider: 'auto',
    model: '',
    systemPrompt:
      'Analyze the uploaded document or OCR text strictly against Oman Labour Law (Royal Decree 53/2023: Art. 12(3), 53, 61, 63-68, 82). Provide a clear Bangla summary for the worker and exact Arabic legal citations for the court.',
    enabled: true,
    createdAt: '2026-12-13T10:30:00.000Z',
  },
  {
    id: 'wai-agent-arabic-petition',
    name: 'WAI আরবি আদালত পিটিশন ও OCR এজেন্ট',
    role: 'court-petition',
    provider: 'auto',
    model: '',
    systemPrompt:
      'Draft formal Arabic judicial paragraphs for Barka Primary Court (Case 1005/1215/2026) proving prior MOL complaints (REF2603150080) before Huroob (DCA-20260802114), sham 60 OMR contract vs 250 OMR WPS salary, and passport A16392355 return.',
    enabled: true,
    createdAt: '2026-12-13T10:30:00.000Z',
  },
];

export const DEFAULT_DRIVE_CONNECTION: DriveConnectionConfig = {
  mainFolderUrl:
    'https://drive.google.com/drive/folders/1BrPWN6UxqpvMnUDymhTfxKlpptLqrALc?usp=sharing',
  mainFolderId: '1BrPWN6UxqpvMnUDymhTfxKlpptLqrALc',
  rootFolderName: 'Veritas_Oman_Case_1005_1215_2026',
  preferredAuthMethod: 'gis-minimal',
  useCustomFolderAsRoot: false,
  updatedAt: '2026-12-13T10:30:00.000Z',
};

export const DEFAULT_CONTROL_SETTINGS: ControlSystemSettings = {
  visibleTabs: MENU_MODULE_DEFINITIONS.reduce<Record<string, boolean>>((acc, item) => {
    acc[item.id] = true;
    return acc;
  }, {}),
  showHeroMarquee: true,
  showExplainerBanner: true,
  showHelplinesFooter: true,
  ocrDefaultLanguage: 'bn',
  aiProviders: {
    'free-local': { enabled: true, model: 'veritas-free-rd53-ocr' },
    gemini: { enabled: true, model: 'gemini-4-hydrogen' },
    groq: { enabled: true, model: 'meta-llama/llama-4-scout-17b-16e-instruct' },
    openrouter: { enabled: true, model: 'meta-llama/llama-3.3-70b-instruct:free' },
    wai: { enabled: true, model: 'meta-llama/llama-3.3-70b-instruct:free' },
    deepseek: { enabled: false, model: 'deepseek-chat' },
    openai: { enabled: false, model: 'gpt-4o-mini' },
  },
  customAgents: DEFAULT_CUSTOM_WAI_AGENTS,
};

export const DEFAULT_LEGAL_RESEARCH_ENTRIES: LegalResearchEntry[] = [
  {
    id: 'res-mol-worker-form',
    title: 'MOL Worker Data Form Cross-Check (Contract #3791415 & Joining 2015-09-08)',
    titleBn: 'শ্রম মন্ত্রণালয়ের ওয়ার্কার ডেটা ফর্ম যাচাই (চুক্তি #3791415 ও যোগদান 2015-09-08)',
    titleAr: 'مطابقة استمارة بيانات عامل الرسمية (العقد 3791415 وتاريخ الالتحاق 2015/09/08)',
    statutoryRef: 'RD 53/2023 Articles 53, 61 & Official MOL Verification 0c600712-f2a4-4ebb-a809-a701767052b6',
    statutoryRefBn: 'রাজকীয় ডিক্রি ৫৩/২০২৩ — ধারা ৫৩ ও ৬১ · সরকারি যাচাই কোড 0c600712-f2a4-4ebb-a809-a701767052b6',
    statutoryRefAr: 'المرسوم السلطاني 53/2023 — المادتان 53 و61 · رمز التحقق 0c600712-f2a4-4ebb-a809-a701767052b6',
    summary:
      'Uploaded MOL electronic portal record confirms joining date 2015/09/08 under CR 1834525 (Al Yarmook Modern Trading), historical catering/food-prep registration (2015–2025, Activity 562901), downgraded 2025–2027 contract #3791415 as Loader (5331015) at 60.000 OMR, and absconding status dated 2026/08/09 — after March 15, 2026 complaint REF2603150080 and June 29, 2026 Barka Court session 1005/1215/2026.',
    summaryBn:
      'আপলোড করা শ্রম মন্ত্রণালয়ের সরকারি ফর্ম প্রমাণ করে: আপনার চাকরিতে যোগদানের তারিখ ০৮/০৯/২০১৫ (CR 1834525 — আল ইয়ারমুক মডার্ন ট্রেডিং)। ২০১৫–২০২৫ পর্যন্ত কেটারিং (562901) পেশায় দেখিয়ে ২০২৫–২০২৭ মেয়াদে #3791415 নম্বর চুক্তিতে মাত্র ৬০ রিয়াল বেতনে "লোডার (5331015)" হিসেবে নামানো হয়েছে এবং ১৫/০৩/২০২৬-এর অভিযোগ (REF2603150080) ও ২৯/০৬/২০২৬-এর বারকা আদালতের মামলার (1005/1215/2026) পরে ০৯/০৮/২০২৬ তারিখে "তারিক লিল আমাল (হুরুপ)" দেখানো হয়েছে।',
    summaryAr:
      'تثبت استمارة بيانات عامل الرسمية تاريخ الالتحاق الفعلي 2015/09/08 لدى السجل التجاري 1834525 (اليرموك الحديثة للتجارة)، وتسجيله سابقاً بنشاط تجهيز الطعام (562901) ثم تقييد العقد رقم 3791415 براتب صوري 60.000 ر.ع ومهنة عامل شحن (5331015)، وظهور حالة "تارك للعمل" بتاريخ 2026/08/09 بعد الشكوى REF2603150080 (15/03/2026) وجلسة المحكمة 1005/1215/2026 (29/06/2026).',
    createdAt: '2026-12-13T08:00:00.000Z',
    sourceProvider: 'Veritas Document Audit',
  },
  {
    id: 'res-retaliation-huroob',
    title: 'Chronology & Retaliation Protection Under Article 12(3)',
    titleBn: 'সময়ক্রম ও ধারা ১২(৩) অনুযায়ী প্রতিশোধমূলক হুরুপ থেকে আইনি সুরক্ষা',
    titleAr: 'التسلسل الزمني والحماية من الإجراءات الانتقامية وفق المادة 12(3)',
    statutoryRef: 'Oman Labour Law (Royal Decree 53/2023) — Article 12(3)',
    statutoryRefBn: 'ওমান শ্রম আইন (রাজকীয় ডিক্রি ৫৩/২০২৩) — ধারা ১২(৩)',
    statutoryRefAr: 'قانون العمل العماني (المرسوم السلطاني 53/2023) — المادة 12(3)',
    summary:
      'Article 12(3) establishes that adverse action because a worker filed a complaint, report, or lawsuit is unfair unless proven malicious. Comparing MOL receipt REF2603150080 (15/03/2026), rejected Huroob DCA-20260615063 (15/06/2026), Court Case 1005/1215/2026 (29/06/2026), and approved Huroob DCA-20260802114 (02/08/2026, status 09/08/2026) directly anchors the timeline audit.',
    summaryBn:
      'ওমান শ্রম আইনের ধারা ১২(৩) স্পষ্টভাবে বলে যে কোনো শ্রমিক মালিকের বিরুদ্ধে অভিযোগ, রিপোর্ট বা মামলা করার কারণে প্রতিশোধমূলক ব্যবস্থা নেওয়া অন্যায্য ও অবৈধ। ১৫/০৩/২০২৬-এ অভিযোগ (REF2603150080), ১৫/০৬/২০২৬-এ প্রথম হুরুপ প্রত্যাখ্যান (DCA-20260615063), ২৯/০৬/২০২৬-এ আদালতের শুনানি (1005/1215/2026) এবং ০২/০৮/২০২৬-এ দ্বিতীয় হুরুপ (DCA-20260802114) — এই তারিখগুলোর নথি মিলিয়ে আদালতে হুরুপ বাতিল দাবি করতে হবে।',
    summaryAr:
      'تنص المادة 12(3) على أن إنهاء الخدمة أو الإجراء الانتقامي بسبب تقديم شكوى أو بلاغ أو دعوى ضد صاحب العمل يعد فصلاً تعسفياً ما لم تكن كيدية؛ ويُقارن ذلك زمنياً مع إيصال الشكوى REF2603150080 ورفض البلاغ الأول DCA-20260615063 والدعوى 1005/1215/2026.',
    createdAt: '2026-12-13T08:00:00.000Z',
    sourceProvider: 'Ministry Text (mol.gov.om/Laborlaw)',
  },
  {
    id: 'res-eosb-deductions-sick',
    title: 'Statutory Recalibration: Art. 61 EOSB, Art. 63–68 Deductions & Art. 82 Sick Leave',
    titleBn: 'সঠিক ধারা যাচাই: ধারা ৬১ গ্র্যাচুইটি, ধারা ৬৩–৬৮ বেতন কর্তন ও ধারা ৮২ অসুস্থতাজনিত ছুটি',
    titleAr: 'التدقيق القانوني للمواد: المادة 61 (نهاية الخدمة) والمواد 63–68 (الخصومات) والمادة 82 (المرضية)',
    statutoryRef: 'RD 53/2023 — Articles 61, 63–68 & 82',
    statutoryRefBn: 'রাজকীয় ডিক্রি ৫৩/২০২৩ — ধারা ৬১, ৬৩–৬৮ এবং ধারা ৮২',
    statutoryRefAr: 'المرسوم السلطاني 53/2023 — المواد 61 و63–68 و82',
    summary:
      'EOSB rests in Article 61 (not Article 37): >= 1 basic wage per year for uncovered workers with pre-law service counted, subject to verified WPS wage (250 OMR vs sham 60 OMR) and exact service dates from 2015/09/08. Deductions require investigation, written notice, and defence (Arts. 63–66), with Art. 68 25% monthly cap applying strictly to proven intentional loss/damage. Certified sick leave falls under Article 82 (not 66).',
    summaryBn:
      'নতুন আইনে গ্র্যাচুইটি ধারা ৩৭-এ নয়, বরং ধারা ৬১-তে রয়েছে: প্রতি পূর্ণ বছরের জন্য কমপক্ষে ১ মাসের মূল বেতন (২০১৫/০৯/০৮ থেকে WPS আসল ২৫০ রিয়াল বেতন ও প্রযোজ্য বিধান যাচাই সাপেক্ষে)। ধারা ৬৩–৬৬ অনুযায়ী লিখিত নোটিশ, তদন্ত ও আত্মপক্ষ সমর্থনের সুযোগ ছাড়া কোনো শর্টেজ বা কাস্টমার বাকি বেতন থেকে কাটা যাবে না; ধারা ৬৮-এর ২৫% সীমা কেবল প্রমাণিত ইচ্ছাকৃত ক্ষতির ক্ষেত্রেই প্রযোজ্য। অনুমোদিত মেডিকেল ছুটি ধারা ৬৬ নয়, ধারা ৮২-এর অধীন।',
    summaryAr:
      'تستقر مكافأة نهاية الخدمة في المادة 61 (وليس المادة 37) بما لا يقل عن أجر أساسي عن كل سنة خدمة للفئات غير المشمولة بالحماية الاجتماعية. وتشترط المواد 63–66 الإخطار والتحقيق والدفاع قبل أي خصم، ويقتصر حد الـ 25% في المادة 68 على الفقد أو الإتلاف المتعمد الثابت، بينما تنظم المادة 82 (وليس 66) الإجازة المرضية الموثقة.',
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
