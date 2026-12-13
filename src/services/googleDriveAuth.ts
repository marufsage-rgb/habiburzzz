import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { VERITAS_DRIVE_FOLDERS } from '../data/veritasEvidenceData';

export const SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.activity',
  'https://www.googleapis.com/auth/drive.activity.readonly',
  'https://www.googleapis.com/auth/drive.appdata',
  'https://www.googleapis.com/auth/drive.apps.readonly',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.install',
  'https://www.googleapis.com/auth/drive.meet.readonly',
  'https://www.googleapis.com/auth/drive.metadata',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
  'https://www.googleapis.com/auth/drive.photos.readonly',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.scripts',
];

export const MINIMAL_GIS_SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
];

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}
provider.setCustomParameters({ prompt: 'select_account' });

let isSigningIn = false;
// Strictly in-memory token cache (never persisted to localStorage/sessionStorage)
let cachedAccessToken: string | null = null;
let cachedUserEmail: string | null = null;

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
  modifiedTime?: string;
  size?: string;
}

export function extractDriveFolderId(urlOrId: string): string | null {
  const trimmed = (urlOrId || '').trim();
  if (!trimmed) return null;
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) return folderMatch[1];
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch) return idParamMatch[1];
  if (/^[a-zA-Z0-9_-]{12,}$/.test(trimmed)) return trimmed;
  return null;
}

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else if (!cachedAccessToken) {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{
  user: User;
  accessToken: string;
} | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to retrieve Google Drive access token.');
    }
    cachedAccessToken = credential.accessToken;
    cachedUserEmail = result.user.email || null;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleAccountsNamespace {
  oauth2?: {
    initTokenClient: (cfg: {
      client_id: string;
      scope: string;
      prompt?: string;
      callback: (resp: GoogleTokenResponse) => void;
      error_callback?: (err: { type?: string; message?: string }) => void;
    }) => {
      requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
    };
  };
}

let gisScriptLoadingPromise: Promise<void> | null = null;

function ensureGisScriptLoaded(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Browser environment required.'));
  }
  const w = window as unknown as { google?: { accounts?: GoogleAccountsNamespace } };
  if (w.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (gisScriptLoadingPromise) return gisScriptLoadingPromise;

  gisScriptLoadingPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Google Identity Services script.')),
        { once: true }
      );
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisScriptLoadingPromise = null;
      reject(new Error('Unable to load Google Identity Services (accounts.google.com/gsi/client).'));
    };
    document.head.appendChild(script);
  });
  return gisScriptLoadingPromise;
}

export async function connectWithGisToken(
  scopeMode: 'minimal' | 'full' = 'minimal'
): Promise<{ accessToken: string; email: string | null }> {
  const clientId = (firebaseConfig as { oAuthClientId?: string }).oAuthClientId;
  if (!clientId) {
    throw new Error('OAuth Client ID is missing in firebase-applet-config.json.');
  }
  await ensureGisScriptLoaded();

  const w = window as unknown as { google?: { accounts?: GoogleAccountsNamespace } };
  const oauth2 = w.google?.accounts?.oauth2;
  if (!oauth2) {
    throw new Error('Google Identity Services OAuth2 client unavailable.');
  }

  const scopesToUse = scopeMode === 'full' ? SCOPES : MINIMAL_GIS_SCOPES;

  return new Promise((resolve, reject) => {
    try {
      const client = oauth2.initTokenClient({
        client_id: clientId,
        scope: scopesToUse.join(' '),
        prompt: 'consent select_account',
        callback: async (resp: GoogleTokenResponse) => {
          if (resp.error || !resp.access_token) {
            reject(new Error(resp.error_description || resp.error || 'Google Drive authorization failed.'));
            return;
          }
          cachedAccessToken = resp.access_token;
          // Optionally fetch active Drive user email for display
          let email: string | null = null;
          try {
            const aboutRes = await fetch(
              'https://www.googleapis.com/drive/v3/about?fields=user(emailAddress,displayName)',
              { headers: { Authorization: `Bearer ${resp.access_token}` } }
            );
            if (aboutRes.ok) {
              const about = (await aboutRes.json()) as {
                user?: { emailAddress?: string };
              };
              email = about.user?.emailAddress || null;
            }
          } catch {
            // ignore profile lookup error
          }
          cachedUserEmail = email;
          resolve({ accessToken: resp.access_token, email });
        },
        error_callback: (err) => {
          reject(new Error(err.message || err.type || 'Google popup closed or blocked.'));
        },
      });
      client.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      reject(err instanceof Error ? err : new Error('GIS Drive connection failed.'));
    }
  });
}

export const getCachedUserEmail = (): string | null => cachedUserEmail;

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  try {
    await auth.signOut();
  } catch {
    // ignore if only GIS token was active
  }
  cachedAccessToken = null;
  cachedUserEmail = null;
};

export async function getDriveFolderMetadata(
  accessToken: string,
  folderId: string
): Promise<DriveFileItem> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(folderId)}?fields=id,name,mimeType,webViewLink,modifiedTime`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Folder access failed (${res.status}): ${errText}`);
  }
  return res.json();
}

export async function computeFileSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function listDriveFiles(
  accessToken: string,
  folderId?: string
): Promise<DriveFileItem[]> {
  const qParts = ['trashed = false'];
  if (folderId) {
    qParts.push(`'${folderId}' in parents`);
  }
  const params = new URLSearchParams({
    q: qParts.join(' and '),
    fields: 'files(id, name, mimeType, webViewLink, modifiedTime, size)',
    orderBy: 'folder,modifiedTime desc',
    pageSize: '40',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Drive list failed (${res.status}): ${errText}`);
  }
  const data = await res.json();
  return data.files || [];
}

async function findOrCreateFolder(
  accessToken: string,
  name: string,
  parentId?: string
): Promise<DriveFileItem> {
  const safeName = name.replace(/'/g, "\\'");
  const qParts = [
    `mimeType = 'application/vnd.google-apps.folder'`,
    `name = '${safeName}'`,
    `trashed = false`,
  ];
  if (parentId) {
    qParts.push(`'${parentId}' in parents`);
  }
  const params = new URLSearchParams({
    q: qParts.join(' and '),
    fields: 'files(id, name, mimeType, webViewLink)',
    pageSize: '1',
  });

  const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (searchRes.ok) {
    const found = await searchRes.json();
    if (found.files && found.files.length > 0) {
      return found.files[0];
    }
  }

  const metadata: Record<string, unknown> = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentId) {
    metadata.parents = [parentId];
  }

  const createRes = await fetch(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,mimeType,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(metadata),
    }
  );
  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Failed to create Drive folder ${name}: ${errText}`);
  }
  return createRes.json();
}

export async function createVeritasDriveHierarchy(
  accessToken: string,
  rootName = 'Veritas_Oman_Case_1005_1215_2026',
  parentFolderId?: string
): Promise<{
  rootFolder: DriveFileItem;
  subfolders: Record<string, DriveFileItem>;
}> {
  const rootFolder = await findOrCreateFolder(accessToken, rootName, parentFolderId);
  const subfolders: Record<string, DriveFileItem> = {};
  for (const folderName of VERITAS_DRIVE_FOLDERS) {
    subfolders[folderName] = await findOrCreateFolder(accessToken, folderName, rootFolder.id);
  }
  return { rootFolder, subfolders };
}

export async function uploadEvidenceFileToDrive(
  accessToken: string,
  file: File,
  folderId?: string,
  description?: string
): Promise<DriveFileItem> {
  const metadata: Record<string, unknown> = {
    name: file.name,
    mimeType: file.type || 'application/octet-stream',
  };
  if (folderId) {
    metadata.parents = [folderId];
  }
  if (description) {
    metadata.description = description;
  }

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', file);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,modifiedTime,size',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: form,
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Drive upload failed (${res.status}): ${errText}`);
  }
  return res.json();
}

export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Drive delete failed (${res.status}): ${errText}`);
  }
}
