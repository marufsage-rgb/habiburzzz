import {
  AuditLogEntry,
  CompanyReconciliationRecord,
  FourLayerOcrDocument,
  PersonalCredentialItem,
} from '../types/vault';

const DB_NAME = 'MarufEdgeForensicDB';
const DB_VERSION = 1;

export type VaultStoreName =
  | 'ocrDocuments'
  | 'companyErpRecords'
  | 'personalVault'
  | 'auditLogs'
  | 'legalSnapshot';

const FALLBACK_PREFIX = 'marufedge_idb_fallback_v1_';

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      const stores: VaultStoreName[] = [
        'ocrDocuments',
        'companyErpRecords',
        'personalVault',
        'auditLogs',
        'legalSnapshot',
      ];
      for (const store of stores) {
        if (!db.objectStoreNames.contains(store)) {
          db.createObjectStore(store, { keyPath: 'id' });
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

function readLocalFallback<T>(store: VaultStoreName): T[] {
  try {
    const raw = localStorage.getItem(`${FALLBACK_PREFIX}${store}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocalFallback<T>(store: VaultStoreName, rows: T[]): void {
  try {
    localStorage.setItem(`${FALLBACK_PREFIX}${store}`, JSON.stringify(rows));
  } catch {
    // ignore storage quota errors
  }
}

export async function idbGetAll<T extends { id: string }>(store: VaultStoreName): Promise<T[]> {
  try {
    const db = await openVaultDb();
    return await new Promise<T[]>((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const os = tx.objectStore(store);
      const req = os.getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readLocalFallback<T>(store);
  }
}

export async function idbPut<T extends { id: string }>(
  store: VaultStoreName,
  item: T
): Promise<void> {
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = readLocalFallback<T>(store);
    const next = [item, ...existing.filter((x) => x.id !== item.id)];
    writeLocalFallback(store, next);
  }
}

export async function idbPutMany<T extends { id: string }>(
  store: VaultStoreName,
  items: T[]
): Promise<void> {
  if (!items.length) return;
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const os = tx.objectStore(store);
      for (const item of items) {
        os.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = readLocalFallback<T>(store);
    const map = new Map<string, T>();
    for (const e of existing) map.set(e.id, e);
    for (const i of items) map.set(i.id, i);
    writeLocalFallback(store, Array.from(map.values()));
  }
}

export async function idbReplaceAll<T extends { id: string }>(
  store: VaultStoreName,
  items: T[]
): Promise<void> {
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const os = tx.objectStore(store);
      os.clear();
      for (const item of items) {
        os.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    writeLocalFallback(store, items);
  }
}

export async function idbDelete(store: VaultStoreName, id: string): Promise<void> {
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = readLocalFallback<{ id: string }>(store);
    writeLocalFallback(
      store,
      existing.filter((x) => x.id !== id)
    );
  }
}

export function createAuditLogEntry(
  actor: AuditLogEntry['actor'],
  action: AuditLogEntry['action'],
  targetId: string,
  summary: string,
  previousValue?: string,
  newValue?: string
): AuditLogEntry {
  return {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    targetId,
    summary,
    previousValue,
    newValue,
  };
}

export async function computeSha256Hex(
  input: Blob | ArrayBuffer | string
): Promise<string> {
  let buffer: ArrayBuffer;
  if (typeof input === 'string') {
    buffer = new TextEncoder().encode(input).buffer;
  } else if (input instanceof Blob) {
    buffer = await input.arrayBuffer();
  } else {
    buffer = input;
  }
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function extractStructuredForensicTokens(text: string): {
  omrAmounts: string[];
  dates: string[];
  vouchers: string[];
  needsReviewFlags: string[];
} {
  const omrMatches = Array.from(
    new Set(text.match(/\b\d{1,6}(?:[.,]\d{1,3})?\s*(?:OMR|R\.O\.?|ر\.ع|ريال)\b/gi) || [])
  );
  const dateMatches = Array.from(
    new Set(
      text.match(/\b(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}[/-]\d{1,2}[/-]\d{1,2})\b/g) || []
    )
  );
  const voucherMatches = Array.from(
    new Set(
      text.match(
        /\b(?:Pmt[:\s-]*\d+|REF[A-Z0-9-]*|DCA-[0-9]+|CTR-[0-9-]+|\d{4}\/\d{4}\/\d{4}|CR[:\s-]*\d+|VCH[-:\s]*\d+)\b/gi
      ) || []
    )
  );
  const needsReviewFlags: string[] = [];
  if (text.includes('NEEDS_REVIEW')) {
    needsReviewFlags.push('Contains uncertain OCR characters marked NEEDS_REVIEW');
  }
  if (!text.trim()) {
    needsReviewFlags.push('Empty transcription — requires manual reading or clearer image');
  }
  if (omrMatches.length === 0 && /\d{3,}/.test(text)) {
    needsReviewFlags.push('Numeric figures found without explicit OMR label — verify currency');
  }

  return {
    omrAmounts: omrMatches,
    dates: dateMatches,
    vouchers: voucherMatches,
    needsReviewFlags,
  };
}

export const DEFAULT_PERSONAL_VAULT_SEED: PersonalCredentialItem[] = [
  {
    id: 'pv-civil-id',
    category: 'identity_documents',
    title: 'Oman Resident Card (Civil ID)',
    docNo: '103352388',
    loginId: 'Work Permit: 10706994',
    phoneNo: '+968 96522902',
    securityLevel: 'critical',
    remarks: 'Primary legal identity for Al Seeb Labour Court 2533/1401/2026 & MOL REF2607290085.',
    updatedAt: '2026-12-13T00:00:00.000Z',
  },
  {
    id: 'pv-passport-ref',
    category: 'identity_documents',
    title: 'Bangladesh Passport Record (Held by Employer)',
    docNo: 'A16392355',
    loginId: 'Joining Date: 2015-09-08 · Contract: 3791415',
    securityLevel: 'critical',
    remarks: 'Original passport confiscated by Al Yarmook Modern Trading LLC (RD 53/2023 Art. 6 & 147 violation).',
    updatedAt: '2026-12-13T00:00:00.000Z',
  },
  {
    id: 'pv-bank-muscat-wps',
    category: 'finance_banking',
    title: 'Bank Muscat WPS Salary Account Reference',
    docNo: 'WPS 250.000 OMR/mo',
    loginId: 'Habibur Rahman Abdul Barak',
    securityLevel: 'high',
    remarks: 'Verified 250.000 OMR monthly WPS transfer record rebutting sham 60.000 OMR contract.',
    updatedAt: '2026-12-13T00:00:00.000Z',
  },
  {
    id: 'pv-drive-archive',
    category: 'web_accounts',
    title: 'Master Google Drive Forensic Evidence Archive',
    url: 'https://drive.google.com/drive/folders/105m4g7jD02nX3F4kL5m8n0pQ',
    docNo: '14-Folder Veritas Structure',
    securityLevel: 'high',
    remarks: 'Primary evidence folder (01_IDENTITY through 99_ORIGINALS_READ_ONLY). Never store OAuth tokens inside case files.',
    updatedAt: '2026-12-13T00:00:00.000Z',
  },
  {
    id: 'pv-mol-helpline',
    category: 'phone_contacts',
    title: 'Oman MOL Hotline & Bangladesh Embassy Muscat',
    phoneNo: '80077000 | +968 2460 3328 / +968 9675 2266',
    securityLevel: 'standard',
    remarks: 'MOL 80077000 · OHRC 80077444 · Bangladesh Embassy Muscat Labour Wing emergency lines.',
    updatedAt: '2026-12-13T00:00:00.000Z',
  },
];

export const DEFAULT_COMPANY_ERP_SEED: CompanyReconciliationRecord[] = [
  {
    id: 'erp-nazar-6016',
    date: '2024-07-06',
    voucherRef: 'NAZAR-DIARY-3WAY-2024',
    registerType: 'three_way_match',
    branch: 'Barka',
    partyOrAccount: '3-Way Verified Reconciliation (Sales vs Cash vs Bank vs Nazar Diary)',
    dailySalesOMR: 6016.550,
    cashReceivedOMR: 6016.550,
    bankDepositOMR: 6016.550,
    bankName: 'Bank Muscat',
    nazarDiaryRef: 'Nazar Handwritten Diary Verified Match (0.000 OMR Shortage)',
    shortageVarianceOMR: 0.000,
    sourceSystem: 'Nazar Diary',
    classification: 'INDEPENDENTLY_VERIFIED',
    humanVerified: true,
    notes: 'Baseline 3-way reconciliation: Daily Sales (6,016.550 OMR) = Cash Received (6,016.550 OMR) = Bank Muscat Deposits (6,016.550 OMR) = Nazar Handwritten Diary. Variance = 0.000 OMR.',
    createdAt: '2024-07-06T12:00:00.000Z',
  },
  {
    id: 'erp-maruf-loan-21-8',
    date: '2024-07-06',
    voucherRef: 'MARUF-LOAN-AC-BAL',
    registerType: 'cash_receipt',
    branch: 'Barka',
    partyOrAccount: 'MARUF LOAN A/C (Credit Balance in Worker Favour)',
    dailySalesOMR: 0.000,
    cashReceivedOMR: 21.800,
    bankDepositOMR: 0.000,
    bankName: 'Cash Closing',
    nazarDiaryRef: 'Sub-Ledger Closing Statement 06-07-2024',
    shortageVarianceOMR: 0.000,
    sourceSystem: 'Focus Soft',
    classification: 'INDEPENDENTLY_VERIFIED',
    humanVerified: true,
    notes: 'Closing statement on 06-07-2024 confirms +21.800 OMR credit balance in favour of Habibur Rahman (Maruf), directly refuting alleged 2,200.000 OMR shortage.',
    createdAt: '2024-07-06T12:05:00.000Z',
  },
  {
    id: 'erp-subledger-shahjahan',
    date: '2021-12-11',
    voucherRef: 'Pmt:2080',
    registerType: 'cash_payment',
    branch: 'Barka',
    partyOrAccount: 'Contaminated Injection — SHAJAHAN Loan (3rd Party)',
    dailySalesOMR: 0.000,
    cashReceivedOMR: 0.000,
    bankDepositOMR: 0.000,
    bankName: 'Cash Closing',
    nazarDiaryRef: 'Focus Soft Voucher Pmt:2080',
    shortageVarianceOMR: 300.000,
    sourceSystem: 'Focus Soft',
    classification: 'EMPLOYER_ALLEGATION',
    humanVerified: true,
    notes: 'Third-party worker loan (Shahjahan 300.000 OMR) improperly posted into MARUF LOAN A/C — illegal sub-ledger contamination.',
    createdAt: '2021-12-11T09:00:00.000Z',
  },
  {
    id: 'erp-subledger-hafez',
    date: '2021-12-20',
    voucherRef: 'Pmt:2110',
    registerType: 'cash_payment',
    branch: 'Barka',
    partyOrAccount: 'Contaminated Injection — HAFEZ Loan (3rd Party)',
    dailySalesOMR: 0.000,
    cashReceivedOMR: 0.000,
    bankDepositOMR: 0.000,
    bankName: 'Cash Closing',
    nazarDiaryRef: 'Focus Soft Voucher Pmt:2110',
    shortageVarianceOMR: 100.000,
    sourceSystem: 'Focus Soft',
    classification: 'EMPLOYER_ALLEGATION',
    humanVerified: true,
    notes: 'Third-party worker loan (Hafez 100.000 OMR) improperly posted into MARUF LOAN A/C — illegal sub-ledger contamination.',
    createdAt: '2021-12-20T09:00:00.000Z',
  },
];

export type { FourLayerOcrDocument, AuditLogEntry };
