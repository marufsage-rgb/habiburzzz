import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  FileCode2,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  X,
  HardDrive,
  Plus,
  Trash2,
  Save,
} from 'lucide-react';
import {
  AiLabRunRecord,
  CaseBackupData,
  CaseMetadata,
  ChainOfCustodyEntry,
  ControlSystemSettings,
  CourtPetitionDraft,
  CustomCaseNote,
  DriveConnectionConfig,
  DualLedgerEntry,
  Language,
  LegalResearchEntry,
  VeritasEvidenceItem,
} from '../types/legal';
import { CASE_METADATA } from '../data/legalCaseData';
import { generateFullWebHtml } from '../utils/fullHtmlExporter';
import {
  CompanyReconciliationRecord,
  PersonalCredentialItem,
  PersonalVaultBackupSchema,
} from '../types/vault';
import { stripApiKeysFromSettings } from '../utils/aiPayload';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  currentTab: string;
  molNoAmountsMode: boolean;
  checkedChecklistIds: Record<string, boolean>;
  customNotes: CustomCaseNote[];
  caseMetadata?: CaseMetadata;
  veritasEvidence?: VeritasEvidenceItem[];
  custodyLog?: ChainOfCustodyEntry[];
  controlSettings?: ControlSystemSettings;
  aiLabRuns?: AiLabRunRecord[];
  researchEntries?: LegalResearchEntry[];
  courtPetitionDraft?: CourtPetitionDraft;
  driveConnection?: DriveConnectionConfig;
  dualLedger?: DualLedgerEntry[];
  personalVault?: PersonalCredentialItem[];
  companyErpRecords?: CompanyReconciliationRecord[];
  onRestoreBackup: (data: CaseBackupData) => void;
  onRestorePersonalVault?: (creds: PersonalCredentialItem[]) => void;
  onResetDefaults: () => void;
  onAddNote: (note: Omit<CustomCaseNote, 'id' | 'createdAt'>) => void;
  onDeleteNote: (id: string) => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  isOpen,
  onClose,
  lang,
  currentTab,
  molNoAmountsMode,
  checkedChecklistIds,
  customNotes,
  caseMetadata = CASE_METADATA,
  veritasEvidence,
  custodyLog,
  controlSettings,
  aiLabRuns,
  researchEntries,
  courtPetitionDraft,
  driveConnection,
  dualLedger,
  personalVault = [],
  onRestoreBackup,
  onRestorePersonalVault,
  onResetDefaults,
  onAddNote,
  onDeleteNote,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pendingRestore, setPendingRestore] = useState<CaseBackupData | null>(null);
  const [pendingVaultRestore, setPendingVaultRestore] = useState<PersonalCredentialItem[] | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  // New note form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState<'mol' | 'court' | 'evidence' | 'sanad'>('mol');
  const [noteContent, setNoteContent] = useState('');

  if (!isOpen) return null;

  const checkedCount = Object.values(checkedChecklistIds).filter(Boolean).length;

  const handleDownloadJsonBackup = () => {
    const payload: CaseBackupData = {
      version: '3.0',
      exportedAt: new Date().toISOString(),
      lang,
      currentTab,
      molNoAmountsMode,
      checkedChecklistIds,
      customNotes,
      caseMetadata,
      veritasEvidence,
      custodyLog,
      controlSettings: stripApiKeysFromSettings(controlSettings),
      aiLabRuns,
      researchEntries,
      courtPetitionDraft,
      driveConnection,
      dualLedger,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `marufedge-case-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setStatusMessage({
      type: 'success',
      text:
        lang === 'ar'
          ? 'تم تنزيل ملف النسخ الاحتياطي للقضية (JSON) بمعزل تام عن الخزنة الشخصية.'
          : lang === 'bn'
          ? 'আইনি মামলার ব্যাকআপ (JSON) ডাউনলোড হয়েছে (পার্সোনাল ভল্ট সম্পূর্ণ আলাদা রাখা হয়েছে)।'
          : 'Legal Case JSON backup downloaded (Personal Vault isolated and excluded).',
    });
  };

  const handleDownloadPersonalVaultJson = () => {
    const payload: PersonalVaultBackupSchema = {
      vaultOwner: 'Muhammad Habibur Rahman (Maruf)',
      schemaVersion: '3.0-isolated-personal-vault',
      exportedAt: new Date().toISOString(),
      credentials: personalVault,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Habibur_Rahman_Maruf_Vault_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setStatusMessage({
      type: 'success',
      text:
        lang === 'bn'
          ? `পার্সোনাল ভল্ট JSON (${personalVault.length}টি রেকর্ড) ডাউনলোড হয়েছে।`
          : `Personal Vault JSON (${personalVault.length} entries) downloaded safely.`,
    });
  };

  const handleDownloadFullHtml = () => {
    const htmlContent = generateFullWebHtml(
      checkedChecklistIds,
      customNotes,
      molNoAmountsMode,
      veritasEvidence,
      custodyLog,
      caseMetadata,
      researchEntries,
      courtPetitionDraft,
      dualLedger
    );
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Oman_MOL_Court_Full_Dossier_${caseMetadata.civilId}_${new Date().toISOString().slice(0, 10)}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setStatusMessage({
      type: 'success',
      text:
        lang === 'ar'
          ? 'تم تنزيل الموقع الكامل بصيغة HTML مستقلة صالحة للعمل دون إنترنت والطباعة.'
          : lang === 'bn'
          ? 'সম্পূর্ণ ওয়েব HTML ফাইলটি সফলভাবে ডাউনলোড হয়েছে (অফলাইনেও চলবে)।'
          : 'Full standalone web HTML dossier downloaded successfully.',
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const rawParsed = JSON.parse(String(event.target?.result || '')) as Record<string, unknown>;
        if (!rawParsed || typeof rawParsed !== 'object') {
          throw new Error('Invalid JSON structure');
        }

        // Schema 1: Personal Vault Backup (Array.isArray(data.credentials))
        if (Array.isArray(rawParsed.credentials)) {
          setPendingVaultRestore(rawParsed.credentials as PersonalCredentialItem[]);
          setPendingRestore(null);
          setStatusMessage(null);
          return;
        }

        // Schema 2: Legal Dossier Backup (scannedEvidence || ledger || profile || veritasEvidence || checkedChecklistIds)
        const hasLegalFields = Boolean(
          rawParsed.scannedEvidence ||
            rawParsed.ledger ||
            rawParsed.profile ||
            rawParsed.veritasEvidence ||
            rawParsed.checkedChecklistIds ||
            rawParsed.dualLedger
        );
        if (!hasLegalFields) {
          throw new Error('Unrecognized backup schema');
        }

        const normalized: CaseBackupData = {
          version: String(rawParsed.version || '3.0'),
          exportedAt: String(rawParsed.exportedAt || new Date().toISOString()),
          lang: (rawParsed.lang as Language) || lang,
          currentTab: String(rawParsed.currentTab || currentTab),
          molNoAmountsMode:
            typeof rawParsed.molNoAmountsMode === 'boolean'
              ? rawParsed.molNoAmountsMode
              : molNoAmountsMode,
          checkedChecklistIds:
            (rawParsed.checkedChecklistIds as Record<string, boolean>) || checkedChecklistIds,
          customNotes: Array.isArray(rawParsed.customNotes)
            ? (rawParsed.customNotes as CustomCaseNote[])
            : customNotes,
          caseMetadata:
            (rawParsed.caseMetadata as CaseMetadata) ||
            (rawParsed.profile as CaseMetadata) ||
            caseMetadata,
          veritasEvidence: Array.isArray(rawParsed.veritasEvidence)
            ? (rawParsed.veritasEvidence as VeritasEvidenceItem[])
            : Array.isArray(rawParsed.scannedEvidence)
            ? (rawParsed.scannedEvidence as VeritasEvidenceItem[])
            : veritasEvidence,
          custodyLog: Array.isArray(rawParsed.custodyLog)
            ? (rawParsed.custodyLog as ChainOfCustodyEntry[])
            : custodyLog,
          controlSettings:
            (rawParsed.controlSettings as ControlSystemSettings) || controlSettings,
          aiLabRuns: Array.isArray(rawParsed.aiLabRuns)
            ? (rawParsed.aiLabRuns as AiLabRunRecord[])
            : aiLabRuns,
          researchEntries: Array.isArray(rawParsed.researchEntries)
            ? (rawParsed.researchEntries as LegalResearchEntry[])
            : researchEntries,
          courtPetitionDraft:
            (rawParsed.courtPetitionDraft as CourtPetitionDraft) || courtPetitionDraft,
          driveConnection: (rawParsed.driveConnection as DriveConnectionConfig) || driveConnection,
          dualLedger: Array.isArray(rawParsed.dualLedger)
            ? (rawParsed.dualLedger as DualLedgerEntry[])
            : Array.isArray(rawParsed.ledger)
            ? (rawParsed.ledger as DualLedgerEntry[])
            : dualLedger,
        };

        setPendingRestore(normalized);
        setPendingVaultRestore(null);
        setStatusMessage(null);
      } catch {
        setPendingRestore(null);
        setPendingVaultRestore(null);
        setStatusMessage({
          type: 'error',
          text:
            lang === 'ar'
              ? 'ملف النسخة الاحتياطية غير صالح. يرجى اختيار ملف JSON صحيح تم تصديره من هذا النظام.'
              : 'Invalid backup file. Please select a valid Legal Dossier JSON or Personal Vault JSON.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmRestore = () => {
    if (pendingVaultRestore && onRestorePersonalVault) {
      onRestorePersonalVault(pendingVaultRestore);
      setPendingVaultRestore(null);
      setStatusMessage({
        type: 'success',
        text:
          lang === 'bn'
            ? 'পার্সোনাল ভল্ট ডেটা সফলভাবে আলাদাভাবে রিস্টোর হয়েছে!'
            : 'Personal Vault restored strictly into Personal Vault store!',
      });
      return;
    }
    if (!pendingRestore) return;
    onRestoreBackup(pendingRestore);
    setPendingRestore(null);
    setStatusMessage({
      type: 'success',
      text:
        lang === 'ar'
          ? 'تمت استعادة جميع البيانات والملاحظات وقائمة المحكمة بنجاح!'
          : lang === 'bn'
          ? 'সব আইনি তথ্য ও চেকলিস্ট সফলভাবে রিস্টোর করা হয়েছে!'
          : 'Legal dossier backup restored successfully!',
    });
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    onAddNote({
      title: noteTitle.trim(),
      category: noteCategory,
      content: noteContent.trim(),
    });
    setNoteTitle('');
    setNoteContent('');
    setStatusMessage({
      type: 'success',
      text:
        lang === 'ar'
          ? 'تمت إضافة الملاحظة وحفظها تلقائياً في المتصفح وتضمينها في النسخ الاحتياطي وملف HTML.'
          : 'Note saved automatically and included in backups & HTML export.',
    });
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 overflow-y-auto bg-stone-950/80 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-stone-300 overflow-hidden text-stone-900 font-arabic-heading my-6">
        {/* Modal Header */}
        <div className="bg-stone-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base font-arabic-calligraphy">
                {lang === 'ar'
                  ? 'النسخ الاحتياطي والاستعادة وتنزيل الموقع الكامل (HTML)'
                  : lang === 'bn'
                  ? 'ব্যাকআপ, রিস্টোর এবং সম্পূর্ণ ওয়েব HTML ডাউনলোড'
                  : 'Backup, Restore & Download Full Web HTML'}
              </h3>
              <p className="text-xs text-stone-400 font-mono">
                Auto-saved locally · JSON Backup/Restore · Standalone Offline HTML
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Status Alert */}
          {statusMessage && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span className="font-semibold">{statusMessage.text}</span>
            </div>
          )}

          {/* Primary 3 Action Cards: Download Full HTML, Export JSON Backup, Restore JSON Backup */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. Download Full Web HTML */}
            <div className="p-4 rounded-xl border-2 border-emerald-600/30 bg-emerald-50/40 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <FileCode2 className="w-4 h-4 text-emerald-700" />
                  <span>{lang === 'ar' ? 'تنزيل الموقع الكامل (HTML)' : 'Download Full Web HTML'}</span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {lang === 'ar'
                    ? 'ملف HTML مستقل يحتوي على المذكرة الرسمية، الأدلة، جدول المطالبات، قائمة المحكمة، وتظلم سند للفتح والطباعة دون إنترنت.'
                    : 'Single self-contained HTML page with all tabs, Arabic Amiri/Cairo typography, A4 print styling, and offline access.'}
                </p>
              </div>
              <div className="space-y-2">
                <button
                  onClick={handleDownloadFullHtml}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تنزيل ملف HTML الكامل' : 'Download Full HTML'}</span>
                </button>
                <a
                  href="/marufedge-forensic-lab.html"
                  download="marufedge-forensic-lab.html"
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 rounded-lg text-[11px] font-semibold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>MarufEdge Standalone HTML</span>
                </a>
              </div>
            </div>

            {/* 2. Isolated JSON Exports (Legal Case vs Personal Vault) */}
            <div className="p-4 rounded-xl border border-stone-200 bg-stone-50 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-stone-900 font-bold text-sm">
                  <Save className="w-4 h-4 text-amber-700" />
                  <span>{lang === 'ar' ? 'تصدير JSON منفصل' : 'Isolated JSON Exports'}</span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {lang === 'ar'
                    ? `تصدير ملف القضية (${checkedCount}/16) بمعزل تام عن خزنة البيانات الشخصية (${personalVault.length}).`
                    : `Export Legal Case (${checkedCount}/16, ${customNotes.length} notes) strictly separated from Personal Vault (${personalVault.length} items).`}
                </p>
              </div>
              <div className="space-y-2">
                <button
                  onClick={handleDownloadJsonBackup}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  <span>Export Legal Case JSON</span>
                </button>
                <button
                  onClick={handleDownloadPersonalVaultJson}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-amber-700 hover:bg-amber-600 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4 text-amber-200" />
                  <span>Export Personal Vault JSON</span>
                </button>
              </div>
            </div>

            {/* 3. Universal Auto-Detect JSON Import */}
            <div className="p-4 rounded-xl border border-stone-200 bg-stone-50 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-stone-900 font-bold text-sm">
                  <Upload className="w-4 h-4 text-blue-700" />
                  <span>{lang === 'ar' ? 'استيراد تلقائي (JSON)' : 'Universal Import (Auto-Detect JSON)'}</span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {lang === 'ar'
                    ? 'يكتشف النظام تلقائياً ما إذا كان الملف خاصاً بالخزنة الشخصية أو بملف القضية.'
                    : 'Auto-detects Schema 1 (Personal Vault credentials) vs Schema 2 (Legal Dossier / ERP) and routes cleanly.'}
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-600 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
              >
                <Upload className="w-4 h-4" />
                <span>{lang === 'ar' ? 'اختيار ملف JSON' : 'Universal Import JSON'}</span>
              </button>
            </div>
          </div>

          {/* Pending Restore Confirmation Box (Schema 1 Vault OR Schema 2 Legal Dossier) */}
          {pendingVaultRestore && (
            <div className="p-4 rounded-xl border-2 border-amber-500 bg-amber-50 space-y-3 text-xs">
              <div className="font-bold text-amber-950 text-sm">
                Auto-Detected Schema 1: Personal &amp; Study Credentials Vault ({pendingVaultRestore.length} entries)
              </div>
              <p className="text-amber-900">
                This file will restore exclusively into your PIN-protected Personal Vault without touching Al Seeb Court or MOL records.
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleConfirmRestore}
                  className="px-4 py-2 bg-amber-700 hover:bg-amber-600 text-white rounded-lg font-bold"
                >
                  Restore Into Personal Vault
                </button>
                <button
                  onClick={() => setPendingVaultRestore(null)}
                  className="px-4 py-2 bg-white border border-amber-300 text-amber-900 rounded-lg font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {pendingRestore && (
            <div className="p-4 rounded-xl border-2 border-blue-500 bg-blue-50 space-y-3 text-xs">
              <div className="font-bold text-blue-950 text-sm">
                {lang === 'ar'
                  ? 'تم اكتشاف ملف القضية القانونية (Schema 2) — تأكيد الاستعادة:'
                  : 'Auto-Detected Schema 2: Legal Dossier Backup — Confirm Restoration:'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px] text-blue-900">
                <div>تاريخ النسخة: {pendingRestore.exportedAt.slice(0, 10)}</div>
                <div>بنود القائمة: {Object.values(pendingRestore.checkedChecklistIds).filter(Boolean).length} / 16</div>
                <div>الملاحظات المخصصة: {pendingRestore.customNotes?.length || 0}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleConfirmRestore}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-lg font-bold"
                >
                  {lang === 'ar' ? 'تأكيد الاستعادة الآن' : 'Apply Legal Dossier Restore'}
                </button>
                <button
                  onClick={() => setPendingRestore(null)}
                  className="px-4 py-2 bg-white border border-blue-300 text-blue-900 rounded-lg font-medium"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </div>
          )}

          {/* Custom Case Notes & Additional Evidence Log */}
          <div className="border-t border-stone-200 pt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-bold text-sm text-stone-900 font-arabic-calligraphy">
                  {lang === 'ar'
                    ? 'إضافة ملاحظات أو مستندات إضافية لملف القضية (تُحفظ تلقائياً في النسخة الاحتياطية وملف HTML)'
                    : 'Custom Case Notes & Hearing Updates (Saved in Backup & Full HTML)'}
                </h4>
              </div>
              <span className="text-xs font-mono text-stone-500">{customNotes.length} ملاحظات محفوظة</span>
            </div>

            <form onSubmit={handleCreateNote} className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-stone-50 p-4 rounded-xl border border-stone-200">
              <div className="sm:col-span-5">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder={lang === 'ar' ? 'عنوان الملاحظة أو الإيصال...' : 'Note or receipt title...'}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
              <div className="sm:col-span-3">
                <select
                  value={noteCategory}
                  onChange={(e) => setNoteCategory(e.target.value as 'mol' | 'court' | 'evidence' | 'sanad')}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="mol">وزارة العمل (MOL)</option>
                  <option value="court">محكمة السيب العمالية (Al Seeb Court)</option>
                  <option value="sanad">تظلم سند (Sanad)</option>
                  <option value="evidence">دليل إضافي (Evidence)</option>
                </select>
              </div>
              <div className="sm:col-span-4">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'حفظ في الملف' : 'Add to Dossier'}</span>
                </button>
              </div>
              <div className="sm:col-span-12">
                <textarea
                  rows={2}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder={lang === 'ar' ? 'تفاصيل الجلسة، رقم الإيصال، أو ملاحظة للباحث العمالي...' : 'Details, hearing updates, or clerk note...'}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </form>

            {customNotes.length > 0 && (
              <div className="space-y-2">
                {customNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 rounded-lg border border-stone-200 bg-white flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-mono text-[10px] font-bold uppercase">
                          {note.category}
                        </span>
                        <strong className="text-stone-900">{note.title}</strong>
                      </div>
                      <p className="text-stone-600 whitespace-pre-line">{note.content}</p>
                    </div>
                    <button
                      onClick={() => onDeleteNote(note.id)}
                      className="p-1.5 text-stone-400 hover:text-rose-600 rounded transition-colors shrink-0"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reset to Factory Defaults */}
          <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="text-stone-500">
              {lang === 'ar'
                ? 'الحالة الحالية محفوظة تلقائياً في ذاكرة المتصفح (localStorage).'
                : 'Current progress is auto-saved in browser localStorage.'}
            </div>

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-rose-700 hover:bg-rose-50 rounded-lg border border-rose-200 font-medium transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'إعادة ضبط البيانات الافتراضية' : 'Reset to Defaults'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-rose-700 font-bold">هل أنت متأكد؟</span>
                <button
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                    setStatusMessage({
                      type: 'success',
                      text: lang === 'ar' ? 'تمت إعادة ضبط الملف للبيانات الأصلية.' : 'Dossier reset to defaults.',
                    });
                  }}
                  className="px-3 py-1 bg-rose-700 text-white rounded font-bold"
                >
                  نعم، إعادة ضبط
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1 bg-stone-200 text-stone-800 rounded"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
