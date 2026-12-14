import { Language } from '../types/legal';

export interface TabExplainedText {
  tabId: string;
  title: Record<Language, string>;
  howItWorks: Record<Language, string>;
  caseBenefit: Record<Language, string>;
  futureAction: Record<Language, string>;
}

export const TAB_EXPLAINERS: Record<string, TabExplainedText> = {
  'mol-memo': {
    tabId: 'mol-memo',
    title: {
      ar: 'صحيفة وزارة العمل الرسمية (المشروعية والمرسوم ٥٣/٢٠٢٣)',
      en: 'MOL Formal Memorandum (Legality & Royal Decree 53/2023)',
      bn: 'শ্রম মন্ত্রণালয়ের অফিশিয়াল মেমোরেন্ডাম (আইনি বৈধতা মোড)',
    },
    howItWorks: {
      ar: 'تعرض هذه الصفحة المذكرة القانونية الرسمية المنسقة بخطوط الأميري والقاهرة، مع زر علوي لإخفاء المبالغ المتنازع عليها والاقتصار على المشروعية القانونية أمام باحث وزارة العمل.',
      en: 'Displays the formal Arabic legal memorandum formatted for Oman MOL settlement officers, with a toggle to hide contested OMR amounts and focus purely on statutory legality.',
      bn: 'এই পাতাটি ওমান শ্রম মন্ত্রণালয়ের কর্মকর্তার জন্য অফিশিয়াল আরবি মেমোরেন্ডাম দেখায়। উপরের বাটনে ক্লিক করে টাকার অঙ্ক লুকিয়ে শুধু আইনি বৈধতা মোড চালু রাখা যায়।',
    },
    caseBenefit: {
      ar: 'تثبت أسبقية الشكوى (REF2603150080) وتبطل بلاغ الهروب الكيدي والعقد الصوري (٦٠ ر.ع) دون تعطيل المراجعة الإدارية بخلافات مالية.',
      en: 'Proves complaint priority (REF2603150080) and invalidates the retaliatory Huroob and sham 60 OMR contract without stalling administrative cancellation over amount disputes.',
      bn: 'অভিযোগের অগ্রাধিকার (REF2603150080) প্রমাণ করে এবং টাকার অঙ্কের বিতর্ক এড়িয়ে দ্রুত মিথ্যা হুরুপ ও ৬০ রিয়ালের ভুয়া চুক্তি বাতিলে সাহায্য করে।',
    },
    futureAction: {
      ar: 'المستقبل: اطبع هذه الصحيفة ملونة وأرفقها بطلب التظلم (REFXG 20261009001) في جلسة التسوية القادمة لرفع بلاغ الهروب ونقل الكفالة.',
      en: 'Future Action: Print this sheet in color and attach it to Grievance REFXG 20261009001 at the upcoming MOL settlement hearing to cancel Huroob and unlock visa transfer.',
      bn: 'ভবিষ্যৎ করণীয়: পরবর্তী শুনানিতে এটি কালার প্রিন্ট করে তজল্লুম (REFXG 20261009001)-এর সাথে জমা দিয়ে হুরুপ বাতিল ও NOC ট্রান্সফার নিশ্চিত করুন।',
    },
  },
  memo: {
    tabId: 'memo',
    title: {
      ar: 'المذكرة القضائية الشاملة للمحكمة الابتدائية بالسيب (2533/1401/2026)',
      en: 'Complete Primary Court Legal Brief (Al Seeb Case 2533/1401/2026)',
      bn: 'আল সিব প্রাথমিক আদালতের পূর্ণাঙ্গ আইনি আবেদনপত্র (2533/1401/2026)',
    },
    howItWorks: {
      ar: 'تدمج المرافعة الكاملة بالوقائع الزمنية، والأجور المصرفية (WPS)، وتفاصيل إدارة فرع بركاء، مع تفنيد العجز المصطنع بالربط مع نصوص القانون العماني.',
      en: 'Combines the full factual chronology, Bank Muscat WPS proof, Barka branch sales leadership, and legal rebuttal of the fabricated shortage in one structured court filing.',
      bn: 'এখানে ২০১৫ থেকে ২০২৬ পর্যন্ত পূর্ণ ঘটনা, ব্যাংক মাস্কাট WPS বেতনের প্রমাণ, ব্রাঞ্চ পরিচালনার তথ্য ও মিথ্যা শর্টেজ খণ্ডনের বিস্তারিত যুক্তি সাজানো আছে।',
    },
    caseBenefit: {
      ar: 'تمنح فضيلة القاضي صورة كاملة عن ١١ عاماً من الخدمة وتكشف تناقض عقد النادل/العامل مع إدارة مبيعات تصل إلى ٥٣,٠٠٠ ر.ع شهرياً.',
      en: 'Gives the Judge complete visibility into 11 years of continuous service and exposes the contradiction between the "Waiter/Loader" permit and 53,000 OMR/month branch leadership.',
      bn: 'বিচারকের সামনে ১১ বছরের নিরবচ্ছিন্ন চাকরি এবং "ওয়েটার/লোডার" ভিসার বিপরীতে মাসে ৫৩,০০০ রিয়াল সেলস ম্যানেজারের বাস্তব ভূমিকা প্রমাণ করে।',
    },
    futureAction: {
      ar: 'المستقبل: قدّم ٣ نسخ مطبوعة من هذه المذكرة في جلسة محكمة بركاء للمطالبة بكامل مستحقات نهاية الخدمة (١١ سنة) وبراءة الذمة ونقل الكفالة.',
      en: 'Future Action: Submit 3 printed sets at the Barka Primary Court hearing to pursue full 11-year EOSB gratuity, debt clearance, passport return, and unconditional NOC.',
      bn: 'ভবিষ্যৎ করণীয়: বারকা আদালতের শুনানিতে এর ৩ কপি জমা দিয়ে ১১ বছরের গ্র্যাচুইটি, দায়মুক্তি, পাসপোর্ট ফেরত ও নিঃশর্ত NOC দাবি করুন।',
    },
  },
  evidence: {
    tabId: 'evidence',
    title: {
      ar: 'حافظة الأدلة والمستندات ورموز QR لأرشيف جوجل درايف',
      en: 'Evidence Vault, Digital Facsimiles & 2018–2026 Drive QR Archive',
      bn: 'প্রমাণপত্র, ডিজিটাল কপি ও গুগল ড্রাইভ QR ভল্ট',
    },
    howItWorks: {
      ar: 'تحتوي على نسخ رقمية منظمة للمستندات الأساسية (كشف MARUF LOAN A/C، بطاقات الإقامة، فاتورة أوريدو، كشف WPS) مع رموز QR سحابية من ٢٠١٨ إلى ٢٠٢٦.',
      en: 'Organizes digital facsimiles of core exhibits (MARUF LOAN A/C sub-ledger, 5 Resident Cards, Ooredoo notice, WPS) alongside scannable 2018–2026 Google Drive QR archives.',
      bn: 'এখানে মূল প্রমাণপত্রগুলোর (MARUF LOAN A/C, ৫টি রেসিডেন্ট কার্ড, অরিডু নোটিশ, WPS) ডিজিটাল কপি ও ২০১৮–২০২৬ সালের গুগল ড্রাইভ QR কোড একত্র করা আছে।',
    },
    caseBenefit: {
      ar: 'تثبت بالأرقام أن رصيدك كان دائناً (+21.80 OMR) في ٠٦/٠٧/٢٠٢٤ قبل التلاعب بكلمة السر وإدخال سلفيات الآخرين.',
      en: 'Proves mathematically that your MARUF LOAN A/C held a +21.80 OMR Credit balance on 06/07/2024 prior to Master Password tampering and third-party loan injections.',
      bn: 'গাণিতিকভাবে প্রমাণ করে ০৬/০٧/২০২৪ তারিখে আপনার অ্যাকাউন্টে +২১.৮০ রিয়াল জমা ছিল—পাসওয়ার্ড বদলে অন্যের লোন ঢুকিয়ে ভুয়া শর্টেজ দেখানো হয়েছে।',
    },
    futureAction: {
      ar: 'المستقبل: احتفظ بنسخة احتياطية من ملفات الدرايف في جهازين واطبع ورقة QR لكي يفحص القاضي فواتير المبيعات وإيداعات البنك الأصلية فوراً.',
      en: 'Future Action: Keep offline mirrors of all Google Drive folders and hand the QR sheet to the Judge so original deposit slips and invoices can be verified instantly.',
      bn: 'ভবিষ্যৎ করণীয়: ড্রাইভের সব ফাইল অফলাইনে ব্যাকআপ রাখুন এবং প্রিন্ট করা QR পাতা বিচারককে দিন যাতে মূল ব্যাংক স্লিপ ও ইনভয়েস যাচাই করতে পারেন।',
    },
  },
  rebuttal: {
    tabId: 'rebuttal',
    title: {
      ar: 'تفنيد بلاغ الهروب الكيدي والتسلسل الزمني',
      en: 'Malicious Huroob Rebuttal & Chronological Timeline',
      bn: 'প্রতিশোধমূলক হুরুপ (DCA-20260802114) খণ্ডন ও টাইমলাইন',
    },
    howItWorks: {
      ar: 'ترتب الأحداث زمنياً لكشف التناقض بين شكواك في ١٥/٠٣/٢٠٢٦، والبلاغ الأول المرفوض DCA-20260615063، والبلاغ الكيدي الثاني في ٠٢/٠٨/٢٠٢٦.',
      en: 'Maps every date chronologically to prove your 15/03/2026 complaint preceded the alleged 30/03/2026 desertion by 15 days and highlights the previously Rejected Huroob.',
      bn: 'তারিখ অনুযায়ী প্রমাণ করে আপনার ১৫/০৩/২০২৬ তারিখের অভিযোগের ১৫ দিন পর ৩০/০৩/২০২৬-কে মিথ্যা পলাতক তারিখ দেখানো হয়েছে এবং আগের হুরুপ Rejected হয়েছিল।',
    },
    caseBenefit: {
      ar: 'تهدم حجة التغيب عن العمل وتُظهر أن تذكرة الترحيل (148 OMR) وبلاغ الهروب استُخدما للضغط عليك لتتنازل عن حقوقك.',
      en: 'Destroys the employer’s absconding claim and exposes the 148 OMR deportation ticket and second filing as coercive retaliation to waive your 11-year dues.',
      bn: 'পলাতক থাকার মিথ্যা অভিযোগ ধ্বংস করে এবং প্রমাণ করে ১৪৮ রিয়ালের টিকেট ও দ্বিতীয় হুরুপ আপনার ১১ বছরের পাওনা নষ্ট করার ষড়যন্ত্র।',
    },
    futureAction: {
      ar: 'المستقبل: استخدم زر "تظلم الهروب" (Sanad Grievance) لمتابعة إلغاء البلاغ وحماية وضعك القانوني من الترحيل حتى صدور الحكم ونقل الكفالة.',
      en: 'Future Action: Use the Sanad Grievance modal draft to finalize cancellation of DCA-20260802114, shielding your residency from deportation until final judgment and NOC transfer.',
      bn: 'ভবিষ্যৎ করণীয়: সানাদ তজল্লুম ড্রাফট ব্যবহার করে DCA-20260802114 হুরুপ বাতিল নিশ্চিত করুন যাতে কোনো নির্বাসন ঝুঁকি না থাকে ও NOC পথ খোলে।',
    },
  },
  checklist: {
    tabId: 'checklist',
    title: {
      ar: 'قائمة المحكمة الابتدائية ببركاء (١٦ مستنداً × ٣ نسخ)',
      en: 'Barka Court Filing Checklist (16 Items × 3 Physical Sets)',
      bn: 'বারকা আদালতের ১৬-দফা নথি চেকলিস্ট (প্রতিটির ৩ সেট)',
    },
    howItWorks: {
      ar: 'تتيح لك تأشير جاهزية كل مستند (١٦ بنداً) وتحفظ اختياراتك تلقائياً في المتصفح وتنعكس مباشرة في ملف PDF ونسخة HTML القابلة للتنزيل.',
      en: 'Lets you track readiness across all 16 mandatory court documents in 3 sets (Judge, Employer, Self), auto-saving progress to localStorage and syncing with PDF/HTML exports.',
      bn: 'বিচারক, কোম্পানি ও নিজের জন্য ১৬টি জরুরি নথির ৩ সেট প্রস্তুতি এখানে টিক দিয়ে ট্র্যাক করতে পারবেন, যা অটো-সেভ হয়ে PDF ও HTML ফাইলেও যুক্ত হয়।',
    },
    caseBenefit: {
      ar: 'تضمن عدم نسيان أي دليل جوهري في يوم الجلسة مثل التقرير الطبي ٢٧/٠١/٢٠٢٦ أو إشعار أوريدو أو كشوفات بنك مسقط.',
      en: 'Prevents leaving critical evidence behind on hearing day—including the 27/01/2026 sick leave slip, Ooredoo notice, and Bank Muscat WPS statements.',
      bn: 'শুনানির দিন ২৭/০১/২০২৬ মেডিকেল স্লিপ, অরিডু নোটিশ বা ব্যাংক স্টেটমেন্টের মতো গুরুত্বপূর্ণ কাগজ ভুলে যাওয়ার ঝুঁকি সম্পূর্ণ দূর করে।',
    },
    futureAction: {
      ar: 'المستقبل: أكمل علامات الصح على جميع البنود الـ ١٦ ورتّب ٣ ملفات بلاستيكية مفهرسة قبل موعد الجلسة القادمة بيومين على الأقل.',
      en: 'Future Action: Check off all 16 items and bind 3 indexed physical folders at least 48 hours before your next scheduled hearing at Barka Primary Court.',
      bn: 'ভবিষ্যৎ করণীয়: শুনানির অন্তত ২ দিন আগে ১৬টি নথির সব কটিতে টিক সম্পন্ন করে ৩টি আলাদা ফোল্ডারে (বিচারক/মালিক/নিজ) গুছিয়ে নিন।',
    },
  },
  financial: {
    tabId: 'financial',
    title: {
      ar: 'جدول المستحقات المالية وتدقيق الخصومات غير القانونية',
      en: 'Financial Claims Audit & Illegal Deduction Calculator',
      bn: '১১ বছরের গ্র্যাচুইটি ও অবৈধ বেতন কাটিং অডিট',
    },
    howItWorks: {
      ar: 'يحسب مكافأة نهاية الخدمة عن ١١ سنة على الراتب الحقيقي (٢٥٠ ر.ع) وفق المادة (٦١) ويقارنها بالعقد الصوري، مع كشف استقطاعات ٧٣٪ المخالفة لحد ٢٥٪.',
      en: 'Calculates 11-year End-of-Service Gratuity under Article 61 on your 250 OMR actual WPS wage versus the 60 OMR sham contract, and audits deductions exceeding the 25% statutory cap.',
      bn: 'ধারা ৬১ অনুযায়ী ২৫০ রিয়াল আসল বেতনে ১১ বছরের গ্র্যাচুইটি হিসাব করে এবং ২৫% আইনি সীমা লঙ্ঘন করে ৭৩% পর্যন্ত বেতন কাটিংয়ের পূর্ণ অডিট দেখায়।',
    },
    caseBenefit: {
      ar: 'يمنحك أرقاماً دقيقة ومسنودة بمواد القانون لاسترداد خصم الحجر (600 OMR)، وأوريدو (217 OMR)، والخصم الشهري (50 OMR)، ومكافأة الخدمة.',
      en: 'Arms you with legally backed OMR figures to reclaim quarantine cuts (600 OMR), Ooredoo line deductions (217 OMR), recurring 50 OMR cuts, and full 11-year EOSB.',
      bn: 'কোয়ারেন্টাইন (৬০০ রিয়াল), অরিডু (২১৭ রিয়াল), মাসিক ৫০ রিয়াল কাটিং ও ১১ বছরের গ্র্যাচুইটি আদায়ের জন্য কোর্টে ও আপস-আলোচনায় সুনির্দিষ্ট অঙ্ক দেয়।',
    },
    futureAction: {
      ar: 'المستقبل: استخدم إجمالي هذه المستحقات كورقة ضغط قانونية في المفاوضات أو أمام المحكمة لتأمين التسوية المالية الكاملة + نقل الكفالة (NOC).',
      en: 'Future Action: Use this audited statutory total as decisive legal leverage in court or settlement talks to secure full payout plus unconditional sponsorship transfer (NOC).',
      bn: 'ভবিষ্যৎ করণীয়: কোর্টের বিচার বা কোম্পানির সাথে সমঝোতায় এই পূর্ণ পাওনা অঙ্ককে চাপ হিসেবে ব্যবহার করে ন্যায্য অর্থ ও নিঃশর্ত NOC আদায় করুন।',
    },
  },
  defense: {
    tabId: 'defense',
    title: {
      ar: 'مساعد المرافعة الشفهية أمام سعادة القاضي (عربي / بنغالي)',
      en: 'Courtroom Spoken Defense Script (Arabic + Phonetics + Bangla)',
      bn: 'আদালতে মৌখিক বক্তব্য ও আরবি উচ্চারণ অনুশীলন গাইড',
    },
    howItWorks: {
      ar: 'يقدم العبارات القانونية الحاسمة بالنص العربي الدقيق، والنطق الصوتي المكتوب بالحروف اللاتينية، والترجمة البنغالية، مع زر نسخ فوري لكل عبارة.',
      en: 'Provides the exact high-impact Arabic sentences to address the Judge, paired with clear transliteration, Bangla meaning, and instant courtroom tactical tips.',
      bn: 'বিচারকের সামনে বলার জন্য আরবি বাক্য, বাংলা অর্থ ও ইংরেজি উচ্চারণ (Phonetic) পাশাপাশি দেওয়া আছে যাতে সহজেই অনুশীলন করতে পারেন।',
    },
    caseBenefit: {
      ar: 'يمكنك من الرد بوضوح وثبات خلال دقيقتين دون ارتباك أمام القاضي حول راتب الـ ٢٥٠ ر.ع وبلاغ الهروب الكيدي وحجز الجواز.',
      en: 'Enables you to deliver a calm, confident 2-minute oral statement to the Judge on your 250 OMR WPS wage, retaliatory Huroob, and passport retention.',
      bn: 'আরবি ভাষার ভীতি দূর করে মাত্র ২ মিনিটে বিচারকের কাছে আপনার ২৫০ রিয়াল বেতন, মিথ্যা হুরুপ ও পাসপোর্ট আটকে রাখার মূল সত্য তুলে ধরতে সাহায্য করে।',
    },
    futureAction: {
      ar: 'المستقبل: تدرّب على قراءة العبارات الـ ٥ بصوت واضح قبل كل جلسة، واحمل نسخة مطبوعة منها في جيبك أثناء الوقوف أمام المنصة.',
      en: 'Future Action: Practice reading all 5 core Arabic phrases aloud before every session and keep a printed pocket copy ready at the courtroom podium.',
      bn: 'ভবিষ্যৎ করণীয়: শুনানির আগে ৫টি মূল আরবি বাক্য বারবার অনুশীলন করুন এবং আদালতে দাঁড়ানোর সময় পকেটে প্রিন্ট কপি সাথে রাখুন।',
    },
  },
  'master-prompt': {
    tabId: 'master-prompt',
    title: {
      ar: 'محرك البرومبت الشامل وخطة العمل المستقبلية الموحدة',
      en: 'Master Prompt Engine (Full Legal Brief & Future Action Blueprint)',
      bn: 'ফুল মাস্টার প্রম্পট ও সমন্বিত ভবিষ্যৎ ব্লুপ্রিন্ট',
    },
    howItWorks: {
      ar: 'يجمع كل بيانات الدعوى والمواد القانونية والروابط السحابية وخارطة الطريق المستقبلية في ٣ صيغ جاهزة للنسخ أو التنزيل بصيغة TXT و HTML.',
      en: 'Compiles every verified filing, Royal Decree 53/2023 article, Drive link, checklist state, custom notes, and 3-phase future roadmap into copyable TXT and HTML formats.',
      bn: 'মামলার সব নম্বর, আইন, ড্রাইভ লিংক, চেকলিস্ট, কাস্টম নোট ও ৩-ধাপের ভবিষ্যৎ রোডম্যাপকে ৩টি মোডে একত্র করে কপি, TXT বা HTML ডাউনলোডের সুবিধা দেয়।',
    },
    caseBenefit: {
      ar: 'يتيح لك مشاركة ملفك القانوني كاملاً بدقة ١٠٠٪ مع أي محامٍ عماني أو مترجم قانوني أو أداة ذكاء اصطناعي خلال ثوانٍ.',
      en: 'Lets you share a 100% accurate, complete case brief with an Omani lawyer, legal typist, or translation assistant in seconds without missing a single reference number.',
      bn: 'যেকোনো ওমানি আইনজীবী, টাইপিস্ট বা অনুবাদকের কাছে কয়েক সেকেন্ডেই আপনার মামলার ১০০% নির্ভুল সারসংক্ষেপ পৌঁছে দিতে পারবেন।',
    },
    futureAction: {
      ar: 'المستقبل: نزّل ملف Prompt HTML وأضف أي تطورات جديدة في نافذة النسخ الاحتياطي والملاحظات ليتحدث البرومبت تلقائياً بعد كل جلسة.',
      en: 'Future Action: Add new hearing updates in Backup & Notes so the Master Prompt updates dynamically, and export a fresh Prompt HTML snapshot after each court date.',
      bn: 'ভবিষ্যৎ করণীয়: প্রতিটি শুনানির পর নতুন তথ্য "ব্যাকআপ ও নোট" অপশনে যোগ করলে মাস্টার প্রম্পট আপডেট হয়ে যাবে—নতুন HTML কপি সংরক্ষণ করে রাখুন।',
    },
  },
  'bangla-hub': {
    tabId: 'bangla-hub',
    title: {
      ar: 'مركز الدليل الشامل والبحث القانوني وخارطة المستقبل (بنغالي / متعدد اللغات)',
      en: 'All Features, Legal Research & 3-Phase Future Options Hub',
      bn: 'সব ফিচার, ওমান শ্রম আইন রিসার্চ ও ৩-ধাপ ভবিষ্যৎ পরিকল্পনা হাব',
    },
    howItWorks: {
      ar: 'يشرح بالتفصيل آلية عمل كل زر في التطبيق، مع جدول بحث قانوني قابل للفلترة وخارطة طريق مستقبلية من ٣ مراحل لحماية الإقامة ونقل الكفالة وبناء الاستقلال المهني.',
      en: 'Explains every single app feature in detail, provides a searchable/filterable Omani labour law research matrix, and maps out a 3-phase future career & visa roadmap.',
      bn: 'এই কেন্দ্রে অ্যাপের প্রতিটি বাটন কীভাবে কাজ করে, ওমান শ্রম আইনের কোন ধারায় কী সুবিধা পাবেন এবং হুরুপ বাতিল থেকে নতুন চাকরি/স্বাধীন আয়ের ৩ ধাপের গাইড রয়েছে।',
    },
    caseBenefit: {
      ar: 'يربط الأدلة القانونية مباشرة بمستقبلك العملي: إلغاء الهروب الفوري أولاً، ثم التفاوض على نقل الكفالة (NOC)، ثم الانتقال لمشروعك أو وظيفتك الإدارية الجديدة.',
      en: 'Connects your legal evidence directly to real-life protection: stopping deportation first, leveraging EOSB for NOC transfer second, and transitioning to stable career independence third.',
      bn: 'আপনার আইনি প্রমাণগুলোকে বাস্তব সুরক্ষার সাথে যুক্ত করে: প্রথমে নির্বাসন ঠেকানো, দ্বিতীয়ত গ্র্যাচুইটির চাপে NOC আদায় এবং তৃতীয়ত স্বাধীন ও নিরাপদ কর্মজীবন গড়া।',
    },
    futureAction: {
      ar: 'المستقبل: استخدم أزرار الإطلاق السريع هنا للتنقل بين الأدوات وتنزيل نسخة الويب المستقلة HTML للرجوع إليها في أي وقت دون إنترنت.',
      en: 'Future Action: Use the quick-launch cards to jump into each legal tool, copy the full explained roadmap text, or download the offline HTML dossier for court day.',
      bn: 'ভবিষ্যৎ করণীয়: এখানকার কুইক-লঞ্চ বাটন দিয়ে প্রয়োজনীয় টুলে যান, সম্পূর্ণ গাইড কপি করুন এবং অফলাইন HTML ফাইলটি ফোনে সংরক্ষণ করুন।',
    },
  },
  'ocr-lab': {
    tabId: 'ocr-lab',
    title: {
      ar: 'مختبر قص المستندات و OCR والذكاء الاصطناعي متعدد المحركات',
      en: 'Image Crop Studio, OCR & Separated Multi-AI Lab',
      bn: 'ছবি ক্রপ স্টুডিও, OCR এবং আলাদা AI এজেন্ট ল্যাব',
    },
    howItWorks: {
      ar: 'ارفع أي صورة مستند، قص الجزء المطلوب مع تحسين التباين، واحصل على نتائج منفصلة لكل محرك (Gemini و Groq و DeepSeek و OpenAI) مع إرفاق الصورة المقصوصة بالأدلة.',
      en: 'Upload any document image, drag to crop specific tables or seals, boost OCR contrast, generate SHA-256, and compare separated results from Gemini, Groq, DeepSeek, and OpenAI.',
      bn: 'যেকোনো দলিল বা ছবি আপলোড করে প্রয়োজনীয় অংশ ক্রপ করুন, OCR কন্ট্রাস্ট বাড়িয়ে টেক্সট বের করুন এবং Gemini, Groq, DeepSeek ও OpenAI-এর আলাদা রেজাল্ট দেখুন।',
    },
    caseBenefit: {
      ar: 'يحوّل لقطات بوابة وزارة العمل وإيصالات البنك إلى أدلة رقمية موثقة بالبصمة ونص OCR جاهز للبحث وعريضة المحكمة.',
      en: 'Turns raw portal photos (like your MOL Worker Data Form) into cropped, SHA-256-hashed evidence with verbatim Arabic/English OCR text.',
      bn: 'আপনার আপলোড করা শ্রম মন্ত্রণালয়ের ফর্মসহ সব ছবিকে SHA-256 হ্যাশ ও নির্ভুল OCR টেক্সটে রূপান্তর করে সরাসরি প্রমাণ তালিকায় যুক্ত করে।',
    },
    futureAction: {
      ar: 'المستقبل: بعد قص كل مستند واستخراج نصه، احفظه في مصفوفة الأدلة ثم أرسل النتائج إلى البحث وعريضة المحكمة النهائية.',
      en: 'Future Action: Crop each document, save OCR text to your Evidence Matrix, and send verified extractions straight into Legal Research & your Court Petition.',
      bn: 'ভবিষ্যৎ করণীয়: প্রতিটি ডকুমেন্ট ক্রপ করে প্রমাণ ভল্টে সেভ করুন এবং ফলাফল সরাসরি আইনি গবেষণা ও কোর্ট পিটিশনে পাঠিয়ে দিন।',
    },
  },
  'petition-research': {
    tabId: 'petition-research',
    title: {
      ar: 'البحث القانوني المعتمد وصياغة عريضة المحكمة النهائية',
      en: 'Verified Legal Research & Final Court Petition Builder',
      bn: 'ওমান শ্রম আইন গবেষণা ও চূড়ান্ত আদালত পিটিশন বিল্ডার',
    },
    howItWorks: {
      ar: 'يجمع أبحاث المرسوم السلطاني 53/2023 ونتائج مسح المستندات لتوليد عريضة دعوى ختامية قابلة للتعديل والتنزيل بصيغة HTML والطباعة.',
      en: 'Synthesizes Royal Decree 53/2023 research and your edited evidence matrix into a formal, editable Barka Primary Court Petition ready to copy, refine with AI, or download as HTML.',
      bn: 'রাজকীয় ডিক্রি ৫৩/২০২৩-এর সঠিক ধারা ও আপনার প্রমাণগুলোর সমন্বয়ে বারকা আদালতের চূড়ান্ত পিটিশন তৈরি, সম্পাদনা ও HTML প্রিন্ট করার সুবিধা দেয়।',
    },
    caseBenefit: {
      ar: 'يضمن خلو العريضة النهائية من الأخطاء النظامية (تأكيد المواد 12(3) و53 و61 و63–68 و82) ودمج كل مستند جديد تلقائياً.',
      en: 'Prevents statutory citation errors (Art. 12(3), 53, 61, 63–68, 82) and dynamically embeds newly scanned MOL records like Joining Date 2015/09/08.',
      bn: 'ভুল ধারা পরিহার করে সঠিক আইন এবং ২০১৫/০৯/০৮ তারিখে যোগদানের মতো নতুন স্ক্যান করা প্রমাণ স্বয়ংক্রিয়ভাবে চূড়ান্ত পিটিশনে যুক্ত করে।',
    },
    futureAction: {
      ar: 'المستقبل: حدّث الطلبات الختامية واضغط "إعادة التوليد من الأدلة الحالية" قبل كل جلسة، ثم نزّل العريضة بصيغة HTML للطباعة.',
      en: 'Future Action: Rebuild the petition from your updated evidence before each hearing, refine Arabic phrasing if needed, and download the standalone A4 HTML petition.',
      bn: 'ভবিষ্যৎ করণীয়: শুনানির আগে "বর্তমান প্রমাণ থেকে পুনর্গঠন" চাপুন, প্রয়োজনে দাবি সম্পাদনা করুন এবং A4 HTML পিটিশন ডাউনলোড করুন।',
    },
  },
  'control-studio': {
    tabId: 'control-studio',
    title: {
      ar: 'لوحة التحكم المخصصة وإعدادات القوائم والذكاء الاصطناعي',
      en: 'Custom Control System, Module Settings & AI Configuration',
      bn: 'কাস্টম কন্ট্রোল সিস্টেম, মেনু ও AI সেটিংস প্যানেল',
    },
    howItWorks: {
      ar: 'يتيح إظهار أو إخفاء أي وحدة من شريط القوائم، وإزالة العناصر الافتراضية غير المطلوبة، وتعديل بيانات أطراف الدعوى وإعدادات محركات AI.',
      en: 'Lets you toggle any menu module on/off, remove unwanted default banners, edit party metadata live, and configure models for Gemini, Groq, DeepSeek, and OpenAI.',
      bn: 'মেনুর যেকোনো মডিউল চালু বা বন্ধ করুন, অপ্রয়োজনীয় সিস্টেম অংশ লুকিয়ে নিজের মতো কাস্টম ভিউ বানান এবং AI মডেল সেটআপ করুন।',
    },
    caseBenefit: {
      ar: 'يمنحك سيطرة كاملة على شكل التطبيق وبيانات القضية بحيث يظهر فقط ما تحتاجه أمام الباحث أو المحكمة.',
      en: 'Gives you total custom control over workspace modules and case metadata so your screen stays focused only on the tools you actively need.',
      bn: 'আদালত বা মন্ত্রণালয়ে দেখানোর সময় অপ্রয়োজনীয় অংশ সরিয়ে শুধুমাত্র প্রয়োজনীয় টুলগুলো সামনে রাখার পূর্ণ নিয়ন্ত্রণ দেয়।',
    },
    futureAction: {
      ar: 'المستقبل: اختر ملف الإعداد المناسب أو بدّل بيانات القضية ثم احفظ نسخة احتياطية كاملة بصيغة JSON.',
      en: 'Future Action: Customize your visible modules, verify AI provider readiness, and save a full JSON backup to preserve your personalized setup.',
      bn: 'ভবিষ্যৎ করণীয়: নিজের পছন্দমতো মডিউল ও তথ্য সাজিয়ে নিন এবং সেটিংস সুরক্ষিত রাখতে JSON ব্যাকআপ ডাউনলোড করুন।',
    },
  },
  'voice-chat': {
    tabId: 'voice-chat',
    title: {
      ar: 'المحادثة الصوتية الحية ومحاكي جلسة المحكمة (AI)',
      en: 'Live AI Voices Conversation & Courtroom Simulator',
      bn: 'লাইভ AI ভয়েস কথোপকথন ও আদালত শুনানি সিমুলেটর',
    },
    howItWorks: {
      ar: 'تحدث عبر الميكروفون بالبنغالية أو العربية أو الإنجليزية مع المستشار القانوني أو محاكي قاضي بركاء أو المترجم الفوري، واستمع للرد الصوتي المباشر مع نص الحوار الكامل.',
      en: 'Speak via microphone in Bangla, Arabic, or English with the Legal Advisor, Barka Court Judge Simulator, or Voice Interpreter, and hear natural spoken replies with full transcripts.',
      bn: 'মাইক্রোফোনে বাংলা, আরবি বা ইংরেজিতে কথা বলুন—AI আইন উপদেষ্টা, বারকা আদালতের বিচারক সিমুলেটর বা ভয়েস দোভাষী সরাসরি কণ্ঠে উত্তর দেবে এবং পূর্ণ ট্রান্সক্রিপ্ট সংরক্ষণ করবে।',
    },
    caseBenefit: {
      ar: 'يدرّبك صوتياً على الرد الفوري أمام القاضي ومفتش العمل حول راتب ٢٥٠ ر.ع وبلاغ الهروب الكيدي (DCA-20260802114) وجواز السفر المحتجز.',
      en: 'Trains you aloud for real courtroom questions on your 250 OMR WPS wage, retaliatory Huroob (DCA-20260802114), and retained passport.',
      bn: 'আদালতের শুনানির আগেই কথা বলে অনুশীলন করার ফলে বিচারক বা শ্রম কর্মকর্তার প্রশ্নে আপনি ভয় ছাড়াই নির্ভুল উত্তর দিতে পারবেন।',
    },
    futureAction: {
      ar: 'المستقبل: جرّب وضع المحادثة المستمرة (Hands-Free) قبل الجلسة واحفظ أفضل الردود مباشرة في البحث القانوني أو عريضة المحكمة.',
      en: 'Future Action: Practice in Hands-Free Continuous mode before your hearing and save strong spoken points directly to Legal Research or Court Petition.',
      bn: 'ভবিষ্যৎ করণীয়: শুনানির আগে হ্যান্ডস-ফ্রি মোডে অন্তত ৩ বার অনুশীলন করুন এবং গুরুত্বপূর্ণ পয়েন্ট সরাসরি গবেষণা বা কোর্ট পিটিশনে সেভ করুন।',
    },
  },
  'forensic-suite': {
    tabId: 'forensic-suite',
    title: {
      ar: 'مركز التدقيق الجنائي، الجدول الزمني، دفتر الأستاذ وحاسبة الحقوق',
      en: 'Forensic Timeline Charts, Dual-Ledger CRUD & Statutory Calculator Suite',
      bn: 'ফরেনসিক অডিট, টাইমলাইন চার্ট, ডুয়াল-লেজার ও ক্যালকুলেটর স্যুইট',
    },
    howItWorks: {
      ar: 'يجمع هذا القسم الرسوم البيانية للجدول الزمني والخصومات (1,947.700 ر.ع)، وتتبع دفتر الأستاذ المزدوج (شخصي/شركة)، وكشف حساب MARUF LOAN A/C، وحاسبة المادة 61، وخطابات التسوية ونقل الكفالة.',
      en: 'Combines interactive Recharts deduction/timeline visualizations, Dual-Ledger CRUD (Personal vs Corporate), MARUF LOAN A/C contamination trail, Art. 61 calculator, and Track 1/2 letters in one panel.',
      bn: 'একই জায়গায় ১,৯৪৭.৭০০ রিয়াল কাটিংয়ের চার্ট, সময়ক্রমিক টাইমলাইন, ব্যক্তিগত ও কোম্পানির ডুয়াল-লেজার হিসাব (যোগ/মুছুন/CSV), MARUF LOAN A/C অডিট, ক্ষতিপূরণ ক্যালকুলেটর ও ট্র্যাক ১/২ চিঠি পাওয়া যাবে।',
    },
    caseBenefit: {
      ar: 'يحول الأرقام والوقائع المبعثرة من عام 2015 إلى 2026 إلى أدلة بصرية ومحاسبية جاهزة للإرسال مباشرة إلى مختبر الذكاء الاصطناعي أو عريضة المحكمة.',
      en: 'Turns scattered 2015–2026 receipts and sub-ledger rows into visual analytics and statutory calculations ready to push straight into the AI Lab or Final Court Petition.',
      bn: '২০১৫–২০২৬ সালের সব হিসাব ও তারিখকে চার্ট ও আইনি প্রমাণে রূপান্তর করে সরাসরি AI ল্যাব বা চূড়ান্ত কোর্ট পিটিশনে পাঠানোর সুযোগ দেয়।',
    },
    futureAction: {
      ar: 'المستقبل: سجّل أي إيصالات أو اقتطاعات جديدة في دفتر الأستاذ المزدوج وصدّر الحسابات مباشرة إلى عريضة المحكمة قبل الجلسة.',
      en: 'Future Action: Keep daily sales/deduction slips updated in the Dual-Ledger Tracker, export CSV backups, and insert verified statutory totals into your Court Petition.',
      bn: 'ভবিষ্যৎ করণীয়: নতুন কোনো রসিদ বা কর্তনের হিসাব ডুয়াল-লেজারে সংরক্ষণ করুন এবং হিসাবকৃত বকেয়া সরাসরি চূড়ান্ত পিটিশনে যুক্ত করুন।',
    },
  },
  'company-erp': {
    tabId: 'company-erp',
    title: {
      ar: 'حسابات الشركة والمطابقة الثلاثية (ERP معزول)',
      en: 'Company Accounts & 3-Way Reconciliation ERP (Workspace 2)',
      bn: 'কোম্পানি অ্যাকাউন্টস ও ৩-ওয়ে রিকনসিলিয়েশন ERP (ওয়ার্কস্পেস ২)',
    },
    howItWorks: {
      ar: 'يسجل المبيعات اليومية وإغلاق الصندوق وإيصالات الإيداع البنكي ويطابقها مع دفتر نظر الخطي (مثل مطابقة 6,016.550 ر.ع بصفر عجز).',
      en: 'Tracks Daily Sales, Cash Closing, Bank Muscat/NBO Deposit Slips, and Nazar Handwritten Diary entries with 3-Way Reconciliation, Focus Soft CSV import, and an immutable Audit Log.',
      bn: 'দৈনিক সেলস, ক্যাশ ক্লোজিং, ব্যাংক ডিপোজিট স্লিপ ও নজর ডায়েরির সাথে ৩-মুখী মিল যাচাই (যেমন ৬,০১৬.৫৫০ রিয়াল জমা = ০.০০০ ঘাটতি) এবং Focus Soft CSV ইমপোর্ট সুবিধা।',
    },
    caseBenefit: {
      ar: 'يفصل حسابات الشركة عن المطالبات الشخصية ويثبت عدم وجود أي عجز مالي بالفرع.',
      en: 'Keeps corporate sales/cash logs strictly separate from personal labour claims while mathematically disproving false shortage charges.',
      bn: 'কোম্পানির প্রতিদিনের সেলস ও ব্যাংকের হিসাব আলাদাভাবে সংরক্ষণ করে ভুয়া শর্টেজ অভিযোগ গণিতিকভাবে মিথ্যা প্রমাণ করে।',
    },
    futureAction: {
      ar: 'المستقبل: استورد ملفات Focus Soft CSV أو أدخل إيصالات الإيداع اليومية لحفظها في IndexedDB وتصديرها.',
      en: 'Future Action: Import Focus Soft CSV logs or daily deposit slips into IndexedDB offline storage and export clean backups.',
      bn: 'ভবিষ্যৎ করণীয়: Focus Soft CSV বা ব্যাংক জমা স্লিপ আপলোড করে অফলাইন IndexedDB-তে সংরক্ষণ করুন।',
    },
  },
  'barka-civil': {
    tabId: 'barka-civil',
    title: {
      ar: 'مرجع الدعوى المدنية ببركاء (1005/1215/2026) — معزول تماماً',
      en: 'Isolated Barka Civil Reference Docket (1005/1215/2026)',
      bn: 'পৃথক বারকা সিভিল রেফারেন্স ডকেট (1005/1215/2026)',
    },
    howItWorks: {
      ar: 'يعرض تفاصيل القضية المدنية المرجعية ببركاء (1005/1215/2026 — السائق بشار الراشدي) في نافذة مستقلة مع تنبيه صارم بعدم خلطها بدعوى السيب العمالية (2533/1401/2026).',
      en: 'Displays the separate Barka Primary Court Single Civil claim (1005/1215/2026 — Driver Bashar Al Rashidi) with strict separation guardrails so it never contaminates Al Seeb Labour Court filings.',
      bn: 'ড্রাইভার বাশার আল রাশিদির পৃথক বারকা সিভিল মামলা (1005/1215/2026) আলাদাভাবে সংরক্ষণ করে যাতে এটি মূল আল সিব শ্রম মামলার (2533/1401/2026) সাথে মিশে না যায়।',
    },
    caseBenefit: {
      ar: 'يمنع التداخل القانوني أمام القضاة ويوضح الفارق بين القضية العمالية والمطالبة المدنية الناشئة عن حجز الرواتب.',
      en: 'Prevents fatal docket confusion before judges while documenting how employer wage withholding triggered third-party civil friction.',
      bn: 'আদালতে ভুল নম্বর দেওয়ার ঝুঁকি দূর করে এবং দুই মামলার আইনি সীমানা পরিষ্কার রাখে।',
    },
    futureAction: {
      ar: 'المستقبل: استخدم رقم 2533/1401/2026 حصرياً في عرائض محكمة السيب العمالية.',
      en: 'Future Action: Keep 2533/1401/2026 exclusively for Al Seeb Labour petitions and inspect 1005/1215/2026 only as an external reference.',
      bn: 'ভবিষ্যৎ করণীয়: আল সিব শ্রম আদালতের সব আবেদনে শুধুমাত্র 2533/1401/2026 নম্বর ব্যবহার করুন।',
    },
  },
  'personal-vault': {
    tabId: 'personal-vault',
    title: {
      ar: 'الخزنة الشخصية والدراسية المحمية برمز PIN',
      en: 'PIN-Protected Personal & Study Credentials Vault',
      bn: 'PIN সুরক্ষিত ব্যক্তিগত ও পড়াশোনার সিকিউরিটি ভল্ট',
    },
    howItWorks: {
      ar: 'تحمي أرقام الهوية والحسابات البنكية والبريد الإلكتروني والدراسة والروابط برمز PIN (الافتراضي 2026) مع إخفاء تلقائي لكلمات المرور بعد 15 ثانية.',
      en: 'Requires a 4–6 digit PIN before revealing stored IDs, passwords, study portals, phone contacts, and Drive links, with automatic 15-second password re-masking and isolated JSON export.',
      bn: '৪–৬ ডিজিটের PIN ছাড়া কোনো ব্যক্তিগত তথ্য খুলবে না; পাসওয়ার্ড দেখানোর ১৫ সেকেন্ড পর স্বয়ংক্রিয়ভাবে মাস্ক হয়ে যায় এবং আলাদা ব্যাকআপ এক্সপোর্ট করা যায়।',
    },
    caseBenefit: {
      ar: 'يحفظ بياناتك الشخصية والدراسية بأمان تام بمعزل عن ملفات المحكمة وقضايا الشركة.',
      en: 'Keeps sensitive personal logins, phone records, and study credentials securely isolated from shared court printouts and legal case exports.',
      bn: 'আদালতের প্রিন্ট বা ফাইল শেয়ারিং থেকে আপনার ব্যক্তিগত পাসওয়ার্ড ও পড়াশোনার অ্যাকাউন্ট সম্পূর্ণ আলাদা ও নিরাপদ রাখে।',
    },
    futureAction: {
      ar: 'المستقبل: غيّر رمز PIN الافتراضي (2026) وصدّر نسخة خزنة شخصية مستقلة إلى مجلد النسخ الاحتياطي.',
      en: 'Future Action: Customize your PIN from the default 2026 and export isolated Personal Vault JSON backups safely.',
      bn: 'ভবিষ্যৎ করণীয়: ডিফল্ট PIN (2026) পরিবর্তন করে নিন এবং আলাদা Personal Vault JSON ব্যাকআপ সংরক্ষণ করুন।',
    },
  },
};

export interface TrilingualFuturePhase {
  id: string;
  phase: Record<Language, string>;
  timeline: Record<Language, string>;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  steps: Record<Language, string[]>;
}

export const FUTURE_ROADMAP_PHASES: TrilingualFuturePhase[] = [
  {
    id: 'phase-1',
    phase: {
      ar: 'المرحلة ١ — الحماية الفورية',
      en: 'Phase 1 — Immediate Legal Shield',
      bn: 'ধাপ ১ — তাৎক্ষণিক সুরক্ষা (এখনই করণীয়)',
    },
    timeline: {
      ar: 'خلال ٧–١٤ يوماً',
      en: 'Next 7–14 Days',
      bn: 'আগামী ৭–১৪ দিন',
    },
    title: {
      ar: 'إلغاء بلاغ الهروب واسترداد جواز السفر',
      en: 'Cancel Huroob (DCA-20260802114) & Recover Passport',
      bn: 'হুরুপ বাতিল, পাসপোর্ট উদ্ধার ও চাকরি সুরক্ষা',
    },
    summary: {
      ar: 'تأمين الإقامة القانونية ومنع الترحيل القسري باستخدام تظلم سند وأسبقية الشكوى العمالية.',
      en: 'Protect your valid residency against the 148 OMR deportation ticket using Sanad grievance REFXG 20261009001 and prior MOL complaint proof.',
      bn: 'প্রাথমিক লক্ষ্য হলো আপনার বৈধ রেসিডেন্ট স্ট্যাটাস রক্ষা করা, যাতে কোম্পানি ১৪৮ রিয়ালের টিকেট ব্যবহার করে জোরপূর্বক দেশে পাঠাতে না পারে।',
    },
    steps: {
      ar: [
        'تقديم طلب تظلم سند (REFXG 20261009001) مرفقاً بإشعار الشكوى (REF2603150080) وسجلات محكمة بركاء (1005/1215/2026).',
        'استخدام وضع "المشروعية فقط" في صحيفة وزارة العمل لإثبات بطلان عقد الـ ٦٠ ريالاً والعجز الوهمي.',
        'توثيق احتجاز الجواز الأصلي لدى اللجنة العمانية لحقوق الإنسان (80077444) وقسم العمل بسفارة بنجلاديش (+968 2460 3328).',
      ],
      en: [
        'Submit & follow up Sanad Grievance REFXG 20261009001 with prior complaint REF2603150080 and Court Case 1005/1215/2026.',
        'Present the MOL Legality-Only Memorandum in settlement meetings to prove the sham 60 OMR contract & Master Password tampering.',
        'Keep illegal passport retention officially logged with Oman Human Rights Commission (80077444) & Bangladesh Embassy (+968 2460 3328).',
      ],
      bn: [
        'সানাদ সেন্টারের আরবি ড্রাফট ব্যবহার করে REFXG 20261009001 আপিল ও কোর্ট সমন (1005/1215/2026) দিয়ে হুরুপ (DCA-20260802114) বাতিল নিশ্চিত করা।',
        'শ্রম মন্ত্রণালয়ের শুনানিতে "المشروعية والمرسوم فقط" মোডের প্রিন্ট কপি জমা দিয়ে ৬০ রিয়ালের চুক্তি ও শর্টেজ ভুয়া প্রমাণ করা।',
        'বাংলাদেশ দূতাবাস (+968 2460 3328) ও ওমান মানবাধিকার কমিশনে (80077444) পাসপোর্ট আটকের বিষয়টি নথিভুক্ত রাখা।',
      ],
    },
  },
  {
    id: 'phase-2',
    phase: {
      ar: 'المرحلة ٢ — التسوية القضائية',
      en: 'Phase 2 — Court Leverage & NOC Transfer',
      bn: 'ধাপ ২ — কৌশলগত দরকষাকষি (আদালত ও সমঝোতা)',
    },
    timeline: {
      ar: 'أثناء جلسات محكمة بركاء',
      en: 'During Barka Court Hearings',
      bn: 'আদালতের শুনানি চলাকালীন',
    },
    title: {
      ar: 'تحصيل مستحقات ١١ سنة وضمان نقل الكفالة (NOC)',
      en: 'Leverage 11-Year EOSB for Settlement & Unconditional NOC',
      bn: '১১ বছরের পাওনাকে লিভারেজ করে NOC / ভিসা ট্রান্সফার',
    },
    summary: {
      ar: 'تحويل قوة الأدلة المالية (WPS و MARUF LOAN A/C) إلى اتفاق قانوني يضمن حقوقك المالية وحرية الانتقال لصاحب عمل جديد.',
      en: 'Turn audited WPS salary records and MARUF LOAN A/C proof into decisive leverage for fair financial payout and unconditional Tanazul (NOC).',
      bn: 'আপনার ১১ বছরের গ্র্যাচুইটি ও বকেয়া বেতনের আইনি চাপ কোম্পানিকে ন্যায্য সমঝোতা ও রিলিজ (NOC) দিতে বাধ্য করবে।',
    },
    steps: {
      ar: [
        'عدم التوقيع على أي تنازل أو ورقة إلغاء إقامة أو إقرار مالي دون استلام الحقوق أو اتفاق رسمي موثق.',
        'تقديم ٣ ملفات متطابقة من قائمة الـ ١٦ مستنداً مع كشوف بنك مسقط وحساب (MARUF LOAN A/C).',
        'اشتراط استلام الجواز الأصلي والموافقة على نقل الكفالة (تنازل / NOC) ضمن أي تسوية ودية أو حكم قضائي.',
      ],
      en: [
        'Never sign any blank discharge, visa cancellation, or settlement waiver without verified payout or court-recorded agreement.',
        'Present 3 identical bound sets of the 16-item checklist including Bank Muscat WPS records and MARUF LOAN A/C credit proof.',
        'Require immediate passport handover and unconditional sponsorship release (Tanazul / NOC) in every court order or settlement.',
      ],
      bn: [
        'পূর্ণ প্রাপ্য বা লিখিত সমঝোতা ছাড়া কোনো সাদা কাগজে বা ক্যান্সেলেশন পেপারে স্বাক্ষর না করা।',
        'আদালতে ১৬-দফা চেকলিস্টের ৩ সেট কপি এবং Bank Muscat WPS ও MARUF LOAN A/C প্রমাণ জমা দেওয়া।',
        'দরকষাকষিতে বকেয়া অর্থ আদায়ের পাশাপাশি অবশ্যই নিঃশর্ত রিলিজ (NOC / Tanazul) ও মূল পাসপোর্ট ফেরত নেওয়া।',
      ],
    },
  },
  {
    id: 'phase-3',
    phase: {
      ar: 'المرحلة ٣ — المستقبل المهني والاستقلال',
      en: 'Phase 3 — Career Growth & Digital Independence',
      bn: 'ধাপ ৩ — ভবিষ্যৎ কর্মজীবন ও স্বাধীন আয়ের পথ',
    },
    timeline: {
      ar: 'بعد التسوية ونقل الكفالة',
      en: 'Post-Transfer & Long-Term',
      bn: 'ট্রান্সফার ও মামলা নিষ্পত্তির পর',
    },
    title: {
      ar: 'العمل الإداري الموثق وبناء المشاريع الرقمية المستقلة',
      en: 'Senior Sales Management Transfer & Independent Digital Income',
      bn: 'অ্যালুমিনিয়াম-গ্লাস সেলস অভিজ্ঞতা ও ডিজিটাল ব্যবসায় রূপান্তর',
    },
    summary: {
      ar: 'استثمار خبرة ٨+ سنوات في إدارة مبيعات تصل إلى ٥٣,٠٠٠ ر.ع/شهر مع بناء مصادر دخل رقمية مستقلة تحمي الأسرة.',
      en: 'Capitalize on 8+ years of branch leadership (up to 53,000 OMR/month sales) with a compliant employer while scaling independent digital services.',
      bn: 'দীর্ঘ ৮+ বছর একটি ব্রাঞ্চ শূন্য থেকে গড়ে তুলে মাসে ৫৩,০০০ রিয়াল সেলস পরিচালনা করার বাস্তব অভিজ্ঞতা ও ডিজিটাল দক্ষতা আপনার সবচেয়ে বড় পুঁজি।',
    },
    steps: {
      ar: [
        'الانتقال إلى منشأة موثوقة بوظيفة مطابقة للواقع (مدير مبيعات / مشرف فرع) وعقد مسجل في وزارة العمل.',
        'تطوير المهارات الرقمية والخدمات التسويقية والإدارية المستقلة (مثل MarufEdge ProMedia) لتنويع دخل الأسرة المكونة من ٦ أفراد.',
        'أرشفة جميع العقود وإيصالات البنوك والمستندات في السحابة الخاصة وملفات النسخ الاحتياطي منذ اليوم الأول.',
      ],
      en: [
        'Transfer sponsorship to a compliant company under your true title (Branch / Sales Supervisor) with a registered MOL contract.',
        'Grow independent digital marketing, documentation, and freelance web skills (such as MarufEdge ProMedia) so family income never depends on one sponsor.',
        'Archive every salary transfer, written contract, and receipt in personal Google Drive & JSON backups from day one.',
      ],
      bn: [
        'ওমানে নতুন ও বিশ্বস্ত প্রতিষ্ঠানে ব্রাঞ্চ ম্যানেজার বা সিনিয়র সেলস এক্সিকিউটিভ পদে সঠিক চুক্তিতে ভিসা ট্রান্সফার (NOC) নেওয়া।',
        'একই সাথে আপনার ডিজিটাল দক্ষতা ও মার্কেটিং/ডকুমেন্টেশন অভিজ্ঞতা কাজে লাগিয়ে স্বাধীন ফ্রিল্যান্স বা ডিজিটাল প্রজেক্ট (যেমন MarufEdge ProMedia) গড়ে তোলা।',
        'সব ব্যাংক লেনদেন, চুক্তিপত্র এবং মাসিক হিসাব শুরু থেকেই নিজের ক্লাউড ড্রাইভ ও JSON ব্যাকআপে নিরাপদ রাখা।',
      ],
    },
  },
];
