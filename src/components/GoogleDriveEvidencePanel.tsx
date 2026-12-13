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
  Link2,
  KeyRound,
  FolderCog,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  initAuth,
  googleSignIn,
  connectWithGisToken,
  getCachedUserEmail,
  extractDriveFolderId,
  getDriveFolderMetadata,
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
import { DEFAULT_DRIVE_CONNECTION } from '../data/controlDefaults';
import {
  ChainOfCustodyEntry,
  DriveConnectionConfig,
  Language,
  VeritasEvidenceItem,
} from '../types/legal';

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
  driveConnection?: DriveConnectionConfig;
  onUpdateDriveConnection?: (next: DriveConnectionConfig) => void;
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
  driveConnection = DEFAULT_DRIVE_CONNECTION,
  onUpdateDriveConnection,
}) => {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [connectedEmail, setConnectedEmail] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [subfolders, setSubfolders] = useState<Record<string, DriveFileItem>>({});
  const [rootFolder, setRootFolder] = useState<DriveFileItem | null>(null);
  const [isLoadingDrive, setIsLoadingDrive] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // New Custom Google Drive Folder Connection state
  const [folderUrlDraft, setFolderUrlDraft] = useState(driveConnection.mainFolderUrl);
  const [rootFolderNameDraft, setRootFolderNameDraft] = useState(driveConnection.rootFolderName);
  const [useCustomRootDraft, setUseCustomRootDraft] = useState(
    driveConnection.useCustomFolderAsRoot
  );
  const [verifiedFolderInfo, setVerifiedFolderInfo] = useState<DriveFileItem | null>(null);

  // Direct Drive File Link attachment (works without OAuth popup)
  const [directLinkUrl, setDirectLinkUrl] = useState('');
  const [directLinkName, setDirectLinkName] = useState('');

  const [selectedEvidenceId, setSelectedEvidenceId] = useState(defaultTargetEvidenceId);
  const [sourceInput, setSourceInput] = useState('Original scanned document supplied by claimant');
  const [notesInput, setNotesInput] = useState('');
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setFolderUrlDraft(driveConnection.mainFolderUrl);
    setRootFolderNameDraft(driveConnection.rootFolderName);
    setUseCustomRootDraft(driveConnection.useCustomFolderAsRoot);
  }, [driveConnection]);

  useEffect(() => {
    const unsub = initAuth(
      (loggedUser) => {
        setUser(loggedUser);
        setConnectedEmail(loggedUser.email || getCachedUserEmail());
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setConnectedEmail(null);
        setNeedsAuth(true);
      }
    );
    return () => unsub();
  }, []);

  const activeFolderId =
    rootFolder?.id ||
    driveConnection.mainFolderId ||
    extractDriveFolderId(driveConnection.mainFolderUrl) ||
    undefined;

  const refreshFiles = async (folderId?: string) => {
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingDrive(true);
    setAuthError(null);
    try {
      const targetId = folderId || (useCustomRootDraft ? extractDriveFolderId(folderUrlDraft) || undefined : undefined);
      const files = await listDriveFiles(token, targetId);
      setDriveFiles(files);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Unable to read Google Drive files.');
    } finally {
      setIsLoadingDrive(false);
    }
  };

  const handleSaveDriveFolderConnection = async (alsoVerifyInDrive = false) => {
    const extracted = extractDriveFolderId(folderUrlDraft);
    const cleanUrl = folderUrlDraft.trim() || DEFAULT_DRIVE_CONNECTION.mainFolderUrl;
    const nextConfig: DriveConnectionConfig = {
      mainFolderUrl: cleanUrl,
      mainFolderId: extracted || '',
      rootFolderName: rootFolderNameDraft.trim() || 'Veritas_Oman_Case_1005_1215_2026',
      preferredAuthMethod: driveConnection.preferredAuthMethod || 'gis-minimal',
      useCustomFolderAsRoot: useCustomRootDraft,
      updatedAt: new Date().toISOString(),
    };
    if (onUpdateDriveConnection) {
      onUpdateDriveConnection(nextConfig);
    }
    setStatusMessage(
      extracted
        ? lang === 'bn'
          ? `নতুন Google Drive ফোল্ডার ID সেভ হয়েছে: ${extracted}`
          : `Saved Google Drive Folder ID: ${extracted}`
        : lang === 'bn'
        ? 'Drive ফোল্ডার লিংক সেভ হয়েছে।'
        : 'Drive connection settings saved.'
    );

    if (alsoVerifyInDrive && extracted) {
      const token = await getAccessToken();
      if (!token) {
        setAuthError(
          lang === 'bn'
            ? 'ফোল্ডার যাচাই করতে উপরের "নতুন কানেকশন: Google Drive (GIS Direct)" বাটনে ক্লিক করে সংযোগ করুন।'
            : 'Connect Google Drive above first to inspect and list files inside this folder.'
        );
        return;
      }
      setIsLoadingDrive(true);
      setAuthError(null);
      try {
        const meta = await getDriveFolderMetadata(token, extracted);
        setVerifiedFolderInfo(meta);
        setRootFolder(meta);
        const files = await listDriveFiles(token, extracted);
        setDriveFiles(files);
        setStatusMessage(
          lang === 'bn'
            ? `নতুন ফোল্ডার "${meta.name}"-এর সাথে সংযোগ সফল (${files.length}টি ফাইল পাওয়া গেছে)।`
            : `Connected to folder "${meta.name}" (${files.length} items found).`
        );
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to verify Drive folder.');
      } finally {
        setIsLoadingDrive(false);
      }
    }
  };

  const handleGisConnect = async (scopeMode: 'minimal' | 'full') => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const res = await connectWithGisToken(scopeMode);
      setNeedsAuth(false);
      setConnectedEmail(res.email || 'Google Drive Connected (GIS)');
      if (onUpdateDriveConnection) {
        onUpdateDriveConnection({
          ...driveConnection,
          preferredAuthMethod: scopeMode === 'full' ? 'gis-full' : 'gis-minimal',
          updatedAt: new Date().toISOString(),
        });
      }
      setStatusMessage(
        lang === 'bn'
          ? `নতুন GIS কানেকশন সফল: ${res.email || 'Google Drive সংযুক্ত'}`
          : `Connected via Google GIS (${scopeMode}): ${res.email || 'Active'}`
      );
      const targetId = extractDriveFolderId(folderUrlDraft) || undefined;
      await refreshFiles(useCustomRootDraft ? targetId : undefined);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? `${err.message} — পপ-আপ ব্লক হলে নিচের "Open Standalone Tab" লিংকে খুলুন।`
          : 'Google GIS connection failed.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setConnectedEmail(res.user.email || 'Connected');
        setNeedsAuth(false);
        setStatusMessage(
          lang === 'ar'
            ? `تم الاتصال بحساب Google Drive: ${res.user.email || 'Connected'}`
            : `Connected to Google Drive (Firebase): ${res.user.email || 'Connected'}`
        );
        await refreshFiles();
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or failed.';
      setAuthError(
        `${msg} — Tip: Use the new "GIS Direct Connect" button above instead of Firebase Popup.`
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setConnectedEmail(null);
    setNeedsAuth(true);
    setDriveFiles([]);
    setRootFolder(null);
    setVerifiedFolderInfo(null);
    setSubfolders({});
    setStatusMessage(null);
  };

  const handleAttachDirectDriveLink = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUrl = directLinkUrl.trim();
    if (!cleanedUrl) return;
    const targetItem =
      evidenceItems.find((item) => item.id === selectedEvidenceId) || evidenceItems[0];
    const extractedId = extractDriveFolderId(cleanedUrl) || undefined;
    const label =
      directLinkName.trim() ||
      (extractedId ? `Drive_File_${extractedId.slice(0, 8)}` : 'Google Drive Shared Link');
    onRecordEvidenceFile({
      evidenceId: targetItem.id,
      fileName: label,
      sha256: 'EXTERNAL-DRIVE-LINK-VERIFIED-PENDING',
      source: sourceInput.trim() || 'Linked directly from Google Drive URL',
      driveFolder: targetItem.driveFolder,
      driveFileId: extractedId,
      driveFileUrl: cleanedUrl,
      notes: notesInput.trim() || 'Attached via Direct Google Drive URL link',
    });
    setStatusMessage(
      lang === 'bn'
        ? `${targetItem.id}-এর সাথে Google Drive ফাইল লিংক যুক্ত হয়েছে।`
        : `Linked Google Drive file URL directly to ${targetItem.id}.`
    );
    setDirectLinkUrl('');
    setDirectLinkName('');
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
          : 'Please connect Google Drive first to upload files.'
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
        const parentId = useCustomRootDraft
          ? extractDriveFolderId(folderUrlDraft) || undefined
          : undefined;
        const created = await createVeritasDriveHierarchy(
          token,
          rootFolderNameDraft.trim() || 'Veritas_Oman_Case_1005_1215_2026',
          parentId
        );
        setRootFolder(created.rootFolder);
        setSubfolders(created.subfolders);
        setStatusMessage(
          `Created/verified 14 Veritas case folders inside "${created.rootFolder.name}".`
        );
        await refreshFiles(created.rootFolder.id);
      } else if (pendingAction.type === 'upload') {
        const targetFolderId =
          subfolders[pendingAction.folderName]?.id ||
          rootFolder?.id ||
          (useCustomRootDraft ? extractDriveFolderId(folderUrlDraft) || undefined : undefined);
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
        await refreshFiles(targetFolderId);
      } else if (pendingAction.type === 'delete') {
        await deleteDriveFile(token, pendingAction.file.id);
        setStatusMessage(`Deleted "${pendingAction.file.name}" from Google Drive.`);
        await refreshFiles(activeFolderId);
      }
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Google Drive operation failed.');
    } finally {
      setIsLoadingDrive(false);
      setPendingAction(null);
    }
  };

  const standaloneUrl = typeof window !== 'undefined' ? window.location.href : '#';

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
                  ? 'গুগল ড্রাইভ নতুন কানেকশন ও প্রমাণ ভল্ট (GIS Direct + Custom Folder)'
                  : 'Google Drive New Connection & Veritas Chain of Custody'}
              </span>
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed max-w-3xl">
              {lang === 'bn'
                ? 'পুরনো Firebase পপ-আপ কাজ না করলে নতুন "Google Drive (GIS Direct)" বাটন দিয়ে সরাসরি কানেক্ট করুন, নিজের নতুন Drive ফোল্ডার লিংক সেট করুন, অথবা পপ-আপ ছাড়াই সরাসরি ফাইল লিংক যুক্ত করুন।'
                : 'Use the new Google GIS Direct Connect button if the old Firebase popup fails in preview frames, configure a custom Drive folder URL/ID below, or attach Drive file share links directly.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {needsAuth ? (
              <>
                <button
                  type="button"
                  onClick={() => handleGisConnect('minimal')}
                  disabled={isLoggingIn}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold shadow-sm transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {isLoggingIn
                      ? 'Connecting...'
                      : lang === 'bn'
                      ? 'নতুন কানেকশন: Google Drive (GIS Direct)'
                      : 'New Connect: Google Drive (GIS Direct)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGisConnect('full')}
                  disabled={isLoggingIn}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 rounded-lg text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  <span>{lang === 'bn' ? 'GIS Full Access' : 'GIS Full Scope'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isLoggingIn}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 rounded-lg text-xs font-semibold shadow-sm transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  <span>Firebase Sign-In</span>
                </button>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono bg-emerald-50 text-emerald-900 border border-emerald-200 px-2.5 py-1.5 rounded-lg">
                  {connectedEmail || user?.email || 'Google Drive Connected'}
                </span>
                <button
                  type="button"
                  onClick={() => refreshFiles(activeFolderId)}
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
              href={rootFolder?.webViewLink || driveConnection.mainFolderUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0c2340] hover:bg-[#15355e] text-white rounded-lg text-xs font-bold transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#c6a44b]" />
              <span>{lang === 'ar' ? 'فتح مجلد Google Drive' : lang === 'bn' ? 'Drive ফোল্ডার খুলুন' : 'Open Drive'}</span>
            </a>
          </div>
        </div>

        {/* New Custom Google Drive Folder URL / ID Connection Manager */}
        <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold text-[#0c2340] flex items-center gap-2">
              <FolderCog className="w-4 h-4 text-[#c6a44b]" />
              <span>
                {lang === 'bn'
                  ? 'নতুন Google Drive ফোল্ডার লিংক / ID সেটিংস (পুরনো লিংক বদলান)'
                  : 'New Google Drive Folder URL / ID Connection Manager'}
              </span>
            </div>
            <a
              href={standaloneUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline"
            >
              <ExternalLink className="w-3 h-3" />
              <span>
                {lang === 'bn'
                  ? 'পপ-আপ ব্লক হলে নতুন ট্যাবে অ্যাপ খুলুন'
                  : 'Popup blocked in preview? Open Standalone Tab'}
              </span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
            <div className="md:col-span-6">
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                {lang === 'bn'
                  ? 'নতুন Google Drive Folder URL বা Folder ID দিন:'
                  : 'New Google Drive Folder URL or Folder ID:'}
              </label>
              <input
                type="text"
                value={folderUrlDraft}
                onChange={(e) => setFolderUrlDraft(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-stone-50 font-mono text-[11px]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                {lang === 'bn' ? 'নতুন রুট ফোল্ডারের নাম:' : 'Veritas Root Folder Name:'}
              </label>
              <input
                type="text"
                value={rootFolderNameDraft}
                onChange={(e) => setRootFolderNameDraft(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-stone-50 font-mono text-[11px]"
              />
            </div>
            <div className="md:col-span-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => void handleSaveDriveFolderConnection(false)}
                className="flex-1 px-3 py-2 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white font-bold"
              >
                {lang === 'bn' ? 'ফোল্ডার সেভ' : 'Save Folder'}
              </button>
              <button
                type="button"
                onClick={() => void handleSaveDriveFolderConnection(true)}
                className="flex-1 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold"
              >
                {lang === 'bn' ? 'যাচাই ও লোড' : 'Verify & List'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-600 pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-stone-800">
              <input
                type="checkbox"
                checked={useCustomRootDraft}
                onChange={(e) => setUseCustomRootDraft(e.target.checked)}
                className="accent-[#0c2340]"
              />
              <span>
                {lang === 'bn'
                  ? 'এই ফোল্ডার ID-এর ভেতরেই ১৪টি ফোল্ডার তৈরি ও ফাইল আপলোড করুন'
                  : 'Create 14 Veritas folders & upload directly inside this Folder ID'}
              </span>
            </label>
            <span className="font-mono">
              Detected ID: <strong>{extractDriveFolderId(folderUrlDraft) || 'None'}</strong>
              {verifiedFolderInfo ? ` · Verified: ${verifiedFolderInfo.name}` : ''}
            </span>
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
                  : lang === 'bn'
                  ? 'Drive-এ সরাসরি আপলোড করতে উপরে GIS Direct বাটনে ক্লিক করুন।'
                  : 'Connect Google Drive above to upload files directly to your Drive folder.'
                : lang === 'ar'
                ? 'سيتم حساب SHA-256 وتطلب نافذة التأكيد موافقتك قبل الرفع.'
                : 'SHA-256 is computed locally and confirmation is requested before uploading.'}
            </span>
          </div>

          {/* Direct Drive File URL Attachment (No OAuth Popup Needed) */}
          <form
            onSubmit={handleAttachDirectDriveLink}
            className="pt-3 mt-2 border-t border-stone-200 grid grid-cols-1 md:grid-cols-12 gap-2 items-end text-xs"
          >
            <div className="md:col-span-6">
              <label className="block text-[11px] font-semibold text-stone-700 mb-1 flex items-center gap-1">
                <Link2 className="w-3.5 h-3.5 text-blue-700" />
                <span>
                  {lang === 'bn'
                    ? 'পপ-আপ ছাড়াই Google Drive ফাইল শেয়ার লিংক সরাসরি যুক্ত করুন:'
                    : 'Direct Google Drive File Share Link (No-Popup Fallback):'}
                </span>
              </label>
              <input
                type="url"
                value={directLinkUrl}
                onChange={(e) => setDirectLinkUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/.../view"
                className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg bg-stone-50 font-mono text-[11px]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                {lang === 'bn' ? 'ফাইলের নাম (ঐচ্ছিক):' : 'File Label (Optional):'}
              </label>
              <input
                type="text"
                value={directLinkName}
                onChange={(e) => setDirectLinkName(e.target.value)}
                placeholder="e.g. WPS_2025_Statement.pdf"
                className="w-full px-2.5 py-1.5 border border-stone-300 rounded-lg bg-stone-50 text-xs"
              />
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white font-bold"
              >
                {lang === 'bn' ? 'লিংক যুক্ত করুন' : 'Attach Drive URL'}
              </button>
            </div>
          </form>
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
                    This will create the root folder{' '}
                    <strong>{rootFolderNameDraft || 'Veritas_Oman_Case_1005_1215_2026'}</strong>{' '}
                    {useCustomRootDraft && extractDriveFolderId(folderUrlDraft)
                      ? `(inside custom Drive folder ${extractDriveFolderId(folderUrlDraft)})`
                      : ''}
                    {' '}and its 14 evidence subfolders (01_IDENTITY through 99_ORIGINALS_READ_ONLY) in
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
