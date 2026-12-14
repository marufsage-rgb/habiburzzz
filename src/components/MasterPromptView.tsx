import React, { useMemo, useState } from 'react';
import {
  Copy,
  Check,
  Download,
  FileCode2,
  Sparkles,
  FileText,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import {
  CASE_METADATA,
  EVIDENCE_DOCUMENTS,
  FINANCIAL_CLAIMS,
  DESERTION_TIMELINE,
  COURT_SPOKEN_PHRASES,
} from '../data/legalCaseData';
import { SANAD_GRIEVANCE_LETTER, COURT_CHECKLIST_ITEMS } from '../data/grievanceData';
import { TAB_EXPLAINERS, FUTURE_ROADMAP_PHASES } from '../data/tabExplainersData';
import { CustomCaseNote, Language } from '../types/legal';

interface MasterPromptViewProps {
  lang: Language;
  molNoAmountsMode: boolean;
  checkedChecklistIds: Record<string, boolean>;
  customNotes: CustomCaseNote[];
}

type PromptVariant = 'full-master' | 'mol-legality-only' | 'html-builder';

export const MasterPromptView: React.FC<MasterPromptViewProps> = ({
  lang,
  molNoAmountsMode,
  checkedChecklistIds,
  customNotes,
}) => {
  const [variant, setVariant] = useState<PromptVariant>(
    molNoAmountsMode ? 'mol-legality-only' : 'full-master'
  );
  const [copied, setCopied] = useState(false);

  const totalClaims = FINANCIAL_CLAIMS.reduce((acc, c) => acc + c.amountOMR, 0);

  const masterPromptText = useMemo(() => {
    const driveFolders = [
      'Master Folder: https://drive.google.com/drive/folders/1BrPWN6UxqpvMnUDymhTfxKlpptLqrALc?usp=sharing',
      '2018 Records: https://drive.google.com/drive/folders/1BXux5a9Uh57yOfz6YCjjtlfqKkMyh4_z?usp=drive_link',
      '2019 Records: https://drive.google.com/drive/folders/19teRKlvVxHMh-yh357wFaL9J--XNWhNb?usp=drive_link',
      '2021 Records: https://drive.google.com/drive/folders/1EV-NtBLsuPnQk8S4kBH35-vdyPskNaxC?usp=drive_link',
      '2022 Records: https://drive.google.com/drive/folders/1CjkxAXnXSJF4SfITdcNnn_pq4JPj6E2A?usp=drive_link',
      '2023 Records: https://drive.google.com/drive/folders/1NEOtCIVOqZ84vNcitGgrcAfmr86WzfYh?usp=drive_link',
      '2024 Records: https://drive.google.com/drive/folders/1XdOXNcLnBTCo6OsjXVz-g15RivZ1uJ08?usp=drive_link',
      '2025 Records: https://drive.google.com/drive/folders/1uhBUWBPAryIa1mhFa_B3maWMud_faznQ?usp=drive_link',
      '2026 Records: https://drive.google.com/drive/folders/19tKV2xN3GoXt9-PNuNhW4hDgA3_5I3nq?usp=drive_link',
    ];

    const exhibitsBlock = EVIDENCE_DOCUMENTS.map(
      (doc) =>
        `  - Exhibit #${doc.exhibitNumber}: ${doc.titleEn} | ${doc.titleAr}
    Date: ${doc.documentDate} | Ref: ${doc.referenceCode || 'N/A'}
    Summary: ${doc.summaryAr}
    Shortage & Huroob Rebuttal: ${doc.shortageRebuttalAr}
    Legal Basis: ${doc.legalArgumentAr} [${doc.legalArticles.join('; ')}]`
    ).join('\n\n');

    const checklistBlock = COURT_CHECKLIST_ITEMS.map(
      (item, idx) =>
        `  ${idx + 1}. [${checkedChecklistIds[item.id] ? 'READY' : 'PENDING'}] ${item.title} (${item.arabicTitle}) — ${item.requiredCopies} copies | ${item.description}`
    ).join('\n');

    const timelineBlock = DESERTION_TIMELINE.map(
      (pt) => `  - ${pt.date} | ${pt.titleAr} [${pt.proofBadge}]: ${pt.descriptionAr} -> Legal Impact: ${pt.legalImpactAr}`
    ).join('\n');

    const financialBlock =
      variant === 'mol-legality-only'
        ? `SECTION 5 — MOL LEGALITY MODE (NO MONETARY CLAIM FIGURES INCLUDED)
- Strictly focus on legality, statutory compliance under Oman Royal Decree No. 53/2023, cancellation of malicious Huroob report (DCA-20260802114), clearing the fabricated 2,200 OMR shortage, invalidating the coerced/sham 60 OMR contract, recovering the illegally withheld passport, and granting sponsorship transfer (NOC/Tanazul).
- Do NOT include contested judgment amounts in the Ministry-level petition so administrative grievance & Huroob cancellation proceed smoothly without delay.`
        : `SECTION 5 — ITEMIZED FINANCIAL CLAIMS & AUDIT (FOR LABOUR COURT)
${FINANCIAL_CLAIMS.map(
  (c) =>
    `  ${c.itemNumber}. ${c.categoryEn} / ${c.categoryAr}: ${c.amountOMR.toFixed(3)} OMR
     Formula: ${c.calculationMethodAr}
     Law: ${c.legalArticleOman} | Proof: ${c.evidenceRef}`
).join('\n')}
- Total Demanded Financial Claims: ${totalClaims.toFixed(3)} OMR
- Fake Shortage Rebuttal: Employer claims 2,200 OMR (or 3,000 OMR verbally) cash/customer shortage, completely disproven by MARUF LOAN A/C sub-ledger showing +21.800 OMR Credit in worker's favor on 06/07/2024, unauthorized injection of SHAJAHAN (300 + 250 OMR) and HAFEZ (100 OMR) loans, and Master Password tampering during worker's 2024 leave.`;

    const spokenBlock = COURT_SPOKEN_PHRASES.map(
      (p, i) =>
        `  ${i + 1}. [${p.situationAr}]
     Arabic: "${p.arabicText}"
     Pronunciation: ${p.transliteration}
     English: ${p.englishMeaning}
     Bangla: ${p.banglaMeaning}`
    ).join('\n\n');

    const customNotesBlock =
      customNotes.length > 0
        ? `\nSECTION 9 — USER CUSTOM CASE NOTES & UPDATES (${customNotes.length})\n` +
          customNotes
            .map((n, i) => `  ${i + 1}. [${n.category.toUpperCase()} | ${n.createdAt.slice(0, 10)}] ${n.title}: ${n.content}`)
            .join('\n')
        : '';

    const appWorkflowExplainedBlock = Object.values(TAB_EXPLAINERS)
      .map(
        (exp, idx) =>
          `  ${idx + 1}. ${exp.title.en} (${exp.title.bn})
     - How It Works: ${exp.howItWorks.en}
     - Case Benefit: ${exp.caseBenefit.en}
     - Future Action: ${exp.futureAction.en}`
      )
      .join('\n\n');

    const futurePhasesExplainedBlock = FUTURE_ROADMAP_PHASES.map(
      (phase) =>
        `  * ${phase.phase.en} [${phase.timeline.en}] — ${phase.title.en}
    Summary: ${phase.summary.en}
    Steps:
${phase.steps.en.map((s) => `      - ${s}`).join('\n')}`
    ).join('\n\n');

    const builderDirective =
      variant === 'html-builder'
        ? `ROLE & OUTPUT SPECIFICATION (FULL MASTER HTML/WEB GENERATOR PROMPT):
Build a complete, self-contained, crystal-clean light-mode Arabic/English/Bangla legal dossier & interactive HTML5 web application for Oman Ministry of Labour (MOL) and Al Seeb Primary Court (Case ${CASE_METADATA.sjcCaseNo}) color printing.
- Typography: Use Google Fonts 'Amiri' for all official titles, headers, and judicial blockquotes, and 'Cairo' for crisp Arabic body prose, plus monospace tabular numerals for OMR figures and case IDs.
- Layout: Print-ready A4 portrait CSS (@media print), Backup/Restore JSON state persistence via localStorage, Full Web HTML single-file export, interactive evidence vault, desertion timeline, 16-item court checklist (3 physical sets), and Sanad Grievance modal.
--------------------------------------------------------------------------------\n\n`
        : `MASTER CASE STUDY & LEGAL SUBMISSION DOSSIER PROMPT (OMAN MOL & AL SEEB PRIMARY COURT — ${CASE_METADATA.sjcCaseNo})
Purpose: Comprehensive factual, evidentiary, and statutory Master Brief for cancelling malicious absconding (Huroob), disproving fabricated cash shortages, proving actual 250 OMR WPS salary against the sham 60 OMR contract, recovering the illegally withheld passport, and securing NOC/visa transfer + full statutory rights. Keep Barka Civil 1005/1215/2026 strictly separated.
--------------------------------------------------------------------------------\n\n`;

    return `${builderDirective}SECTION 1 — OFFICIAL CASE & PARTY METADATA
- Plaintiff (Worker): ${CASE_METADATA.workerNameEn} | ${CASE_METADATA.workerNameAr} (${CASE_METADATA.workerNickname})
- Nationality & Family Context: ${CASE_METADATA.nationalityEn} (${CASE_METADATA.nationalityAr}); sole breadwinner supporting a family of 6 (wife & 4 daughters in Bangladesh)
- Civil ID: ${CASE_METADATA.civilId} | Work Permit No: ${CASE_METADATA.workPermitNo} | Visa Ref: 98123291
- Passport Status: ${CASE_METADATA.passportStatus} (violating Omani law banning passport retention)
- Defendant (Employer): ${CASE_METADATA.employerNameEn} | ${CASE_METADATA.employerNameAr}
- Commercial Registration (CR): ${CASE_METADATA.commercialRegNo} (Barka Sanaiya & Mabellah Aluminium & Glass)
- Service Tenure: ${CASE_METADATA.serviceYears} continuous years (joined July 2015; built Barka Sanaiya branch from zero in 2018, reaching 53,000 OMR/month peak revenue)
- Actual Salary (Bank Muscat WPS): ${CASE_METADATA.actualMonthlySalaryOMR.toFixed(3)} OMR basic + ${CASE_METADATA.actualCommissionOMR.toFixed(3)} OMR commission (300 OMR package) vs. Sham Registered Contract: ${CASE_METADATA.contractRegisteredSalaryOMR.toFixed(3)} OMR ("Waiter" in 2018-2019, arbitrarily downgraded to "Loader" in 2025)
- Ministry of Labour (MOL) Active Filings:
  * Initial Complaint Ref: ${CASE_METADATA.molComplaintRef} (filed 15 March 2026)
  * Re-opened Complaint Ref: REF2607290085 (filed 29 July 2026)
  * Absconding Grievance Confirmation: REFXG 20261009001
  * Next Settlement Hearing: ${CASE_METADATA.molNextHearingDate}
- Supreme Judicial Council / Court Case:
  * Court: ${CASE_METADATA.sjcCourtNameAr} (Al Seeb Primary Court — Individual Labour Circuit)
  * Case No: ${CASE_METADATA.sjcCaseNo} (prior ${CASE_METADATA.seebCaseNo}) | Hearing Date: ${CASE_METADATA.sjcHearingDate}
  * Isolated Reference Civil Docket (DO NOT MERGE): Barka Civil ${CASE_METADATA.barkaCivilRefNo}
- Desertion / Absconding (Huroob) Records:
  * First Attempt (REJECTED by MOL): DCA-20260615063 (submitted 15/06/2026)
  * Second Attempt (MALICIOUSLY APPROVED): ${CASE_METADATA.desertionRefApproved} (submitted 02/08/2026 with 148.000 OMR deportation ticket, falsely alleging desertion on 30/03/2026 — 15 days AFTER worker's 15/03/2026 MOL complaint!)

SECTION 2 — MANDATORY ARABIC LEGAL STATEMENT FOR THE JUDGE / MOL RESEARCHER
سَعَادَةَ القَاضِي / البَاحِثَ العُمَالِيَّ:
قَامَ الكَفِيلُ بِتَقْدِيمِ بَلاَغِ هَرُوبٍ كَاذِبٍ برَقْمِ (DCA-20260802114) بِتَارِيخِ 02/08/2026.
عَلْماً بِأَنَّنِي قُمْتُ بِتَسْجِيلِ شَكْوَى عُمَالِيَّةٍ رَسْمِيَّةٍ برَقْمِ (REF2603150080) بِتَارِيخِ 15/03/2026، وَالدَّعْوَى مُتَدَاوَلَةٌ فِي المَحْكَمَةِ الاِبْتِدَائِيَّةِ بِالسَّيْبِ (${CASE_METADATA.sjcCaseNo}).
أَطَالِبُ بِإِلْغَاءِ بَلاَغِ الهَرُوبِ لِأَنَّهُ جَاءَ كَيْدِيّاً كَيْ يَتَهَرَّبَ الكَفِيلُ مِنْ دَفْعِ مُسْتَحَقَّاتِي المَالِيَّةِ.

SECTION 3 — OMAN LABOUR LAW (ROYAL DECREE NO. 53/2023 — VERIFIED TEXT)
- Article 12(3) (Pending Complaint / Retaliation Protection): Official Ministry text treats termination or retaliatory action because a worker submitted a complaint, report, or lawsuit against the employer as unfair dismissal unless malicious.
- Article 53 & Articles 29, 114 (Contract & Role Assignment): Employer may not breach the contract or assign materially different work ("Waiter"/"Loader" vs 8+ years Branch Sales Manager) except within statutory exceptions without harming rights or imposing uncompensated burdens.
- Articles 55–66, especially 63–68 (Disciplinary Process & Deductions): Official law governs disciplinary rules, written notice, investigation, and worker defence; Article 68 caps deduction at 25% of gross monthly wage specifically for proven intentional loss/damage after investigation and written notice (never generalized without proof). Bank Muscat WPS deposits govern actual wage over the sham 60 OMR contract.
- Article 61 (End-of-Service Benefit — NOT Article 37): Official Ministry text provides an end-of-service benefit for workers not covered by the Social Protection Law at not less than one basic wage per year of service (counting pre-law service). Exact final figure must be recalculated from verified service dates, worker status, and verified final basic wage without assuming unverified 15/30-day formulas.
- Article 82 (Certified Sick Leave — NOT Article 66): Official Ministry text establishes paid sick leave percentages based on certified illness duration up to the annual statutory limit (27/01/2026 certificate vs 25 OMR pay cut).
- Illegal Passport Retention & Visa Transfer (NOC / Tanazul): Withholding an employee's original passport is strictly unlawful; all factual assertions remain UNVERIFIED until original documents or human review are recorded.

SECTION 4 — CHRONOLOGICAL DISPUTE & DESERTION TIMELINE
${timelineBlock}

${financialBlock}

SECTION 6 — VERIFIED EVIDENCE EXHIBITS & GOOGLE DRIVE CLOUD ARCHIVE
${exhibitsBlock}

Google Drive Evidence Folders (2018–2026):
${driveFolders.map((d) => `  * ${d}`).join('\n')}

SECTION 7 — SANAD GRIEVANCE LETTER & 16-POINT BARKA COURT CHECKLIST (3 PHYSICAL SETS)
Sanad Grievance Subject: ${SANAD_GRIEVANCE_LETTER.subjectAr}
Sanad Arabic Draft:
${SANAD_GRIEVANCE_LETTER.bodyAr}

Court Filing Checklist (Prepare 3 Sets: Judge / Employer / Worker):
${checklistBlock}

Spoken Court Defense Script (Arabic / Pronunciation / English / Bangla):
${spokenBlock}

SECTION 8 — MAIN APPLICATION WORKING & 3-PHASE FUTURE OPTIONS (EXPLAINED TEXT)
How Every App Section Works & Links to Your Case:
${appWorkflowExplainedBlock}

Strategic 3-Phase Future Options Roadmap (Huroob Shield -> NOC -> Career Independence):
${futurePhasesExplainedBlock}
${customNotesBlock}
`;
  }, [variant, checkedChecklistIds, customNotes, totalClaims]);

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(masterPromptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([masterPromptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FULL_MASTER_PROMPT_MARUF_OMAN_MOL_COURT_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPromptHtml = () => {
    const escaped = masterPromptText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const html = `<!doctype html>
<html lang="en" dir="auto">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Full Master Prompt — ${CASE_METADATA.workerNameEn} (${CASE_METADATA.sjcCaseNo})</title>
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Cairo', system-ui, sans-serif; background: #fafaf9; color: #1c1917; margin: 0; padding: 24px; line-height: 1.75; }
    .wrap { max-width: 960px; margin: 0 auto; background: #fff; border: 1px solid #d6d3d1; border-radius: 14px; padding: 28px; }
    h1 { font-family: 'Amiri', serif; font-size: 24px; color: #064e3b; margin-top: 0; border-bottom: 2px solid #064e3b; padding-bottom: 10px; }
    .bar { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; }
    button { background: #1c1917; color: #fff; border: none; padding: 8px 14px; border-radius: 6px; cursor: pointer; font-family: 'Cairo', sans-serif; font-weight: 700; font-size: 12px; }
    button.print { background: #059669; }
    pre { white-space: pre-wrap; word-break: break-word; font-family: 'Cairo', ui-monospace, monospace; font-size: 13px; background: #fafaf9; border: 1px solid #e7e5e4; padding: 18px; border-radius: 10px; }
    @media print { .bar { display: none; } body { background: #fff; padding: 0; } .wrap { border: none; padding: 0; } }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Full Master Legal & Case Dossier Prompt — Habibur Rahman (Maruf)</h1>
    <div class="bar">
      <button onclick="navigator.clipboard.writeText(document.getElementById('prompt-body').innerText); this.innerText='Copied ✓';">Copy Full Master Prompt</button>
      <button class="print" onclick="window.print()">Print A4 / Save PDF</button>
    </div>
    <pre id="prompt-body">${escaped}</pre>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FULL_MASTER_PROMPT_HTML_${CASE_METADATA.civilId}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold font-mono">
                MASTER PROMPT ENGINE
              </span>
              <span className="text-xs text-stone-500 font-mono">
                {CASE_METADATA.molComplaintRef} · {CASE_METADATA.sjcCaseNo}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900 font-arabic-calligraphy">
              {lang === 'ar'
                ? 'البرومبت الرئيسي الشامل لكامل تفاصيل القضية والأدلة والمراسيم (Full Master Prompt)'
                : lang === 'bn'
                ? 'সকল প্রমাণ, আইন ও মামলার পূর্ণাঙ্গ মাস্টার প্রম্পট (Full Master Prompt)'
                : 'Full Master Prompt — Complete Case Details, Evidence & Royal Decree 53/2023'}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 max-w-3xl">
              {lang === 'ar'
                ? 'يجمع هذا البرومبت الشامل كافة تفاصيل القضية، المراسيم السلطانية، ردود الهروب والعجز، الروابط السحابية، وقائمة المحكمة والمرافعة في نص واحد قابل للنسخ أو التنزيل كملف HTML / TXT.'
                : 'Consolidates every verified case reference, Royal Decree 53/2023 article, desertion/shortage rebuttal, Google Drive archive link, 16-item checklist, and Arabic court speech into one copyable & downloadable Master Prompt.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleCopyPrompt}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-amber-400" />}
              <span>{copied ? (lang === 'ar' ? 'تم النسخ بالكامل!' : 'Copied Full Prompt!') : (lang === 'ar' ? 'نسخ البرومبت الشامل' : 'Copy Master Prompt')}</span>
            </button>
            <button
              onClick={handleDownloadPromptHtml}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
            >
              <FileCode2 className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تنزيل Prompt HTML' : 'Download Prompt HTML'}</span>
            </button>
            <button
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تنزيل TXT' : 'Download TXT'}</span>
            </button>
          </div>
        </div>

        {/* Variant Switcher */}
        <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setVariant('full-master')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              variant === 'full-master'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            {lang === 'ar' ? '1. البرومبت الشامل الكامل (مع المطالبات المالية)' : '1. Complete Master Prompt (With Financial Claims)'}
          </button>
          <button
            onClick={() => setVariant('mol-legality-only')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              variant === 'mol-legality-only'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            {lang === 'ar' ? '2. برومبت وزارة العمل (المشروعية فقط بدون مبالغ)' : '2. MOL Legality Master Prompt (No Amounts)'}
          </button>
          <button
            onClick={() => setVariant('html-builder')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              variant === 'html-builder'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            {lang === 'ar' ? '3. برومبت بناء موقع HTML متكامل' : '3. Full HTML/Web Builder Master Prompt'}
          </button>
        </div>
      </div>

      {/* Prompt Preview Box */}
      <div className="bg-white rounded-xl border border-stone-300 shadow-sm overflow-hidden">
        <div className="bg-stone-50 px-5 py-3 border-b border-stone-200 flex items-center justify-between text-xs text-stone-600 font-mono">
          <span className="flex items-center gap-1.5 font-bold text-stone-800">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>MASTER_PROMPT_OUTPUT.txt ({masterPromptText.length.toLocaleString()} chars)</span>
          </span>
          <span>UTF-8 · Arabic + English + Bangla</span>
        </div>
        <pre
          dir="auto"
          className="p-6 text-xs sm:text-sm leading-relaxed text-stone-800 whitespace-pre-wrap break-words font-mono bg-white max-h-[70vh] overflow-y-auto"
        >
          {masterPromptText}
        </pre>
      </div>
    </div>
  );
};
