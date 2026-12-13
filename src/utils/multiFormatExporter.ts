import { FINANCIAL_CLAIMS } from '../data/legalCaseData';
import { SANAD_GRIEVANCE_LETTER } from '../data/grievanceData';
import { BANGLA_LEGAL_RESEARCH } from '../data/banglaResearchData';
import {
  CaseMetadata,
  CourtPetitionDraft,
  CustomCaseNote,
  ExportFormat,
  ExportLanguage,
  ExportScopeOptions,
  LegalResearchEntry,
  VeritasEvidenceItem,
} from '../types/legal';

export interface MultiFormatExportPayload {
  exportLang: ExportLanguage;
  scope: ExportScopeOptions;
  molNoAmountsMode: boolean;
  caseMetadata: CaseMetadata;
  researchEntries: LegalResearchEntry[];
  courtPetitionDraft: CourtPetitionDraft;
  veritasEvidence: VeritasEvidenceItem[];
  customNotes: CustomCaseNote[];
}

function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function csvCell(val: string | number | undefined): string {
  const s = String(val ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

function pickResearchTitle(entry: LegalResearchEntry, lang: ExportLanguage): string {
  if (lang === 'bn') return entry.titleBn || entry.title;
  if (lang === 'ar') return entry.titleAr || entry.title;
  if (lang === 'all') {
    const parts = [entry.titleAr, entry.titleBn, entry.title].filter(Boolean);
    return Array.from(new Set(parts)).join(' | ');
  }
  return entry.title;
}

function pickResearchRef(entry: LegalResearchEntry, lang: ExportLanguage): string {
  if (lang === 'bn') return entry.statutoryRefBn || entry.statutoryRef;
  if (lang === 'ar') return entry.statutoryRefAr || entry.statutoryRef;
  if (lang === 'all') {
    const parts = [entry.statutoryRefAr, entry.statutoryRefBn, entry.statutoryRef].filter(Boolean);
    return Array.from(new Set(parts)).join(' | ');
  }
  return entry.statutoryRef;
}

function pickResearchSummary(entry: LegalResearchEntry, lang: ExportLanguage): string {
  if (lang === 'bn') return entry.summaryBn || entry.summary;
  if (lang === 'ar') return entry.summaryAr || entry.summary;
  if (lang === 'all') {
    const sections: string[] = [];
    if (entry.summaryAr) sections.push(`[AR] ${entry.summaryAr}`);
    if (entry.summaryBn) sections.push(`[BN] ${entry.summaryBn}`);
    sections.push(`[EN] ${entry.summary}`);
    return sections.join('\n');
  }
  return entry.summary;
}

function pickEvidenceTitle(item: VeritasEvidenceItem, lang: ExportLanguage): string {
  if (lang === 'ar') return item.titleAr || item.title;
  if (lang === 'bn') return `${item.title} (${item.titleAr})`;
  if (lang === 'all') return `${item.titleAr} | ${item.title}`;
  return item.title;
}

function getHeaderCopy(lang: ExportLanguage) {
  if (lang === 'bn') {
    return {
      docTitle: 'ওমান শ্রম আদালত ও মন্ত্রণালয় — গবেষণা, প্রমাণ ও চূড়ান্ত পিটিশন নথি',
      workerLabel: 'আবেদনকারী (শ্রমিক)',
      employerLabel: 'প্রতিপক্ষ (কোম্পানি)',
      courtLabel: 'আদালত ও মামলা নং',
      molLabel: 'শ্রম মন্ত্রণালয় রেফারেন্স',
      huroobLabel: 'হুরুপ ও অভিযোগ (গ্রেভ্যান্স)',
      researchSec: '১. যাচাইকৃত আইনি গবেষণা ফলাফল (রাজকীয় ডিক্রি ৫৩/২০২৩)',
      petitionSec: '২. চূড়ান্ত আদালত পিটিশন (Court Petition)',
      evidenceSec: '৩. সম্পূর্ণ প্রমাণ তালিকা ও OCR স্ক্যান (Veritas Evidence)',
      claimsSec: '৪. আর্থিক পাওনা হিসাব (Financial Claims)',
      notesSec: '৫. ব্যক্তিগত মামলার নোট',
      banglaLawSec: '৬. ওমান শ্রম আইন গবেষণা ও কৌশল (বাংলা সারাংশ)',
      totalLabel: 'মোট দাবি (OMR)',
    };
  }
  if (lang === 'ar') {
    return {
      docTitle: 'ملف البحث القانوني والأدلة وعريضة المحكمة النهائية — سلطنة عُمان',
      workerLabel: 'المدعي (العامل)',
      employerLabel: 'المدعى عليها (صاحب العمل)',
      courtLabel: 'المحكمة ورقم الدعوى',
      molLabel: 'مراجع وزارة العمل',
      huroobLabel: 'بلاغ الهروب والتظلم',
      researchSec: '١. نتائج البحث القانوني المعتمد (المرسوم السلطاني ٥٣/٢٠٢٣)',
      petitionSec: '٢. صحيفة الدعوى النهائية وعريضة المحكمة',
      evidenceSec: '٣. مصفوفة الأدلة الكاملة ونصوص OCR المرفقة',
      claimsSec: '٤. جدول المطالبات المالية العمالية',
      notesSec: '٥. الملاحظات والإضافات الخاصة بالملف',
      banglaLawSec: '٦. ملخص البحث بالبنغالية (اختياري)',
      totalLabel: 'إجمالي المطالبات (ر.ع)',
    };
  }
  if (lang === 'all') {
    return {
      docTitle:
        'Oman Labour Court Trilingual Dossier (العربية · বাংলা · English) — Research, Evidence & Final Petition',
      workerLabel: 'Claimant / المدعي / শ্রমিক',
      employerLabel: 'Employer / المدعى عليها / কোম্পানি',
      courtLabel: 'Court & Case / المحكمة / আদালত',
      molLabel: 'MOL Refs / وزارة العمل / মন্ত্রণালয়',
      huroobLabel: 'Huroob & Grievance / بلاغ الهروب / হুরুপ',
      researchSec: '1. Legal Research Results / البحث القانوني / আইনি গবেষণা',
      petitionSec: '2. Final Court Petition / عريضة المحكمة / চূড়ান্ত পিটিশন',
      evidenceSec: '3. All Evidence & OCR / مصفوفة الأدلة / প্রমাণ তালিকা',
      claimsSec: '4. Financial Claims / المطالبات المالية / আর্থিক দাবি',
      notesSec: '5. Custom Case Notes / الملاحظات / মামলার নোট',
      banglaLawSec: '6. Bangla Labour Law Strategy / ডিক্রি ৫৩/২০২৩ বাংলা গবেষণা',
      totalLabel: 'Total / الإجمالي / মোট (OMR)',
    };
  }
  return {
    docTitle: 'Oman Labour Court & MOL Dossier — Legal Research, Evidence & Final Petition',
    workerLabel: 'Claimant (Worker)',
    employerLabel: 'Respondent (Employer)',
    courtLabel: 'Court & Case Number',
    molLabel: 'MOL Complaint References',
    huroobLabel: 'Desertion & Grievance',
    researchSec: '1. Verified Legal Research Results (Royal Decree 53/2023)',
    petitionSec: '2. Final Editable Court Petition',
    evidenceSec: '3. Complete Evidence Matrix & OCR Records',
    claimsSec: '4. Financial Claims Breakdown',
    notesSec: '5. Custom Case Notes',
    banglaLawSec: '6. Bangla Legal Strategy Summary',
    totalLabel: 'Total Claim (OMR)',
  };
}

export function buildCsvExport(payload: MultiFormatExportPayload): string {
  const { exportLang, scope, molNoAmountsMode, caseMetadata, researchEntries, courtPetitionDraft, veritasEvidence, customNotes } = payload;
  const copy = getHeaderCopy(exportLang);
  const rows: string[] = [];

  rows.push(['SECTION', 'ID / REF', 'TITLE / CATEGORY', 'STATUTORY / SOURCE', 'STATUS / DATE', 'DETAILS / OCR / AMOUNT'].map(csvCell).join(','));

  // Case Metadata
  rows.push(['CASE_INFO', caseMetadata.sjcCaseNo, copy.workerLabel, `${caseMetadata.workerNameAr} / ${caseMetadata.workerNameEn}`, `Civil ID: ${caseMetadata.civilId}`, `Permit: ${caseMetadata.workPermitNo} | Start: ${caseMetadata.employmentStartDate} | Service: ${caseMetadata.serviceYears} yrs`].map(csvCell).join(','));
  rows.push(['CASE_INFO', caseMetadata.commercialRegNo, copy.employerLabel, `${caseMetadata.employerNameAr} / ${caseMetadata.employerNameEn}`, caseMetadata.molComplaintRef, `Huroob: ${caseMetadata.desertionRefApproved} | Grievance: REFXG 20261009001`].map(csvCell).join(','));

  if (scope.includeResearch) {
    for (const r of researchEntries) {
      rows.push([
        'LEGAL_RESEARCH',
        r.id,
        pickResearchTitle(r, exportLang),
        pickResearchRef(r, exportLang),
        `${r.sourceProvider || 'Manual'} (${r.createdAt.slice(0, 10)})`,
        pickResearchSummary(r, exportLang),
      ].map(csvCell).join(','));
    }
    if (exportLang === 'bn' || exportLang === 'all') {
      for (const b of BANGLA_LEGAL_RESEARCH) {
        rows.push([
          'BANGLA_RESEARCH',
          b.id,
          b.issueTitleBn,
          b.legalStatusBn,
          b.financialImpactBn,
          `${b.lawRuleBn} | Action: ${b.tacticalStepBn}`,
        ].map(csvCell).join(','));
      }
    }
  }

  if (scope.includeEvidence) {
    for (const ev of veritasEvidence) {
      rows.push([
        'EVIDENCE',
        ev.id,
        pickEvidenceTitle(ev, exportLang),
        `${ev.category} | ${ev.driveFolder} | ${ev.source}`,
        `${ev.status}${ev.date ? ` (${ev.date})` : ''}`,
        [ev.note, ev.ocrText ? `OCR: ${ev.ocrText}` : '', ev.sha256 ? `SHA-256: ${ev.sha256}` : '']
          .filter(Boolean)
          .join(' | '),
      ].map(csvCell).join(','));
    }
  }

  if (scope.includePetition) {
    rows.push([
      'COURT_PETITION',
      courtPetitionDraft.caseNumber,
      courtPetitionDraft.courtName,
      courtPetitionDraft.subject,
      courtPetitionDraft.updatedAt.slice(0, 10),
      `${courtPetitionDraft.factsAndChronology}\n\n${courtPetitionDraft.statutoryGrounds}\n\nPrayers:\n${courtPetitionDraft.prayersList.map((p, i) => `${i + 1}. ${p}`).join('\n')}`,
    ].map(csvCell).join(','));
  }

  if (scope.includeClaims && !molNoAmountsMode) {
    let total = 0;
    for (const c of FINANCIAL_CLAIMS) {
      total += c.amountOMR;
      rows.push([
        'FINANCIAL_CLAIM',
        `#${c.itemNumber}`,
        exportLang === 'ar' ? c.categoryAr : `${c.categoryEn} / ${c.categoryAr}`,
        c.legalArticleOman,
        `${c.amountOMR.toFixed(3)} OMR`,
        `${c.calculationMethodAr} | ${c.detailsAr}`,
      ].map(csvCell).join(','));
    }
    rows.push(['FINANCIAL_TOTAL', 'TOTAL', copy.totalLabel, 'OMR', `${total.toFixed(3)} OMR`, 'Verified after original audit'].map(csvCell).join(','));
  }

  if (scope.includeNotes) {
    for (const n of customNotes) {
      rows.push(['CUSTOM_NOTE', n.id, n.title, n.category, n.createdAt.slice(0, 10), n.content].map(csvCell).join(','));
    }
  }

  // UTF-8 BOM guarantees clean Arabic & Bangla rendering in Excel / LibreOffice / Google Sheets
  return `\uFEFF${rows.join('\r\n')}`;
}

export function buildTextExport(payload: MultiFormatExportPayload): string {
  const { exportLang, scope, molNoAmountsMode, caseMetadata, researchEntries, courtPetitionDraft, veritasEvidence, customNotes } = payload;
  const copy = getHeaderCopy(exportLang);
  const lines: string[] = [];
  const hr = '========================================================================';

  lines.push(hr);
  lines.push(copy.docTitle);
  lines.push(`Exported: ${new Date().toISOString().slice(0, 10)} | Language: ${exportLang.toUpperCase()}`);
  lines.push(hr);
  lines.push(`${copy.workerLabel}: ${caseMetadata.workerNameAr} / ${caseMetadata.workerNameEn} (Civil ID: ${caseMetadata.civilId}, Permit: ${caseMetadata.workPermitNo})`);
  lines.push(`${copy.employerLabel}: ${caseMetadata.employerNameAr} / ${caseMetadata.employerNameEn} (CR: ${caseMetadata.commercialRegNo})`);
  lines.push(`${copy.courtLabel}: ${caseMetadata.sjcCourtNameAr} — ${caseMetadata.sjcCaseNo}`);
  lines.push(`${copy.molLabel}: ${caseMetadata.molComplaintRef} & REF2607290085`);
  lines.push(`${copy.huroobLabel}: ${caseMetadata.desertionRefApproved} | Grievance: REFXG 20261009001`);
  lines.push('');

  if (scope.includeResearch) {
    lines.push(hr);
    lines.push(copy.researchSec);
    lines.push(hr);
    researchEntries.forEach((r, idx) => {
      lines.push(`[${idx + 1}] ${pickResearchTitle(r, exportLang)}`);
      lines.push(`    Ref: ${pickResearchRef(r, exportLang)}`);
      lines.push(`    Source: ${r.sourceProvider || 'Manual'}`);
      lines.push(`    ${pickResearchSummary(r, exportLang)}`);
      lines.push('');
    });
    if (exportLang === 'bn' || exportLang === 'all') {
      lines.push('--- ' + copy.banglaLawSec + ' ---');
      BANGLA_LEGAL_RESEARCH.forEach((b, idx) => {
        lines.push(`(${idx + 1}) ${b.issueTitleBn} [${b.legalStatusBn}]`);
        lines.push(`    কোম্পানির পদক্ষেপ: ${b.employerActionBn}`);
        lines.push(`    আইনি বিধান: ${b.lawRuleBn}`);
        lines.push(`    করণীয়: ${b.tacticalStepBn}`);
        lines.push('');
      });
    }
  }

  if (scope.includePetition) {
    lines.push(hr);
    lines.push(copy.petitionSec);
    lines.push(hr);
    lines.push(`${courtPetitionDraft.courtName} | ${courtPetitionDraft.caseNumber}`);
    lines.push(`Subject: ${courtPetitionDraft.subject}`);
    lines.push('');
    lines.push(courtPetitionDraft.factsAndChronology);
    lines.push('');
    lines.push(courtPetitionDraft.statutoryGrounds);
    lines.push('');
    lines.push('Prayers / الطلبات الختامية:');
    courtPetitionDraft.prayersList.forEach((p, idx) => lines.push(`  ${idx + 1}. ${p}`));
    lines.push('');
    lines.push('--- Sanad Grievance (REFXG 20261009001) ---');
    lines.push(SANAD_GRIEVANCE_LETTER.bodyAr);
    lines.push('');
  }

  if (scope.includeEvidence) {
    lines.push(hr);
    lines.push(`${copy.evidenceSec} (${veritasEvidence.length})`);
    lines.push(hr);
    veritasEvidence.forEach((ev) => {
      lines.push(`[${ev.id}] (${ev.status}) ${pickEvidenceTitle(ev, exportLang)}`);
      lines.push(`    Category: ${ev.category} | Folder: ${ev.driveFolder} | Source: ${ev.source}${ev.date ? ` | Date: ${ev.date}` : ''}`);
      if (ev.note) lines.push(`    Note: ${ev.note}`);
      if (ev.ocrText) lines.push(`    OCR: ${ev.ocrText}`);
      if (ev.sha256) lines.push(`    SHA-256: ${ev.sha256}`);
      lines.push('');
    });
  }

  if (scope.includeClaims && !molNoAmountsMode) {
    lines.push(hr);
    lines.push(copy.claimsSec);
    lines.push(hr);
    let total = 0;
    FINANCIAL_CLAIMS.forEach((c) => {
      total += c.amountOMR;
      lines.push(`${c.itemNumber}. ${c.categoryEn} / ${c.categoryAr} — ${c.amountOMR.toFixed(3)} OMR`);
      lines.push(`   Law: ${c.legalArticleOman} | Calc: ${c.calculationMethodAr}`);
    });
    lines.push(`TOTAL: ${total.toFixed(3)} OMR`);
    lines.push('');
  }

  if (scope.includeNotes && customNotes.length > 0) {
    lines.push(hr);
    lines.push(copy.notesSec);
    lines.push(hr);
    customNotes.forEach((n) => {
      lines.push(`* ${n.title} [${n.category}] (${n.createdAt.slice(0, 10)})`);
      lines.push(`  ${n.content}`);
    });
  }

  return lines.join('\n');
}

export function buildExcelWorkbookHtml(payload: MultiFormatExportPayload): string {
  const { exportLang, scope, molNoAmountsMode, caseMetadata, researchEntries, courtPetitionDraft, veritasEvidence, customNotes } = payload;
  const copy = getHeaderCopy(exportLang);
  const dir = exportLang === 'ar' ? 'rtl' : 'ltr';
  const totalClaims = FINANCIAL_CLAIMS.reduce((s, c) => s + c.amountOMR, 0);

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40" dir="${dir}">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta charset="UTF-8" />
  <!--[if gte mso 9]><xml>
    <x:ExcelWorkbook>
      <x:ExcelWorksheets>
        <x:ExcelWorksheet>
          <x:Name>Legal_Dossier</x:Name>
          <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
        </x:ExcelWorksheet>
      </x:ExcelWorksheets>
    </x:ExcelWorkbook>
  </xml><![endif]-->
  <style>
    body { font-family: 'Segoe UI', 'Noto Sans Bengali', Tahoma, Arial, sans-serif; font-size: 11pt; }
    table { border-collapse: collapse; width: 100%; margin-bottom: 18px; }
    th, td { border: 1px solid #9ca3af; padding: 6px 8px; vertical-align: top; mso-number-format:"\\@"; }
    th { background: #0c2340; color: #ffffff; font-weight: bold; }
    .sec-title { background: #c6a44b; color: #0c2340; font-weight: bold; font-size: 12pt; }
    .num { mso-number-format:"0.000"; font-weight: bold; color: #065f46; }
  </style>
</head>
<body>
  <table>
    <tr><th colspan="5">${escapeHtml(copy.docTitle)}</th></tr>
    <tr>
      <td><strong>${escapeHtml(copy.workerLabel)}</strong></td>
      <td>${escapeHtml(caseMetadata.workerNameAr)} / ${escapeHtml(caseMetadata.workerNameEn)}</td>
      <td><strong>Civil ID / Permit</strong></td>
      <td>${escapeHtml(caseMetadata.civilId)} / ${escapeHtml(caseMetadata.workPermitNo)}</td>
      <td>Joining: ${escapeHtml(caseMetadata.employmentStartDate)} (${caseMetadata.serviceYears} yrs)</td>
    </tr>
    <tr>
      <td><strong>${escapeHtml(copy.employerLabel)}</strong></td>
      <td>${escapeHtml(caseMetadata.employerNameAr)} / ${escapeHtml(caseMetadata.employerNameEn)}</td>
      <td><strong>CR / Court</strong></td>
      <td>CR ${escapeHtml(caseMetadata.commercialRegNo)} / ${escapeHtml(caseMetadata.sjcCaseNo)}</td>
      <td>MOL: ${escapeHtml(caseMetadata.molComplaintRef)} | Huroob: ${escapeHtml(caseMetadata.desertionRefApproved)}</td>
    </tr>
  </table>

  ${
    scope.includeResearch
      ? `<table>
    <tr><td colspan="4" class="sec-title">${escapeHtml(copy.researchSec)}</td></tr>
    <tr><th>#</th><th>Topic</th><th>Statutory Reference (RD 53/2023)</th><th>Research Analysis</th></tr>
    ${researchEntries
      .map(
        (r, i) => `<tr>
      <td>${i + 1}</td>
      <td><strong>${escapeHtml(pickResearchTitle(r, exportLang))}</strong></td>
      <td>${escapeHtml(pickResearchRef(r, exportLang))}</td>
      <td>${escapeHtml(pickResearchSummary(r, exportLang)).replace(/\n/g, '<br/>')}</td>
    </tr>`
      )
      .join('')}
  </table>`
      : ''
  }

  ${
    scope.includeResearch && (exportLang === 'bn' || exportLang === 'all')
      ? `<table>
    <tr><td colspan="4" class="sec-title">${escapeHtml(copy.banglaLawSec)}</td></tr>
    <tr><th>বিষয়</th><th>আইনি অবস্থা</th><th>ওমান শ্রম আইন ও প্রমাণ</th><th>কৌশলগত করণীয়</th></tr>
    ${BANGLA_LEGAL_RESEARCH.map(
      (b) => `<tr>
      <td><strong>${escapeHtml(b.issueTitleBn)}</strong></td>
      <td>${escapeHtml(b.legalStatusBn)} (${escapeHtml(b.financialImpactBn)})</td>
      <td>${escapeHtml(b.lawRuleBn)}</td>
      <td>${escapeHtml(b.tacticalStepBn)}</td>
    </tr>`
    ).join('')}
  </table>`
      : ''
  }

  ${
    scope.includeEvidence
      ? `<table>
    <tr><td colspan="6" class="sec-title">${escapeHtml(copy.evidenceSec)} (${veritasEvidence.length})</td></tr>
    <tr><th>ID</th><th>Document Title</th><th>Category / Drive Folder</th><th>Status</th><th>Source &amp; Date</th><th>OCR / Notes / SHA-256</th></tr>
    ${veritasEvidence
      .map(
        (ev) => `<tr>
      <td><strong>${escapeHtml(ev.id)}</strong></td>
      <td>${escapeHtml(pickEvidenceTitle(ev, exportLang))}</td>
      <td>${escapeHtml(ev.category)} (${escapeHtml(ev.driveFolder)})</td>
      <td><strong>${escapeHtml(ev.status)}</strong></td>
      <td>${escapeHtml(ev.source)}${ev.date ? ` (${escapeHtml(ev.date)})` : ''}</td>
      <td>${escapeHtml([ev.note, ev.ocrText ? `OCR: ${ev.ocrText}` : '', ev.sha256 ? `SHA256: ${ev.sha256}` : ''].filter(Boolean).join(' | '))}</td>
    </tr>`
      )
      .join('')}
  </table>`
      : ''
  }

  ${
    scope.includeClaims && !molNoAmountsMode
      ? `<table>
    <tr><td colspan="5" class="sec-title">${escapeHtml(copy.claimsSec)}</td></tr>
    <tr><th>#</th><th>Claim Item</th><th>Calculation Method</th><th>Legal Article</th><th>Amount (OMR)</th></tr>
    ${FINANCIAL_CLAIMS.map(
      (c) => `<tr>
      <td>${c.itemNumber}</td>
      <td>${escapeHtml(exportLang === 'ar' ? c.categoryAr : `${c.categoryEn} — ${c.categoryAr}`)}</td>
      <td>${escapeHtml(c.calculationMethodAr)}</td>
      <td>${escapeHtml(c.legalArticleOman)}</td>
      <td class="num">${c.amountOMR.toFixed(3)}</td>
    </tr>`
    ).join('')}
    <tr><td colspan="4"><strong>${escapeHtml(copy.totalLabel)}</strong></td><td class="num">${totalClaims.toFixed(3)}</td></tr>
  </table>`
      : ''
  }

  ${
    scope.includePetition
      ? `<table>
    <tr><td colspan="2" class="sec-title">${escapeHtml(copy.petitionSec)}</td></tr>
    <tr><td><strong>Court / Case</strong></td><td>${escapeHtml(courtPetitionDraft.courtName)} — ${escapeHtml(courtPetitionDraft.caseNumber)}</td></tr>
    <tr><td><strong>Subject</strong></td><td>${escapeHtml(courtPetitionDraft.subject)}</td></tr>
    <tr><td><strong>Facts &amp; Evidence</strong></td><td>${escapeHtml(courtPetitionDraft.factsAndChronology).replace(/\n/g, '<br/>')}</td></tr>
    <tr><td><strong>Statutory Grounds</strong></td><td>${escapeHtml(courtPetitionDraft.statutoryGrounds).replace(/\n/g, '<br/>')}</td></tr>
    <tr><td><strong>Prayers</strong></td><td>${courtPetitionDraft.prayersList.map((p, i) => `${i + 1}. ${escapeHtml(p)}`).join('<br/>')}</td></tr>
  </table>`
      : ''
  }

  ${
    scope.includeNotes && customNotes.length > 0
      ? `<table>
    <tr><td colspan="4" class="sec-title">${escapeHtml(copy.notesSec)}</td></tr>
    <tr><th>Title</th><th>Category</th><th>Date</th><th>Content</th></tr>
    ${customNotes
      .map(
        (n) => `<tr>
      <td>${escapeHtml(n.title)}</td>
      <td>${escapeHtml(n.category)}</td>
      <td>${escapeHtml(n.createdAt.slice(0, 10))}</td>
      <td>${escapeHtml(n.content)}</td>
    </tr>`
      )
      .join('')}
  </table>`
      : ''
  }
</body>
</html>`;
}

export function buildStandalonePrintHtml(payload: MultiFormatExportPayload): string {
  const { exportLang, scope, molNoAmountsMode, caseMetadata, researchEntries, courtPetitionDraft, veritasEvidence, customNotes } = payload;
  const copy = getHeaderCopy(exportLang);
  const dir = exportLang === 'ar' ? 'rtl' : 'ltr';
  const htmlLang = exportLang === 'all' ? 'bn' : exportLang;
  const totalClaims = FINANCIAL_CLAIMS.reduce((s, c) => s + c.amountOMR, 0);

  return `<!doctype html>
<html lang="${htmlLang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(copy.docTitle)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700&family=Noto+Sans+Bengali:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; background: #f3f1eb; color: #17202a; font-family: 'Cairo', 'Noto Sans Bengali', system-ui, sans-serif; font-size: 13.5px; line-height: 1.75; }
    .toolbar { max-width: 960px; margin: 0 auto 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px; background: #0c2340; color: #fff; padding: 10px 16px; border-radius: 10px; }
    .toolbar button { background: #c6a44b; color: #0c2340; border: none; padding: 7px 14px; border-radius: 6px; font-weight: 700; cursor: pointer; font-family: inherit; }
    .sheet { max-width: 960px; margin: 0 auto; background: #fff; border: 1px solid #d8d0c1; box-shadow: 0 8px 28px rgba(0,0,0,0.08); }
    .hero { background: #0c2340; color: #fff; padding: 26px 32px; border-bottom: 6px solid #c6a44b; }
    .hero h1 { font-family: 'Amiri', 'Noto Sans Bengali', serif; margin: 0 0 8px; font-size: 24px; }
    .hero-meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-top: 14px; font-size: 12px; }
    .hero-box { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); padding: 9px 12px; border-radius: 8px; }
    .sec { padding: 24px 32px; border-bottom: 1px solid #e7e2d8; }
    .sec h2 { font-family: 'Amiri', 'Noto Sans Bengali', serif; color: #0c2340; margin: 0 0 14px; font-size: 20px; border-bottom: 2px solid #c6a44b; padding-bottom: 6px; }
    .card { border: 1px solid #ddd6c7; background: #faf8f3; border-radius: 8px; padding: 14px; margin-bottom: 12px; page-break-inside: avoid; }
    .card-title { font-weight: 700; color: #0c2340; font-size: 14px; }
    .card-ref { font-family: monospace; font-size: 11.5px; color: #065f46; margin: 4px 0 8px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
    th, td { border: 1px solid #d8d0c1; padding: 8px; vertical-align: top; text-align: start; }
    th { background: #0c2340; color: #fff; }
    .badge { display: inline-block; padding: 2px 7px; border-radius: 4px; font-family: monospace; font-size: 10.5px; font-weight: 700; background: #e5e7eb; color: #111827; }
    .thumb { width: 72px; height: 54px; object-fit: cover; border-radius: 4px; border: 1px solid #cbd5e1; margin-top: 6px; }
    .petition-box { white-space: pre-wrap; background: #faf8f3; border: 1px solid #d8d0c1; padding: 18px; border-radius: 8px; line-height: 1.9; }
    @media print {
      @page { size: A4 portrait; margin: 12mm; }
      body { background: #fff; padding: 0; font-size: 11pt; }
      .toolbar { display: none !important; }
      .sheet { border: none; box-shadow: none; max-width: 100%; }
      .page-break { page-break-before: always; break-before: page; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span>${escapeHtml(copy.docTitle)}</span>
    <button onclick="window.print()">Print / Save PDF (A4)</button>
  </div>
  <div class="sheet">
    <div class="hero">
      <h1>${escapeHtml(copy.docTitle)}</h1>
      <div class="hero-meta">
        <div class="hero-box"><strong>${escapeHtml(copy.workerLabel)}:</strong><br/>${escapeHtml(caseMetadata.workerNameAr)} · ${escapeHtml(caseMetadata.workerNameEn)}<br/>Civil ID: ${escapeHtml(caseMetadata.civilId)} · Permit: ${escapeHtml(caseMetadata.workPermitNo)}</div>
        <div class="hero-box"><strong>${escapeHtml(copy.employerLabel)}:</strong><br/>${escapeHtml(caseMetadata.employerNameAr)} · ${escapeHtml(caseMetadata.employerNameEn)}<br/>CR: ${escapeHtml(caseMetadata.commercialRegNo)}</div>
        <div class="hero-box"><strong>${escapeHtml(copy.courtLabel)}:</strong><br/>${escapeHtml(caseMetadata.sjcCourtNameAr)}<br/>Case: ${escapeHtml(caseMetadata.sjcCaseNo)} · MOL: ${escapeHtml(caseMetadata.molComplaintRef)}</div>
      </div>
    </div>

    ${
      scope.includeResearch
        ? `<section class="sec">
      <h2>${escapeHtml(copy.researchSec)}</h2>
      ${researchEntries
        .map(
          (r, i) => `<div class="card">
        <div class="card-title">${i + 1}. ${escapeHtml(pickResearchTitle(r, exportLang))}</div>
        <div class="card-ref">${escapeHtml(pickResearchRef(r, exportLang))}</div>
        <div style="white-space:pre-line">${escapeHtml(pickResearchSummary(r, exportLang))}</div>
      </div>`
        )
        .join('')}
      ${
        exportLang === 'bn' || exportLang === 'all'
          ? `<h3 style="margin-top:18px;color:#065f46;">${escapeHtml(copy.banglaLawSec)}</h3>
        ${BANGLA_LEGAL_RESEARCH.map(
          (b) => `<div class="card">
          <div class="card-title">${escapeHtml(b.issueTitleBn)} (${escapeHtml(b.legalStatusBn)})</div>
          <p style="margin:6px 0 4px;"><strong>ওমান শ্রম আইন:</strong> ${escapeHtml(b.lawRuleBn)}</p>
          <p style="margin:0;"><strong>করণীয়:</strong> ${escapeHtml(b.tacticalStepBn)}</p>
        </div>`
        ).join('')}`
          : ''
      }
    </section>`
        : ''
    }

    ${
      scope.includeEvidence
        ? `<section class="sec page-break">
      <h2>${escapeHtml(copy.evidenceSec)} (${veritasEvidence.length})</h2>
      <table>
        <thead>
          <tr><th>ID</th><th>Document</th><th>Category / Folder</th><th>Status</th><th>Source / OCR / Hash</th></tr>
        </thead>
        <tbody>
          ${veritasEvidence
            .map(
              (ev) => `<tr>
            <td><strong>${escapeHtml(ev.id)}</strong></td>
            <td><strong>${escapeHtml(pickEvidenceTitle(ev, exportLang))}</strong>${ev.note ? `<div style="font-size:11px;color:#475569;margin-top:4px;">${escapeHtml(ev.note)}</div>` : ''}</td>
            <td>${escapeHtml(ev.category)}<br/><span style="font-family:monospace;font-size:10.5px;">${escapeHtml(ev.driveFolder)}</span>${ev.croppedImageUrl ? `<br/><img class="thumb" src="${ev.croppedImageUrl}" alt="${escapeHtml(ev.id)}" />` : ''}</td>
            <td><span class="badge">${escapeHtml(ev.status)}</span></td>
            <td>${escapeHtml(ev.source)}${ev.date ? ` (${escapeHtml(ev.date)})` : ''}${ev.ocrText ? `<div style="font-size:11px;background:#eff6ff;padding:5px;border-radius:4px;margin-top:5px;"><strong>OCR:</strong> ${escapeHtml(ev.ocrText)}</div>` : ''}${ev.sha256 ? `<div style="font-family:monospace;font-size:10px;color:#64748b;margin-top:4px;">SHA-256: ${escapeHtml(ev.sha256.slice(0, 22))}...</div>` : ''}</td>
          </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </section>`
        : ''
    }

    ${
      scope.includePetition
        ? `<section class="sec page-break" dir="rtl">
      <h2>${escapeHtml(copy.petitionSec)}</h2>
      <div class="petition-box"><strong>${escapeHtml(courtPetitionDraft.courtName)} — ${escapeHtml(courtPetitionDraft.caseNumber)}</strong>
<strong>${escapeHtml(courtPetitionDraft.subject)}</strong>

${escapeHtml(courtPetitionDraft.factsAndChronology)}

${escapeHtml(courtPetitionDraft.statutoryGrounds)}

رابعاً — الطلبات الختامية:
${courtPetitionDraft.prayersList.map((p, i) => `${i + 1}. ${escapeHtml(p)}`).join('\n')}</div>
    </section>`
        : ''
    }

    ${
      scope.includeClaims && !molNoAmountsMode
        ? `<section class="sec page-break">
      <h2>${escapeHtml(copy.claimsSec)}</h2>
      <table>
        <thead><tr><th>#</th><th>Claim</th><th>Calculation</th><th>Article</th><th>OMR</th></tr></thead>
        <tbody>
          ${FINANCIAL_CLAIMS.map(
            (c) => `<tr>
            <td>${c.itemNumber}</td>
            <td><strong>${escapeHtml(exportLang === 'ar' ? c.categoryAr : `${c.categoryEn} / ${c.categoryAr}`)}</strong></td>
            <td>${escapeHtml(c.calculationMethodAr)}</td>
            <td>${escapeHtml(c.legalArticleOman)}</td>
            <td><strong>${c.amountOMR.toFixed(3)}</strong></td>
          </tr>`
          ).join('')}
          <tr><td colspan="4"><strong>${escapeHtml(copy.totalLabel)}</strong></td><td><strong>${totalClaims.toFixed(3)} OMR</strong></td></tr>
        </tbody>
      </table>
    </section>`
        : ''
    }

    ${
      scope.includeNotes && customNotes.length > 0
        ? `<section class="sec">
      <h2>${escapeHtml(copy.notesSec)}</h2>
      ${customNotes
        .map(
          (n) => `<div class="card">
        <div class="card-title">${escapeHtml(n.title)} <span class="badge">${escapeHtml(n.category)}</span></div>
        <div style="white-space:pre-line;margin-top:6px;">${escapeHtml(n.content)}</div>
      </div>`
        )
        .join('')}
    </section>`
        : ''
    }
  </div>
</body>
</html>`;
}

export function downloadMultiFormatExport(
  format: Exclude<ExportFormat, 'pdf'>,
  payload: MultiFormatExportPayload
): string {
  const dateTag = new Date().toISOString().slice(0, 10);
  const langTag = payload.exportLang.toUpperCase();
  const baseName = `Oman_Court_Dossier_${payload.caseMetadata.civilId}_${langTag}_${dateTag}`;

  let content = '';
  let mime = 'text/plain;charset=utf-8';
  let ext = 'txt';

  if (format === 'excel') {
    content = buildExcelWorkbookHtml(payload);
    mime = 'application/vnd.ms-excel;charset=utf-8';
    ext = 'xls';
  } else if (format === 'csv') {
    content = buildCsvExport(payload);
    mime = 'text/csv;charset=utf-8';
    ext = 'csv';
  } else if (format === 'html') {
    content = buildStandalonePrintHtml(payload);
    mime = 'text/html;charset=utf-8';
    ext = 'html';
  } else {
    content = buildTextExport(payload);
    mime = 'text/plain;charset=utf-8';
    ext = 'txt';
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${baseName}.${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return `${baseName}.${ext}`;
}
