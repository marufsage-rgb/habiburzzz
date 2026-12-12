import React, { useState, useEffect } from 'react';
import {
  FileText,
  Printer,
  MessageSquare,
  PhoneCall,
  Download,
  HardDrive,
  Compass,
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
import { CASE_METADATA, FINANCIAL_CLAIMS } from './data/legalCaseData';
import { COURT_CHECKLIST_ITEMS } from './data/grievanceData';
import { DEFAULT_VERITAS_EVIDENCE } from './data/veritasEvidenceData';
import {
  CaseBackupData,
  ChainOfCustodyEntry,
  CustomCaseNote,
  EvidenceStatus,
  Language,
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

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).currentTab || 'mol-memo';
    } catch {
      // ignore storage errors
    }
    return 'mol-memo';
  });

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).lang || 'ar';
    } catch {
      // ignore
    }
    return 'ar';
  });

  const [molNoAmountsMode, setMolNoAmountsMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && typeof JSON.parse(saved).molNoAmountsMode === 'boolean') {
        return JSON.parse(saved).molNoAmountsMode;
      }
    } catch {
      // ignore
    }
    return true;
  });

  const [checkedChecklistIds, setCheckedChecklistIds] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && JSON.parse(saved).checkedChecklistIds) {
        return JSON.parse(saved).checkedChecklistIds;
      }
    } catch {
      // ignore
    }
    return getDefaultChecklistState();
  });

  const [customNotes, setCustomNotes] = useState<CustomCaseNote[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && Array.isArray(JSON.parse(saved).customNotes)) {
        return JSON.parse(saved).customNotes;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [veritasEvidence, setVeritasEvidence] = useState<VeritasEvidenceItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && Array.isArray(JSON.parse(saved).veritasEvidence)) {
        return JSON.parse(saved).veritasEvidence;
      }
    } catch {
      // ignore
    }
    return DEFAULT_VERITAS_EVIDENCE;
  });

  const [custodyLog, setCustodyLog] = useState<ChainOfCustodyEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && Array.isArray(JSON.parse(saved).custodyLog)) {
        return JSON.parse(saved).custodyLog;
      }
    } catch {
      // ignore
    }
    return [];
  });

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
          veritasEvidence,
          custodyLog,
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
    veritasEvidence,
    custodyLog,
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
    if (Array.isArray(data.veritasEvidence)) setVeritasEvidence(data.veritasEvidence);
    if (Array.isArray(data.custodyLog)) setCustodyLog(data.custodyLog);
  };

  const handleResetDefaults = () => {
    setCurrentTab('mol-memo');
    setLang('ar');
    setMolNoAmountsMode(true);
    setCheckedChecklistIds(getDefaultChecklistState());
    setCustomNotes([]);
    setVeritasEvidence(DEFAULT_VERITAS_EVIDENCE);
    setCustodyLog([]);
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
      custodyLog
    );
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Oman_MOL_Court_Full_Dossier_${CASE_METADATA.civilId}_${new Date().toISOString().slice(0, 10)}.html`;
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
        lang={lang}
        onSelectLang={setLang}
        onTriggerPrint={handleTriggerPrint}
        onOpenSanadModal={() => setShowSanadModal(true)}
        onOpenBackupModal={() => setShowBackupModal(true)}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Case Status Marquee Header */}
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
                    MOL Ref: <strong className="text-white">{CASE_METADATA.molComplaintRef} / REF2607290085</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <span className="bg-rose-950/80 text-rose-300 border border-rose-700/60 px-2.5 py-0.5 rounded">
                    البلاغ الكيدي: {CASE_METADATA.desertionRefApproved} (تظلم REFXG 20261009001)
                  </span>
                  <span className="bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 px-2.5 py-0.5 rounded">
                    الدعوى: {CASE_METADATA.sjcCaseNo}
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
                      قضية العامل <strong>حبيب الرحمن عبد البارك (معروف)</strong> ضد{' '}
                      <strong>شركة اليرموك الحديثة للتجارة ش.م.م</strong> (سجل تجاري 1834525) بعد 11 عاماً من العمل في مبيعات وإدارة فرع بركاء والمعبيلة للألمنيوم والزجاج.
                    </>
                  ) : (
                    <>
                      Case study of worker <strong>Habibur Rahman Abdul Barak (Maruf)</strong> vs{' '}
                      <strong>Al Yarmook Modern Trading LLC</strong> (CR 1834525) regarding 11 years of service in Aluminium & Glass sales in Barka & Mabellah.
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
                    {lang === 'ar'
                      ? '11 سنة (منذ 2015)'
                      : lang === 'bn'
                      ? '১১ বছর (২০১৫ থেকে)'
                      : '11 Years (Since 2015)'}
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
                    250.000 OMR / {lang === 'ar' ? 'شهر' : lang === 'bn' ? 'মাস' : 'mo'}
                  </span>
                </div>

                <div className="bg-stone-800/80 p-3 rounded-lg border border-stone-700/80">
                  <span className="text-stone-400 block text-[10px] font-mono">
                    {lang === 'ar'
                      ? 'العجز المالي المزعوم (باطل)'
                      : lang === 'bn'
                      ? 'ভুয়া শর্টেজ দাবি (খণ্ডিত)'
                      : 'Alleged Shortage (Rebutted)'}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-rose-400 font-mono">
                    2,200 OMR ({lang === 'ar' ? 'مفند' : lang === 'bn' ? 'বাতিলযোগ্য' : 'Disproven'})
                  </span>
                </div>

                <div className="bg-stone-800/80 p-3 rounded-lg border border-stone-700/80">
                  <span className="text-stone-400 block text-[10px] font-mono">
                    {molNoAmountsMode
                      ? lang === 'ar'
                        ? 'وضع وزارة العمل النشط'
                        : lang === 'bn'
                        ? 'সক্রিয় মন্ত্রণালয় মোড'
                        : 'Active MOL Mode'
                      : lang === 'ar'
                      ? 'إجمالي المطالبات العمالية'
                      : lang === 'bn'
                      ? 'মোট আইনগত পাওনা দাবি'
                      : 'Total Statutory Claims'}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-amber-400 font-mono">
                    {molNoAmountsMode
                      ? lang === 'ar'
                        ? 'المشروعية والمرسوم 53/2023'
                        : lang === 'bn'
                        ? 'শুধু আইনি বৈধতা মোড'
                        : 'Legality & Decree 53/2023'
                      : `${totalDues.toFixed(3)} OMR`}
                  </span>
                </div>
              </div>

              {/* Quick CTAs */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  onClick={() => setShowPdfPreview(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                >
                  <FileText className="w-4 h-4" />
                  <span>
                    {lang === 'ar'
                      ? 'معاينة ملف PDF الملون'
                      : lang === 'bn'
                      ? 'কালার PDF প্রিভিউ'
                      : 'Preview Color PDF Dossier'}
                  </span>
                </button>
                <button
                  onClick={handleTriggerPrint}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                >
                  <Printer className="w-4 h-4" />
                  <span>
                    {lang === 'ar' ? 'طباعة فورية (A4)' : lang === 'bn' ? 'সরাসরি A4 প্রিন্ট' : 'Direct Print A4'}
                  </span>
                </button>
                <button
                  onClick={handleQuickDownloadFullHtml}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تنزيل الموقع الكامل HTML' : lang === 'bn' ? 'সম্পূর্ণ ওয়েব HTML ডাউনলোড' : 'Download Full Web HTML'}</span>
                </button>
                <button
                  onClick={() => setShowBackupModal(true)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg text-xs font-medium transition-colors border border-stone-700"
                >
                  <HardDrive className="w-4 h-4 text-amber-400" />
                  <span>{lang === 'ar' ? 'النسخ الاحتياطي والاستعادة' : lang === 'bn' ? 'ব্যাকআপ ও রিস্টোর' : 'Backup & Restore'}</span>
                </button>
                <button
                  onClick={() => setCurrentTab('defense')}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg text-xs font-medium transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-blue-400" />
                  <span>
                    {lang === 'ar'
                      ? 'دليل المرافعة الشفهية'
                      : lang === 'bn'
                      ? 'আদালতে মৌখিক বক্তব্য'
                      : 'Verbal Pleading'}
                  </span>
                </button>
                <button
                  onClick={() => setCurrentTab('master-prompt')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-amber-700/80 hover:bg-amber-600 text-amber-50 rounded-lg text-xs font-bold transition-colors border border-amber-500/40"
                >
                  <FileText className="w-4 h-4 text-amber-300" />
                  <span>{lang === 'ar' ? 'البرومبت الشامل (Master Prompt)' : lang === 'bn' ? 'মাস্টার প্রম্পট' : 'Full Master Prompt'}</span>
                </button>
                <button
                  onClick={() => setCurrentTab('bangla-hub')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-800/90 hover:bg-emerald-700 text-emerald-50 rounded-lg text-xs font-bold transition-colors border border-emerald-500/40"
                >
                  <Compass className="w-4 h-4 text-emerald-300" />
                  <span>
                    {lang === 'ar'
                      ? 'الدليل والبحث والفرص (بنغالي)'
                      : lang === 'bn'
                      ? 'সব ফিচার, রিসার্চ ও ভবিষ্যৎ'
                      : 'All Working & Future Guide'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Contextual Working & Future Step Explained Text Banner */}
        <MainWorkingExplainer
          currentTab={currentTab}
          lang={lang}
          onSelectTab={setCurrentTab}
        />

        {/* Tab Views */}
        <div className="no-print">
          {currentTab === 'mol-memo' && (
            <LegalMemorandumPage
              lang={lang}
              molNoAmountsMode={molNoAmountsMode}
              onToggleMolNoAmounts={setMolNoAmountsMode}
              onOpenPrintDossier={() => setShowPdfPreview(true)}
              evidence={veritasEvidence}
              custodyLog={custodyLog}
              onUpdateEvidenceStatus={handleUpdateEvidenceStatus}
              onRecordEvidenceFile={handleRecordEvidenceFile}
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

        {/* Emergency Assistance Footer Card */}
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
        veritasEvidence={veritasEvidence}
        custodyLog={custodyLog}
        onRestoreBackup={handleRestoreBackup}
        onResetDefaults={handleResetDefaults}
        onAddNote={handleAddNote}
        onDeleteNote={handleDeleteNote}
      />
    </div>
  );
}
