export type VaultCategory =
  | 'identity_documents'
  | 'finance_banking'
  | 'email_credentials'
  | 'study_education'
  | 'web_accounts'
  | 'phone_contacts'
  | 'security_keys';

export type SecurityLevel = 'critical' | 'high' | 'standard';

export interface PersonalCredentialItem {
  id: string;
  title: string;
  category: VaultCategory;
  securityLevel: SecurityLevel;
  docNo?: string;
  loginId?: string;
  password?: string;
  phoneNo?: string;
  url?: string;
  driveLink?: string;
  remarks?: string;
  updatedAt: string;
}

export interface PersonalVaultBackupSchema {
  owner: string;
  exportedAt: string;
  credentials: PersonalCredentialItem[];
}

export type EvidenceClassification7Tier =
  | 'VISIBLY_PRESENT'
  | 'WORKER_STATEMENT'
  | 'EMPLOYER_ALLEGATION'
  | 'THIRD_PARTY_STATEMENT'
  | 'AI_EXTRACTED_INFERRED'
  | 'INDEPENDENTLY_VERIFIED'
  | 'CLAIM_REQUIRING_VERIFICATION';

export interface FourLayerOcrDocument {
  id: string;
  createdAt: string;
  status: 'queued' | 'processing' | 'done' | 'error' | 'cancelled';
  progress: number;
  classification: EvidenceClassification7Tier;
  humanApproved: boolean;
  needsReviewFlags: string[];
  // Layer 1: Original File
  originalFile: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    sha256: string;
    previewDataUrl: string;
  };
  // Layer 2: Raw AI OCR Output
  rawAiOcrOutput: {
    text: string;
    provider: string;
    model: string;
    extractedAmountsOMR: string[];
    extractedDates: string[];
    extractedVouchers: string[];
  };
  // Layer 3: Human-Corrected Transcription
  humanCorrectedText: string;
  // Layer 4: Translated Version
  translations: {
    bn: string;
    ar: string;
    en: string;
  };
}

export interface CompanyReconciliationRecord {
  id: string;
  date: string;
  branch: string;
  dailySalesOMR: number;
  cashReceivedOMR: number;
  bankDepositOMR: number;
  nazarDiaryOMR: number;
  bankName: 'Bank Muscat' | 'NBO' | 'Cash Vault';
  depositSlipRef: string;
  diaryRef: string;
  notes: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  workspace: 'PERSONAL_LEGAL_VAULT' | 'COMPANY_ERP' | 'SECURITY_VAULT' | 'OCR_LAB';
  action: string;
  detail: string;
}
