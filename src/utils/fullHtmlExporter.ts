import {
  CASE_METADATA,
  EVIDENCE_DOCUMENTS,
  FINANCIAL_CLAIMS,
  DESERTION_TIMELINE,
  COURT_SPOKEN_PHRASES,
} from '../data/legalCaseData';
import { SANAD_GRIEVANCE_LETTER, COURT_CHECKLIST_ITEMS } from '../data/grievanceData';
import { BANGLA_LEGAL_RESEARCH, BANGLA_FUTURE_OPTIONS, BANGLA_FEATURE_GUIDES } from '../data/banglaResearchData';
import { TAB_EXPLAINERS, FUTURE_ROADMAP_PHASES } from '../data/tabExplainersData';
import {
  DEFAULT_VERITAS_EVIDENCE,
  VERIFIED_OMAN_LEGAL_ISSUES,
  DEVILS_ADVOCATE_AUDIT_RULES,
} from '../data/veritasEvidenceData';
import {
  CaseBackupData,
  CaseMetadata,
  ChainOfCustodyEntry,
  CourtPetitionDraft,
  CustomCaseNote,
  DualLedgerEntry,
  LegalResearchEntry,
  VeritasEvidenceItem,
} from '../types/legal';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateFullWebHtml(
  checkedChecklistIds: Record<string, boolean>,
  customNotes: CustomCaseNote[],
  molNoAmountsMode: boolean,
  veritasEvidence: VeritasEvidenceItem[] = DEFAULT_VERITAS_EVIDENCE,
  custodyLog: ChainOfCustodyEntry[] = [],
  caseMetadata: CaseMetadata = CASE_METADATA,
  researchEntries: LegalResearchEntry[] = [],
  courtPetitionDraft?: CourtPetitionDraft,
  dualLedger: DualLedgerEntry[] = []
): string {
  const totalClaim = FINANCIAL_CLAIMS.reduce((sum, item) => sum + item.amountOMR, 0);
  const exportedDate = new Date().toISOString().slice(0, 10);

  const judgeArabicSpeech = `سَعَادَةَ القَاضِي / البَاحِثَ العُمَالِيَّ:
قَامَ الكَفِيلُ بِتَقْدِيمِ بَلاَغِ هَرُوبٍ كَاذِبٍ برَقْمِ (${caseMetadata.desertionRefApproved}) بِتَارِيخِ 02/08/2026.
عَلْماً بِأَنَّنِي قُمْتُ بِتَسْجِيلِ شَكْوَى عُمَالِيَّةٍ رَسْمِيَّةٍ برَقْمِ (${caseMetadata.molComplaintRef}) بِتَارِيخِ 15/03/2026، وَالدَّعْوَى مُتَدَاوَلَةٌ فِي المَحْكَمَةِ (${caseMetadata.sjcCaseNo}).
أَطَالِبُ بِإِلْغَاءِ بَلاَغِ الهَرُوبِ لِأَنَّهُ جَاءَ كَيْدِيّاً كَيْ يَتَهَرَّبَ الكَفِيلُ مِنْ دَفْعِ مُسْتَحَقَّاتِي المَالِيَّةِ.`;

  const backupJsonSnapshot: CaseBackupData = {
    version: '3.0',
    exportedAt: new Date().toISOString(),
    lang: 'ar',
    currentTab: 'mol-memo',
    molNoAmountsMode,
    checkedChecklistIds,
    customNotes,
    caseMetadata,
    veritasEvidence,
    custodyLog,
    researchEntries,
    courtPetitionDraft,
    dualLedger,
  };

  const embeddedBackupBase64 = btoa(unescape(encodeURIComponent(JSON.stringify(backupJsonSnapshot, null, 2))));

  const veritasMatrixRowsHtml = veritasEvidence
    .map(
      (ev) => `
      <tr>
        <td class="center mono"><strong>${escapeHtml(ev.id)}</strong></td>
        <td><strong>${escapeHtml(ev.titleAr)}</strong><div class="small-muted">${escapeHtml(ev.title)}</div></td>
        <td>${escapeHtml(ev.category)}<div class="small-muted mono">${escapeHtml(ev.driveFolder)}</div></td>
        <td class="center"><span class="badge-dark">${escapeHtml(ev.status)}</span></td>
        <td>${escapeHtml(ev.source)}${ev.sha256 ? `<div class="small-muted mono">SHA-256: ${escapeHtml(ev.sha256.slice(0, 18))}...</div>` : ''}</td>
      </tr>`
    )
    .join('\n');

  const verifiedLawRowsHtml = VERIFIED_OMAN_LEGAL_ISSUES.map(
    (issue) => `
      <tr>
        <td><strong>${escapeHtml(issue.titleAr)}</strong><div class="small-muted mono">${escapeHtml(issue.article)}</div></td>
        <td>${escapeHtml(issue.articleAr)}</td>
        <td>${escapeHtml(issue.applicationAr)}</td>
      </tr>`
  ).join('\n');

  const exhibitsHtml = EVIDENCE_DOCUMENTS.map(
    (doc) => `
      <div class="card">
        <div class="card-header">
          <span class="badge-dark">المستند #${doc.exhibitNumber}</span>
          <span class="mono-muted">${escapeHtml(doc.documentDate)} · ${escapeHtml(doc.referenceCode || '')}</span>
        </div>
        <h3 class="amiri-title">${escapeHtml(doc.titleAr)}</h3>
        <div class="sub-en">${escapeHtml(doc.titleEn)}</div>
        <p>${escapeHtml(doc.summaryAr)}</p>
        <div class="split-grid">
          <div class="box-blue">
            <strong>الشرح القانوني:</strong>
            <p>${escapeHtml(doc.legalArgumentAr)}</p>
            <div class="tags">${doc.legalArticles.map((a) => `<span class="tag">${escapeHtml(a)}</span>`).join('')}</div>
          </div>
          <div class="box-green">
            <strong>تفنيد العجز وبلاغ الهروب:</strong>
            <p>${escapeHtml(doc.shortageRebuttalAr)}</p>
          </div>
        </div>
        ${
          doc.keyFigures
            ? `<div class="kpi-row">${doc.keyFigures
                .map(
                  (f) =>
                    `<div class="kpi ${f.isHighlighted ? 'kpi-hi' : ''}"><span>${escapeHtml(f.label)}</span><strong>${escapeHtml(f.value)}</strong></div>`
                )
                .join('')}</div>`
            : ''
        }
      </div>`
  ).join('\n');

  const timelineHtml = DESERTION_TIMELINE.map(
    (pt) => `
      <div class="timeline-item actor-${pt.actor}">
        <div class="tl-head">
          <strong>${escapeHtml(pt.titleAr)}</strong>
          <span class="mono-muted">${escapeHtml(pt.date)} · ${escapeHtml(pt.proofBadge)}</span>
        </div>
        <p>${escapeHtml(pt.descriptionAr)}</p>
        <div class="tl-impact"><strong>الأثر القانوني:</strong> ${escapeHtml(pt.legalImpactAr)}</div>
      </div>`
  ).join('\n');

  const checklistHtml = COURT_CHECKLIST_ITEMS.map((item) => {
    const isChecked = !!checkedChecklistIds[item.id];
    return `
      <label class="check-row">
        <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="this.parentElement.classList.toggle('checked', this.checked)" />
        <div>
          <div class="check-title">${escapeHtml(item.title)} <span class="mono-muted">(${item.requiredCopies} copies)</span></div>
          <div class="amiri-sub">${escapeHtml(item.arabicTitle)}</div>
          <div class="check-desc">${escapeHtml(item.description)}</div>
        </div>
      </label>`;
  }).join('\n');

  const claimsRowsHtml = FINANCIAL_CLAIMS.map(
    (c) => `
      <tr>
        <td class="center mono">${c.itemNumber}</td>
        <td><strong>${escapeHtml(c.categoryAr)}</strong><div class="small-muted">${escapeHtml(c.detailsAr)}</div></td>
        <td class="mono">${escapeHtml(c.calculationMethodAr)}</td>
        <td>${escapeHtml(c.legalArticleOman)}</td>
        <td class="center mono bold-green">${c.amountOMR.toFixed(3)} ر.ع</td>
      </tr>`
  ).join('\n');

  const spokenHtml = COURT_SPOKEN_PHRASES.map(
    (p, idx) => `
      <div class="card">
        <div class="card-header">
          <span class="badge-amber">${idx + 1}. ${escapeHtml(p.situationAr)}</span>
          <button class="btn-mini" onclick="copyText(this, ${JSON.stringify(p.arabicText)})">نسخ العبارة</button>
        </div>
        <blockquote class="amiri-quote">${escapeHtml(p.arabicText)}</blockquote>
        <div class="split-grid">
          <div class="box-stone"><strong>Pronunciation:</strong><p class="mono">${escapeHtml(p.transliteration)}</p></div>
          <div class="box-stone"><strong>অর্থ (বাংলা):</strong><p>${escapeHtml(p.banglaMeaning)}</p></div>
        </div>
        <div class="tip-bar"><strong>نصيحة الجلسة:</strong> ${escapeHtml(p.importanceTipAr)}</div>
      </div>`
  ).join('\n');

  const customNotesHtml =
    customNotes.length > 0
      ? `
      <section class="panel page-break" id="sec-notes">
        <h2 class="amiri-h2">ملاحظات وإضافات خاصة بملف المدعي (${customNotes.length})</h2>
        ${customNotes
          .map(
            (n) => `
          <div class="card">
            <div class="card-header">
              <strong>${escapeHtml(n.title)}</strong>
              <span class="mono-muted">${escapeHtml(n.category.toUpperCase())} · ${escapeHtml(n.createdAt.slice(0, 10))}</span>
            </div>
            <p style="white-space: pre-line">${escapeHtml(n.content)}</p>
          </div>`
          )
          .join('')}
      </section>`
      : '';

  const banglaResearchHtml = BANGLA_LEGAL_RESEARCH.map(
    (item) => `
      <div class="card" dir="ltr" style="text-align:left;">
        <div class="card-header">
          <span class="badge-amber">${escapeHtml(item.categoryLabelBn)} · ${escapeHtml(item.financialImpactBn)}</span>
          <span class="mono-muted" style="color:#065f46;font-weight:700;">${escapeHtml(item.legalStatusBn)}</span>
        </div>
        <h3 style="margin:6px 0 10px;font-size:16px;font-family:'Cairo',sans-serif;">${escapeHtml(item.issueTitleBn)}</h3>
        <div class="split-grid">
          <div class="box-stone"><strong>কোম্পানির পদক্ষেপ:</strong><p>${escapeHtml(item.employerActionBn)}</p></div>
          <div class="box-green"><strong>ওমান শ্রম আইন ও প্রমাণ:</strong><p>${escapeHtml(item.lawRuleBn)}</p></div>
          <div class="box-blue"><strong>কৌশলগত করণীয়:</strong><p>${escapeHtml(item.tacticalStepBn)}</p></div>
        </div>
      </div>`
  ).join('\n');

  const banglaFeaturesHtml = BANGLA_FEATURE_GUIDES.map(
    (feat) => `
      <div class="card" dir="ltr" style="text-align:left;">
        <div class="card-header">
          <strong>${escapeHtml(feat.titleBn)}</strong>
          <span class="mono-muted">${escapeHtml(feat.subtitleEn)}</span>
        </div>
        <p><strong>কীভাবে কাজ করে:</strong> ${escapeHtml(feat.howItWorksBn)}</p>
        <div class="box-green"><strong>আপনার উপকারিতা:</strong> ${escapeHtml(feat.benefitBn)}</div>
      </div>`
  ).join('\n');

  const trilingualWorkflowHtml = Object.values(TAB_EXPLAINERS)
    .map(
      (exp) => `
      <div class="card" dir="ltr" style="text-align:left;">
        <div class="card-header">
          <strong>${escapeHtml(exp.title.en)}</strong>
          <span class="mono-muted">${escapeHtml(exp.title.ar)}</span>
        </div>
        <p><strong>How It Works:</strong> ${escapeHtml(exp.howItWorks.en)}</p>
        <p><strong>Case Benefit:</strong> ${escapeHtml(exp.caseBenefit.en)}</p>
        <div class="tip-bar"><strong>Next Future Action:</strong> ${escapeHtml(exp.futureAction.en)}</div>
      </div>`
    )
    .join('\n');

  const banglaFutureHtml = (BANGLA_FUTURE_OPTIONS.length > 0 ? BANGLA_FUTURE_OPTIONS : []).map(
    (opt, idx) => {
      const enPhase = FUTURE_ROADMAP_PHASES[idx];
      return `
      <div class="card" dir="ltr" style="text-align:left;">
        <div class="card-header">
          <strong style="color:#1e3a8a;">${escapeHtml(opt.phaseBn)} · ${enPhase ? escapeHtml(enPhase.phase.en) : ''}</strong>
          <span class="mono-muted">${escapeHtml(opt.timelineBn)}</span>
        </div>
        <h3 style="margin:6px 0;font-size:16px;font-family:'Cairo',sans-serif;">${escapeHtml(opt.titleBn)}</h3>
        <p>${escapeHtml(opt.descriptionBn)}</p>
        <ul style="margin:8px 0 0 18px;padding:0;font-size:12.5px;">
          ${opt.actionStepsBn.map((s) => `<li style="margin-bottom:4px;">${escapeHtml(s)}</li>`).join('')}
        </ul>
      </div>`;
    }
  ).join('\n');

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ملف المحكمة العمالية ووزارة العمل — ${escapeHtml(CASE_METADATA.workerNameAr)} (${escapeHtml(CASE_METADATA.sjcCaseNo)})</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #f5f5f4;
      --paper: #ffffff;
      --ink: #1c1917;
      --muted: #57534e;
      --border: #d6d3d1;
      --emerald: #064e3b;
      --amber: #92400e;
      --rose: #9f1239;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: 'Cairo', system-ui, -apple-system, sans-serif;
      line-height: 1.75;
      font-size: 14px;
    }
    .amiri-title, .amiri-h2, .amiri-sub, .amiri-quote, h1, h2, h3 {
      font-family: 'Amiri', serif;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: #1c1917;
      color: #fafaf9;
      padding: 12px 20px;
      border-bottom: 1px solid #292524;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .topbar-title { font-weight: 700; font-size: 16px; color: #fbbf24; font-family: 'Amiri', serif; }
    .nav-pills { display: flex; flex-wrap: wrap; gap: 6px; }
    .nav-btn {
      background: #292524;
      color: #e7e5e4;
      border: 1px solid #44403c;
      padding: 6px 12px;
      border-radius: 6px;
      cursor: pointer;
      font-family: 'Cairo', sans-serif;
      font-size: 12px;
      font-weight: 600;
    }
    .nav-btn.active, .nav-btn:hover { background: #d97706; color: #fff; border-color: #d97706; }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .btn-print {
      background: #059669;
      color: #fff;
      border: none;
      padding: 7px 14px;
      border-radius: 6px;
      font-weight: 700;
      cursor: pointer;
      font-family: 'Cairo', sans-serif;
      font-size: 12px;
    }
    .btn-backup {
      background: #1d4ed8;
      color: #fff;
      border: none;
      padding: 7px 14px;
      border-radius: 6px;
      font-weight: 700;
      cursor: pointer;
      font-family: 'Cairo', sans-serif;
      font-size: 12px;
    }
    .container { max-width: 1060px; margin: 24px auto; padding: 0 16px 60px; }
    .panel {
      background: var(--paper);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 32px;
      margin-bottom: 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }
    .official-head {
      border-bottom: 2px solid var(--emerald);
      padding-bottom: 18px;
      margin-bottom: 22px;
      text-align: center;
    }
    .official-head h1 { font-size: 26px; margin: 10px 0 6px; color: #0c0a09; }
    .amiri-h2 {
      font-size: 21px;
      color: var(--emerald);
      border-bottom: 1px solid var(--border);
      padding-bottom: 6px;
      margin: 22px 0 14px;
    }
    .meta-bar {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 14px;
      font-size: 12px;
      color: var(--muted);
      font-family: monospace;
    }
    .split-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 14px;
      margin: 12px 0;
    }
    .card {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 16px;
      margin-bottom: 14px;
      background: #ffffff;
    }
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      border-bottom: 1px solid #f5f5f4;
      padding-bottom: 8px;
      margin-bottom: 8px;
    }
    .badge-dark { background: #1c1917; color: #fbbf24; padding: 2px 10px; border-radius: 5px; font-size: 11px; font-weight: 700; }
    .badge-amber { background: #fef3c7; color: #92400e; padding: 3px 10px; border-radius: 5px; font-size: 12px; font-weight: 700; }
    .mono, .mono-muted { font-family: ui-monospace, SFMono-Regular, monospace; }
    .mono-muted { font-size: 11px; color: var(--muted); }
    .amiri-quote {
      background: #fffbeb;
      border-right: 4px solid #b45309;
      padding: 16px;
      margin: 10px 0;
      border-radius: 8px;
      font-size: 18px;
      line-height: 2;
      white-space: pre-line;
      color: #0c0a09;
    }
    .box-blue { background: #eff6ff; border: 1px solid #bfdbfe; padding: 12px; border-radius: 8px; font-size: 13px; }
    .box-green { background: #ecfdf5; border: 1px solid #a7f3d0; padding: 12px; border-radius: 8px; font-size: 13px; }
    .box-stone { background: #fafaf9; border: 1px solid #e7e5e4; padding: 10px; border-radius: 8px; font-size: 12px; }
    .tip-bar { background: #fffbeb; border: 1px solid #fde68a; padding: 8px 12px; border-radius: 6px; font-size: 12px; color: #78350f; margin-top: 8px; }
    .kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; margin-top: 10px; }
    .kpi { border: 1px solid var(--border); border-radius: 8px; padding: 8px; text-align: center; background: #fafaf9; }
    .kpi-hi { background: #fffbeb; border-color: #f59e0b; }
    .kpi span { display: block; font-size: 11px; color: var(--muted); }
    .kpi strong { font-family: monospace; font-size: 12px; }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .tag { background: #dbeafe; color: #1e40af; padding: 2px 8px; border-radius: 4px; font-size: 11px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 12.5px; }
    th, td { border: 1px solid var(--border); padding: 9px 10px; text-align: right; vertical-align: top; }
    th { background: #f5f5f4; font-family: 'Amiri', serif; font-size: 14px; }
    .center { text-align: center; }
    .bold-green { font-weight: 700; color: #065f46; }
    .total-row { background: #1c1917; color: #ffffff; font-weight: 700; }
    .total-row td { border-color: #1c1917; }
    .small-muted { font-size: 11px; color: var(--muted); font-weight: 400; margin-top: 3px; }
    .timeline-item { border-right: 3px solid #d6d3d1; padding: 10px 16px; margin-bottom: 12px; background: #fafaf9; border-radius: 6px; }
    .timeline-item.actor-worker { border-right-color: #059669; }
    .timeline-item.actor-employer { border-right-color: #e11d48; }
    .timeline-item.actor-authority { border-right-color: #2563eb; }
    .tl-head { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 6px; margin-bottom: 4px; }
    .tl-impact { font-size: 12px; color: #78350f; background: #fef3c7; padding: 6px 10px; border-radius: 5px; margin-top: 6px; }
    .check-row { display: flex; align-items: flex-start; gap: 10px; padding: 10px; border: 1px solid var(--border); border-radius: 8px; margin-bottom: 8px; background: #fafaf9; cursor: pointer; }
    .check-row.checked { background: #ffffff; border-color: #10b981; }
    .check-title { font-weight: 700; font-size: 13px; }
    .amiri-sub { font-size: 13px; font-weight: 700; color: #92400e; }
    .check-desc { font-size: 11.5px; color: var(--muted); }
    .btn-mini { background: #f5f5f4; border: 1px solid var(--border); padding: 3px 10px; border-radius: 5px; cursor: pointer; font-family: 'Cairo', sans-serif; font-size: 11px; }
    .drive-links { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px; margin-top: 10px; }
    .drive-link { display: block; padding: 8px 10px; border: 1px solid #bfdbfe; background: #eff6ff; border-radius: 6px; color: #1e3a8a; text-decoration: none; font-family: monospace; font-size: 12px; font-weight: 700; text-align: center; }
    @media print {
      @page { size: A4 portrait; margin: 12mm 14mm; }
      body { background: #ffffff; font-size: 11pt; }
      .topbar, .no-print, .btn-mini { display: none !important; }
      .container { max-width: 100%; margin: 0; padding: 0; }
      .panel { display: block !important; border: none; box-shadow: none; padding: 0; margin-bottom: 24px; }
      .page-break { page-break-before: always; break-before: page; }
      .card, .timeline-item { page-break-inside: avoid; break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="topbar">
    <div class="topbar-title">ملف الدعوى العمالية — سلطنة عمان (${escapeHtml(CASE_METADATA.workerNameAr)})</div>
    <div class="nav-pills">
      <button class="nav-btn active" onclick="filterSection('all', this)">عرض الملف الكامل</button>
      <button class="nav-btn" onclick="filterSection('sec-mol', this)">صحيفة وزارة العمل</button>
      <button class="nav-btn" onclick="filterSection('sec-sanad', this)">تظلم سند (الهروب)</button>
      <button class="nav-btn" onclick="filterSection('sec-evidence', this)">الأدلة والصور</button>
      <button class="nav-btn" onclick="filterSection('sec-checklist', this)">قائمة المحكمة</button>
      ${!molNoAmountsMode ? `<button class="nav-btn" onclick="filterSection('sec-claims', this)">المطالبات المالية</button>` : ''}
      <button class="nav-btn" onclick="filterSection('sec-spoken', this)">المرافعة الشفهية</button>
      <button class="nav-btn" onclick="filterSection('sec-bangla', this)">বাংলা রিসার্চ ও ভবিষ্যৎ</button>
      <button class="nav-btn" onclick="filterSection('sec-prompt', this)">البرومبت الشامل</button>
    </div>
    <div class="actions">
      <button class="btn-backup" onclick="downloadEmbeddedBackup()">تحميل نسخة JSON احتياطية</button>
      <button class="btn-print" onclick="window.print()">طباعة ملونة A4 / حفظ PDF</button>
    </div>
  </div>

  <div class="container">
    <!-- SECTION 1: FORMAL MOL LEGAL MEMORANDUM -->
    <section class="panel" id="sec-mol">
      <div class="official-head">
        <div style="font-family: 'Amiri', serif; font-weight: 700; font-size: 18px; color: #064e3b;">
          سَلْطَنَةُ عُمَان — وِزَارَةُ العَمَل / المَجْلِسُ الأَعْلَى لِلْقَضَاءِ
        </div>
        <div style="font-size: 13px; color: #44403c;">
          دائرة تسوية منازعات العمل (مسقط) — المحكمة الابتدائية ببركاء (الدائرة العمالية / فردي مدني)
        </div>
        <h1>مُذَكِّرَةُ تَظَلُّمٍ قَانُونِيَّةٍ وَدَفْعٍ بِبُطْلَانِ بَلَاغِ تَرْكِ العَمَلِ (الهُرُوبِ) وَتَفْنِيدِ العَجْزِ الوَهْمِي</h1>
        <div class="meta-bar">
          <span>رقم الشكوى: <strong>${escapeHtml(CASE_METADATA.molComplaintRef)} / REF2607290085</strong></span>
          <span>التظلم: <strong>REFXG 20261009001</strong></span>
          <span>الدعوى: <strong>${escapeHtml(CASE_METADATA.sjcCaseNo)}</strong></span>
          <span>الرقم المدني: <strong>${escapeHtml(CASE_METADATA.civilId)}</strong></span>
          <span>تاريخ التصدير: <strong>${exportedDate}</strong></span>
        </div>
      </div>

      <div class="split-grid">
        <div class="box-stone">
          <strong>المدعي (العامل المتظلم):</strong>
          <div>${escapeHtml(CASE_METADATA.workerNameAr)} (${escapeHtml(CASE_METADATA.workerNickname)})</div>
          <div class="mono-muted">Civil ID: ${escapeHtml(CASE_METADATA.civilId)} · Work Permit: ${escapeHtml(CASE_METADATA.workPermitNo)}</div>
          <div>الوظيفة الفعلية: مدير فرع بركاء ومسؤول مبيعات أول (١١ سنة خدمة)</div>
        </div>
        <div class="box-stone">
          <strong>المدعى عليها (صاحب العمل):</strong>
          <div>${escapeHtml(CASE_METADATA.employerNameAr)}</div>
          <div class="mono-muted">CR Number: ${escapeHtml(CASE_METADATA.commercialRegNo)}</div>
          <div>البلاغ المطعون ببطلانه: ${escapeHtml(CASE_METADATA.desertionRefApproved)} (بعد رفض البلاغ الأول DCA-20260615063)</div>
        </div>
      </div>

      <h2 class="amiri-h2">النص الرسمي الموجّه لفضيلة القاضي والباحث العمالي</h2>
      <blockquote class="amiri-quote">${escapeHtml(judgeArabicSpeech)}</blockquote>

      <h2 class="amiri-h2">أحكام المرسوم السلطاني رقم (٥٣ / ٢٠٢٣) — النص الرسمي المدقق (mol.gov.om/Laborlaw)</h2>
      <table>
        <thead>
          <tr>
            <th>الموضوع</th>
            <th>النص الرسمي (المرسوم 53/2023)</th>
            <th>التطبيق على الملف</th>
          </tr>
        </thead>
        <tbody>
          ${verifiedLawRowsHtml}
        </tbody>
      </table>

      <h2 class="amiri-h2">مصفوفة الأدلة الـ ١٨ (حالة التحقق البشري — Veritas Control Plane)</h2>
      <p class="small-muted">تنبيه: أي عنصر غير مدعوم بمستند أصلي أو رسمي تم التحقق منه بشرياً يبقى بحالة UNVERIFIED.</p>
      <table>
        <thead>
          <tr>
            <th class="center">المعرف</th>
            <th>المستند</th>
            <th>التصنيف ومجلد Drive</th>
            <th class="center">الحالة</th>
            <th>المصدر / SHA-256</th>
          </tr>
        </thead>
        <tbody>
          ${veritasMatrixRowsHtml}
        </tbody>
      </table>

      <div class="tip-bar">
        <strong>مراجعة ما قبل الإيداع (Devil's Advocate):</strong>
        <ul style="margin:6px 18px 0 0; padding:0;">
          ${DEVILS_ADVOCATE_AUDIT_RULES.map((r) => `<li>${escapeHtml(r.titleAr)}</li>`).join('')}
        </ul>
      </div>
    </section>

    <!-- SECTION 2: SANAD GRIEVANCE LETTER -->
    <section class="panel page-break" id="sec-sanad">
      <h2 class="amiri-h2">طلب تظلم عاجل لإلغاء بلاغ ترك العمل الكيدي (مكتب سند ووزارة العمل)</h2>
      <div class="meta-bar" style="justify-content: flex-start; margin-bottom: 12px;">
        <span>رقم البلاغ: <strong>${escapeHtml(SANAD_GRIEVANCE_LETTER.referenceCode)}</strong></span>
        <span>رقم التظلم: <strong>REFXG 20261009001</strong></span>
        <span>البلاغ المرفوض سابقاً: <strong>${escapeHtml(SANAD_GRIEVANCE_LETTER.previousRejectedRef)}</strong></span>
      </div>
      <div class="card" style="white-space: pre-line; background: #fafaf9; line-height: 2;">
        ${escapeHtml(SANAD_GRIEVANCE_LETTER.bodyAr)}
      </div>
      <h3 class="amiri-h2" style="font-size: 17px;">التسلسل الزمني لكشف كيدية بلاغ الهروب</h3>
      ${timelineHtml}
    </section>

    <!-- SECTION 3: EVIDENCE & PHOTOS VAULT -->
    <section class="panel page-break" id="sec-evidence">
      <h2 class="amiri-h2">حافظة الأدلة والمستندات والصور الرسمية</h2>
      ${exhibitsHtml}
      <div class="card">
        <h3 class="amiri-title">روابط أرشيف جوجل درايف السحابي (2018 – 2026)</h3>
        <div class="drive-links">
          <a class="drive-link" href="https://drive.google.com/drive/folders/1BrPWN6UxqpvMnUDymhTfxKlpptLqrALc?usp=sharing" target="_blank">المجلد الرئيسي (Master Drive)</a>
          <a class="drive-link" href="https://drive.google.com/drive/folders/1BXux5a9Uh57yOfz6YCjjtlfqKkMyh4_z?usp=drive_link" target="_blank">2018 Records</a>
          <a class="drive-link" href="https://drive.google.com/drive/folders/19teRKlvVxHMh-yh357wFaL9J--XNWhNb?usp=drive_link" target="_blank">2019 Records</a>
          <a class="drive-link" href="https://drive.google.com/drive/folders/1EV-NtBLsuPnQk8S4kBH35-vdyPskNaxC?usp=drive_link" target="_blank">2021 Records</a>
          <a class="drive-link" href="https://drive.google.com/drive/folders/1CjkxAXnXSJF4SfITdcNnn_pq4JPj6E2A?usp=drive_link" target="_blank">2022 Records</a>
          <a class="drive-link" href="https://drive.google.com/drive/folders/1NEOtCIVOqZ84vNcitGgrcAfmr86WzfYh?usp=drive_link" target="_blank">2023 Records</a>
          <a class="drive-link" href="https://drive.google.com/drive/folders/1XdOXNcLnBTCo6OsjXVz-g15RivZ1uJ08?usp=drive_link" target="_blank">2024 Records</a>
          <a class="drive-link" href="https://drive.google.com/drive/folders/1uhBUWBPAryIa1mhFa_B3maWMud_faznQ?usp=drive_link" target="_blank">2025 Records</a>
          <a class="drive-link" href="https://drive.google.com/drive/folders/19tKV2xN3GoXt9-PNuNhW4hDgA3_5I3nq?usp=drive_link" target="_blank">2026 Records</a>
        </div>
      </div>
    </section>

    <!-- SECTION 4: BARKA COURT CHECKLIST -->
    <section class="panel page-break" id="sec-checklist">
      <h2 class="amiri-h2">قائمة المستندات المعتمدة لجلسة المحكمة الابتدائية ببركاء (١٦ بنداً × ٣ نسخ)</h2>
      ${checklistHtml}
    </section>

    ${
      !molNoAmountsMode
        ? `
    <!-- SECTION 5: FINANCIAL CLAIMS -->
    <section class="panel page-break" id="sec-claims">
      <h2 class="amiri-h2">جدول تصفية المستحقات المالية العمالية (أمام المحكمة)</h2>
      <table>
        <thead>
          <tr>
            <th class="center">م</th>
            <th>بند المطالبة</th>
            <th>طريقة الاحتساب</th>
            <th>السند القانوني</th>
            <th class="center">المبلغ (ر.ع)</th>
          </tr>
        </thead>
        <tbody>
          ${claimsRowsHtml}
          <tr class="total-row">
            <td colspan="4">إجمالي المستحقات المالية المطالب بها قانوناً:</td>
            <td class="center mono">${totalClaim.toFixed(3)} ر.ع</td>
          </tr>
        </tbody>
      </table>
    </section>`
        : ''
    }

    <!-- SECTION 6: SPOKEN DEFENSE -->
    <section class="panel page-break" id="sec-spoken">
      <h2 class="amiri-h2">دليل المرافعة الشفهية أمام القاضي (عربي / نطق صوتي / بنغالي)</h2>
      ${spokenHtml}
    </section>

    ${customNotesHtml}

    <!-- SECTION 7: MAIN WORKING EXPLAINED, BANGLA LEGAL RESEARCH & FUTURE OPTIONS -->
    <section class="panel page-break" id="sec-bangla" dir="ltr" style="text-align:left;">
      <h2 class="amiri-h2" style="font-family:'Cairo',sans-serif;">বাংলা ও ইংরেজি গাইড: অ্যাপের মূল কাজ, শ্রম আইন রিসার্চ ও ভবিষ্যৎ পরিকল্পনা</h2>
      <h3 style="font-size:16px;margin:16px 0 10px;color:#064e3b;">অংশ ১: অ্যাপের ১০টি ফিচার কীভাবে কাজ করে ও উপকারিতা</h3>
      ${banglaFeaturesHtml}
      <h3 style="font-size:16px;margin:20px 0 10px;color:#064e3b;">অংশ ২: ওমান শ্রম আইন রিসার্চ ও আপনার মামলার সুরক্ষা</h3>
      ${banglaResearchHtml}
      <h3 style="font-size:18px;margin:20px 0 12px;color:#1e3a8a;">অংশ ৩: ভবিষ্যৎ অপশন ও নিরাপদ কর্মজীবন গড়ার ৩-ধাপ রোডম্যাপ</h3>
      ${banglaFutureHtml}
      <h3 style="font-size:16px;margin:20px 0 10px;color:#78350f;">Part 4: English Explained Workflow &amp; Future Actions</h3>
      ${trilingualWorkflowHtml}
    </section>

    ${
      courtPetitionDraft
        ? `
    <!-- SECTION 7B: FINAL COURT PETITION & LEGAL RESEARCH -->
    <section class="panel page-break" id="sec-petition">
      <h2 class="amiri-h2">عريضة المحكمة النهائية والبحث القانوني المعتمد (${escapeHtml(courtPetitionDraft.caseNumber)})</h2>
      <div class="card" style="white-space: pre-wrap; line-height: 1.9;"><strong>${escapeHtml(courtPetitionDraft.subject)}</strong>

${escapeHtml(courtPetitionDraft.factsAndChronology)}

${escapeHtml(courtPetitionDraft.statutoryGrounds)}

رابعاً — الطلبات الختامية:
${courtPetitionDraft.prayersList.map((p, i) => `${i + 1}. ${escapeHtml(p)}`).join('\n')}</div>
    </section>`
        : ''
    }

    <!-- SECTION 8: FULL MASTER PROMPT -->
    <section class="panel page-break" id="sec-prompt">
      <div class="card-header">
        <h2 class="amiri-h2" style="margin:0; border:none;">البرومبت الرئيسي الشامل (Full Master Prompt)</h2>
        <button class="btn-mini" onclick="copyText(this, document.getElementById('full-master-prompt-box').innerText)">نسخ البرومبت الشامل</button>
      </div>
      <pre id="full-master-prompt-box" dir="auto" style="white-space:pre-wrap; word-break:break-word; background:#fafaf9; border:1px solid #d6d3d1; padding:16px; border-radius:8px; font-size:12px;">Plaintiff: ${escapeHtml(caseMetadata.workerNameEn)} (${escapeHtml(caseMetadata.workerNameAr)}) | Civil ID: ${escapeHtml(caseMetadata.civilId)} | Work Permit: ${escapeHtml(caseMetadata.workPermitNo)} | Joining: ${escapeHtml(caseMetadata.employmentStartDate)}
Employer: ${escapeHtml(caseMetadata.employerNameEn)} (CR: ${escapeHtml(caseMetadata.commercialRegNo)})
MOL Complaints: ${escapeHtml(caseMetadata.molComplaintRef)} (15/03/2026) &amp; REF2607290085 (29/07/2026) | Grievance: REFXG 20261009001
Al Seeb Primary Court Labour Case: ${escapeHtml(caseMetadata.sjcCaseNo)} (${escapeHtml(caseMetadata.seebCaseNo || '')}) | Isolated Barka Civil Ref: ${escapeHtml(caseMetadata.barkaCivilRefNo || '1005/1215/2026')} | Rejected Huroob: DCA-20260615063 | Malicious Approved Huroob: ${escapeHtml(caseMetadata.desertionRefApproved)} (02/08/2026, alleging 30/03/2026 — 15 days AFTER active MOL complaint!)
Actual WPS Salary (Bank Muscat): ${caseMetadata.actualMonthlySalaryOMR.toFixed(3)} OMR + ${caseMetadata.actualCommissionOMR.toFixed(3)} OMR Commission vs Sham Contract: ${caseMetadata.contractRegisteredSalaryOMR.toFixed(3)} OMR ("Waiter"/"Loader" vs 11-year Branch Manager up to 53,000 OMR/mo sales)
Shortage Rebuttal: Sub-ledger MARUF LOAN A/C shows +21.800 OMR Credit on 06/07/2024; 2,200 OMR shortage was fabricated via Master Password tampering and injecting SHAJAHAN (300+250 OMR) &amp; HAFEZ (100 OMR) loans.
Legal Basis (Royal Decree 53/2023 — Verified Ministry Text): Article 12(3) pending complaint protection; Article 53 role/contract mismatch; Articles 63–68 disciplinary investigation/notice and Art. 68 25% cap strictly for proven intentional loss/damage; Article 61 EOSB (>= 1 basic wage/year, not Art. 37); Article 82 certified sick leave (not Art. 66).

Arabic Judge Statement:
${escapeHtml(judgeArabicSpeech)}</pre>
    </section>
  </div>

  <script>
    function filterSection(id, btn) {
      document.querySelectorAll('.nav-btn').forEach(function(b) { b.classList.remove('active'); });
      if (btn) btn.classList.add('active');
      document.querySelectorAll('section.panel').forEach(function(sec) {
        if (id === 'all') {
          sec.style.display = 'block';
        } else {
          sec.style.display = (sec.id === id) ? 'block' : 'none';
        }
      });
    }
    function copyText(btn, text) {
      navigator.clipboard.writeText(text).then(function() {
        var orig = btn.innerText;
        btn.innerText = 'تم النسخ ✓';
        setTimeout(function() { btn.innerText = orig; }, 1800);
      });
    }
    function downloadEmbeddedBackup() {
      var b64 = ${JSON.stringify(embeddedBackupBase64)};
      var jsonStr = decodeURIComponent(escape(atob(b64)));
      var blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'maruf_court_dossier_backup_${exportedDate}.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  </script>
</body>
</html>`;
}
