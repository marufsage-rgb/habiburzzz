import React, { useRef, useState } from 'react';
import {
  Layers,
  Upload,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  XCircle,
  ShieldCheck,
  Trash2,
  FileText,
  Languages,
  FilePlus2,
  Loader2,
} from 'lucide-react';
import { createWorker } from 'tesseract.js';
import { ControlSystemSettings, Language } from '../types/legal';
import { EvidenceClassification7Tier, FourLayerOcrDocument } from '../types/vault';
import {
  computeSha256Hex,
  extractStructuredForensicTokens,
} from '../utils/indexedDbVault';
import {
  buildApiKeyOverrides,
  buildModelOverrides,
  getOrderedEnabledProviders,
  getWaiBaseUrlOverride,
} from '../utils/aiPayload';

interface BatchFourLayerOcrPanelProps {
  lang: Language;
  settings?: ControlSystemSettings;
  documents: FourLayerOcrDocument[];
  onSaveDocument: (doc: FourLayerOcrDocument) => void;
  onDeleteDocument: (id: string) => void;
  onPushToEvidenceMatrix: (doc: FourLayerOcrDocument) => void;
}

const SEVEN_TIER_OPTIONS: {
  id: EvidenceClassification7Tier;
  labelEn: string;
  labelBn: string;
  badge: string;
}[] = [
  {
    id: 'VISIBLY_PRESENT',
    labelEn: '1. Visibly Present (On Scan)',
    labelBn: '১. স্ক্যানে দৃশ্যমান (Visibly Present)',
    badge: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  {
    id: 'WORKER_STATEMENT',
    labelEn: '2. Worker Statement',
    labelBn: '২. শ্রমিকের বক্তব্য',
    badge: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  },
  {
    id: 'EMPLOYER_ALLEGATION',
    labelEn: '3. Employer Allegation',
    labelBn: '৩. মালিকপক্ষের অভিযোগ',
    badge: 'bg-rose-100 text-rose-900 border-rose-300',
  },
  {
    id: 'THIRD_PARTY_STATEMENT',
    labelEn: '4. Third-Party Statement',
    labelBn: '৪. তৃতীয় পক্ষের বিবৃতি',
    badge: 'bg-purple-100 text-purple-900 border-purple-300',
  },
  {
    id: 'AI_EXTRACTED_INFERRED',
    labelEn: '5. AI Extracted / Inferred',
    labelBn: '৫. AI উত্তোলিত / অনুমান',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  {
    id: 'INDEPENDENTLY_VERIFIED',
    labelEn: '6. Independently Verified (Human Approved)',
    labelBn: '৬. স্বাধীনভাবে যাচাইকৃত (মানব অনুমোদিত)',
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  {
    id: 'CLAIM_REQUIRING_VERIFICATION',
    labelEn: '7. Claim Requiring Verification',
    labelBn: '৭. যাচাই প্রয়োজন এমন দাবি',
    badge: 'bg-stone-200 text-stone-800 border-stone-300',
  },
];

export const BatchFourLayerOcrPanel: React.FC<BatchFourLayerOcrPanelProps> = ({
  lang,
  settings,
  documents,
  onSaveDocument,
  onDeleteDocument,
  onPushToEvidenceMatrix,
}) => {
  const [selectedDocId, setSelectedDocId] = useState<string | null>(
    documents[0]?.id || null
  );
  const [batchRunning, setBatchRunning] = useState<boolean>(false);
  const [batchProgressText, setBatchProgressText] = useState<string>('');
  const [translatingId, setTranslatingId] = useState<string | null>(null);
  const [pushNotice, setPushNotice] = useState<string | null>(null);

  const cancelBatchRef = useRef<boolean>(false);
  const batchInputRef = useRef<HTMLInputElement | null>(null);

  const activeDoc =
    documents.find((d) => d.id === selectedDocId) || documents[0] || null;

  const runOcrOnSingleFile = async (
    file: File,
    docId: string,
    onProgress: (pct: number) => void
  ): Promise<FourLayerOcrDocument> => {
    const sha256 = await computeSha256Hex(file);
    const mime = file.type || 'application/octet-stream';
    let dataUrl = '';

    if (mime.startsWith('image/') || mime === 'application/pdf') {
      dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
    }

    let rawText = '';
    if (mime.startsWith('image/')) {
      const worker = await createWorker(['eng', 'ara'], 1, {
        logger: (m) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            onProgress(Math.round(m.progress * 100));
          }
        },
      });
      const {
        data: { text },
      } = await worker.recognize(dataUrl);
      await worker.terminate();
      rawText = (text || '').trim();
      if (!rawText) {
        rawText = '[NEEDS_REVIEW: No readable Arabic/English text detected automatically. Please inspect scan manually.]';
      }
    } else if (
      mime.includes('text') ||
      mime.includes('json') ||
      mime.includes('csv') ||
      /\.(csv|json|txt)$/i.test(file.name)
    ) {
      rawText = (await file.text()).slice(0, 12000);
      onProgress(100);
    } else {
      rawText = `[NEEDS_REVIEW: Uploaded PDF/binary document (${file.name}, ${(
        file.size / 1024
      ).toFixed(1)} KB). Use AI Lab or manual transcription for Layer 3.]`;
      onProgress(100);
    }

    const tokens = extractStructuredForensicTokens(rawText);
    return {
      id: docId,
      originalFile: {
        fileName: file.name,
        mimeType: mime,
        sizeBytes: file.size,
        sha256,
        dataUrl: mime.startsWith('image/') ? dataUrl : undefined,
        uploadedAt: new Date().toISOString(),
      },
      rawAiOcrOutput: rawText,
      humanCorrectedText: rawText,
      translations: {
        bn: '',
        ar: '',
        en: '',
      },
      extractedAmountsOMR: tokens.omrAmounts,
      extractedDates: tokens.dates,
      extractedVouchers: tokens.vouchers,
      needsReviewFlags: tokens.needsReviewFlags,
      classification: 'AI_EXTRACTED_INFERRED',
      humanApproved: false,
      batchStatus: 'completed',
      progressPercent: 100,
    };
  };

  const handleBatchUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    cancelBatchRef.current = false;
    setBatchRunning(true);

    for (let i = 0; i < files.length; i++) {
      if (cancelBatchRef.current) {
        setBatchProgressText(
          lang === 'bn' ? 'ব্যাচ প্রসেসিং বাতিল করা হয়েছে।' : 'Batch cancelled by user.'
        );
        break;
      }
      const file = files[i];
      const docId = `ocr4-${Date.now()}-${i}`;
      setBatchProgressText(
        `Processing ${i + 1}/${files.length}: ${file.name}`
      );

      // Save placeholder immediately so user sees live progress row
      const placeholder: FourLayerOcrDocument = {
        id: docId,
        originalFile: {
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          sizeBytes: file.size,
          sha256: 'computing...',
          uploadedAt: new Date().toISOString(),
        },
        rawAiOcrOutput: '',
        humanCorrectedText: '',
        translations: { bn: '', ar: '', en: '' },
        extractedAmountsOMR: [],
        extractedDates: [],
        extractedVouchers: [],
        needsReviewFlags: ['Processing OCR...'],
        classification: 'AI_EXTRACTED_INFERRED',
        humanApproved: false,
        batchStatus: 'processing',
        progressPercent: 10,
      };
      onSaveDocument(placeholder);
      setSelectedDocId(docId);

      try {
        const completed = await runOcrOnSingleFile(file, docId, (pct) => {
          onSaveDocument({
            ...placeholder,
            progressPercent: pct,
          });
        });
        onSaveDocument(completed);
      } catch (err) {
        onSaveDocument({
          ...placeholder,
          batchStatus: 'error',
          progressPercent: 0,
          errorMessage: err instanceof Error ? err.message : 'OCR processing failed.',
          needsReviewFlags: ['OCR error — retry or transcribe manually in Layer 3'],
        });
      }
    }

    setBatchRunning(false);
    setBatchProgressText('');
  };

  const handleRetryOcr = async (doc: FourLayerOcrDocument) => {
    if (!doc.originalFile.dataUrl) return;
    onSaveDocument({ ...doc, batchStatus: 'processing', progressPercent: 15 });
    try {
      const worker = await createWorker(['eng', 'ara'], 1);
      const {
        data: { text },
      } = await worker.recognize(doc.originalFile.dataUrl);
      await worker.terminate();
      const rawText = (text || '').trim() || '[NEEDS_REVIEW: Empty OCR output]';
      const tokens = extractStructuredForensicTokens(rawText);
      onSaveDocument({
        ...doc,
        rawAiOcrOutput: rawText,
        humanCorrectedText: doc.humanCorrectedText || rawText,
        extractedAmountsOMR: tokens.omrAmounts,
        extractedDates: tokens.dates,
        extractedVouchers: tokens.vouchers,
        needsReviewFlags: tokens.needsReviewFlags,
        batchStatus: 'completed',
        progressPercent: 100,
        errorMessage: undefined,
      });
    } catch (err) {
      onSaveDocument({
        ...doc,
        batchStatus: 'error',
        errorMessage: err instanceof Error ? err.message : 'Retry failed',
      });
    }
  };

  const handleRunFreeTranslationAudit = async (doc: FourLayerOcrDocument) => {
    setTranslatingId(doc.id);
    try {
      const res = await fetch('/api/ai/lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'ocr',
          providers: settings
            ? getOrderedEnabledProviders(settings)
            : ['free-local'],
          modelOverrides: settings ? buildModelOverrides(settings) : undefined,
          apiKeyOverrides: settings ? buildApiKeyOverrides(settings) : undefined,
          waiBaseUrl: settings ? getWaiBaseUrlOverride(settings) : undefined,
          ocrText: doc.humanCorrectedText || doc.rawAiOcrOutput,
          customPrompt:
            'Provide concise forensic summary in Bengali, Arabic, and English without altering any dates or 3-decimal OMR amounts. Mark illegible parts as NEEDS_REVIEW.',
          language: lang,
        }),
      });
      const data = (await res.json()) as {
        results: Array<{ status: string; output: string }>;
      };
      const ok = data.results.find((r) => r.status === 'ok' && r.output);
      if (ok) {
        onSaveDocument({
          ...doc,
          translations: {
            ...doc.translations,
            bn: doc.translations.bn || ok.output,
            ar: doc.translations.ar || ok.output,
            en: doc.translations.en || ok.output,
          },
        });
      }
    } catch {
      // ignore translation network errors
    } finally {
      setTranslatingId(null);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-600/15 border border-amber-500/40 text-amber-800 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-stone-900">
              {lang === 'bn'
                ? 'মাল্টি-ফাইল ব্যাচ OCR ও ৪-স্তর ফরেনসিক বিভক্ত ভিউয়ার (IndexedDB অফলাইন)'
                : lang === 'ar'
                ? 'معالجة الدفعات متعددة الملفات وعارض التطابق رباعي الطبقات'
                : 'Batch Multimodal 4-Layer OCR & Side-by-Side Forensic Split Viewer'}
            </h3>
            <p className="text-xs text-stone-600 mt-0.5">
              {lang === 'bn'
                ? 'একসাথে একাধিক ছবি, ব্যাংক স্লিপ, PDF, হাতের লেখা ডায়েরি বা Focus Soft CSV/JSON আপলোড করুন। প্রতিটি ডকুমেন্টে ৪টি অপরিবর্তনীয় স্তর ও ৭-ধাপের প্রমাণ শ্রেণিবিভাগ সংরক্ষিত থাকে।'
                : 'Batch upload deposit slips, diaries, PDFs, or CSV/JSON files. Inspect Layer 1 (Original SHA-256), Layer 2 (Raw OCR + NEEDS_REVIEW), Layer 3 (Human Correction), Layer 4 (BN/AR/EN Translations), and 7-Tier Classification.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            ref={batchInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,.csv,.json,.txt"
            onChange={handleBatchUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => batchInputRef.current?.click()}
            disabled={batchRunning}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white font-bold disabled:opacity-60"
          >
            {batchRunning ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#c6a44b]" />
            ) : (
              <Upload className="w-4 h-4 text-[#c6a44b]" />
            )}
            <span>
              {lang === 'bn'
                ? 'একাধিক ফাইল ব্যাচ আপলোড করুন'
                : 'Batch Upload Files (Images · PDF · CSV/JSON)'}
            </span>
          </button>
          {batchRunning && (
            <button
              type="button"
              onClick={() => {
                cancelBatchRef.current = true;
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-rose-700 text-white font-bold"
            >
              <XCircle className="w-4 h-4" />
              <span>Cancel Batch</span>
            </button>
          )}
        </div>
      </div>

      {batchProgressText && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs font-mono text-amber-950">
          {batchProgressText}
        </div>
      )}

      {/* Batch Queue Strip */}
      {documents.length > 0 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {documents.map((doc) => {
              const isSelected = activeDoc?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`cursor-pointer px-3 py-2 rounded-lg border text-xs flex items-center gap-2 transition-colors ${
                    isSelected
                      ? 'bg-[#0c2340] text-white border-[#0c2340]'
                      : 'bg-stone-50 text-stone-800 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-semibold max-w-[160px] truncate">
                    {doc.originalFile.fileName}
                  </span>
                  <span className="font-mono text-[10px] opacity-80">
                    {doc.batchStatus === 'processing'
                      ? `${doc.progressPercent}%`
                      : doc.humanApproved
                      ? 'VERIFIED'
                      : 'REVIEW'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Side-by-Side Split Viewer */}
          {activeDoc && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-stone-200">
              {/* Left 5 cols: Original File + SHA-256 + Auto-Extracted Forensic Pills */}
              <div className="lg:col-span-5 space-y-3">
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <strong className="text-stone-900">Layer 1: Original Immutable File</strong>
                    <div className="flex items-center gap-1.5">
                      {activeDoc.originalFile.dataUrl && (
                        <button
                          onClick={() => handleRetryOcr(activeDoc)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-stone-200 hover:bg-stone-300 text-stone-800 text-[10px] font-bold"
                          title="Retry Offline OCR"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Retry OCR</span>
                        </button>
                      )}
                      <button
                        onClick={() => onDeleteDocument(activeDoc.id)}
                        className="p-1 text-stone-400 hover:text-rose-700"
                        title="Delete Document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="font-mono text-[10.5px] text-stone-600 break-all">
                    File: {activeDoc.originalFile.fileName} ({(activeDoc.originalFile.sizeBytes / 1024).toFixed(1)} KB)
                    <br />
                    SHA-256: {activeDoc.originalFile.sha256}
                  </div>

                  {activeDoc.originalFile.dataUrl ? (
                    <img
                      src={activeDoc.originalFile.dataUrl}
                      alt={activeDoc.originalFile.fileName}
                      className="w-full max-h-[360px] object-contain rounded-lg border border-stone-300 bg-white"
                    />
                  ) : (
                    <div className="p-6 text-center rounded-lg border border-dashed border-stone-300 bg-white text-stone-500 font-mono">
                      Non-image document ({activeDoc.originalFile.mimeType}) — SHA-256 locked
                    </div>
                  )}
                </div>

                {/* Extracted Tokens & NEEDS_REVIEW */}
                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 text-xs space-y-2">
                  <strong className="text-amber-950 block">
                    Extracted OMR Amounts, Dates &amp; Review Flags:
                  </strong>
                  <div className="text-[11px] font-mono text-stone-800 space-y-1">
                    <div>
                      <strong>OMR:</strong>{' '}
                      {activeDoc.extractedAmountsOMR.length > 0
                        ? activeDoc.extractedAmountsOMR.join(' | ')
                        : 'None auto-detected'}
                    </div>
                    <div>
                      <strong>Dates:</strong>{' '}
                      {activeDoc.extractedDates.length > 0
                        ? activeDoc.extractedDates.join(' | ')
                        : 'None auto-detected'}
                    </div>
                    <div>
                      <strong>Vouchers/Refs:</strong>{' '}
                      {activeDoc.extractedVouchers.length > 0
                        ? activeDoc.extractedVouchers.join(' | ')
                        : 'None auto-detected'}
                    </div>
                  </div>
                  {activeDoc.needsReviewFlags.length > 0 && (
                    <div className="p-2 rounded bg-rose-50 border border-rose-200 text-rose-900 text-[11px] flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                      <div>{activeDoc.needsReviewFlags.join(' • ')}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right 7 cols: Layers 2, 3, 4 + 7-Tier Classification + Human Approval */}
              <div className="lg:col-span-7 space-y-3 text-xs">
                {/* Layer 2: Raw AI/Tesseract OCR (Immutable Read-Only) */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-800 block">
                    Layer 2: Raw OCR Transcription (Read-Only Preserve)
                  </label>
                  <textarea
                    readOnly
                    rows={3}
                    value={activeDoc.rawAiOcrOutput}
                    dir="auto"
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-stone-100 text-stone-700 font-mono text-[11px]"
                  />
                </div>

                {/* Layer 3: Human-Corrected Transcription */}
                <div className="space-y-1">
                  <label className="font-bold text-stone-900 block">
                    Layer 3: Human-Corrected Transcription (Editable Verified Reading)
                  </label>
                  <textarea
                    rows={4}
                    value={activeDoc.humanCorrectedText}
                    dir="auto"
                    onChange={(e) => {
                      const nextText = e.target.value;
                      const tokens = extractStructuredForensicTokens(nextText);
                      onSaveDocument({
                        ...activeDoc,
                        humanCorrectedText: nextText,
                        extractedAmountsOMR: tokens.omrAmounts,
                        extractedDates: tokens.dates,
                        extractedVouchers: tokens.vouchers,
                        needsReviewFlags: tokens.needsReviewFlags,
                      });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white font-arabic-heading"
                  />
                </div>

                {/* Layer 4: Translations BN / AR / EN */}
                <div className="p-3 rounded-xl border border-stone-200 bg-stone-50/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-900 flex items-center gap-1.5">
                      <Languages className="w-4 h-4 text-emerald-700" />
                      <span>Layer 4: Trilingual Translations (বাংলা · العربية · English)</span>
                    </span>
                    <button
                      type="button"
                      disabled={translatingId === activeDoc.id}
                      onClick={() => handleRunFreeTranslationAudit(activeDoc)}
                      className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold disabled:opacity-50"
                    >
                      {translatingId === activeDoc.id ? 'Generating...' : 'Auto-Fill Free Audit'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <textarea
                      rows={2}
                      placeholder="বাংলা অনুবাদ..."
                      value={activeDoc.translations.bn}
                      onChange={(e) =>
                        onSaveDocument({
                          ...activeDoc,
                          translations: { ...activeDoc.translations, bn: e.target.value },
                        })
                      }
                      className="px-2.5 py-1.5 rounded border border-stone-300 bg-white text-[11px]"
                    />
                    <textarea
                      rows={2}
                      dir="rtl"
                      placeholder="الترجمة العربية..."
                      value={activeDoc.translations.ar}
                      onChange={(e) =>
                        onSaveDocument({
                          ...activeDoc,
                          translations: { ...activeDoc.translations, ar: e.target.value },
                        })
                      }
                      className="px-2.5 py-1.5 rounded border border-stone-300 bg-white text-[11px]"
                    />
                    <textarea
                      rows={2}
                      placeholder="English translation..."
                      value={activeDoc.translations.en}
                      onChange={(e) =>
                        onSaveDocument({
                          ...activeDoc,
                          translations: { ...activeDoc.translations, en: e.target.value },
                        })
                      }
                      className="px-2.5 py-1.5 rounded border border-stone-300 bg-white text-[11px]"
                    />
                  </div>
                </div>

                {/* 7-Tier Evidence Classification + Explicit Human Approval */}
                <div className="p-3.5 rounded-xl border-2 border-[#0c2340]/20 bg-[#faf8f3] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                    <div>
                      <label className="block font-bold text-stone-800 mb-1">
                        7-Tier Evidence Classification (Mandatory)
                      </label>
                      <select
                        value={activeDoc.classification}
                        onChange={(e) =>
                          onSaveDocument({
                            ...activeDoc,
                            classification: e.target.value as EvidenceClassification7Tier,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white font-semibold"
                      >
                        {SEVEN_TIER_OPTIONS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {lang === 'bn' ? t.labelBn : t.labelEn}
                          </option>
                        ))}
                      </select>
                    </div>

                    <label className="flex items-center gap-2 p-2.5 rounded-lg border border-stone-300 bg-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeDoc.humanApproved}
                        onChange={(e) =>
                          onSaveDocument({
                            ...activeDoc,
                            humanApproved: e.target.checked,
                            reviewedAt: e.target.checked
                              ? new Date().toISOString()
                              : undefined,
                            classification:
                              e.target.checked &&
                              activeDoc.classification === 'AI_EXTRACTED_INFERRED'
                                ? 'INDEPENDENTLY_VERIFIED'
                                : activeDoc.classification,
                          })
                        }
                        className="accent-emerald-700 w-4 h-4"
                      />
                      <span className="font-bold text-stone-900 flex items-center gap-1">
                        {activeDoc.humanApproved ? (
                          <ShieldCheck className="w-4 h-4 text-emerald-700" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-stone-400" />
                        )}
                        <span>Human Reviewer Approved (Verified Fact)</span>
                      </span>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-stone-600">
                      Never auto-promoted: AI extraction or employer claims stay unverified until approved.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onPushToEvidenceMatrix(activeDoc);
                        setPushNotice(
                          `Added "${activeDoc.originalFile.fileName}" to Veritas Evidence Matrix (${activeDoc.humanApproved ? 'VERIFIED' : 'EXTRACTED'}).`
                        );
                        setTimeout(() => setPushNotice(null), 3200);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold"
                    >
                      <FilePlus2 className="w-4 h-4" />
                      <span>Push to Veritas Evidence Matrix</span>
                    </button>
                  </div>

                  {pushNotice && (
                    <div className="p-2 rounded bg-emerald-100 text-emerald-950 font-semibold text-[11px]">
                      {pushNotice}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 rounded-xl border border-dashed border-stone-300 bg-stone-50 text-center text-xs text-stone-600">
          {lang === 'bn'
            ? 'ব্যাচ OCR শুরু করতে উপরের "একাধিক ফাইল ব্যাচ আপলোড করুন" বাটনে ক্লিক করুন (ডকুমেন্ট স্ক্যান, ব্যাংক ডিপোজিট স্লিপ, PDF বা CSV/JSON)।'
            : 'Click "Batch Upload Files" above to queue images, bank deposit slips, handwritten diaries, PDFs, or Focus Soft CSV/JSON files for 4-layer forensic inspection.'}
        </div>
      )}
    </div>
  );
};
