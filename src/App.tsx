import React, { useState, useEffect } from 'react';
import {
  FileText,
  Printer,
  MessageSquare,
  PhoneCall,
  Download,
  HardDrive,
  Compass,
  Crop,
  Scale,
  Sliders,
} from 'lucide-react';
import { Header } from './components/Header';
import { LegalMemorandumPage } from './components/LegalMemorandumPage';
import { LegalMemoView } from './components/LegalMemoView';
import { EvidencePhotosVault } from './components/EvidencePhotosVault';
import { DesertionRebuttalSection } from './components/DesertionRebuttalSection';
import { FinancialReconciliationSheet } from './components/FinancialReconciliationSheet';
import { VerbalDefenseAssistant } from './components/VerbalDefenseAssistant';
import { PrintablePdfDossier } from './components/PrintablePdfDossier';
import { CourtChecklistView } from './components/CourtChecklistView';
import { SanadGrievanceModal } from './components/SanadGrievanceModal';
import { BackupRestoreModal } from './components/BackupRestoreModal';
import { MasterPromptView } from './components/MasterPromptView';
import { BanglaResearchBenefitsHub } from './components/BanglaResearchBenefitsHub';
import { MainWorkingExplainer } from './components/MainWorkingExplainer';
import { CropOcrAiLab } from './components/CropOcrAiLab';
import { ControlSettingsPanel } from './components/ControlSettingsPanel';
import { ResearchCourtPetitionStudio } from './components/ResearchCourtPetitionStudio';
import { CASE_METADATA, FINANCIAL_CLAIMS } from './data/legalCaseData';
import { COURT_CHECKLIST_ITEMS } from './data/grievanceData';
import { DEFAULT_VERITAS_EVIDENCE } from './data/veritasEvidenceData';
import {
  DEFAULT_CONTROL_SETTINGS,
  DEFAULT_LEGAL_RESEARCH_ENTRIES,
  buildCourtPetitionDraft,
} from './data/controlDefaults';
import {
  AiLabRunRecord,
  CaseBackupData,
  CaseMetadata,
  ChainOfCustodyEntry,
  ControlSystemSettings,
  CourtPetitionDraft,
  CustomCaseNote,
  EvidenceStatus,
  Language,
  LegalResearchEntry,
  VeritasEvidenceItem,
} from './types/legal';
import { generateFullWebHtml } from './utils/fullHtmlExporter';

import courtDossierImg from './assets/images/oman_court_dossier_seal_1791183072126.jpg';

const STORAGE_KEY = 'oman_mol_court_dossier_state_v2';

function getDefaultChecklistState(): Record<string, boolean> {
  const initial: Record<string, boolean> = {};
  for (const item of COURT_CHECKLIST_ITEMS) {
    initial[item.id] = true;
  }
  return initial;
}

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed[key] !== undefined) {
        return parsed[key] as T;
      }
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>(() =>
    readStoredJson<string>('currentTab', 'mol-memo')
  );
  const [lang, setLang] = useState<Language>(() => readStoredJson<Language>('lang', 'ar'));
  const [molNoAmountsMode, setMolNoAmountsMode] = useState<boolean>(() =>
    readStoredJson<boolean>('molNoAmountsMode', true)
  );
  const [checkedChecklistIds, setCheckedChecklistIds] = useState<Record<string, boolean>>(() =>
    readStoredJson<Record<string, boolean>>('checkedChecklistIds', getDefaultChecklistState())
  );
  const [customNotes, setCustomNotes] = useState<CustomCaseNote[]>(() =>
    readStoredJson<CustomCaseNote[]>('customNotes', [])
  );
  const [caseMetadata, setCaseMetadata] = useState<CaseMetadata>(() =>
    readStoredJson<CaseMetadata>('caseMetadata', CASE_METADATA)
  );
  const [veritasEvidence, setVeritasEvidence] = useState<VeritasEvidenceItem[]>(() =>
    readStoredJson<VeritasEvidenceItem[]>('veritasEvidence', DEFAULT_VERITAS_EVIDENCE)
  );
  const [custodyLog, setCustodyLog] = useState<ChainOfCustodyEntry[]>(() =>
    readStoredJson<ChainOfCustodyEntry[]>('custodyLog', [])
  );
  const [controlSettings, setControlSettings] = useState<ControlSystemSettings>(() => {
    const stored = readStoredJson<Partial<ControlSystemSettings>>('controlSettings', {});
    return {
      ...DEFAULT_CONTROL_SETTINGS,
      ...stored,
      visibleTabs: {
        ...DEFAULT_CONTROL_SETTINGS.visibleTabs,
        ...(stored.visibleTabs || {}),
      },
      aiProviders: {
        ...DEFAULT_CONTROL_SETTINGS.aiProviders,
        ...(stored.aiProviders || {}),
      },
    };
  });
  const [aiLabRuns, setAiLabRuns] = useState<AiLabRunRecord[]>(() =>
    readStoredJson<AiLabRunRecord[]>('aiLabRuns', [])
  );
  const [researchEntries, setResearchEntries] = useState<LegalResearchEntry[]>(() =>
    readStoredJson<LegalResearchEntry[]>('researchEntries', DEFAULT_LEGAL_RESEARCH_ENTRIES)
  );
  const [courtPetitionDraft, setCourtPetitionDraft] = useState<CourtPetitionDraft>(() =>
    readStoredJson<CourtPetitionDraft>(
      'courtPetitionDraft',
      buildCourtPetitionDraft(
        CASE_METADATA,
        DEFAULT_VERITAS_EVIDENCE,
        DEFAULT_LEGAL_RESEARCH_ENTRIES
      )
    )
  );

  const [showPdfPreview, setShowPdfPreview] = useState<boolean>(false);
  const [showSanadModal, setShowSanadModal] = useState<boolean>(false);
  const [showBackupModal, setShowBackupModal] = useState<boolean>(false);

  // Auto-save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentTab,
          lang,
          molNoAmountsMode,
          checkedChecklistIds,
          customNotes,
          caseMetadata,
          veritasEvidence,
          custodyLog,
          controlSettings,
          aiLabRuns,
          researchEntries,
          courtPetitionDraft,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    currentTab,
    lang,
    molNoAmountsMode,
    checkedChecklistIds,
    customNotes,
    caseMetadata,
    veritasEvidence,
    custodyLog,
    controlSettings,
    aiLabRuns,
    researchEntries,
    courtPetitionDraft,
  ]);

  const totalDues = FINANCIAL_CLAIMS.reduce((acc, curr) => acc + curr.amountOMR, 0);

  const handleTriggerPrint = () => {
    window.print();
  };

  const handleToggleChecklistItem = (id: string) => {
    setCheckedChecklistIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleUpdateEvidenceStatus = (id: string, status: EvidenceStatus) => {
    setVeritasEvidence((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  const handleUpdateEvidenceItem = (updated: VeritasEvidenceItem) => {
    setVeritasEvidence((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleAddEvidenceItem = (item: Omit<VeritasEvidenceItem, 'id'> & { id?: string }) => {
    setVeritasEvidence((prev) => {
      const nextNum = prev.length + 1;
      const newId = item.id || `E-${String(nextNum).padStart(2, '0')}`;
      return [
        ...prev,
        {
          ...item,
          id: prev.some((e) => e.id === newId) ? `E-${Date.now().toString().slice(-4)}` : newId,
        },
      ];
    });
  };

  const handleDeleteEvidenceItem = (id: string) => {
    setVeritasEvidence((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRecordEvidenceFile = (payload: {
    evidenceId: string;
    fileName: string;
    sha256: string;
    source: string;
    driveFolder: string;
    driveFileId?: string;
    driveFileUrl?: string;
    notes?: string;
  }) => {
    const timestamp = new Date().toISOString();
    // Never auto-mark VERIFIED; advance UNVERIFIED -> EXTRACTED when original file is attached
    setVeritasEvidence((prev) =>
      prev.map((item) => {
        if (item.id !== payload.evidenceId) return item;
        const nextStatus: EvidenceStatus =
          item.status === 'UNVERIFIED' ? 'EXTRACTED' : item.status;
        return {
          ...item,
          status: nextStatus,
          source: payload.source,
          sha256: payload.sha256,
          fileName: payload.fileName,
          driveFileId: payload.driveFileId || item.driveFileId,
          driveFileUrl: payload.driveFileUrl || item.driveFileUrl,
          receivedAt: timestamp,
          note: payload.notes || item.note,
        };
      })
    );
    const entry: ChainOfCustodyEntry = {
      id: `custody-${Date.now()}`,
      evidenceId: payload.evidenceId,
      fileName: payload.fileName,
      sha256: payload.sha256,
      source: payload.source,
      driveFolder: payload.driveFolder,
      driveFileId: payload.driveFileId,
      driveFileUrl: payload.driveFileUrl,
      receivedAt: timestamp,
      recordedStatus: 'EXTRACTED',
      notes: payload.notes,
    };
    setCustodyLog((prev) => [entry, ...prev]);
  };

  const handleAttachCroppedEvidence = (payload: {
    targetEvidenceId: string;
    newTitle?: string;
    newTitleAr?: string;
    newCategory?: string;
    driveFolder?: string;
    fileName: string;
    sha256: string;
    croppedImageUrl: string;
    ocrText: string;
  }) => {
    const timestamp = new Date().toISOString();
    if (payload.targetEvidenceId === 'NEW') {
      const nextId = `E-${String(veritasEvidence.length + 1).padStart(2, '0')}`;
      const newEntry: VeritasEvidenceItem = {
        id: veritasEvidence.some((e) => e.id === nextId)
          ? `E-${Date.now().toString().slice(-4)}`
          : nextId,
        title: payload.newTitle || 'Cropped Document Scan',
        titleAr: payload.newTitleAr || 'مستند مرفق ومقصوص عبر OCR',
        category: payload.newCategory || 'Uploaded Scan',
        driveFolder: payload.driveFolder || '02_MOL_FILINGS',
        status: 'EXTRACTED',
        source: 'Local Crop Studio + SHA-256 Intake',
        fileName: payload.fileName,
        sha256: payload.sha256,
        croppedImageUrl: payload.croppedImageUrl,
        ocrText: payload.ocrText,
        receivedAt: timestamp,
        isCustom: true,
      };
      setVeritasEvidence((prev) => [...prev, newEntry]);
    } else {
      setVeritasEvidence((prev) =>
        prev.map((item) => {
          if (item.id !== payload.targetEvidenceId) return item;
          const nextStatus: EvidenceStatus =
            item.status === 'UNVERIFIED' ? 'EXTRACTED' : item.status;
          return {
            ...item,
            status: nextStatus,
            fileName: payload.fileName,
            sha256: payload.sha256,
            croppedImageUrl: payload.croppedImageUrl,
            ocrText: payload.ocrText || item.ocrText,
            receivedAt: timestamp,
          };
        })
      );
    }
  };

  const handleSaveLabRun = (run: AiLabRunRecord) => {
    setAiLabRuns((prev) => [run, ...prev].slice(0, 15));
  };

  const handleAddResearch = (entry: Omit<LegalResearchEntry, 'id' | 'createdAt'>) => {
    setResearchEntries((prev) => [
      {
        ...entry,
        id: `res-${Date.now()}`,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const handleDeleteResearch = (id: string) => {
    setResearchEntries((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAppendToPetition = (text: string) => {
    setCourtPetitionDraft((prev) => ({
      ...prev,
      statutoryGrounds: `${prev.statutoryGrounds}\n\n${text}`,
      updatedAt: new Date().toISOString(),
    }));
    setCurrentTab('petition-research');
  };

  const handleAddNote = (note: Omit<CustomCaseNote, 'id' | 'createdAt'>) => {
    const newNote: CustomCaseNote = {
      ...note,
      id: `note-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setCustomNotes((prev) => [newNote, ...prev]);
  };

  const handleDeleteNote = (id: string) => {
    setCustomNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleRestoreBackup = (data: CaseBackupData) => {
    if (data.lang) setLang(data.lang);
    if (data.currentTab) setCurrentTab(data.currentTab);
    if (typeof data.molNoAmountsMode === 'boolean') setMolNoAmountsMode(data.molNoAmountsMode);
    if (data.checkedChecklistIds) setCheckedChecklistIds(data.checkedChecklistIds);
    if (Array.isArray(data.customNotes)) setCustomNotes(data.customNotes);
    if (data.caseMetadata) setCaseMetadata(data.caseMetadata);
    if (Array.isArray(data.veritasEvidence)) setVeritasEvidence(data.veritasEvidence);
    if (Array.isArray(data.custodyLog)) setCustodyLog(data.custodyLog);
    if (data.controlSettings) setControlSettings(data.controlSettings);
    if (Array.isArray(data.aiLabRuns)) setAiLabRuns(data.aiLabRuns);
    if (Array.isArray(data.researchEntries)) setResearchEntries(data.researchEntries);
    if (data.courtPetitionDraft) setCourtPetitionDraft(data.courtPetitionDraft);
  };

  const handleResetDefaults = () => {
    setCurrentTab('mol-memo');
    setLang('ar');
    setMolNoAmountsMode(true);
    setCheckedChecklistIds(getDefaultChecklistState());
    setCustomNotes([]);
    setCaseMetadata(CASE_METADATA);
    setVeritasEvidence(DEFAULT_VERITAS_EVIDENCE);
    setCustodyLog([]);
    setControlSettings(DEFAULT_CONTROL_SETTINGS);
    setAiLabRuns([]);
    setResearchEntries(DEFAULT_LEGAL_RESEARCH_ENTRIES);
    setCourtPetitionDraft(
      buildCourtPetitionDraft(
        CASE_METADATA,
        DEFAULT_VERITAS_EVIDENCE,
        DEFAULT_LEGAL_RESEARCH_ENTRIES
      )
    );
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleQuickDownloadFullHtml = () => {
    const html = generateFullWebHtml(
      checkedChecklistIds,
      customNotes,
      molNoAmountsMode,
      veritasEvidence,
      custodyLog,
      caseMetadata,
      researchEntries,
      courtPetitionDraft
    );
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Oman_MOL_Court_Full_Dossier_${caseMetadata.civilId}_${new Date().toISOString().slice(0, 10)}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="min-h-screen bg-stone-100 text-stone-900 font-arabic-heading pb-16"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Top Bar */}
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        visibleTabs={controlSettings.visibleTabs}
        lang={lang}
        onSelectLang={setLang}
        onTriggerPrint={handleTriggerPrint}
        onOpenSanadModal={() => setShowSanadModal(true)}
        onOpenBackupModal={() => setShowBackupModal(true)}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Case Status Marquee Header (Toggleable via Control Settings) */}
        {controlSettings.showHeroMarquee && (
          <div className="no-print bg-stone-900 text-white rounded-2xl overflow-hidden border border-stone-800 shadow-md">
            <div className="relative">
              <div className="absolute inset-0 opacity-20 overflow-hidden pointer-events-none">
                <img
                  src={courtDossierImg}
                  alt="Oman Judicial Court File"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/80 to-transparent"></div>
              </div>

              <div className="relative p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded bg-amber-600/30 border border-amber-500/50 text-amber-300 font-bold font-mono">
                      وزارة العمل — سلطنة عمان
                    </span>
                    <span className="text-stone-300 font-mono">
                      MOL Ref: <strong className="text-white">{caseMetadata.molComplaintRef} / REF2607290085</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="bg-rose-950/80 text-rose-300 border border-rose-700/60 px-2.5 py-0.5 rounded">
                      البلاغ الكيدي: {caseMetadata.desertionRefApproved} (تظلم REFXG 20261009001)
                    </span>
                    <span className="bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 px-2.5 py-0.5 rounded">
                      الدعوى: {caseMetadata.sjcCaseNo}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white font-arabic-calligraphy tracking-tight leading-tight">
                    {lang === 'ar' ? (
                      <>ملف الدعوى العمالية وتفنيد العجز المالي وبلاغ الهروب الكيدي</>
                    ) : lang === 'bn' ? (
                      <>ওমান শ্রম আদালত মামলা ফাইল: শর্টেজ ও হুরুপ খণ্ডন দলিল</>
                    ) : (
                      <>Oman Labour Court Legal Dossier: Rebuttal of Shortage & False Desertion</>
                    )}
                  </h1>
                  <p className="text-stone-300 text-xs sm:text-sm max-w-4xl leading-relaxed">
                    {lang === 'ar' ? (
                      <>
                        قضية العامل <strong>{caseMetadata.workerNameAr} ({caseMetadata.workerNickname})</strong> ضد{' '}
                        <strong>{caseMetadata.employerNameAr}</strong> (سجل تجاري {caseMetadata.commercialRegNo}) بعد {caseMetadata.serviceYears} عاماً من العمل في مبيعات وإدارة فرع بركاء والمعبيلة للألمنيوم والزجاج.
                      </>
                    ) : (
                      <>
                        Case study of worker <strong>{caseMetadata.workerNameEn}</strong> vs{' '}
                        <strong>{caseMetadata.employerNameEn}</strong> (CR {caseMetadata.commercialRegNo}) regarding {caseMetadata.serviceYears} years of service in Aluminium & Glass sales in Barka & Mabellah.
                      </>
                    )}
                  </p>
                </div>

                {/* Quick Case Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-stone-800 text-xs">
                  <div className="bg-stone-800/80 p-3 rounded-lg border border-stone-700/80">
                    <span className="text-stone-400 block text-[10px] font-mono">
                      {lang === 'ar'
                        ? 'مدة الخدمة المتواصلة'
                        : lang === 'bn'
                        ? 'মোট চাকরির মেয়াদ'
                        : 'Continuous Service'}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-white font-mono">
                      {caseMetadata.serviceYears} Yrs ({caseMetadata.employmentStartDate})
                    </span>
                  </div>

                  <div className="bg-stone-800/80 p-3 rounded-lg border border-stone-700/80">
                    <span className="text-stone-400 block text-[10px] font-mono">
                      {lang === 'ar'
                        ? 'الراتب الفعلي المثبت (WPS)'
                        : lang === 'bn'
                        ? 'ব্যাংক আসল বেতন (WPS)'
                        : 'Verified WPS Salary'}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-emerald-400 font-mono">
                      {caseMetadata.actualMonthlySalaryOMR.toFixed(3)} OMR / mo
                    </span>
                  </div>

                  <div className="bg-stone-800/80 p-3 rounded-lg border border-stone-700/80">
                    <span className="text-stone-400 block text-[10px] font-mono">
                      {lang === 'ar'
                        ? 'الأدلة القابلة للتعديل'
                        : lang === 'bn'
                        ? 'সম্পাদনাযোগ্য প্রমাণ'
                        : 'Editable Evidence'}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-amber-300 font-mono">
                      {veritasEvidence.length} Items (E-01..E-{veritasEvidence.length})
                    </span>
                  </div>

                  <div className="bg-stone-800/80 p-3 rounded-lg border border-stone-700/80">
                    <span className="text-stone-400 block text-[10px] font-mono">
                      {molNoAmountsMode ? 'Active MOL Mode' : 'Total Statutory Claims'}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-amber-400 font-mono">
                      {molNoAmountsMode ? 'Legality & Decree 53/2023' : `${totalDues.toFixed(3)} OMR`}
                    </span>
                  </div>
                </div>

                {/* Quick CTAs */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    onClick={() => setCurrentTab('ocr-lab')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0c2340] hover:bg-[#173a66] text-white rounded-lg text-xs font-bold border border-[#c6a44b]/60 transition-colors shadow-sm"
                  >
                    <Crop className="w-4 h-4 text-[#c6a44b]" />
                    <span>Crop Image & AI OCR Lab</span>
                  </button>
                  <button
                    onClick={() => setCurrentTab('petition-research')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                  >
                    <Scale className="w-4 h-4" />
                    <span>Research & Court Petition</span>
                  </button>
                  <button
                    onClick={() => setShowPdfPreview(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Preview Color PDF</span>
                  </button>
                  <button
                    onClick={handleTriggerPrint}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print A4</span>
                  </button>
                  <button
                    onClick={handleQuickDownloadFullHtml}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Full HTML</span>
                  </button>
                  <button
                    onClick={() => setShowBackupModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg text-xs font-medium transition-colors border border-stone-700"
                  >
                    <HardDrive className="w-4 h-4 text-amber-400" />
                    <span>Backup / Restore</span>
                  </button>
                  <button
                    onClick={() => setCurrentTab('control-studio')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg text-xs font-medium transition-colors border border-stone-700"
                  >
                    <Sliders className="w-4 h-4 text-amber-400" />
                    <span>Control Panel</span>
                  </button>
                  <button
                    onClick={() => setCurrentTab('defense')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg text-xs font-medium transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 text-blue-400" />
                    <span>Verbal Pleading</span>
                  </button>
                  <button
                    onClick={() => setCurrentTab('bangla-hub')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-900/90 hover:bg-emerald-800 text-emerald-50 rounded-lg text-xs font-bold transition-colors border border-emerald-500/40"
                  >
                    <Compass className="w-4 h-4 text-emerald-300" />
                    <span>All Working Guide</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Contextual Working & Future Step Explained Text Banner (Toggleable via Control Settings) */}
        {controlSettings.showExplainerBanner && (
          <MainWorkingExplainer
            currentTab={currentTab}
            lang={lang}
            onSelectTab={setCurrentTab}
          />
        )}

        {/* Tab Views */}
        <div className="no-print">
          {currentTab === 'mol-memo' && (
            <LegalMemorandumPage
              lang={lang}
              caseMetadata={caseMetadata}
              molNoAmountsMode={molNoAmountsMode}
              onToggleMolNoAmounts={setMolNoAmountsMode}
              onOpenPrintDossier={() => setShowPdfPreview(true)}
              evidence={veritasEvidence}
              custodyLog={custodyLog}
              onUpdateEvidenceStatus={handleUpdateEvidenceStatus}
              onUpdateEvidenceItem={handleUpdateEvidenceItem}
              onAddEvidenceItem={handleAddEvidenceItem}
              onDeleteEvidenceItem={handleDeleteEvidenceItem}
              onRecordEvidenceFile={handleRecordEvidenceFile}
            />
          )}

          {currentTab === 'ocr-lab' && (
            <CropOcrAiLab
              lang={lang}
              settings={controlSettings}
              caseMetadata={caseMetadata}
              evidenceItems={veritasEvidence}
              labRuns={aiLabRuns}
              onSaveLabRun={handleSaveLabRun}
              onAttachCroppedEvidence={handleAttachCroppedEvidence}
              onAddResearchFromLab={(title, statutoryRef, summary, sourceProvider) =>
                handleAddResearch({ title, statutoryRef, summary, sourceProvider })
              }
              onAppendToPetition={handleAppendToPetition}
              onOpenSettingsTab={() => setCurrentTab('control-studio')}
            />
          )}

          {currentTab === 'petition-research' && (
            <ResearchCourtPetitionStudio
              lang={lang}
              settings={controlSettings}
              caseMetadata={caseMetadata}
              evidenceItems={veritasEvidence}
              researchEntries={researchEntries}
              onAddResearch={handleAddResearch}
              onDeleteResearch={handleDeleteResearch}
              petitionDraft={courtPetitionDraft}
              onUpdatePetition={setCourtPetitionDraft}
            />
          )}

          {currentTab === 'control-studio' && (
            <ControlSettingsPanel
              lang={lang}
              settings={controlSettings}
              onUpdateSettings={setControlSettings}
              caseMetadata={caseMetadata}
              onUpdateCaseMetadata={setCaseMetadata}
              onResetAllCustom={handleResetDefaults}
              onNavigateTab={setCurrentTab}
            />
          )}

          {currentTab === 'memo' && (
            <LegalMemoView
              lang={lang}
              onOpenPrintDossier={() => setShowPdfPreview(true)}
            />
          )}

          {currentTab === 'evidence' && (
            <EvidencePhotosVault
              lang={lang}
              onOpenPrintDossier={() => setShowPdfPreview(true)}
              onOpenCropStudio={() => setCurrentTab('ocr-lab')}
              veritasEvidence={veritasEvidence}
              custodyLog={custodyLog}
              onRecordEvidenceFile={handleRecordEvidenceFile}
            />
          )}

          {currentTab === 'rebuttal' && (
            <DesertionRebuttalSection
              lang={lang}
              onOpenSanadModal={() => setShowSanadModal(true)}
            />
          )}

          {currentTab === 'checklist' && (
            <CourtChecklistView
              lang={lang}
              onOpenPrintDossier={() => setShowPdfPreview(true)}
              checkedItems={checkedChecklistIds}
              onToggleCheck={handleToggleChecklistItem}
            />
          )}

          {currentTab === 'financial' && (
            <FinancialReconciliationSheet lang={lang} />
          )}

          {currentTab === 'defense' && (
            <VerbalDefenseAssistant lang={lang} />
          )}

          {currentTab === 'master-prompt' && (
            <MasterPromptView
              lang={lang}
              molNoAmountsMode={molNoAmountsMode}
              checkedChecklistIds={checkedChecklistIds}
              customNotes={customNotes}
            />
          )}

          {currentTab === 'bangla-hub' && (
            <BanglaResearchBenefitsHub
              lang={lang}
              onSelectTab={setCurrentTab}
              onOpenPdfPreview={() => setShowPdfPreview(true)}
              onOpenSanadModal={() => setShowSanadModal(true)}
              onOpenBackupModal={() => setShowBackupModal(true)}
              onDownloadFullHtml={handleQuickDownloadFullHtml}
            />
          )}
        </div>

        {/* Emergency Assistance Footer Card (Toggleable via Control Settings) */}
        {controlSettings.showHelplinesFooter && (
          <div className="no-print bg-white rounded-xl border border-stone-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
              <h4 className="font-bold text-xs text-stone-900 flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-emerald-600" />
                <span>أرقام الطوارئ والمساعدة القانونية المجانية للعمال بسلطنة عمان:</span>
              </h4>
              <span className="text-[11px] text-stone-500 font-mono">Official Helplines</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-stone-700">
              <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                <span className="font-bold block text-slate-900">وزارة العمل — الخط الساخن:</span>
                <span className="font-mono text-emerald-800 font-bold text-sm">80077000</span>
                <p className="text-[10px] text-stone-500 mt-1">متابعة الشكاوى وبلاغات العمل</p>
              </div>

              <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                <span className="font-bold block text-slate-900">سفارة بنجلاديش بمسقط (قسم العمل):</span>
                <span className="font-mono text-emerald-800 font-bold text-sm">+968 2460 3328</span>
                <p className="text-[10px] text-stone-500 mt-1">الخط الساخن: +968 9675 2266 (24 ساعة)</p>
              </div>

              <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                <span className="font-bold block text-slate-900">اللجنة العمانية لحقوق الإنسان:</span>
                <span className="font-mono text-emerald-800 font-bold text-sm">80077444</span>
                <p className="text-[10px] text-stone-500 mt-1">حظر حجز الجوازات والترحيل القسري</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Printable PDF Dossier */}
      <PrintablePdfDossier
        isPreviewMode={showPdfPreview}
        onClosePreview={() => setShowPdfPreview(false)}
        molNoAmountsMode={molNoAmountsMode}
        onToggleMolNoAmounts={setMolNoAmountsMode}
        checkedChecklistIds={checkedChecklistIds}
        customNotes={customNotes}
      />

      {/* Sanad Office Grievance Letter Modal */}
      <SanadGrievanceModal
        isOpen={showSanadModal}
        onClose={() => setShowSanadModal(false)}
        lang={lang}
      />

      {/* Backup, Restore & Full Web HTML Download Modal */}
      <BackupRestoreModal
        isOpen={showBackupModal}
        onClose={() => setShowBackupModal(false)}
        lang={lang}
        currentTab={currentTab}
        molNoAmountsMode={molNoAmountsMode}
        checkedChecklistIds={checkedChecklistIds}
        customNotes={customNotes}
        caseMetadata={caseMetadata}
        veritasEvidence={veritasEvidence}
        custodyLog={custodyLog}
        controlSettings={controlSettings}
        aiLabRuns={aiLabRuns}
        researchEntries={researchEntries}
        courtPetitionDraft={courtPetitionDraft}
        onRestoreBackup={handleRestoreBackup}
        onResetDefaults={handleResetDefaults}
        onAddNote={handleAddNote}
        onDeleteNote={handleDeleteNote}
      />
    </div>
  );
}
