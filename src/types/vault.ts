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
  category: VaultCategory;
  title: string;
  url?: string;
  docNo?: string;
  loginId?: string;
  password?: string;
  phoneNo?: string;
  driveLink?: string;
  securityLevel: SecurityLevel;
  remarks?: string;
  updatedAt: string;
}

export interface PersonalVaultBackupSchema {
  owner?: string;
  vaultOwner: string;
  schemaVersion: string;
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
  // Layer 1: Original File (Immutable Reference)
  originalFile: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    sha256: string;
    dataUrl?: string;
    uploadedAt: string;
  };
  // Layer 2: Raw AI/Tesseract OCR Output (Immutable Preserve)
  rawAiOcrOutput: string;
  // Layer 3: Human-Corrected Transcription
  humanCorrectedText: string;
  // Layer 4: Translated Versions (BN / AR / EN)
  translations: {
    bn: string;
    ar: string;
    en: string;
  };
  extractedAmountsOMR: string[];
  extractedDates: string[];
  extractedVouchers: string[];
  needsReviewFlags: string[];
  classification: EvidenceClassification7Tier;
  humanApproved: boolean;
  reviewedAt?: string;
  batchStatus: 'queued' | 'processing' | 'completed' | 'error' | 'cancelled';
  progressPercent: number;
  errorMessage?: string;
}

export interface CompanyReconciliationRecord {
  id: string;
  date: string;
  voucherRef: string;
  registerType:
    | 'daily_sales'
    | 'cash_receipt'
    | 'cash_payment'
    | 'cash_closing'
    | 'bank_deposit'
    | 'nazar_diary'
    | 'three_way_match';
  branch: 'Barka' | 'Mabellah' | 'Head Office' | string;
  partyOrAccount: string;
  dailySalesOMR: number;
  cashReceivedOMR: number;
  bankDepositOMR: number;
  bankName?: 'Bank Muscat' | 'NBO' | 'Cash Closing';
  nazarDiaryRef?: string;
  shortageVarianceOMR: number;
  sourceSystem: 'Manual' | 'Focus Soft' | 'Nazar Diary' | 'Bank Statement';
  classification: EvidenceClassification7Tier;
  humanVerified: boolean;
  notes: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: 'Human Reviewer' | 'System Import' | 'AI Assistant';
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'VERIFY' | 'IMPORT' | 'EXPORT';
  targetId: string;
  summary: string;
  previousValue?: string;
  newValue?: string;
}
