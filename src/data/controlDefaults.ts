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
    description: 'Verified RD 53/2023 legal research synthesis and final editable Al Seeb Primary Court Petition generator (Case 2533/1401/2026)',
    descriptionBn: 'রাজকীয় ডিক্রি ৫৩/২০২৩ ভিত্তিক আইনি গবেষণা ও আল সিব আদালতের চূড়ান্ত সম্পাদনাযোগ্য পিটিশন তৈরি (2533/1401/2026)',
    descriptionAr: 'البحث القانوني المعتمد وفق المرسوم 53/2023 وصياغة عريضة محكمة السيب الابتدائية (2533/1401/2026) القابلة للتعديل',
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
    id: 'company-erp',
    labelAr: 'حسابات الشركة والمطابقة',
    labelEn: 'Company ERP',
    labelBn: 'কোম্পানি ERP',
    description: 'Isolated Workspace 2: Daily Sales, Cash Closing, Bank Deposit, Nazar Diary & 3-Way Reconciliation ERP with IndexedDB & Audit Log',
    descriptionBn: 'আলাদা ওয়ার্কস্পেস ২: দৈনিক সেলস, ক্যাশ ক্লোজিং, ব্যাংক জমা, নজর ডায়েরি ও ৩-ওয়ে রিকনসিলিয়েশন ERP',
    descriptionAr: 'مساحة عمل منفصلة 2: سجل المبيعات اليومية وإغلاق الصندوق والإيداع البنكي ومطابقة دفتر نظر الثلاثية',
  },
  {
    id: 'barka-civil',
    labelAr: 'مرجع بركاء المدني المنفصل',
    labelEn: 'Barka Civil Ref',
    labelBn: 'বারকা সিভিল রেফ',
    description: 'Strictly isolated reference view for Barka Primary Court Civil Case 1005/1215/2026 (Bashar Al Rashidi) — never merged with Al Seeb 2533/1401/2026',
    descriptionBn: 'পৃথক বারকা সিভিল মামলা (1005/1215/2026 — বাশার আল রাশিদি); মূল আল সিব শ্রম মামলার সাথে কখনো মেশাবেন না',
    descriptionAr: 'عرض مرجعي معزول للدعوى المدنية ببركاء 1005/1215/2026 (بشار الراشدي) لمنع خلطها بدعوى السيب 2533/1401/2026',
  },
  {
    id: 'personal-vault',
    labelAr: 'خزنة البيانات السرية PIN',
    labelEn: 'Personal Vault',
    labelBn: 'পার্সোনাল ভল্ট (PIN)',
    description: 'PIN-protected Personal & Study Credentials Vault (2026 default PIN, 15s auto-masking, 7 categories, isolated backup export)',
    descriptionBn: 'PIN সুরক্ষিত ব্যক্তিগত ও পড়াশোনার পাসওয়ার্ড, কার্ড, ফোন নম্বর এবং ড্রাইভ সিকিউরিটি ভল্ট (১৫ সেকেন্ডে অটো-মাস্ক)',
    descriptionAr: 'خزنة البيانات الشخصية والدراسية المحمية برمز PIN وإخفاء تلقائي لكلمات المرور بعد 15 ثانية',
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
      'Draft formal Arabic judicial paragraphs for Al Seeb Primary Court (Case 2533/1401/2026; earlier CTR-2601-3344) proving prior MOL complaints (REF2603150080 & REF2607290085) before Huroob (DCA-20260802114), sham 60 OMR contract vs 250 OMR WPS salary, and passport A16392355 return. Keep Barka Civil Ref 1005/1215/2026 strictly separated.',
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
      'Uploaded MOL electronic portal record confirms joining date 2015/09/08 under CR 1834525 (Al Yarmook Modern Trading), historical catering/food-prep registration (2015–2025, Activity 562901), downgraded 2025–2027 contract #3791415 as Loader (5331015) at 60.000 OMR, and absconding status dated 2026/08/09 — after March 15, 2026 complaint REF2603150080 and Al Seeb Primary Court Case 2533/1401/2026 (CTR-2601-3344).',
    summaryBn:
      'আপলোড করা শ্রম মন্ত্রণালয়ের সরকারি ফর্ম প্রমাণ করে: আপনার চাকরিতে যোগদানের তারিখ ০৮/০৯/২০১৫ (CR 1834525 — আল ইয়ারমুক মডার্ন ট্রেডিং)। ২০১৫–২০২৫ পর্যন্ত কেটারিং (562901) পেশায় দেখিয়ে ২০২৫–২০২৭ মেয়াদে #3791415 নম্বর চুক্তিতে মাত্র ৬০ রিয়াল বেতনে "লোডার (5331015)" হিসেবে নামানো হয়েছে এবং ১৫/০৩/২০২৬-এর অভিযোগ (REF2603150080) ও আল সিব আদালতের শ্রম মামলার (2533/1401/2026) পরে ০৯/০৮/২০২৬ তারিখে "তারিক লিল আমাল (হুরুপ)" দেখানো হয়েছে।',
    summaryAr:
      'تثبت استمارة بيانات عامل الرسمية تاريخ الالتحاق الفعلي 2015/09/08 لدى السجل التجاري 1834525 (اليرموك الحديثة للتجارة)، وتقييد العقد رقم 3791415 براتب صوري 60.000 ر.ع ومهنة عامل شحن (5331015)، وظهور حالة "تارك للعمل" بتاريخ 2026/08/09 بعد الشكوى REF2603150080 وقيد الدعوى العمالية بالسيب 2533/1401/2026.',
    createdAt: '2026-12-13T08:00:00.000Z',
    sourceProvider: 'Veritas Document Audit',
  },
  {
    id: 'res-retaliation-huroob',
    title: '6-Section RD 53/2023 & MD 729/2024 (WPS) Legal Synthesis — Art. 12(3), 114, 120',
    titleBn: '৬-দফা আইনি গবেষণা: হুরুপ বাতিল, ধারা ১১৪ ও ১২(৩) এবং আদালত ফি মওকুফ (ধারা ১২০)',
    titleAr: 'البحث القانوني (6 أقسام) — المرسوم 53/2023 والقرار 729/2024 (المواد 12/3، 114، 120)',
    statutoryRef: 'RD 53/2023 Art. 12(3), 114, 120 & MD 729/2024 (WPS)',
    statutoryRefBn: 'ওমান শ্রম আইন (ডিক্রি ৫৩/২০২৩) — ধারা ১২(৩), ১১৪, ১২০ এবং সিদ্ধান্ত ৭২৯/২০২৪ (WPS)',
    statutoryRefAr: 'المرسوم 53/2023 (المواد 12/3 و114 و120) والقرار الوزاري 729/2024',
    summary:
      '(A) Executive Summary: Retaliatory absconding DCA-20260802114 contradicts earlier MOL REF2603150080 & Al Seeb Case 2533/1401/2026. (B) Citations: Art. 12(3) retaliation shield, Art. 114 right to remain in Oman until final judgment, Art. 120 full court fee exemption, MD 729/2024 WPS baseline (250.000 OMR). (C) Supporting: E-03, E-04, E-05, E-07, E-08; Contradicting allegation: 2,200 OMR shortage refuted by E-09 (+21.800 OMR credit). (D) Missing/Review: Original Bank Muscat WPS stamps & Sub-Ledger export. (E) Procedure: Keep Barka 1005/1215/2026 strictly isolated from Al Seeb 2533/1401/2026. (F) Counsel Questions: Verify exact Art. 61 vs Art. 37 EOSB computation.',
    summaryBn:
      '(ক) সারসংক্ষেপ: ১৫/০৩/২০২৬-এর অভিযোগ (REF2603150080) ও আল সিব মামলা (2533/1401/2026)-এর পর ০২/০৮/২০২৬-এর হুরুপ (DCA-20260802114) সম্পূর্ণ প্রতিশোধমূলক। (খ) আইনি ধারা: ধারা ১২(৩) ও ১১৪ অনুযায়ী চূড়ান্ত রায় না হওয়া পর্যন্ত ওমানে অবস্থানের বৈধ অধিকার এবং ধারা ১২০ অনুযায়ী আদালত ফি সম্পূর্ণ মওকুফ। (গ) প্রমাণ: E-03, E-04, E-08 সমর্থন করে; E-09 (+২১.৮০০ রিয়াল ক্রেডিট) মালিকের শর্টেজ অভিযোগ খণ্ডন করে। (ঘ) যাচাই কাজ: ব্যাংক মাস্কাটের সিলমোহরকৃত WPS কপি। (ঙ) প্রক্রিয়া: বারকা সিভিল মামলা (1005/1215/2026) আল সিব শ্রম মামলা থেকে আলাদা রাখুন। (চ) আইনজীবীর জন্য প্রশ্ন: ধারা ৬১ বনাম ধারা ৩৭ গ্র্যাচুইটি হিসাব চূড়ান্ত করা।',
    summaryAr:
      '(أ) الملخص التنفيذي: بلاغ ترك العمل DCA-20260802114 لاحق للشكوى REF2603150080 والدعوى العمالية بالسيب 2533/1401/2026. (ب) النصوص: المادة 12(3) و114 (حق البقاء لحين الحكم) والمادة 120 (إعفاء الرسوم) والقرار 729/2024 (WPS). (ج) الأدلة المؤيدة E-03 وE-08 مقابل دحض العجز عبر E-09 (+21.800 ر.ع). (د) التحقق المطلوب: كشوف بنك مسقط الأصلية. (هـ) الإجراءات: فصل دعوى السيب 2533/1401/2026 تماماً عن دعوى بركاء 1005/1215/2026. (و) استشارة المحامي: تدقيق حساب المكافأة النهائي وفق المادة 61.',
    createdAt: '2026-12-13T08:00:00.000Z',
    sourceProvider: 'Ministry Text (mol.gov.om/Laborlaw)',
  },
  {
    id: 'res-eosb-deductions-sick',
    title: 'Statutory Recalibration: Art. 6 & 147 Passport, Art. 61 EOSB, Art. 55/58/59/63–68 Deductions & Art. 82 Sick Leave',
    titleBn: 'সঠিক ধারা যাচাই: ধারা ৬/১৪৭ পাসপোর্ট, ধারা ৬১ গ্র্যাচুইটি, ধারা ৫৫/৫৮/৫৯/৬৩–৬৮ কর্তন ও ধারা ৮২ চিকিৎসা ছুটি',
    titleAr: 'التدقيق القانوني: المواد 6 و147 (الجواز) و61 (المكافأة) و55/58/59/63–68 (الخصومات) و82 (المرضية)',
    statutoryRef: 'RD 53/2023 — Articles 6, 53, 55, 58, 59, 61, 63–68, 82 & 147',
    statutoryRefBn: 'রাজকীয় ডিক্রি ৫৩/২০২৩ — ধারা ৬, ৫৩, ৫৫, ৫৮, ৫৯, ৬১, ৬৩–৬৮, ৮২ এবং ১৪৭',
    statutoryRefAr: 'المرسوم السلطاني 53/2023 — المواد 6 و53 و55 و58 و59 و61 و63–68 و82 و147',
    summary:
      'Passport retention violates Art. 6 & 147 (500–1,000 OMR fine). EOSB rests in Article 61 (not repealed Art. 37): >= 1 basic wage per year on verified WPS wage (250.000 OMR vs sham 60.000 OMR) from 2015/09/08. Unlawful deductions (1,947.700 OMR) violate written-consent & investigation rules (Arts. 55, 58, 59, 63–68). Certified sick leave falls under Article 82 (not 66).',
    summaryBn:
      'ধারা ৬ ও ১৪৭ অনুযায়ী পাসপোর্ট আটকে রাখা ৫০০–১,০০০ রিয়াল দণ্ডনীয় অপরাধ। নতুন আইনে গ্র্যাচুইটি ধারা ৬১-তে রয়েছে: প্রতি পূর্ণ বছরের জন্য কমপক্ষে ১ মাসের মূল বেতন (WPS ২৫০ রিয়াল অনুযায়ী)। লিখিত সম্মতি, নোটিশ ও তদন্ত ছাড়া ১,৯৪৭.৭০০ রিয়ালের কোনো কর্তন বৈধ নয় (ধারা ৫৫, ৫৮, ৫৯, ৬৩–৬৮)। অনুমোদিত মেডিকেল ছুটি ধারা ৮২-এর অধীন।',
    summaryAr:
      'يخالف احتجاز الجواز المادتين 6 و147 (غرامة 500–1000 ر.ع). وتستقر مكافأة نهاية الخدمة في المادة 61 وفق الأجر الفعلي (250 ر.ع) لا الصوري (60 ر.ع)، وتبطل خصومات 1,947.700 ر.ع لمخالفتها المواد 55 و58 و59 و63–68، وتخضع الإجازة المرضية للمادة 82.',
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
    subject: `صحيفة دعوى معدلة ومذكرة مرافعة ختامية في الدعوى العمالية رقم (${meta.sjcCaseNo}) — إبطال بلاغ ترك العمل (${meta.desertionRefApproved}) والمطالبة بالحقوق العمالية الثابتة`,
    factsAndChronology: `فضيلة القاضي / رئيس الدائرة العمالية بـ ${meta.sjcCourtNameAr} حفظه الله،،

مقدمه / ${meta.workerNameAr} (${meta.nationalityAr}، رقم مدني: ${meta.civilId}، تصريح عمل: ${meta.workPermitNo})
ضد المدعى عليها / ${meta.employerNameAr} (سجل تجاري رقم: ${meta.commercialRegNo})
ملاحظة فصل الدعاوى: هذه الدعوى العمالية مقيدة برقم (${meta.sjcCaseNo}${meta.seebCaseNo ? ` / المرجع ${meta.seebCaseNo}` : ''}) بالمحكمة الابتدائية بالسيب، وهي مستقلة تماماً عن القضية المدنية المرجعية ببركاء رقم (${meta.barkaCivilRefNo || '1005/1215/2026'}) المرفوعة من السائق بشار الراشدي.

أولاً — الوقائع والتسلسل الزمني الموثق:
1. التحق المدعي بالعمل لدى المدعى عليها بتاريخ ${meta.employmentStartDate} (استمارة بيانات عامل الرسمية - العقد رقم 3791415)، واستمر في خدمتها لأكثر من ${meta.serviceYears} سنة متواصلة في إدارة ومبيعات فرع بركاء والمعبيلة، بينما سجلت الشركة عقده صورياً بمبلغ ${meta.contractRegisteredSalaryOMR.toFixed(3)} ر.ع وبمهنة (عامل شحن وتفريغ / نادل) في حين يثبت كشف بنك مسقط (WPS) أجره الفعلي (${meta.actualMonthlySalaryOMR.toFixed(3)} ر.ع + عمولة).
2. بتاريخ ${meta.molComplaintDate} قيد المدعي شكوى عمالية رسمية بوزارة العمل برقم (${meta.molComplaintRef}) ثم الشكوى (${'REF2607290085'}).
3. بتاريخ 15/06/2026 حاول صاحب العمل تسجيل بلاغ ترك العمل الأول (DCA-20260615063) فرفضته وزارة العمل لوجود النزاع القائم.
4. بتاريخ ${meta.sjcHearingDate} نُظرت الدعوى العمالية رقم (${meta.sjcCaseNo}) بحضور المدعي ومثوله داخل السلطنة.
5. رغم تداول الشكوى والدعوى، أعاد صاحب العمل بتاريخ ${meta.desertionSubmitDate} تقديم بلاغ ترك العمل رقم (${meta.desertionRefApproved}) زاعماً ترك العمل في ${meta.desertionAllegedDate} (تاريخ الحالة بالاستمارة 2026/08/09)، وقيّد العامل التظلم الرسمي (REFXG 20261009001).

ثانياً — حافظات الأدلة المرفقة بالملف (${evidence.length} عنصراً):
${activeEvidenceLines}`,
    statutoryGrounds: `ثالثاً — الأسانيد القانونية (قانون العمل الصادر بالمرسوم السلطاني رقم 53/2023 والقرار الوزاري 729/2024):
1. المادتان 6 و147: حظر احتجاز جواز السفر (رقم A16392355) لأي سبب كان مع توقيع الغرامة القانونية المقررة.
2. المادة 12(3) والمادة 114: يُعد الإجراء الانتقامي بسبب تقديم شكوى أو دعوى فصلاً تعسفياً، ويكفل القانون للعامل حق البقاء القانوني في السلطنة لحين الفصل النهائي في الدعوى العمالية.
3. المادة 53 والقرار 729/2024 (WPS): عدم جواز مخالفة العقد أو الاعتداد بالأجر الصوري (60.000 ر.ع)، والاحتكام إلى الأجر الفعلي المحول عبر نظام حماية الأجور (250.000 ر.ع).
4. المواد 55 و58 و59 و63–68: بطلان اقتطاعات إجمالية بقيمة 1,947.700 ر.ع دون موافقة كتابية أو إخطار أو تحقيق، وثبوت الرصيد الدائن (+21.800 ر.ع) بكشف MARUF LOAN A/C بتاريخ 06/07/2024.
5. المادة 61 (والمادة 37 من حيث الأقدمية) والمادة 82: استحقاق مكافأة نهاية الخدمة عن 11 سنة خدمة متواصلة وبدل الإجازات السنوية غير المصروفة (330 يوماً) وأجر الإجازة المرضية الموثقة (27/01/2026).
6. المادة 120: الإعفاء الكامل للعمال من الرسوم القضائية في جميع مراحل التقاضي.

ملخص البحث القانوني المعتمد بالملف:
${researchSummaryLines}`,
    prayersList: [
      `قبول الدعوى والمذكرة الختامية شكلاً (مع الإعفاء من الرسوم عملاً بالمادة 120)، والحكم بإلغاء وشطب بلاغ ترك العمل الكيدي رقم (${meta.desertionRefApproved}) الصادر أثناء تداول الشكوى (${meta.molComplaintRef}) والدعوى العمالية (${meta.sjcCaseNo}).`,
      'إلزام المدعى عليها بتسليم جواز السفر الأصلي (رقم A16392355) فوراً ودون قيد أو شرط عملاً بالمادتين 6 و147.',
      'إثبات الأجر الفعلي وفق كشوف بنك مسقط (WPS: 250.000 ر.ع) ومدة الخدمة الفعلية (11 عاماً منذ 2015) وإبطال أثر الأجر الصوري (60.000 ر.ع) بالعقد رقم 3791415.',
      'رفض ادعاء المدعى عليها بوجود عجز مالي لانتفاء التحقيق القانوني (المواد 63–68) وثبوت الرصيد الدائن (+21.800 ر.ع) في كشف الحساب الفرعي، ورد المبالغ المستقطعة غير القانونية (1,947.700 ر.ع).',
      'إلزام المدعى عليها بمكافأة نهاية الخدمة (المادة 61) وبدل الإجازات السنوية (330 يوماً) وأجر الإجازة المرضية الموثقة (المادة 82).',
      'الترخيص للعامل بنقل خدماته (نقل الكفالة / التنازل) وحماية إقامته لحين الفصل النهائي عملاً بالمادة 114، وإلزام المدعى عليها بالمصاريف.',
    ],
    updatedAt: new Date().toISOString(),
  };
}
