export type Language = 'ar' | 'bn' | 'en';

export interface CaseMetadata {
  workerNameAr: string;
  workerNameEn: string;
  workerNickname: string;
  civilId: string;
  workPermitNo: string;
  passportStatus: string;
  nationalityAr: string;
  nationalityEn: string;
  employerNameAr: string;
  employerNameEn: string;
  commercialRegNo: string;
  employmentStartDate: string;
  serviceYears: number;
  actualMonthlySalaryOMR: number;
  actualCommissionOMR: number;
  contractRegisteredSalaryOMR: number;
  molComplaintRef: string;
  molComplaintDate: string;
  molNextHearingDate: string;
  sjcCaseNo: string;
  seebCaseNo?: string;
  barkaCivilRefNo?: string;
  barkaCivilClaimant?: string;
  sjcCourtNameAr: string;
  sjcHearingDate: string;
  desertionRefApproved: string;
  desertionSubmitDate: string;
  desertionAllegedDate: string;
  claimedShortageOMR: number;
}

export interface EvidenceDocument {
  id: string;
  exhibitNumber: number;
  titleAr: string;
  titleEn: string;
  category: 'accounting' | 'visa' | 'desertion' | 'penalty' | 'bank' | 'performance' | 'court';
  categoryLabelAr: string;
  documentDate: string;
  referenceCode?: string;
  summaryAr: string;
  shortageRebuttalAr: string;
  legalArgumentAr: string;
  legalArticles: string[];
  keyFigures?: { label: string; value: string; isHighlighted?: boolean }[];
  visualType: 'subledger' | 'cards' | 'desertion' | 'ooredoo' | 'bank' | 'court';
}

export interface FinancialClaim {
  id: string;
  itemNumber: number;
  categoryAr: string;
  categoryEn: string;
  detailsAr: string;
  calculationMethodAr: string;
  amountOMR: number;
  legalArticleOman: string;
  evidenceRef: string;
  isContestedByEmployer: boolean;
}

export interface DesertionTimelinePoint {
  date: string;
  titleAr: string;
  actor: 'worker' | 'employer' | 'authority';
  descriptionAr: string;
  legalImpactAr: string;
  proofBadge: string;
}

export interface SanadGrievanceLetter {
  referenceCode: string;
  previousRejectedRef: string;
  labourComplaintRef: string;
  courtCaseNo: string;
  submissionDate: string;
  allegedDesertionDate: string;
  workerName: string;
  civilId: string;
  workPermitNo: string;
  employerName: string;
  commercialRegNo: string;
  ticketAmountOMR: number;
  subjectAr: string;
  bodyAr: string;
  groundsAr: string[];
  demandsAr: string[];
}

export interface CourtChecklistItem {
  id: string;
  section: string;
  title: string;
  arabicTitle: string;
  description: string;
  requiredCopies: number;
  status: 'ready' | 'pending' | 'verified';
}

export interface CourtSpokenPhrase {
  id: string;
  situationAr: string;
  arabicText: string;
  transliteration: string;
  banglaMeaning: string;
  englishMeaning: string;
  importanceTipAr: string;
}

export interface CustomCaseNote {
  id: string;
  title: string;
  category: 'mol' | 'court' | 'evidence' | 'sanad';
  content: string;
  createdAt: string;
}

export type EvidenceStatus =
  | 'UNVERIFIED'
  | 'EXTRACTED'
  | 'REVIEWED'
  | 'VERIFIED'
  | 'CONTRADICTED';

export interface VeritasEvidenceItem {
  id: string;
  title: string;
  titleAr: string;
  category: string;
  driveFolder: string;
  status: EvidenceStatus;
  source: string;
  date?: string;
  note?: string;
  sha256?: string;
  driveFileId?: string;
  driveFileUrl?: string;
  fileName?: string;
  receivedAt?: string;
  ocrText?: string;
  croppedImageUrl?: string;
  isCustom?: boolean;
}

export interface LegalIssueItem {
  id: string;
  title: string;
  titleAr: string;
  article: string;
  articleAr: string;
  proposition: string;
  propositionAr: string;
  application: string;
  applicationAr: string;
  status: 'SOURCE-LINKED' | 'NEEDS-VERIFICATION';
}

export interface ChainOfCustodyEntry {
  id: string;
  evidenceId: string;
  fileName: string;
  sha256: string;
  source: string;
  driveFolder: string;
  driveFileId?: string;
  driveFileUrl?: string;
  receivedAt: string;
  recordedStatus: EvidenceStatus;
  notes?: string;
}

export type AiProviderId =
  | 'free-local'
  | 'gemini'
  | 'groq'
  | 'openrouter'
  | 'wai'
  | 'deepseek'
  | 'openai';

export type AiLabMode = 'ocr' | 'agent-analysis' | 'legal-research' | 'court-petition';

export interface AiProviderConfig {
  enabled: boolean;
  model: string;
  apiKey?: string;
  customEndpoint?: string;
}

export interface CustomAiAgent {
  id: string;
  name: string;
  role: 'ocr' | 'agent-analysis' | 'legal-research' | 'court-petition' | 'custom';
  provider: AiProviderId | 'auto';
  model: string;
  systemPrompt: string;
  enabled: boolean;
  createdAt: string;
}

export interface DriveConnectionConfig {
  mainFolderUrl: string;
  mainFolderId: string;
  rootFolderName: string;
  preferredAuthMethod: 'gis-minimal' | 'gis-full' | 'firebase-popup';
  useCustomFolderAsRoot: boolean;
  updatedAt: string;
}

export interface ControlSystemSettings {
  visibleTabs: Record<string, boolean>;
  showHeroMarquee: boolean;
  showExplainerBanner: boolean;
  showHelplinesFooter: boolean;
  ocrDefaultLanguage: Language;
  aiProviders: Record<AiProviderId, AiProviderConfig>;
  customAgents: CustomAiAgent[];
}

export interface AiProviderResultItem {
  provider: AiProviderId | string;
  agentId?: string;
  label: string;
  model: string;
  status: 'ok' | 'missing_key' | 'error';
  durationMs: number;
  output: string;
  error?: string;
}

export interface AiLabRunRecord {
  id: string;
  mode: AiLabMode;
  executedAt: string;
  documentLabel: string;
  ocrInputSnippet: string;
  results: AiProviderResultItem[];
}

export interface LegalResearchEntry {
  id: string;
  title: string;
  titleBn?: string;
  titleAr?: string;
  statutoryRef: string;
  statutoryRefBn?: string;
  statutoryRefAr?: string;
  summary: string;
  summaryBn?: string;
  summaryAr?: string;
  createdAt: string;
  sourceProvider?: string;
}

export type ExportLanguage = 'ar' | 'bn' | 'en' | 'all';
export type ExportFormat = 'pdf' | 'html' | 'excel' | 'csv' | 'txt';

export interface ExportScopeOptions {
  includeResearch: boolean;
  includePetition: boolean;
  includeEvidence: boolean;
  includeClaims: boolean;
  includeNotes: boolean;
}

export interface CourtPetitionDraft {
  courtName: string;
  caseNumber: string;
  subject: string;
  factsAndChronology: string;
  statutoryGrounds: string;
  prayersList: string[];
  updatedAt: string;
}

export interface DualLedgerEntry {
  id: string;
  date: string;
  type: 'HABIBUR_PERSONAL' | 'OWNER_CORPORATE';
  sales: number;
  deposit: number;
  expenses: number;
  deduction: number;
  short: number;
  voucherRef?: string;
  note: string;
}

export interface CaseBackupData {
  version: string;
  exportedAt: string;
  lang: Language;
  currentTab: string;
  molNoAmountsMode: boolean;
  checkedChecklistIds: Record<string, boolean>;
  customNotes: CustomCaseNote[];
  caseMetadata: CaseMetadata;
  veritasEvidence?: VeritasEvidenceItem[];
  custodyLog?: ChainOfCustodyEntry[];
  controlSettings?: ControlSystemSettings;
  aiLabRuns?: AiLabRunRecord[];
  researchEntries?: LegalResearchEntry[];
  courtPetitionDraft?: CourtPetitionDraft;
  driveConnection?: DriveConnectionConfig;
  dualLedger?: DualLedgerEntry[];
}


