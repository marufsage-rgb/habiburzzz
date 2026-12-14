import { DualLedgerEntry, Language } from '../types/legal';

export interface ForensicDeductionItem {
  id: string;
  itemNumber: number;
  label: Record<Language, string>;
  classification: Record<Language, string>;
  amountOMR: number;
  statutoryRef: string;
}

export interface ForensicTimelineMilestone {
  id: string;
  date: string;
  actor: 'worker' | 'employer' | 'court' | 'ministry';
  badge: string;
  title: Record<Language, string>;
  detail: Record<Language, string>;
  aiPrompt: string;
}

export interface SubLedgerContaminationRow {
  date: string;
  voucher: string;
  narrative: string;
  narrativeBn: string;
  debitOMR?: number;
  creditOMR?: number;
  highlight?: 'tampered' | 'credit';
}

export interface StatutoryViolationCard {
  id: string;
  article: string;
  severity: 'critical' | 'high' | 'medium';
  title: Record<Language, string>;
  summary: Record<Language, string>;
  officialNote: Record<Language, string>;
}

export interface StrategicLetterItem {
  id: 'track1' | 'track2';
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  date: string;
  bodyEn: string;
  bodyAr: string;
  summaryBn: string;
}

export const DEFAULT_DUAL_LEDGER: DualLedgerEntry[] = [
  {
    id: 'dl-1',
    date: '2026-01-28',
    type: 'HABIBUR_PERSONAL',
    sales: 1420.5,
    deposit: 1420.5,
    expenses: 0,
    deduction: 0,
    short: 0,
    voucherRef: 'BM-88419',
    note: 'Bank Muscat daily branch deposit verified against Nazar sales diary (zero shortage)',
  },
  {
    id: 'dl-2',
    date: '2026-01-29',
    type: 'HABIBUR_PERSONAL',
    sales: 250.0,
    deposit: 80.0,
    expenses: 0,
    deduction: 170.0,
    short: 170.0,
    voucherRef: 'WPS-JAN26',
    note: 'WPS transfer slashed from 250 OMR to 80 OMR (arbitrary 170 OMR cut incl. 25 OMR sick leave & 50 OMR loan)',
  },
  {
    id: 'dl-3',
    date: '2025-12-10',
    type: 'OWNER_CORPORATE',
    sales: 3000.0,
    deposit: 2800.0,
    expenses: 200.0,
    deduction: 0,
    short: 0,
    voucherRef: 'FRT-MAB25',
    note: 'Aluminium freight & workshop utility expense paid on behalf of employer branch',
  },
  {
    id: 'dl-4',
    date: '2025-01-27',
    type: 'OWNER_CORPORATE',
    sales: 0,
    deposit: 0,
    expenses: 217.0,
    deduction: 217.0,
    short: 0,
    voucherRef: 'OOR-20721115',
    note: 'Ooredoo business workshop line (#20721115) legal notice & penalties deducted from worker salary',
  },
];

export const FORENSIC_7_DEDUCTIONS: ForensicDeductionItem[] = [
  {
    id: 'ded-1',
    itemNumber: 1,
    label: {
      bn: 'মাসিক বেআইনি বেতন কর্তন (৫০ × ১২)',
      en: 'Monthly Arbitrary Wage Deduction (50 × 12)',
      ar: 'اقتطاع شهري غير قانوني (50 × 12 شهراً)',
    },
    classification: {
      bn: 'কোনো লিখিত সম্মতি বা তদন্ত ছাড়া প্রতি মাসে ৫০ রিয়াল কর্তন',
      en: 'Deducted 50 OMR monthly for 12 months without written notice or investigation',
      ar: 'خصم 50 ر.ع شهرياً لمدة 12 شهراً دون إخطار كتابي أو تحقيق',
    },
    amountOMR: 600.0,
    statutoryRef: 'RD 53/2023 Art. 63–68',
  },
  {
    id: 'ded-2',
    itemNumber: 2,
    label: {
      bn: 'কোভিড-১৯ কোয়ারেন্টাইন ও টিকিট জরিমানা',
      en: 'Forced COVID Quarantine & Ticket Deduction',
      ar: 'خصم تكاليف الحجر الصحي وتذكرة كورونا',
    },
    classification: {
      bn: 'শ্রমিক নিজে টিকিট বহন করলেও ৬০০ রিয়াল ঋণ হিসেবে চাপানো হয়',
      en: 'Quarantine & flight return charged to worker despite personal payment',
      ar: 'تحميل العامل نفقات الحجر والسفر رغم تحملها شخصياً',
    },
    amountOMR: 600.0,
    statutoryRef: 'RD 53/2023 Art. 54, 63–68',
  },
  {
    id: 'ded-3',
    itemNumber: 3,
    label: {
      bn: 'অন্য শ্রমিকের ঋণ (শাহজাহান ও হাফেজ)',
      en: 'Third-Party Worker Loans Injected (Shajahan & Hafez)',
      ar: 'إدراج سلفيات عمال آخرين (شاهجهان 300 + حافظ 100)',
    },
    classification: {
      bn: 'শাহজাহানের ৩০০ রিয়াল ও হাফেজের ১০০ রিয়াল মারুফের লেজারে ঢুকিয়ে দেওয়া হয়',
      en: 'Shajahan (300 OMR) + Hafez (100 OMR) loans debited into MARUF LOAN A/C',
      ar: 'دس سلفة شاهجهان (300 ر.ع) وحافظ (100 ر.ع) في حساب معروف',
    },
    amountOMR: 400.0,
    statutoryRef: 'MARUF LOAN A/C · Art. 63–66',
  },
  {
    id: 'ded-4',
    itemNumber: 4,
    label: {
      bn: 'কোম্পানির অরিডু ইন্টারনেট বিল কর্তন',
      en: 'Company Ooredoo Business Line (#20721115)',
      ar: 'خصم فواتير خط أوريدو التجاري للورشة',
    },
    classification: {
      bn: 'ওয়ার্কশপের ইন্টারনেট লাইনের বকেয়া ও জরিমানা শ্রমিকের বেতন থেকে কাটা',
      en: 'Commercial workshop internet line registered in worker ID & deducted from pay',
      ar: 'تحميل العامل فواتير وغرامات خط الإنترنت التجاري الخاص بالورشة',
    },
    amountOMR: 220.0,
    statutoryRef: 'Ooredoo Legal Notice · Art. 54',
  },
  {
    id: 'ded-5',
    itemNumber: 5,
    label: {
      bn: 'কাস্টমার বকেয়া শ্রমিকের ওপর চাপানো',
      en: 'Customer Default Passed to Worker',
      ar: 'تحميل العامل ديون العملاء المتأخرة',
    },
    classification: {
      bn: 'কোম্পানির ডেলিভারি দেরির কারণে বকেয়া টাকা বেতন থেকে কাটা',
      en: 'Customer balance dispute caused by company dispatch delay deducted from pay',
      ar: 'خصم مديونية عميل ناجمة عن تأخر تسليم المصنع',
    },
    amountOMR: 100.0,
    statutoryRef: 'RD 53/2023 Art. 63–68',
  },
  {
    id: 'ded-6',
    itemNumber: 6,
    label: {
      bn: 'মেডিকেল ছুটির ৩ দিনের বেতন কর্তন (২৭/০১/২০২৬)',
      en: 'Certified Sick Leave Cut (3 Days · 27/01/2026)',
      ar: 'خصم 3 أيام إجازة مرضية موثقة (27/01/2026)',
    },
    classification: {
      bn: 'ডাক্তারের সনদ থাকা সত্ত্বেও ৩ দিনের ২৫ রিয়াল বেআইনিভাবে কাটা হয়',
      en: 'Deducted 25 OMR despite doctor-certified medical leave slip',
      ar: 'خصم 25 ر.ع رغم وجود شهادة طبية معتمدة',
    },
    amountOMR: 25.0,
    statutoryRef: 'RD 53/2023 Art. 82',
  },
  {
    id: 'ded-7',
    itemNumber: 7,
    label: {
      bn: 'ভুয়া "ওয়ার্ক ট্যাক্স" কর্তন',
      en: 'Arbitrary "Worker Tax" Ledger Cut',
      ar: 'خصم وهمي تحت مسمى "ضريبة عامل"',
    },
    classification: {
      bn: 'কোনো সরকারি অনুমোদন ছাড়া ২.৭০০ রিয়াল কর্তন',
      en: 'Unlawful 2.700 OMR levy with zero statutory authority',
      ar: 'اقتطاع 2.700 ر.ع بدون أي سند نظامي',
    },
    amountOMR: 2.7,
    statutoryRef: 'RD 53/2023 Art. 63',
  },
];

export const SUB_LEDGER_CONTAMINATION_ROWS: SubLedgerContaminationRow[] = [
  {
    date: '13-03-2021',
    voucher: 'Dnt:5',
    narrative: 'BANK MUSCAT NAZAR TICKET / SALARY / ETC MARUF',
    narrativeBn: 'ব্যাংক মাস্কাট ও নাজার নিয়মিত বেতন/টিকিট এন্ট্রি',
    creditOMR: 509.3,
  },
  {
    date: '11-12-2021',
    voucher: 'Pmt:2080',
    narrative: 'SHAJAHAN ADVANCE (Third-party loan injected into Maruf account)',
    narrativeBn: 'শাহজাহানের অগ্রিম ঋণ (৩০০ রিয়াল) অন্যায়ভাবে মারুফের অ্যাকাউন্টে ডেবিট!',
    debitOMR: 300.0,
    highlight: 'tampered',
  },
  {
    date: '20-12-2021',
    voucher: 'Pmt:2110',
    narrative: 'HAFEZ LOAN (Third-party loan injected into Maruf account)',
    narrativeBn: 'হাফেজের ঋণ (১০০ রিয়াল) অন্যায়ভাবে মারুফের অ্যাকাউন্টে ডেবিট!',
    debitOMR: 100.0,
    highlight: 'tampered',
  },
  {
    date: '02-01-2022',
    voucher: 'Rct:4608',
    narrative: 'Cash / SHAJAHAN 250. BALANCE adjustment',
    narrativeBn: 'শাহজাহানের নগদ সমন্বয় এন্ট্রি',
    creditOMR: 50.0,
  },
  {
    date: '06-07-2024',
    voucher: 'Final Stmt',
    narrative: 'Closing Sub-Ledger Balance: Worker held CREDIT (+21.800 OMR), ZERO shortage',
    narrativeBn: 'চূড়ান্ত ব্যালেন্স: মারুফের কোনো দেনা ছিল না—উল্টো +২১.৮০০ রিয়াল ক্রেডিট পাওনা ছিল!',
    creditOMR: 21.8,
    highlight: 'credit',
  },
];

export const FORENSIC_TIMELINE_MILESTONES: ForensicTimelineMilestone[] = [
  {
    id: 'tl-2015',
    date: '2015-09-08',
    actor: 'worker',
    badge: 'MOL Form Verified · CR 1834525',
    title: {
      bn: 'চাকরিতে প্রকৃত যোগদান ও ১১ বছরের নিরবচ্ছিন্ন সেবা শুরু',
      en: 'Official Joining Date (MOL Portal Form) — Start of 11-Year Tenure',
      ar: 'تاريخ الالتحاق الفعلي المسجل باستمارة وزارة العمل وبداية 11 عاماً من الخدمة',
    },
    detail: {
      bn: 'শ্রম মন্ত্রণালয়ের সরকারি ওয়ার্কার ডেটা ফর্ম (যাচাই কোড 0c600712) অনুযায়ী ০৮/০৯/২০১৫ তারিখে যোগদান। পরবর্তীতে বারকা ও মাবিলাহ ব্রাঞ্চে মাসিক ৫৩,০০০ রিয়াল সেলস ম্যানেজার হিসেবে কাজ।',
      en: 'MOL electronic portal record (verification 0c600712) confirms joining on 2015/09/08 under Al Yarmook Modern Trading LLC, progressing to Barka branch management (peak 53,000 OMR/mo sales).',
      ar: 'تثبت استمارة بيانات عامل الرسمية الالتحاق في 2015/09/08 لدى اليرموك الحديثة للتجارة وإدارة مبيعات فرع بركاء.',
    },
    aiPrompt: 'Analyze how joining date 2015-09-08 (MOL form verification 0c600712) establishes 11-year continuous service for EOSB under RD 53/2023 Art. 61 and exposes role mismatch (Loader/Waiter vs Branch Manager) under Art. 53.',
  },
  {
    id: 'tl-2021',
    date: '2021-12-11',
    actor: 'employer',
    badge: 'MARUF LOAN A/C · Pmt:2080 / 2110',
    title: {
      bn: 'সাব-লেজারে অন্য শ্রমিকের ৪০০ রিয়াল ঋণ জালিয়াতি ও কোভিড কর্তন',
      en: 'Sub-Ledger Contamination (+400 OMR Shajahan & Hafez Loans) & COVID Cuts',
      ar: 'إدخال سلفيات عمال آخرين (400 ر.ع) وخصومات كورونا في حساب معروف',
    },
    detail: {
      bn: '১১/১২/২০২১ (Pmt:2080) ও ২০/১২/২০২১ (Pmt:2110) তারিখে শাহজাহান ও হাফেজের ঋণ মারুফের খাতায় ঢোকানো হয়। তা সত্ত্বেও ০৬/০৭/২০২৪ তারিখে ব্যালেন্স +২১.৮০০ রিয়াল ক্রেডিট ছিল।',
      en: 'Shajahan (300 OMR) and Hafez (100 OMR) advances were injected into MARUF LOAN A/C, alongside 600 OMR quarantine deductions—yet final balance on 06/07/2024 stood at +21.800 OMR Credit.',
      ar: 'تم إدراج سلف شاهجهان (300 ر.ع) وحافظ (100 ر.ع) وخصم 600 ر.ع للحجر، ومع ذلك أغلق الكشف بتاريخ 06/07/2024 برصيد دائن +21.800 ر.ع للعامل.',
    },
    aiPrompt: 'Audit the MARUF LOAN A/C sub-ledger contamination (11-12-2021 Pmt:2080 Shajahan 300 OMR, 20-12-2021 Pmt:2110 Hafez 100 OMR, and 06-07-2024 +21.800 Credit balance) under Oman Labour Law RD 53/2023 Articles 63-68.',
  },
  {
    id: 'tl-2026-jan',
    date: '2026-01-29',
    actor: 'employer',
    badge: 'WPS Slashed · 250 -> 80 + 77.300 OMR',
    title: {
      bn: 'মেডিকেল ছুটি (২৭/০১) সত্ত্বেও বেতন ২৫০ থেকে কমিয়ে ৮০ রিয়াল WPS প্রদান',
      en: 'January 2026 Wage Slash (250 -> 80 OMR WPS) & Sick Leave Deduction',
      ar: 'تخفيض تحويل WPS من 250 إلى 80 ر.ع وخصم 3 أيام إجازة مرضية معتمدة',
    },
    detail: {
      bn: 'ডাক্তারের মেডিকেল সার্টিফিকেট (২৭/০১/২০২৬) থাকা সত্ত্বেও ২৫ রিয়াল কাটা হয় এবং ২৯/০১/২০২৬ তারিখে ২৫০ রিয়ালের বদলে মাত্র ৮০ রিয়াল ব্যাংক ট্রান্সফার করা হয় (মোট প্রাপ্তি ১৫৭.৩০০ রিয়াল)।',
      en: '92.700 OMR illegally deducted from 250 OMR baseline (leaving 80 OMR Bank Muscat WPS on 29/01/2026 + 77.300 OMR cash on 02/02/2026), violating Art. 82 certified sick leave & Art. 68 cap.',
      ar: 'اقتطاع 92.700 ر.ع من أصل 250 ر.ع (تحويل 80 ر.ع فقط في 29/01/2026 و77.300 ر.ع نقداً) بالمخالفة للمادتين 68 و82.',
    },
    aiPrompt: 'Reconstruct the January/February 2026 wage slip (250 OMR WPS baseline minus 50 shortage, 25 medical cut on 27/01/2026, 15 medical advance, 2.700 worker tax = 157.300 OMR net) against RD 53/2023 Articles 63-68 and 82.',
  },
  {
    id: 'tl-2026-mar',
    date: '2026-03-15',
    actor: 'ministry',
    badge: 'MOL REF2603150080 (15 Days Prior)',
    title: {
      bn: 'শ্রম মন্ত্রণালয়ে অফিশিয়াল অভিযোগ দায়ের (মালিকের হুরুপ তারিখের ১৫ দিন আগে)',
      en: 'Official MOL Labour Complaint Filed (REF2603150080)',
      ar: 'تقييد الشكوى العمالية الرسمية بوزارة العمل (REF2603150080)',
    },
    detail: {
      bn: '১৫ মার্চ ২০২৬ তারিখে আনুষ্ঠানিক অভিযোগ দায়ের। এর ১৫ দিন পরের তারিখ (৩০/০৩/২০২৬) দেখিয়ে মালিকপক্ষ পরে মিথ্যা হুরুপ অভিযোগ করে।',
      en: 'Formal MOL dispute lodged 15 days BEFORE employer’s later fabricated desertion date of 30/03/2026 — triggering retaliation protection under Art. 12(3).',
      ar: 'تُثبت الشكوى المؤرخة 15/03/2026 أسبقية النزاع بـ 15 يوماً على تاريخ الهروب المزعوم (30/03/2026)، مما يُفعّل حماية المادة 12(3).',
    },
    aiPrompt: 'Draft an Arabic and Bangla legal argument proving complaint priority: REF2603150080 (2026-03-15) preceded alleged desertion (2026-03-30) by 15 days under RD 53/2023 Article 12(3).',
  },
  {
    id: 'tl-2026-jun-rej',
    date: '2026-06-15',
    actor: 'ministry',
    badge: 'DCA-20260615063 REJECTED',
    title: {
      bn: 'মালিকপক্ষের প্রথম হুরুপ আবেদন শ্রম মন্ত্রণালয় কর্তৃক প্রত্যাখ্যান (Rejected)',
      en: 'Employer First Huroob Filing REJECTED by Ministry of Labour',
      ar: 'رفض وزارة العمل لبلاغ ترك العمل الأول (DCA-20260615063 Rejected)',
    },
    detail: {
      bn: 'বিদ্যমান শ্রম বিরোধ থাকার কারণে ১৫ জুন ২০২৬ তারিখে কোম্পানি প্রথম হুরুপ (DCA-20260615063) দিলে মন্ত্রণালয় তা বাতিল/রিজেক্ট করে।',
      en: 'MOL rejected DCA-20260615063 on 15/06/2026 due to the active labour dispute, proving prior administrative notice of employer bad faith.',
      ar: 'رفضت الوزارة البلاغ الأول لوجود نزاع عمالي قائم، مما يثبت سوء نية صاحب العمل.',
    },
    aiPrompt: 'Explain the evidentiary impact of MOL rejecting the employer’s first Huroob filing DCA-20260615063 on 2026-06-15 before court hearing.',
  },
  {
    id: 'tl-2026-jun-court',
    date: '2026-06-29',
    actor: 'court',
    badge: 'Al Seeb Labour 2533/1401/2026 (CTR-2601-3344)',
    title: {
      bn: 'আল সিব প্রাথমিক আদালতে শ্রম মামলা (2533/1401/2026) — শ্রমিক সশরীরে উপস্থিত',
      en: 'Al Seeb Primary Court Labour Hearing (2533/1401/2026 · Ref CTR-2601-3344)',
      ar: 'قيد ونظر الدعوى العمالية بالمحكمة الابتدائية بالسيب (2533/1401/2026)',
    },
    detail: {
      bn: 'আল সিব প্রাথমিক আদালতে মূল শ্রম মামলা (2533/1401/2026) চলাকালীন শ্রমিক ওমানে সশরীরে উপস্থিত ছিলেন। দ্রষ্টব্য: বারকা সিভিল মামলা (1005/1215/2026 — বাশার আল রাশিদি) সম্পূর্ণ পৃথক ডকেট।',
      en: 'Worker personally attended Al Seeb Primary Court Labour proceedings (2533/1401/2026) inside Oman, refuting desertion. (Barka Civil 1005/1215/2026 is a strictly separate reference docket).',
      ar: 'مثول العامل أمام الدائرة العمالية بالمحكمة الابتدائية بالسيب (2533/1401/2026) ينفي مزاعم التغيب (مع عزل قضية بركاء المدنية 1005/1215/2026 تماماً).',
    },
    aiPrompt: 'Prepare courtroom arguments linking personal attendance at Al Seeb Primary Court Labour Case (2533/1401/2026; earlier CTR-2601-3344) and MOL Case REF2607290085 to dismiss Huroob DCA-20260802114, keeping Barka Civil 1005/1215/2026 strictly separated.',
  },
  {
    id: 'tl-2026-aug',
    date: '2026-08-02',
    actor: 'employer',
    badge: 'DCA-20260802114 · Grievance REFXG 20261009001',
    title: {
      bn: 'মামলা চলাকালীন দ্বিতীয় হুরুপ (DCA-20260802114) ও ১৪৮ রিয়াল টিকেট — পাল্টা আপিল',
      en: 'Second Retaliatory Huroob (DCA-20260802114) + Sanad Grievance Filed',
      ar: 'إعادة قيد بلاغ هروب كيدي (DCA-20260802114) وتقديم تظلم REFXG 20261009001',
    },
    detail: {
      bn: '০২/০৮/২০২৬-এ দ্বিতীয়বার হুরুপ দিয়ে ১৪৮ রিয়ালের নির্বাসন টিকেট জমা দেয় মালিক (স্ট্যাটাস ০৯/০৮/২০২৬)। শ্রমিক পাল্টা অফিশিয়াল আপিল (REFXG 20261009001) দায়ের করেছেন।',
      en: 'Despite active court case and second complaint REF2607290085, employer filed DCA-20260802114 (with 148 OMR ticket). Worker lodged formal grievance REFXG 20261009001.',
      ar: 'أعاد الكفيل قيد البلاغ وأودع 148 ر.ع لتذكرة إبعاد لإسقاط المطالبات، وتقدم العامل بالتظلم الرسمي REFXG 20261009001.',
    },
    aiPrompt: 'Draft a formal judicial prayer seeking cancellation of Huroob DCA-20260802114 (status 2026-08-09) in support of Grievance REFXG 20261009001, passport A16392355 return, and NOC transfer.',
  },
];

export const STATUTORY_VIOLATIONS_5: StatutoryViolationCard[] = [
  {
    id: 'vio-1',
    article: 'MOL / Human Rights · Passport A16392355',
    severity: 'critical',
    title: {
      bn: '১. মূল পাসপোর্ট বেআইনিভাবে আটকে রাখা (A16392355)',
      en: '1. Unlawful Retention of Original Passport (A16392355)',
      ar: '1. احتجاز جواز السفر الأصلي (رقم A16392355) دون سند قانوني',
    },
    summary: {
      bn: 'দক্ষতা ও চলাচলের স্বাধীনতা হরণ করে ১১ বছর ধরে মূল পাসপোর্ট মালিকের কাছে আটকে রাখা হয়েছে, যা ওমানের আইনে দণ্ডনীয় অপরাধ।',
      en: 'Original passport valid through 2034/10/07 retained unlawfully by employer to prevent mobility and force waiver of dues.',
      ar: 'الاحتفاظ بجواز السفر الأصلي الساري حتى 2034/10/07 للضغط على العامل وإكراهه على التنازل عن مستحقاته.',
    },
    officialNote: {
      bn: 'প্রতিকার: আদালতের আদেশে তাৎক্ষণিক ফেরত ও মানবাধিকার কমিশনে নথিভুক্তি।',
      en: 'Remedy: Seek immediate judicial handover order alongside OHRC (80077444) documentation.',
      ar: 'المطلب: إلزام المدعى عليها بتسليم الجواز الأصلي فوراً دون قيد أو شرط.',
    },
  },
  {
    id: 'vio-2',
    article: 'RD 53/2023 Art. 61 (EOSB) & Art. 53',
    severity: 'critical',
    title: {
      bn: '২. গ্র্যাচুইটি ফাঁকি: ২৫০ রিয়াল WPS বনাম ৬০ রিয়ালের ভুয়া চুক্তি',
      en: '2. EOSB Gratuity Suppression: 250 OMR WPS vs Sham 60 OMR Contract',
      ar: '2. التحايل على مكافأة نهاية الخدمة (أجر فعلي 250 ر.ع مقابل عقد صوري 60 ر.ع)',
    },
    summary: {
      bn: 'ব্যাংক মাস্কাট WPS-এ ২৫০ রিয়াল বেতন প্রমাণিত হলেও সরকারি ফর্ম #3791415-এ ৬০ রিয়াল এবং "লোডার" পেশা দেখিয়ে ধারা ৬১-এর গ্র্যাচুইটি আত্মসাতের চেষ্টা।',
      en: 'Official MOL form #3791415 declares 60 OMR Loader wage while Bank Muscat WPS proves 250 OMR real wage across 11 years since 2015-09-08.',
      ar: 'تسجيل عقد صوري بـ 60 ر.ع ومهنة عامل شحن للتهرب من مكافأة 11 سنة على الأجر الحقيقي المثبت (250 ر.ع).',
    },
    officialNote: {
      bn: 'আইনি ভিত্তি: রাজকীয় ডিক্রি ৫৩/২০২৩ ধারা ৬১ (অন্তত ১ মাসের মূল বেতন প্রতি বছর)।',
      en: 'Official Text: Article 61 mandates >= 1 basic wage per service year (verified WPS wage applies).',
      ar: 'السند الرسمي: المادة 61 من قانون العمل 53/2023 (لا تقل عن أجر أساسي عن كل سنة خدمة).',
    },
  },
  {
    id: 'vio-3',
    article: 'RD 53/2023 Art. 63–68 (25% Cap)',
    severity: 'high',
    title: {
      bn: '৩. তদন্ত ছাড়াই ৭৩% পর্যন্ত অবৈধ বেতন কর্তন (ধারা ৬৩–৬৮)',
      en: '3. Arbitrary Deductions up to 73% Without Investigation (Art. 63–68)',
      ar: '3. اقتطاعات تعسفية تصل إلى 73% دون تحقيق أو إخطار (المواد 63–68)',
    },
    summary: {
      bn: 'লিখিত নোটিশ ও তদন্ত ছাড়াই ২৫০ রিয়ালের জায়গায় ৮০ রিয়াল প্রদান এবং কোভিড, অরিডু ও অন্যের ঋণ বাবদ ১,৯৪৭.৭০০ রিয়াল কর্তন।',
      en: 'Confiscated 1,947.700 OMR total (monthly 50 OMR, COVID 600, Ooredoo 220, Shajahan/Hafez 400) without investigation or written notice.',
      ar: 'اقتطاع 1,947.700 ر.ع شاملة حجر كورونا وأوريدو وسلفيات الغير بالمخالفة لإجراءات التحقيق وحد الـ 25% بالمادة 68.',
    },
    officialNote: {
      bn: 'ধারা ৬৮-এর ২৫% সীমা কেবল প্রমাণিত ইচ্ছাকৃত ক্ষতির ক্ষেত্রে প্রযোজ্য—বাণিজ্যিক লোকসানে নয়।',
      en: 'Art. 68 25% cap applies ONLY after investigation, written notice & defence for intentional loss/damage.',
      ar: 'حد الـ 25% في المادة 68 مقصور على الفقد/الإتلاف المتعمد الثابت بعد التحقيق والدفاع.',
    },
  },
  {
    id: 'vio-4',
    article: 'RD 53/2023 Art. 12(3)',
    severity: 'critical',
    title: {
      bn: '৪. অভিযোগের কারণে প্রতিশোধমূলক হুরুপ (DCA-20260802114)',
      en: '4. Retaliatory Absconding Report After MOL Filing (Art. 12(3))',
      ar: '4. بلاغ ترك العمل الانتقامي بعد تقييد الشكوى (المادة 12/3)',
    },
    summary: {
      bn: '১৫/০৩/২০২৬-এ অভিযোগ করার পর এবং ২৯/০৬/২০২৬-এ আদালতে হাজির থাকার পরও ০২/০৮/২০২৬ তারিখে হুরুপ দিয়ে ১৪৮ রিয়াল নির্বাসন টিকেট দেওয়া হয়।',
      en: 'Filed Huroob on 02/08/2026 claiming desertion on 30/03/2026, despite prior complaint REF2603150080 (15/03/2026) and prior rejected Huroob DCA-20260615063.',
      ar: 'تقديم بلاغ هروب بعد قيد الشكوى REF2603150080 ورفض البلاغ الأول ومثول العامل أمام محكمة بركاء.',
    },
    officialNote: {
      bn: 'ধারা ১২(৩) অনুযায়ী ন্যায্য অভিযোগ করার পর মালিকের প্রতিশোধমূলক পদক্ষেপ অবৈধ।',
      en: 'Art. 12(3) protects workers against adverse retaliation for submitting genuine complaints or lawsuits.',
      ar: 'المادة 12(3) تحظر الإجراءات الانتقامية ضد العامل بسبب تقديم شكوى أو دعوى غير كيدية.',
    },
  },
  {
    id: 'vio-5',
    article: 'RD 53/2023 Art. 82 & Leave Entitlements',
    severity: 'medium',
    title: {
      bn: '৫. অনুমোদিত মেডিকেল ছুটি (ধারা ৮২) ও ১১ বছরের বাৎসরিক ছুটি অনাদায়ী',
      en: '5. Certified Sick Leave Cut (Art. 82) & 11-Year Annual Leave Withholding',
      ar: '5. خصم الإجازة المرضية الموثقة (المادة 82) وحجب بدل الإجازات السنوية',
    },
    summary: {
      bn: '২৭/০১/২০২৬ তারিখের ডাক্তার সনদে ২৫ রিয়াল কাটা হয়েছে এবং ১১ বছরে ৩৩০ দিনের বাৎসরিক ছুটির টাকা দেওয়া হয়নি।',
      en: '25 OMR deducted for certified medical leave on 27/01/2026 (Art. 82) plus 11 years (330 days) of unpaid annual leave dues.',
      ar: 'اقتطاع 25 ر.ع عن إجازة مرضية معتمدة بتاريخ 27/01/2026 وحجب بدل الإجازات السنوية عن 11 سنة.',
    },
    officialNote: {
      bn: 'নতুন শ্রম আইনে অসুস্থতা ছুটির বিধান ধারা ৬৬ নয়, বরং ধারা ৮২-তে অবস্থিত।',
      en: 'Verify certified sick leave directly under Article 82 of Royal Decree 53/2023.',
      ar: 'الإجازة المرضية الموثقة تخضع للمادة 82 من المرسوم السلطاني 53/2023.',
    },
  },
];

export const STRATEGIC_LETTERS: StrategicLetterItem[] = [
  {
    id: 'track1',
    title: {
      bn: 'ট্র্যাক ১: আনুষ্ঠানিক আপস ও বেতন সমন্বয়ের লিখিত আবেদন',
      en: 'Track 1: Formal Legal Appeal & Salary Regularisation Proposal',
      ar: 'المسار الأول: خطاب الالتماس الرسمي وتصحيح الأوضاع المالية',
    },
    subtitle: {
      bn: 'মামলা ও হিসাব মীমাংসার শান্তিপূর্ণ প্রস্তাব (০২/০২/২০২৬)',
      en: 'Dated 02/02/2026 · Addressed to Board of Directors',
      ar: 'بتاريخ 02/02/2026 · موجه إلى مجلس إدارة شركة اليرموك',
    },
    date: '02/02/2026',
    summaryBn:
      'এই চিঠিতে শান্তিপূর্ণভাবে ০৬/০৭/২০২৪ তারিখের +২১.৮০০ রিয়াল ক্রেডিট ব্যালেন্স, কাস্টমার দেনা সংক্রান্ত ডেলিভারি বিলম্ব এবং পরিবারের (স্ত্রী ও ৪ কন্যাসন্তান) ভরণপোষণের মানবিক ও আইনি দিক তুলে ধরা হয়েছে।',
    bodyEn: `Subject: Formal Appeal Concerning Unlawful Salary Reductions & Submission of Work Regularisation Terms
Date: 02/02/2026
To: The Board of Directors, Al Yarmook Modern Trading LLC, Barka, Sultanate of Oman

Respected Management,
I, Habibur Rahman Abdul Barak ("Maruf"), Civil ID 103352388, respectfully lodge this formal appeal regarding my continuous 11 years of service since 2015/09/08:
1. Statutory Protection on Deductions: Under Oman Labour Law (Royal Decree 53/2023, Articles 63–68), salary deductions cannot be imposed arbitrarily without written notice, investigation, and lawful grounds.
2. Customer Defaults: The 100 OMR customer balance issue resulted from factory dispatch delay, not personal negligence.
3. Sub-Ledger Statement (MARUF LOAN A/C): My account cleared on 06/07/2024 with a verified credit balance of +21.800 OMR in my favour, prior to Master Password changes and third-party entries.

I support my wife and four daughters solely on this lawful income and seek an amicable, transparent resolution of my wages and service rights.

Yours faithfully,
Habibur Rahman Abdul Barak (Maruf)
Civil ID: 103352388 | Permit: 10706994`,
    bodyAr: `الموضوع: التماس رسمي بشأن تخفيض الأجر والاقتطاعات غير النظامية وتسوية الوضع الوظيفي
التاريخ: 02/02/2026
إلى: الفاضل رئيس وأعضاء مجلس إدارة شركة اليرموك الحديثة للتجارة ش.م.م — بركاء، سلطنة عُمان

تحية طيبة وبعد،،
مقدمه الموظف / حبيب الرحمن عبد البارك (معروف)، الرقم المدني: 103352388، العامل لدى شركتكم الموقرة منذ 08/09/2015 لأكثر من أحد عشر عاماً متصلة:
1. ضوابط الاقتطاع من الأجر: عملاً بالمواد (63–68) من قانون العمل الصادر بالمرسوم السلطاني رقم 53/2023، لا يجوز خصم مبالغ من الأجر الشهري دون إخطار كتابي وتحقيق وسند قانوني.
2. ذمم العملاء: إن التأخير المنسوب لأحد العملاء بمبلغ 100 ر.ع نتج عن تأخر التسليم من المصنع وليس تقصيراً شخصياً.
3. كشف الحساب الفرعي (MARUF LOAN A/C): يثبت كشف النظام الصادر بتاريخ 06/07/2024 أن حسابي كان دائناً لصالحي بمبلغ (+21.800 ر.ع)، قبل إدخال سلفيات أطراف أخرى وتغيير كلمة مرور النظام.

وحيث إنني أعول أسرة مكونة من زوجة وأربع بنات من هذا الدخل الحلال، ألتمس تسوية عادلة وودية تصرف بموجبها أجوري الفعلية وتُصان حقوقي النظامية.

وتفضلوا بقبول فائق الاحترام،،
حبيب الرحمن عبد البارك (معروف)
الرقم المدني: 103352388`,
  },
  {
    id: 'track2',
    title: {
      bn: 'ট্র্যাক ২: এনওসি (NOC) এবং স্পনসরশিপ ট্রান্সফার রিলিজ আবেদন',
      en: 'Track 2: Request for No Objection Certificate (NOC) & Transfer Release',
      ar: 'المسار الثاني: طلب شهادة عدم ممانعة (NOC) ونقل الكفالة',
    },
    subtitle: {
      bn: 'নতুন নিয়োগকর্তার কাছে ভিসা ট্রান্সফার ও আনুষ্ঠানিক হস্তান্তর প্রস্তাব (১০/০২/২০২৬)',
      en: 'Dated 10/02/2026 · Sponsorship Transfer & Transparent Handover',
      ar: 'بتاريخ 10/02/2026 · طلب التنازل ونقل الخدمات مع التسليم الكامل',
    },
    date: '10/02/2026',
    summaryBn:
      '১১ বছরের সেবা ও ৫ বারের বেশি চুক্তি নবায়নের পর সম্পূর্ণ ব্রাঞ্চ চাবি, হিসাব ও ইনভেন্টরি স্বচ্ছভাবে হস্তান্তর করে নতুন কোম্পানিতে নিঃশর্ত ভিসা ট্রান্সফার (NOC / Tanazul) ও মূল পাসপোর্ট ফেরতের আবেদন।',
    bodyEn: `Subject: Formal Request for No Objection Certificate (NOC), Passport Return & Sponsorship Transfer Release
Date: 10/02/2026
To: HR & Legal Affairs, Al Yarmook Modern Trading LLC, Sultanate of Oman

Respected Management,
Having completed eleven (11) continuous years of service since 2015/09/08, I formally request an official No Objection Certificate (NOC / Tanazul) and release to transfer my work residency to a new employer in the Sultanate of Oman, together with immediate handover of my original Passport (No. A16392355) and settlement of statutory dues under Royal Decree No. 53/2023.

I am fully prepared to execute a transparent, documented handover of all branch keys, ledgers, and inventory records in the presence of authorized company representatives.

Yours faithfully,
Habibur Rahman Abdul Barak (Maruf)
Civil ID: 103352388 | Passport: A16392355`,
    bodyAr: `الموضوع: طلب شهادة عدم ممانعة (NOC / تنازل) ونقل الخدمات واستلام جواز السفر الأصلي
التاريخ: 10/02/2026
إلى: دائرة الموارد البشرية والشؤون القانونية — شركة اليرموك الحديثة للتجارة ش.م.م

تحية طيبة وبعد،،
بعد إتمام أكثر من أحد عشر (11) عاماً من الخدمة المتواصلة لدى منشأتكم منذ 08/09/2015، أتقدم بطلبي هذا للموافقة على منحي شهادة عدم ممانعة (تنازل / نقل كفالة) للانتقال إلى صاحب عمل جديد داخل سلطنة عُمان وفق أحكام قانون العمل العماني (المرسوم السلطاني 53/2023)، مع تسليمي جواز سفري الأصلي رقم (A16392355) وتصفية مستحقاتي القانونية.

وأؤكد استعدادي التام لإتمام محضر تسليم رسمي وشفاف لكافة مفاتيح الفرع وسجلات العهدة أمام ممثلي الشركة المعتمدين.

وتفضلوا بقبول فائق الاحترام،،
حبيب الرحمن عبد البارك (معروف)
الرقم المدني: 103352388`,
  },
];
