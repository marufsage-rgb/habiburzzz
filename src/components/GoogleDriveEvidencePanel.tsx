import React, { useEffect, useRef, useState } from 'react';
import {
  FolderPlus,
  Upload,
  RefreshCw,
  ExternalLink,
  Trash2,
  ShieldCheck,
  FileCheck2,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  Folder,
  FileText,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  initAuth,
  googleSignIn,
  logout,
  getAccessToken,
  listDriveFiles,
  createVeritasDriveHierarchy,
  uploadEvidenceFileToDrive,
  deleteDriveFile,
  computeFileSha256,
  DriveFileItem,
} from '../services/googleDriveAuth';
import { VERITAS_DRIVE_FOLDERS } from '../data/veritasEvidenceData';
import { ChainOfCustodyEntry, Language, VeritasEvidenceItem } from '../types/legal';

interface GoogleDriveEvidencePanelProps {
  lang: Language;
  evidenceItems: VeritasEvidenceItem[];
  custodyLog: ChainOfCustodyEntry[];
  onRecordEvidenceFile: (payload: {
    evidenceId: string;
    fileName: string;
    sha256: string;
    source: string;
    driveFolder: string;
    driveFileId?: string;
    driveFileUrl?: string;
    notes?: string;
  }) => void;
  defaultTargetEvidenceId?: string;
}

type PendingAction =
  | { type: 'create-folders' }
  | {
      type: 'upload';
      file: File;
      sha256: string;
      evidenceId: string;
      folderName: string;
      source: string;
      notes: string;
    }
  | { type: 'delete'; file: DriveFileItem };

export const GoogleDriveEvidencePanel: React.FC<GoogleDriveEvidencePanelProps> = ({
  lang,
  evidenceItems,
  custodyLog,
  onRecordEvidenceFile,
  defaultTargetEvidenceId = 'E-01',
}) => {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [subfolders, setSubfolders] = useState<Record<string, DriveFileItem>>({});
  const [rootFolder, setRootFolder] = useState<DriveFileItem | null>(null);
  const [isLoadingDrive, setIsLoadingDrive] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [selectedEvidenceId, setSelectedEvidenceId] = useState(defaultTargetEvidenceId);
  const [sourceInput, setSourceInput] = useState('Original scanned document supplied by claimant');
  const [notesInput, setNotesInput] = useState('');
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const existingDriveUrl =
    'https://drive.google.com/drive/folders/1BrPWN6UxqpvMnUDymhTfxKlpptLqrALc?usp=sharing';

  useEffect(() => {
    const unsub = initAuth(
      (loggedUser) => {
        setUser(loggedUser);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setNeedsAuth(true);
      }
    );
    return () => unsub();
  }, []);

  const refreshFiles = async (folderId?: string) => {
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingDrive(true);
    setAuthError(null);
    try {
      const files = await listDriveFiles(token, folderId);
      setDriveFiles(files);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Unable to read Google Drive files.');
    } finally {
      setIsLoadingDrive(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setNeedsAuth(false);
        setStatusMessage(
          lang === 'ar'
            ? `تم الاتصال بحساب Google Drive: ${res.user.email || 'Connected'}`
            : `Connected to Google Drive: ${res.user.email || 'Connected'}`
        );
        await refreshFiles();
      }
    } catch (err: unknown) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or failed. Please try again.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setDriveFiles([]);
    setRootFolder(null);
    setSubfolders({});
    setStatusMessage(null);
  };

  const handleSelectFile = async (e: React.ChangeEvent<HTMLInputElement>, uploadToDrive: boolean) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const targetItem =
      evidenceItems.find((item) => item.id === selectedEvidenceId) || evidenceItems[0];
    const sha256 = await computeFileSha256(file);

    if (!uploadToDrive) {
      onRecordEvidenceFile({
        evidenceId: targetItem.id,
        fileName: file.name,
        sha256,
        source: sourceInput.trim() || 'Original file hashed locally',
        driveFolder: targetItem.driveFolder,
        notes: notesInput.trim() || undefined,
      });
      setStatusMessage(
        `SHA-256 recorded locally for ${targetItem.id} (${file.name}): ${sha256.slice(0, 16)}...`
      );
      setNotesInput('');
      return;
    }

    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      setAuthError(
        lang === 'ar'
          ? 'يرجى تسجيل الدخول بحساب Google أولاً لرفع الملفات إلى Google Drive.'
          : 'Please sign in with Google first to upload files to Google Drive.'
      );
      return;
    }

    setPendingAction({
      type: 'upload',
      file,
      sha256,
      evidenceId: targetItem.id,
      folderName: targetItem.driveFolder,
      source: sourceInput.trim() || 'Original file uploaded via Veritas Control Plane',
      notes: notesInput.trim(),
    });
  };

  const executeConfirmedAction = async () => {
    if (!pendingAction) return;
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      setPendingAction(null);
      return;
    }

    setIsLoadingDrive(true);
    setAuthError(null);
    try {
      if (pendingAction.type === 'create-folders') {
        const created = await createVeritasDriveHierarchy(token);
        setRootFolder(created.rootFolder);
        setSubfolders(created.subfolders);
        setStatusMessage(
          `Created/verified 14 Veritas case folders inside "${created.rootFolder.name}".`
        );
        await refreshFiles(created.rootFolder.id);
      } else if (pendingAction.type === 'upload') {
        const targetFolderId = subfolders[pendingAction.folderName]?.id || rootFolder?.id;
        const uploaded = await uploadEvidenceFileToDrive(
          token,
          pendingAction.file,
          targetFolderId,
          `Veritas Evidence ${pendingAction.evidenceId} | SHA-256: ${pendingAction.sha256} | Source: ${pendingAction.source}`
        );
        onRecordEvidenceFile({
          evidenceId: pendingAction.evidenceId,
          fileName: pendingAction.file.name,
          sha256: pendingAction.sha256,
          source: pendingAction.source,
          driveFolder: pendingAction.folderName,
          driveFileId: uploaded.id,
          driveFileUrl: uploaded.webViewLink,
          notes: pendingAction.notes || undefined,
        });
        setStatusMessage(
          `Uploaded "${pendingAction.file.name}" to Google Drive (${pendingAction.folderName}) and recorded SHA-256 in Chain of Custody.`
        );
        setNotesInput('');
        await refreshFiles(rootFolder?.id);
      } else if (pendingAction.type === 'delete') {
        await deleteDriveFile(token, pendingAction.file.id);
        setStatusMessage(`Deleted "${pendingAction.file.name}" from Google Drive.`);
        await refreshFiles(rootFolder?.id);
      }
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Google Drive operation failed.');
    } finally {
      setIsLoadingDrive(false);
      setPendingAction(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Main Drive Control Box */}
      <div className="rounded-xl border border-stone-300 bg-[#faf8f3] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-[#0c2340] font-arabic-calligraphy flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0c2340]" />
              <span>
                {lang === 'ar'
                  ? 'سادساً: Google Drive — مستودع الأدلة وسلسلة الحيازة (Veritas Custody)'
                  : lang === 'bn'
                  ? 'গুগল ড্রাইভ প্রমাণ ভল্ট ও চেইন অব কাস্টডি (SHA-256)'
                  : 'Google Drive Evidence Repository & Veritas Chain of Custody'}
              </span>
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed max-w-3xl">
              {lang === 'ar'
                ? 'يُستخدم Google Drive كمخزن منظم للملفات الأصلية فقط، بينما يظل سجل الأدلة وبصمة SHA-256 وسلسلة الحيازة وحالة التحقق البشري محفوظة داخل النظام. لا تُحفظ أي رموز أو كلمات مرور في المتصفح.'
                : 'Google Drive stores the structured original evidence files, while the Veritas evidence registry, SHA-256 checksums, receipt timestamps, and human verification status remain tracked cleanly in the workspace.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {needsAuth ? (
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoggingIn}
                className="inline-flex items-center gap-2.5 px-4 py-2 bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 rounded-lg text-xs font-semibold shadow-sm transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>{isLoggingIn ? 'Connecting...' : 'Sign in with Google'}</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono bg-emerald-50 text-emerald-900 border border-emerald-200 px-2.5 py-1.5 rounded-lg">
                  {user?.email || 'Google Drive Connected'}
                </span>
                <button
                  type="button"
                  onClick={() => refreshFiles(rootFolder?.id)}
                  disabled={isLoadingDrive}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-stone-100 border border-stone-300 text-stone-800 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDrive ? 'animate-spin' : ''}`} />
                  <span>{lang === 'ar' ? 'تحديث الملفات' : 'Refresh'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'خروج' : 'Sign out'}</span>
                </button>
              </div>
            )}

            <a
              href={rootFolder?.webViewLink || existingDriveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0c2340] hover:bg-[#15355e] text-white rounded-lg text-xs font-bold transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#c6a44b]" />
              <span>{lang === 'ar' ? 'فتح مجلد Google Drive' : 'Open Google Drive'}</span>
            </a>
          </div>
        </div>

        {/* Status / Error Banner */}
        {authError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
            <span>{authError}</span>
          </div>
        )}
        {statusMessage && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* 14-Folder Veritas Architecture Strip */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0c2340]">
              {lang === 'ar'
                ? 'هيكلة المجلدات الـ ١٤ المعتمدة (Veritas Drive Tree):'
                : 'Standardized 14-Folder Veritas Case Tree:'}
            </span>
            {!needsAuth && (
              <button
                type="button"
                onClick={() => setPendingAction({ type: 'create-folders' })}
                disabled={isLoadingDrive}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#c6a44b] hover:bg-[#b5933d] text-[#0c2340] rounded-md text-xs font-bold transition-colors whitespace-nowrap"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>
                  {lang === 'ar'
                    ? 'إنشاء/مزامنة المجلدات الـ ١٤ في Drive'
                    : 'Create 14 Case Folders in Drive'}
                </span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 font-mono text-[10px]">
            {VERITAS_DRIVE_FOLDERS.map((folder) => {
              const linked = subfolders[folder];
              return (
                <div
                  key={folder}
                  className={`px-2 py-1.5 rounded border flex items-center justify-between gap-1 ${
                    linked
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-white border-stone-200 text-stone-700'
                  }`}
                >
                  <span className="truncate" title={folder}>
                    {folder}
                  </span>
                  {linked?.webViewLink && (
                    <a
                      href={linked.webViewLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-700 hover:text-blue-900 shrink-0"
                      title={`Open ${folder}`}
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Original Evidence Intake & SHA-256 Chain of Custody Form */}
        <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-3">
          <div className="text-xs font-bold text-stone-900 flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#0c2340]" />
            <span>
              {lang === 'ar'
                ? 'تسجيل مستند أصلي + بصمة SHA-256 + الرفع لـ Google Drive'
                : 'Supply Original Evidence File (SHA-256 Hash + Optional Drive Upload)'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                {lang === 'ar' ? 'اختر المستند من المصفوفة (E-01 .. E-18):' : 'Target Matrix Item:'}
              </label>
              <select
                value={selectedEvidenceId}
                onChange={(e) => setSelectedEvidenceId(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg bg-stone-50 text-xs"
              >
                {evidenceItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id} — {lang === 'ar' ? item.titleAr : item.title} ({item.driveFolder})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                {lang === 'ar' ? 'المصدر / جهة الإصدار:' : 'Source / Custodian:'}
              </label>
              <input
                type="text"
                value={sourceInput}
                onChange={(e) => setSourceInput(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg bg-stone-50 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                {lang === 'ar' ? 'ملاحظة سلسلة الحيازة (اختياري):' : 'Custody / Review Note:'}
              </label>
              <input
                type="text"
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                placeholder="e.g. Stamped original copy checked"
                className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg bg-stone-50 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => handleSelectFile(e, !needsAuth)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#c6a44b] hover:bg-[#b5933d] text-[#0c2340] rounded-lg text-xs font-bold transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>
                {needsAuth
                  ? lang === 'ar'
                    ? 'اختيار ملف أصلي وحساب SHA-256 محلياً'
                    : 'Choose Original File (Local SHA-256)'
                  : lang === 'ar'
                  ? 'رفع مستند أصلي إلى Google Drive + SHA-256'
                  : 'Upload Original to Google Drive + SHA-256'}
              </span>
            </button>

            <span className="text-[11px] text-stone-500">
              {needsAuth
                ? lang === 'ar'
                  ? 'سجّل الدخول بحساب Google أعلاه لرفع الملفات مباشرة إلى Drive.'
                  : 'Sign in with Google above to upload files directly to your Drive folder.'
                : lang === 'ar'
                ? 'سيتم حساب SHA-256 وتطلب نافذة التأكيد موافقتك قبل الرفع.'
                : 'SHA-256 is computed locally and confirmation is requested before uploading.'}
            </span>
          </div>
        </div>

        {/* Drive Files List (When Authenticated) */}
        {!needsAuth && driveFiles.length > 0 && (
          <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-2.5">
            <div className="text-xs font-bold text-stone-800 flex items-center justify-between">
              <span>
                {lang === 'ar'
                  ? `ملفات Google Drive المتاحة (${driveFiles.length})`
                  : `Google Drive Files (${driveFiles.length})`}
              </span>
              <span className="text-[10px] font-mono text-stone-500">
                {rootFolder ? rootFolder.name : 'Recent Drive Items'}
              </span>
            </div>

            <div className="divide-y divide-stone-100 max-h-56 overflow-y-auto text-xs">
              {driveFiles.map((f) => {
                const isFolder = f.mimeType === 'application/vnd.google-apps.folder';
                return (
                  <div key={f.id} className="py-2 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      {isFolder ? (
                        <Folder className="w-4 h-4 text-amber-600 shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 text-blue-700 shrink-0" />
                      )}
                      <span className="truncate font-medium text-stone-900">{f.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {f.webViewLink && (
                        <a
                          href={f.webViewLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-700 hover:underline text-[11px] font-mono"
                        >
                          Open
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setPendingAction({ type: 'delete', file: f })}
                        className="p-1 text-stone-400 hover:text-rose-700 rounded transition-colors"
                        title="Delete from Google Drive"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Chain of Custody Log Table */}
        {custodyLog.length > 0 && (
          <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-2">
            <div className="text-xs font-bold text-[#0c2340]">
              {lang === 'ar'
                ? `سجل سلسلة الحيازة المسجل (${custodyLog.length})`
                : `Recorded Chain of Custody Log (${custodyLog.length})`}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] border-collapse">
                <thead>
                  <tr className="bg-stone-100 text-stone-800 border-b border-stone-200">
                    <th className="p-2 text-start">ID</th>
                    <th className="p-2 text-start">File</th>
                    <th className="p-2 text-start">SHA-256</th>
                    <th className="p-2 text-start">Folder</th>
                    <th className="p-2 text-start">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {custodyLog.map((entry) => (
                    <tr key={entry.id}>
                      <td className="p-2 font-mono font-bold text-[#0c2340]">{entry.evidenceId}</td>
                      <td className="p-2">
                        {entry.driveFileUrl ? (
                          <a
                            href={entry.driveFileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-700 hover:underline font-medium"
                          >
                            {entry.fileName}
                          </a>
                        ) : (
                          entry.fileName
                        )}
                      </td>
                      <td className="p-2 font-mono text-[10px] text-stone-600">
                        {entry.sha256.slice(0, 18)}...
                      </td>
                      <td className="p-2 font-mono">{entry.driveFolder}</td>
                      <td className="p-2 font-mono text-stone-500">
                        {entry.receivedAt.replace('T', ' ').slice(0, 16)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Explicit Confirmation Dialog for Mutating / Destructive Drive Actions */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-stone-300 shadow-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-stone-950">
                  {pendingAction.type === 'delete'
                    ? 'Confirm Delete from Google Drive'
                    : pendingAction.type === 'create-folders'
                    ? 'Confirm Create Case Folders in Google Drive'
                    : 'Confirm Evidence Upload to Google Drive'}
                </h4>
                {pendingAction.type === 'create-folders' && (
                  <p className="text-xs text-stone-600 leading-relaxed">
                    This will create the root folder <strong>Veritas_Oman_Case_1005_1215_2026</strong>{' '}
                    and its 14 evidence subfolders (01_IDENTITY through 99_ORIGINALS_READ_ONLY) in
                    your Google Drive.
                  </p>
                )}
                {pendingAction.type === 'upload' && (
                  <div className="text-xs text-stone-700 space-y-1.5">
                    <p>
                      Upload <strong>{pendingAction.file.name}</strong> to folder{' '}
                      <strong className="font-mono">{pendingAction.folderName}</strong> for{' '}
                      <strong>{pendingAction.evidenceId}</strong>?
                    </p>
                    <div className="p-2 rounded bg-stone-100 font-mono text-[10px] break-all">
                      SHA-256: {pendingAction.sha256}
                    </div>
                  </div>
                )}
                {pendingAction.type === 'delete' && (
                  <p className="text-xs text-rose-800 leading-relaxed">
                    Are you sure you want to delete <strong>{pendingAction.file.name}</strong> from
                    your Google Drive? This modifies your Drive storage.
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="px-3.5 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirmedAction}
                disabled={isLoadingDrive}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold text-white ${
                  pendingAction.type === 'delete'
                    ? 'bg-rose-700 hover:bg-rose-600'
                    : 'bg-[#0c2340] hover:bg-[#15355e]'
                }`}
              >
                {isLoadingDrive
                  ? 'Working...'
                  : pendingAction.type === 'delete'
                  ? 'Confirm Delete'
                  : 'Confirm & Proceed'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
