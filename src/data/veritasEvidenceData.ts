import { LegalIssueItem, VeritasEvidenceItem } from '../types/legal';

export const VERITAS_DRIVE_FOLDERS = [
  '01_IDENTITY',
  '02_MOL_FILINGS',
  '03_COURT',
  '04_WPS_BANK',
  '05_PAYROLL_DEDUCTIONS',
  '06_EMPLOYMENT_ROLE',
  '07_ACCOUNTING_SALES',
  '08_CUSTOMERS',
  '09_EMPLOYER_COMMUNICATIONS',
  '10_HUROOB_GRIEVANCE',
  '11_MEDICAL',
  '12_LEGAL_RESEARCH',
  '13_REPORTS',
  '99_ORIGINALS_READ_ONLY',
] as const;

export const DEFAULT_VERITAS_EVIDENCE: VeritasEvidenceItem[] = [
  {
    id: 'E-01',
    title: 'Resident Card / Civil ID copy',
    titleAr: 'البطاقة الشخصية / الإقامة (الرقم المدني 103352388)',
    category: 'Identity',
    driveFolder: '01_IDENTITY',
    status: 'UNVERIFIED',
    source: 'Original copy to be supplied',
  },
  {
    id: 'E-02',
    title: 'Passport and visa pages + retention note',
    titleAr: 'جواز السفر وصفحات التأشيرة + مذكرة الاحتجاز',
    category: 'Identity',
    driveFolder: '01_IDENTITY',
    status: 'UNVERIFIED',
    source: 'Original copy to be supplied',
  },
  {
    id: 'E-03',
    title: 'MOL Complaint REF2603150080',
    titleAr: 'شكوى وزارة العمل REF2603150080 (١٥/٠٣/٢٠٢٦)',
    category: 'Ministry Filing',
    driveFolder: '02_MOL_FILINGS',
    status: 'UNVERIFIED',
    source: 'Official complaint receipt',
    date: '2026-03-15',
  },
  {
    id: 'E-04',
    title: 'MOL Complaint REF2607290085',
    titleAr: 'شكوى وزارة العمل REF2607290085 (٢٩/٠٧/٢٠٢٦)',
    category: 'Ministry Filing',
    driveFolder: '02_MOL_FILINGS',
    status: 'UNVERIFIED',
    source: 'Official complaint receipt',
    date: '2026-07-29',
  },
  {
    id: 'E-05',
    title: 'Absconding grievance REFXG 20261009001',
    titleAr: 'تظلم بلاغ ترك العمل REFXG 20261009001',
    category: 'Huroob / Grievance',
    driveFolder: '10_HUROOB_GRIEVANCE',
    status: 'UNVERIFIED',
    source: 'Official grievance confirmation',
  },
  {
    id: 'E-06',
    title: 'Huroob / Desertion report DCA-20260802114',
    titleAr: 'بلاغ ترك العمل DCA-20260802114 (والسابق المرفوض DCA-20260615063)',
    category: 'Huroob / Grievance',
    driveFolder: '10_HUROOB_GRIEVANCE',
    status: 'UNVERIFIED',
    source: 'Official report copy',
    date: '2026-08-02',
  },
  {
    id: 'E-07',
    title: 'Al Seeb Primary Court Labour Case 2533/1401/2026 (CTR-2601-3344)',
    titleAr: 'قيد الدعوى العمالية بالمحكمة الابتدائية بالسيب 2533/1401/2026 (مفصول عن بركاء 1005/1215/2026)',
    category: 'Court',
    driveFolder: '03_COURT',
    status: 'UNVERIFIED',
    source: 'SJC / Al Seeb Labour Circuit registration',
    date: '2026-06-29',
  },
  {
    id: 'E-08',
    title: 'Bank Muscat WPS statements',
    titleAr: 'كشوف WPS من بنك مسقط (٢٠٢٢–٢٠٢٦)',
    category: 'WPS / Wage',
    driveFolder: '04_WPS_BANK',
    status: 'UNVERIFIED',
    source: 'Original bank statements',
  },
  {
    id: 'E-09',
    title: 'Internal wage / loan ledger',
    titleAr: 'كشف الحساب/Loan AC والخصومات (MARUF LOAN A/C)',
    category: 'WPS / Wage',
    driveFolder: '05_PAYROLL_DEDUCTIONS',
    status: 'UNVERIFIED',
    source: 'Original ledger/export',
  },
  {
    id: 'E-10',
    title: 'Daily branch deposit receipts',
    titleAr: 'إيصالات إيداع المبيعات اليومية بالبنك',
    category: 'Accounting',
    driveFolder: '07_ACCOUNTING_SALES',
    status: 'UNVERIFIED',
    source: 'Stamped bank deposit slips',
  },
  {
    id: 'E-11',
    title: 'Role / profession mismatch records',
    titleAr: 'مستندات المسمى الوظيفي ومخالفة المهنة (Waiter / Loader)',
    category: 'Employment',
    driveFolder: '06_EMPLOYMENT_ROLE',
    status: 'UNVERIFIED',
    source: 'Visa, work permit and company records',
  },
  {
    id: 'E-12',
    title: 'Accounting software / sales records',
    titleAr: 'سجلات برنامج الحسابات والمبيعات (250 DR)',
    category: 'Employment',
    driveFolder: '07_ACCOUNTING_SALES',
    status: 'UNVERIFIED',
    source: 'Original screenshots/exports',
  },
  {
    id: 'E-13',
    title: 'Branch performance records',
    titleAr: 'سجلات أداء فرع بركاء والمبيعات الشهرية',
    category: 'Employment',
    driveFolder: '07_ACCOUNTING_SALES',
    status: 'UNVERIFIED',
    source: 'Sales reports',
  },
  {
    id: 'E-14',
    title: 'Customer running-balance sheets',
    titleAr: 'كشوف أرصدة العملاء الموقعة',
    category: 'Accounting',
    driveFolder: '08_CUSTOMERS',
    status: 'UNVERIFIED',
    source: 'Signed customer ledgers',
  },
  {
    id: 'E-15',
    title: 'Software password-change / access records',
    titleAr: 'سجلات تغيير كلمة المرور (Master Password)',
    category: 'Rebuttal',
    driveFolder: '09_EMPLOYER_COMMUNICATIONS',
    status: 'UNVERIFIED',
    source: 'System logs/screenshots',
  },
  {
    id: 'E-16',
    title: 'Ooredoo legal notice / company line record',
    titleAr: 'إشعار Ooredoo الرسمي وخط الإنترنت التجاري',
    category: 'Third-party Liability',
    driveFolder: '05_PAYROLL_DEDUCTIONS',
    status: 'UNVERIFIED',
    source: 'Official notice',
    date: '2025-01-27',
  },
  {
    id: 'E-17',
    title: 'Medical certificate',
    titleAr: 'الشهادة الطبية للإجازة المرضية (٢٧/٠١/٢٠٢٦)',
    category: 'Medical Leave',
    driveFolder: '11_MEDICAL',
    status: 'UNVERIFIED',
    source: 'Doctor-certified original',
    date: '2026-01-27',
  },
  {
    id: 'E-18',
    title: 'Written objections / protest letters',
    titleAr: 'خطابات الاعتراض والاحتجاج المكتوبة للإدارة',
    category: 'Employer Communications',
    driveFolder: '09_EMPLOYER_COMMUNICATIONS',
    status: 'UNVERIFIED',
    source: 'Signed submissions and receipts',
  },
  {
    id: 'E-19',
    title: 'MOL Worker Data Form — Contract 3791415 & Joining 2015-09-08',
    titleAr: 'استمارة بيانات عامل الرسمية (العقد 3791415 / تاريخ الالتحاق 2015/09/08 / رمز التحقق 0c600712)',
    category: 'Ministry Filing',
    driveFolder: '02_MOL_FILINGS',
    status: 'EXTRACTED',
    source: 'Uploaded MOL Electronic Portal Printout (20261212_182303_0f76be17.jpg)',
    date: '2026-08-09',
    fileName: '20261212_182303_0f76be17.jpg',
    croppedImageUrl: '/assets/aistudio/20261212_182303_0f76be17.jpg',
    note: 'Shows Passport A16392355 (exp 2034/10/07), Visa 17170199, Permit 10706994, Status تارك للعمل (2026/08/09), Profession 5331015 Loader vs 2015-2025 Activity 562901 Catering, Joining Date 2015/09/08, Contract 3791415 at 60.000 OMR.',
    ocrText:
      'الرقم المدني: 103352388 | الاسم: حبيب الرحمن عبدالبارك (HABIBUR RAHMAN ABDUL BARAK) | الجنسية: بنغلاديش | رقم الجواز: A16392355 (انتهاء 2034/10/07) | التأشيرة: 17170199 | تصريح العمل: 10706994 (24 شهر) | الحالة: تارك للعمل بتاريخ 2026/08/09 | المهنة: 5331015 - عامل شحن وتفريغ | المنشأة: اليرموك الحديثة للتجارة (CR 1834525) | رقم العقد: 3791415 (2025/09/07 - 2027/09/06) | تاريخ الالتحاق بالعمل: 2015/09/08 | الأجر الأساسي والشامل المسجل: 60.000 ر.ع | السجل التاريخي 2015-2025: المهنة 5123025 / النشاط 562901 شركات تجهيز الطعام | رمز التحقق: 0c600712-f2a4-4ebb-a809-a701767052b6',
  },
];

export const VERIFIED_OMAN_LEGAL_ISSUES: LegalIssueItem[] = [
  {
    id: 'issue-retaliation',
    title: 'Pending complaint / retaliation issue',
    titleAr: 'الشكوى والدعوى المعلّقة وحظر الإجراء الانتقامي',
    article: 'Oman Labour Law (Royal Decree 53/2023) — Article 12(3)',
    articleAr: 'المادة 12(3): تقديم شكوى أو بلاغ أو دعوى ضد صاحب العمل من أسباب الفصل التعسفي ما لم تكن كيدية',
    proposition:
      'The official Ministry text treats termination because a worker submitted a complaint, report or lawsuit against the employer as an unfair-dismissal ground unless the complaint/report/lawsuit is malicious.',
    propositionAr:
      'تقديم شكوى أو بلاغ أو دعوى ضد صاحب العمل من أسباب الفصل التعسفي ما لم تكن كيدية.',
    application:
      'The dossier alleges that the desertion report was filed while a labour dispute was already active. The chronology and official records must be placed before the Ministry/Court for determination.',
    applicationAr:
      'يدعم فحص أي إجراء انتقامي مرتبط بالنزاع، ولا يثبت وحده بطلان بلاغ ترك العمل دون مطابقة التواريخ والقواعد الإجرائية.',
    status: 'SOURCE-LINKED',
  },
  {
    id: 'issue-deductions',
    title: 'Disciplinary process and deductions',
    titleAr: 'التحقيق والجزاء والخصومات',
    article: 'Articles 55–66, especially 63–68 (Royal Decree 53/2023)',
    articleAr: 'المواد 63–66 (الإنذار، التحقيق، الدفاع) والمادة 68 (حد 25% عند فقد أو إتلاف متعمد بعد التحقيق والإخطار)',
    proposition:
      'The official law regulates disciplinary rules, written notice, investigation, defence and limits on deductions (25% monthly cap under Art. 68 strictly for proven intentional loss/damage after investigation and notice).',
    propositionAr:
      'تنظم المواد 63–66 قواعد الإبلاغ والتحقيق والدفاع والجزاءات، وتحدد المادة 68 حداً أقصى 25% من الأجر الشهري الشامل للاقتطاع عند الفقد أو الإتلاف المتعمد بعد التحقيق والإخطار.',
    application:
      'Any alleged shortage, customer debt or damage must be matched to an employer investigation, written notice, supporting records and the exact statutory deduction rule before liability is accepted (Article 68 should not be over-generalized to all deduction types).',
    applicationAr:
      'اربط كل خصم بسبب قانوني وتحقيق وإخطار ومستند، واطلب سجل التحقيق والدفاع وأساس الجزاء قبل قبول أي عجز أو دين عملاء.',
    status: 'SOURCE-LINKED',
  },
  {
    id: 'issue-eosb',
    title: 'End-of-service benefit (EOSB)',
    titleAr: 'مكافأة نهاية الخدمة',
    article: 'Article 61 (NOT Article 37)',
    articleAr: 'المادة 61 (وليس المادة 37 من القانون الحالي): مكافأة لا تقل عن أجر أساسي عن كل سنة خدمة للفئات المشمولة',
    proposition:
      'The current Ministry text provides an end-of-service benefit in Article 61 (not Article 37) for workers not covered by the Social Protection Law, at not less than one basic wage for each year of service, with pre-law service counted.',
    propositionAr:
      'تنص المادة 61 على مكافأة لا تقل عن أجر أساسي عن كل سنة خدمة للفئات غير المشمولة بقانون الحماية الاجتماعية مع احتساب الخدمة السابقة.',
    application:
      'The exact entitlement must be recalculated from verified service dates, worker status and verified final basic wage. Do not insert the older 15-day/30-day formula without confirming the applicable statutory regime.',
    applicationAr:
      'لا تعتمد صيغة 15/30 يوماً القديمة دون تحديد النظام المنطبق، ولا تدرج إجمالياً مالياً إلا بعد مطابقة كل رقم مع مستند أصلي وقاعدة حساب موثقة.',
    status: 'SOURCE-LINKED',
  },
  {
    id: 'issue-sick-leave',
    title: 'Certified sick leave',
    titleAr: 'الإجازة المرضية المعتمدة',
    article: 'Article 82 (NOT Article 66)',
    articleAr: 'المادة 82 (وليس المادة 66): نسب الأجر للإجازة المرضية الموثقة حسب مدة المرض حتى الحد السنوي',
    proposition:
      'The official Ministry text (Article 82) provides paid sick leave percentages based on the duration of certified illness, up to the statutory annual limit.',
    propositionAr:
      'تنص المادة 82 على نسب الأجر للإجازة المرضية الموثقة حسب مدة المرض حتى الحد القانوني السنوي.',
    application:
      'Compare the original doctor-certified medical certificate and payroll deduction ledger against the applicable sick-leave period and wage basis.',
    applicationAr:
      'قارن الشهادة الطبية الأصلية المؤرخة مع كشف الأجر والخصم لتحديد مدى مخالفة الاقتطاع.',
    status: 'SOURCE-LINKED',
  },
  {
    id: 'issue-role',
    title: 'Work assignment / role mismatch',
    titleAr: 'المهام الوظيفية ومخالفة العقد',
    article: 'Article 53 (Royal Decree 53/2023)',
    articleAr: 'المادة 53: قيود مخالفة العقد أو التكليف بعمل مختلف دون استثناءات ومساس بالحقوق',
    proposition:
      'The employer may not violate the contract or assign materially different work except within statutory exceptions; worker rights must not be harmed and serious burdens must not be imposed without fair compensation.',
    propositionAr:
      'تضع المادة 53 قيوداً على مخالفة العقد أو التكليف بعمل مختلف إلا ضمن استثناءات محددة ودون مساس بالحقوق.',
    application:
      'Visa profession, contract, actual duties, accounting records (250 DR) and branch performance evidence must be presented together rather than relying on a single job title.',
    applicationAr:
      'اعرض العقد والمهنة والمهام الفعلية وسجلات الأداء والمحاسبة معاً لإثبات الواقع الفعلي للعمل.',
    status: 'SOURCE-LINKED',
  },
];

export const DEVILS_ADVOCATE_AUDIT_RULES = [
  {
    id: 'da-1',
    titleAr: 'وجود دعوى سابقة لا يكفي وحده لإثبات بطلان بلاغ ترك العمل؛ يجب إثبات التواريخ والقواعد الإجرائية ذات الصلة.',
    titleEn: 'Prior complaint/lawsuit alone is insufficient without proving exact official filing dates and relevant MOL procedural rules.',
  },
  {
    id: 'da-2',
    titleAr: 'المادة 37 من قانون العمل الحالي ليست مادة مكافأة نهاية الخدمة؛ النص الرسمي يضع مكافأة نهاية الخدمة في المادة 61.',
    titleEn: 'Article 37 of the current Oman Labour Law is NOT EOSB; the official Ministry text places EOSB in Article 61.',
  },
  {
    id: 'da-3',
    titleAr: 'المادة 68 هي النص الرسمي الذي يظهر فيه حد 25% لاقتطاع مبلغ متعلق بفقد/إتلاف متعمد بعد التحقيق والإخطار؛ لا ينبغي تعميمه على كل أنواع الخصومات.',
    titleEn: 'Article 68 sets the 25% cap specifically for intentional loss/damage after investigation and notice; do not over-generalize to every deduction type.',
  },
  {
    id: 'da-4',
    titleAr: 'المادة 82 تتعلق بالإجازة المرضية الموثقة، وليست المادة 66.',
    titleEn: 'Article 82 governs certified sick leave in Royal Decree 53/2023, not Article 66.',
  },
  {
    id: 'da-5',
    titleAr: 'لا تُدرَج أي إجمالي مالي نهائي إلا بعد مطابقة كل رقم مع مستند أصلي وقاعدة حساب موثقة.',
    titleEn: 'Do not present any final financial claim total as settled until every figure is matched to an original document and verified formula.',
  },
  {
    id: 'da-6',
    titleAr: 'لا تُوصف أي واقعة بأنها ثابتة قانوناً إلا بعد إدخال المستند الرسمي والتحقق منه بشرياً (أي عنصر غير موثق يبقى UNVERIFIED).',
    titleEn: 'No factual allegation is described as legally proven until the official document is entered and human-verified (UNVERIFIED otherwise).',
  },
];
