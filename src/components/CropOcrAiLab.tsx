import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Upload,
  Crop,
  RotateCw,
  SlidersHorizontal,
  ScanText,
  Download,
  Copy,
  Check,
  FilePlus2,
  Scale,
  BookOpen,
  Sparkles,
  AlertCircle,
  Loader2,
  Trash2,
  Bot,
  Plus,
  Camera,
  X,
} from 'lucide-react';
import { createWorker } from 'tesseract.js';
import { createWorker } from 'tesseract.js';
import {
  AiLabMode,
  AiLabRunRecord,
  AiProviderId,
  AiProviderResultItem,
  CaseMetadata,
  ControlSystemSettings,
  CustomAiAgent,
  Language,
  VeritasEvidenceItem,
} from '../types/legal';
import { VERITAS_DRIVE_FOLDERS } from '../data/veritasEvidenceData';
import { DEFAULT_CONTROL_SETTINGS } from '../data/controlDefaults';
import { FourLayerOcrDocument } from '../types/vault';
import { BatchFourLayerOcrPanel } from './BatchFourLayerOcrPanel';

interface CropOcrAiLabProps {
  lang: Language;
  settings: ControlSystemSettings;
  caseMetadata: CaseMetadata;
  evidenceItems: VeritasEvidenceItem[];
  labRuns: AiLabRunRecord[];
  onSaveLabRun: (run: AiLabRunRecord) => void;
  onAttachCroppedEvidence: (payload: {
    targetEvidenceId: string;
    newTitle?: string;
    newTitleAr?: string;
    newCategory?: string;
    driveFolder?: string;
    fileName: string;
    sha256: string;
    croppedImageUrl: string;
    ocrText: string;
  }) => void;
  onAddResearchFromLab: (title: string, statutoryRef: string, summary: string, sourceProvider: string) => void;
  onAppendToPetition: (text: string) => void;
  onOpenSettingsTab: () => void;
  onAddCustomAgent?: (agent: CustomAiAgent) => void;
  initialDirective?: string;
  onClearInitialDirective?: () => void;
  fourLayerDocs?: FourLayerOcrDocument[];
  onSaveFourLayerDoc?: (doc: FourLayerOcrDocument) => void;
  onDeleteFourLayerDoc?: (id: string) => void;
}

interface CropRect {
  x: number; // 0..100 %
  y: number; // 0..100 %
  w: number; // 1..100 %
  h: number; // 1..100 %
}

const SAMPLE_MOL_FORM_URL = '/assets/aistudio/20261212_182303_0f76be17.jpg';

async function hashDataUrlSha256(dataUrl: string): Promise<string> {
  const res = await fetch(dataUrl);
  const buf = await res.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const CropOcrAiLab: React.FC<CropOcrAiLabProps> = ({
  lang,
  settings,
  caseMetadata,
  evidenceItems,
  labRuns,
  onSaveLabRun,
  onAttachCroppedEvidence,
  onAddResearchFromLab,
  onAppendToPetition,
  onOpenSettingsTab,
  onAddCustomAgent,
  initialDirective,
  onClearInitialDirective,
  fourLayerDocs = [],
  onSaveFourLayerDoc,
  onDeleteFourLayerDoc,
}) => {
  const [sourceUrl, setSourceUrl] = useState<string>(SAMPLE_MOL_FORM_URL);
  const [sourceName, setSourceName] = useState<string>('20261212_182303_0f76be17.jpg');
  const [rotation, setRotation] = useState<number>(0);
  const [enhanceOcr, setEnhanceOcr] = useState<boolean>(true);
  const [contrastLevel, setContrastLevel] = useState<number>(125);
  const [crop, setCrop] = useState<CropRect>({ x: 3, y: 2, w: 94, h: 95 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragOrigin, setDragOrigin] = useState<{ x: number; y: number } | null>(null);

  const [croppedDataUrl, setCroppedDataUrl] = useState<string>('');
  const [croppedSha256, setCroppedSha256] = useState<string>('');
  const [imageLoadedTick, setImageLoadedTick] = useState<number>(0);

  const getP = (id: AiProviderId) =>
    settings.aiProviders?.[id] || DEFAULT_CONTROL_SETTINGS.aiProviders[id];

  const customAgentsList = settings.customAgents || DEFAULT_CONTROL_SETTINGS.customAgents;

  // Separated AI Lab state
  const [mode, setMode] = useState<AiLabMode>('ocr');
  const [selectedProviders, setSelectedProviders] = useState<Record<AiProviderId, boolean>>({
    'free-local': getP('free-local').enabled,
    gemini: getP('gemini').enabled,
    wai: getP('wai').enabled,
    openrouter: getP('openrouter').enabled,
    groq: getP('groq').enabled,
    deepseek: getP('deepseek').enabled,
    openai: getP('openai').enabled,
  });
  const [selectedAgentIds, setSelectedAgentIds] = useState<Record<string, boolean>>(() =>
    customAgentsList.reduce<Record<string, boolean>>((acc, a) => {
      acc[a.id] = a.enabled;
      return acc;
    }, {})
  );
  const [showQuickWaiForm, setShowQuickWaiForm] = useState(false);
  const [quickWaiName, setQuickWaiName] = useState('');
  const [quickWaiProvider, setQuickWaiProvider] = useState<CustomAiAgent['provider']>('auto');
  const [quickWaiPrompt, setQuickWaiPrompt] = useState(
    'Analyze against Oman Labour Law RD 53/2023 in clear Bangla + exact Arabic citations.'
  );

  const [ocrManualInput, setOcrManualInput] = useState<string>('');
  const [customDirective, setCustomDirective] = useState<string>(
    'Extract all Arabic & English details verbatim, identify timeline/salary contradictions against Royal Decree 53/2023, and draft evidence points.'
  );
  const [runningLab, setRunningLab] = useState<boolean>(false);
  const [offlineOcrRunning, setOfflineOcrRunning] = useState<boolean>(false);
  const [offlineOcrProgress, setOfflineOcrProgress] = useState<number>(0);
  const [labError, setLabError] = useState<string | null>(null);
  const [activeResults, setActiveResults] = useState<AiProviderResultItem[]>(
    labRuns[0]?.results || []
  );

  // Evidence Attachment form
  const [targetEvidenceId, setTargetEvidenceId] = useState<string>('E-19');
  const [newEvidenceTitle, setNewEvidenceTitle] = useState<string>('');
  const [newEvidenceFolder, setNewEvidenceFolder] = useState<string>('02_MOL_FILINGS');
  const [attachedNotice, setAttachedNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Live Camera Document Scanner state
  const [showCameraModal, setShowCameraModal] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (initialDirective && initialDirective.trim()) {
      setMode('agent-analysis');
      setCustomDirective(initialDirective);
      if (onClearInitialDirective) onClearInitialDirective();
    }
  }, [initialDirective, onClearInitialDirective]);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  const handleOpenCameraScanner = async () => {
    setShowCameraModal(true);
    setCameraError(null);
    setCameraReady(false);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API not supported in this browser. Please upload a photo instead.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1600 }, height: { ideal: 1200 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraReady(true);
      }
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? err.message
          : 'Could not access camera. Check browser permissions or upload an image file.'
      );
    }
  };

  const handleCloseCameraScanner = () => {
    stopCameraStream();
    setShowCameraModal(false);
  };

  const handleCaptureCameraFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/png');
    setSourceUrl(dataUrl);
    setSourceName(`CAMERA_SCAN_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`);
    setRotation(0);
    setCrop({ x: 3, y: 3, w: 94, h: 94 });
    setEnhanceOcr(true);
    handleCloseCameraScanner();
  };

  // Render cropped image onto offscreen canvas whenever crop/rotation/filter changes
  const renderCropCanvas = useCallback(async () => {
    const img = imgRef.current;
    if (!img || !img.complete || img.naturalWidth === 0) return;

    // Step 1: Draw rotated source onto intermediate canvas
    const rotCanvas = document.createElement('canvas');
    const swap = rotation % 180 !== 0;
    rotCanvas.width = swap ? img.naturalHeight : img.naturalWidth;
    rotCanvas.height = swap ? img.naturalWidth : img.naturalHeight;
    const rCtx = rotCanvas.getContext('2d');
    if (!rCtx) return;

    rCtx.save();
    rCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
    rCtx.rotate((rotation * Math.PI) / 180);
    rCtx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    rCtx.restore();

    // Step 2: Crop & apply OCR contrast boost
    const sx = Math.max(0, Math.round((crop.x / 100) * rotCanvas.width));
    const sy = Math.max(0, Math.round((crop.y / 100) * rotCanvas.height));
    const sw = Math.max(16, Math.round((crop.w / 100) * rotCanvas.width));
    const sh = Math.max(16, Math.round((crop.h / 100) * rotCanvas.height));

    // Cap maximum dimension to 1800px so JSON payload to /api/ai/lab stays crisp & fast
    const maxDim = 1800;
    const scale = Math.min(1, maxDim / Math.max(sw, sh));
    const outW = Math.max(16, Math.round(sw * scale));
    const outH = Math.max(16, Math.round(sh * scale));

    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const oCtx = outCanvas.getContext('2d');
    if (!oCtx) return;

    if (enhanceOcr) {
      oCtx.filter = `grayscale(100%) contrast(${contrastLevel}%) brightness(104%)`;
    }
    oCtx.drawImage(rotCanvas, sx, sy, sw, sh, 0, 0, outW, outH);

    const dataUrl = outCanvas.toDataURL('image/png');
    setCroppedDataUrl(dataUrl);
    try {
      const hash = await hashDataUrlSha256(dataUrl);
      setCroppedSha256(hash);
    } catch {
      setCroppedSha256('');
    }
  }, [crop, rotation, enhanceOcr, contrastLevel]);

  useEffect(() => {
    renderCropCanvas();
  }, [renderCropCanvas, imageLoadedTick]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceUrl(reader.result);
        setSourceName(file.name);
        setRotation(0);
        setCrop({ x: 2, y: 2, w: 96, h: 96 });
      }
    };
    reader.readAsDataURL(file);
  };

  const getStagePercentCoords = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  };

  const handleStageMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const pt = getStagePercentCoords(e.clientX, e.clientY);
    setIsDragging(true);
    setDragOrigin(pt);
    setCrop({ x: pt.x, y: pt.y, w: 1, h: 1 });
  };

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOrigin) return;
    const pt = getStagePercentCoords(e.clientX, e.clientY);
    const x = Math.min(dragOrigin.x, pt.x);
    const y = Math.min(dragOrigin.y, pt.y);
    const w = Math.max(4, Math.abs(pt.x - dragOrigin.x));
    const h = Math.max(4, Math.abs(pt.y - dragOrigin.y));
    setCrop({ x, y, w, h });
  };

  const handleStageMouseUp = () => {
    setIsDragging(false);
    setDragOrigin(null);
  };

  const handleCreateQuickWaiAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickWaiName.trim()) return;
    const created: CustomAiAgent = {
      id: `wai-${Date.now()}`,
      name: quickWaiName.trim(),
      role: mode,
      provider: quickWaiProvider,
      model: '',
      systemPrompt: quickWaiPrompt.trim(),
      enabled: true,
      createdAt: new Date().toISOString(),
    };
    if (onAddCustomAgent) {
      onAddCustomAgent(created);
    }
    setSelectedAgentIds((prev) => ({ ...prev, [created.id]: true }));
    setQuickWaiName('');
    setShowQuickWaiForm(false);
  };

  const handleRunSeparatedLab = async (singleTarget?: string) => {
    const isAgentRetry = Boolean(singleTarget && singleTarget.startsWith('agent:'));
    const retryAgentId = isAgentRetry && singleTarget ? singleTarget.replace('agent:', '') : null;

    const providersToRun: AiProviderId[] =
      singleTarget && !isAgentRetry
        ? [singleTarget as AiProviderId]
        : isAgentRetry
        ? []
        : (Object.keys(selectedProviders) as AiProviderId[]).filter((p) => selectedProviders[p]);

    const activeCustomAgents = isAgentRetry
      ? customAgentsList.filter((a) => a.id === retryAgentId)
      : singleTarget
      ? []
      : customAgentsList.filter((a) => selectedAgentIds[a.id] ?? a.enabled);

    if (providersToRun.length === 0 && activeCustomAgents.length === 0) {
      setLabError('Select at least one AI provider or WAI Custom Agent.');
      return;
    }

    setRunningLab(true);
    setLabError(null);

    try {
      const base64Payload = croppedDataUrl.includes(',')
        ? croppedDataUrl.split(',')[1]
        : undefined;

      const caseSummary = `Worker: ${caseMetadata.workerNameAr} (${caseMetadata.workerNameEn}), Civil ID: ${caseMetadata.civilId}, Permit: ${caseMetadata.workPermitNo}, Joining: ${caseMetadata.employmentStartDate}, Employer: ${caseMetadata.employerNameAr} (CR ${caseMetadata.commercialRegNo}), Court Case: ${caseMetadata.sjcCaseNo}, MOL Complaints: ${caseMetadata.molComplaintRef} (2026-03-15) & REF2607290085, Huroob: ${caseMetadata.desertionRefApproved} (2026-08-02), WPS Salary: ${caseMetadata.actualMonthlySalaryOMR} OMR vs Contract: ${caseMetadata.contractRegisteredSalaryOMR} OMR.`;

      const evidenceContext = evidenceItems
        .map((ev) => `${ev.id} [${ev.status}]: ${ev.titleAr} (${ev.source})`)
        .join('\n');

      const response = await fetch('/api/ai/lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          providers: providersToRun,
          customAgents: activeCustomAgents,
          modelOverrides: {
            'free-local': getP('free-local').model,
            gemini: getP('gemini').model,
            wai: getP('wai').model,
            openrouter: getP('openrouter').model,
            groq: getP('groq').model,
            deepseek: getP('deepseek').model,
            openai: getP('openai').model,
          },
          imageBase64: base64Payload,
          imageMimeType: 'image/png',
          ocrText: ocrManualInput,
          evidenceContext,
          caseSummary,
          customPrompt: customDirective,
          language: settings.ocrDefaultLanguage || lang,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const data = (await response.json()) as {
        mode: AiLabMode;
        executedAt: string;
        results: AiProviderResultItem[];
      };

      setActiveResults(data.results);

      // If OCR mode produced a valid primary text output, populate OCR box cleanly for chaining
      const firstOk = data.results.find((r) => r.status === 'ok' && r.output);
      if (mode === 'ocr' && firstOk && !ocrManualInput.trim()) {
        setOcrManualInput(firstOk.output);
      }

      onSaveLabRun({
        id: `lab-${Date.now()}`,
        mode,
        executedAt: data.executedAt,
        documentLabel: sourceName,
        ocrInputSnippet: ocrManualInput.slice(0, 160),
        results: data.results,
      });
    } catch (err) {
      setLabError(err instanceof Error ? err.message : 'Failed to run AI Lab');
    } finally {
      setRunningLab(false);
    }
  };

  const handleRunFreeOfflineOcr = async () => {
    const imgSrc = croppedDataUrl || sourceUrl;
    if (!imgSrc) return;
    setOfflineOcrRunning(true);
    setOfflineOcrProgress(0);
    setLabError(null);
    const started = Date.now();
    try {
      const worker = await createWorker(['eng', 'ara'], 1, {
        logger: (m) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            setOfflineOcrProgress(Math.round(m.progress * 100));
          }
        },
      });
      const {
        data: { text },
      } = await worker.recognize(imgSrc);
      await worker.terminate();

      const cleaned = (text || '').trim();
      if (cleaned) {
        setOcrManualInput(cleaned);
        const freeOcrCard: AiProviderResultItem = {
          provider: 'tesseract-offline',
          label: 'Offline Tesseract OCR (Arabic + English · $0 Free)',
          model: 'tesseract.js eng+ara (local browser)',
          status: 'ok',
          durationMs: Date.now() - started,
          output: cleaned,
        };
        setActiveResults((prev) => [
          freeOcrCard,
          ...prev.filter((r) => r.provider !== 'tesseract-offline'),
        ]);
      } else {
        setLabError(
          lang === 'bn'
            ? 'অফলাইন OCR কোনো স্পষ্ট লেখা পায়নি; ছবির অংশটি জুম/কনট্রাস্ট বাড়িয়ে আবার চেষ্টা করুন।'
            : 'Offline OCR did not detect clear text. Adjust crop or boost contrast and retry.'
        );
      }
    } catch (err) {
      setLabError(
        err instanceof Error
          ? err.message
          : 'Offline browser OCR failed to load language data.'
      );
    } finally {
      setOfflineOcrRunning(false);
    }
  };

  const handleRunFreeOfflineOcr = async () => {
    const imgSrc = croppedDataUrl || sourceUrl;
    if (!imgSrc) return;
    setOfflineOcrRunning(true);
    setOfflineOcrProgress(0);
    setLabError(null);
    const started = Date.now();
    try {
      const worker = await createWorker(['eng', 'ara'], 1, {
        logger: (m) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            setOfflineOcrProgress(Math.round(m.progress * 100));
          }
        },
      });
      const {
        data: { text },
      } = await worker.recognize(imgSrc);
      await worker.terminate();

      const cleaned = (text || '').trim();
      if (cleaned) {
        setOcrManualInput(cleaned);
        const freeOcrCard: AiProviderResultItem = {
          provider: 'tesseract-offline',
          label: 'Offline Tesseract OCR (Arabic + English · $0 Free)',
          model: 'tesseract.js eng+ara (local browser)',
          status: 'ok',
          durationMs: Date.now() - started,
          output: cleaned,
        };
        setActiveResults((prev) => [
          freeOcrCard,
          ...prev.filter((r) => r.provider !== 'tesseract-offline'),
        ]);
      } else {
        setLabError(
          lang === 'bn'
            ? 'অফলাইন OCR কোনো স্পষ্ট লেখা পায়নি; ছবির অংশটি জুম/কনট্রাস্ট বাড়িয়ে আবার চেষ্টা করুন।'
            : 'Offline OCR did not detect clear text. Adjust crop or boost contrast and retry.'
        );
      }
    } catch (err) {
      setLabError(
        err instanceof Error
          ? err.message
          : 'Offline browser OCR failed to load language data.'
      );
    } finally {
      setOfflineOcrRunning(false);
    }
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadCrop = () => {
    if (!croppedDataUrl) return;
    const a = document.createElement('a');
    a.href = croppedDataUrl;
    a.download = `CROPPED_${sourceName.replace(/\.[^.]+$/, '')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSaveToEvidence = () => {
    if (!croppedDataUrl) return;
    onAttachCroppedEvidence({
      targetEvidenceId,
      newTitle: targetEvidenceId === 'NEW' ? newEvidenceTitle || 'Uploaded Document Crop' : undefined,
      newTitleAr: targetEvidenceId === 'NEW' ? newEvidenceTitle || 'مستند مرفق ومقصوص' : undefined,
      newCategory: 'Uploaded Scan',
      driveFolder: newEvidenceFolder,
      fileName: `CROPPED_${sourceName.replace(/\.[^.]+$/, '')}.png`,
      sha256: croppedSha256,
      croppedImageUrl: croppedDataUrl,
      ocrText: ocrManualInput,
    });
    setAttachedNotice(
      targetEvidenceId === 'NEW'
        ? 'Created new Evidence item with cropped scan + SHA-256 + OCR text.'
        : `Updated ${targetEvidenceId} with cropped scan, SHA-256, and OCR text (status: EXTRACTED for human review).`
    );
    setTimeout(() => setAttachedNotice(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Studio Banner */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0c2340] text-[#c6a44b] flex items-center justify-center shrink-0">
              <Crop className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-stone-900 font-arabic-calligraphy">
                {lang === 'ar'
                  ? 'مختبر قص المستندات و OCR والذكاء الاصطناعي متعدد المحركات'
                  : lang === 'bn'
                  ? 'ডকুমেন্ট ক্রপ, OCR ও আলাদা AI এজেন্ট ল্যাব (Gemini · Groq · DeepSeek · OpenAI)'
                  : 'Document Crop Studio, OCR & Separated Multi-AI Agent Lab'}
              </h2>
              <p className="text-xs text-stone-600 mt-0.5">
                {lang === 'bn'
                  ? 'যেকোনো দলিল বা প্রমাণের ছবি আপলোড করুন, ড্র্যাগ করে নির্দিষ্ট অংশ ক্রপ করুন, OCR কন্ট্রাস্ট বাড়ান, প্রমাণ তালিকায় সংযুক্ত করুন এবং Gemini, Groq, DeepSeek ও OpenAI থেকে আলাদা ফলাফল দেখুন।'
                  : lang === 'ar'
                  ? 'ارفع أي مستند أو صورة، قص الجدول المطلوب، حسّن التباين لاستخراج النص OCR، أرفقه بمصفوفة الأدلة، واعرض نتائج كل محرك ذكاء اصطناعي على حدة.'
                  : 'Upload any evidence photo, drag to crop specific tables or stamps, enhance contrast for Arabic/English OCR, attach to Evidence Matrix, and inspect separated results per AI agent.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white text-xs font-bold cursor-pointer transition-colors">
              <Upload className="w-4 h-4 text-[#c6a44b]" />
              <span>{lang === 'bn' ? 'যেকোনো ছবি আপলোড' : lang === 'ar' ? 'رفع أي صورة' : 'Upload Any Image'}</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={handleOpenCameraScanner}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition-colors"
            >
              <Camera className="w-4 h-4" />
              <span>{lang === 'bn' ? 'ক্যামেরা স্ক্যান' : lang === 'ar' ? 'مسح بالكاميرا' : 'Camera Scan'}</span>
            </button>
            <button
              onClick={() => {
                setSourceUrl(SAMPLE_MOL_FORM_URL);
                setSourceName('20261212_182303_0f76be17.jpg');
                setRotation(0);
                setCrop({ x: 3, y: 2, w: 94, h: 95 });
              }}
              className="px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-colors"
            >
              {lang === 'bn' ? 'MOL ফর্মের ছবি লোড করুন' : lang === 'ar' ? 'تحميل صورة استمارة العمل' : 'Load Uploaded MOL Form Photo'}
            </button>
            <button
              onClick={onOpenSettingsTab}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-stone-800"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'AI সেটিংস' : lang === 'ar' ? 'إعدادات AI' : 'AI Settings'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Interactive Cropper + Cropped Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Image Crop Stage (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-stone-200 p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-stone-900">
              {lang === 'bn'
                ? `১. ছবির উপর ড্র্যাগ করে অংশ ক্রপ করুন (${sourceName})`
                : lang === 'ar'
                ? `١. اسحب فوق الصورة لقص المنطقة (${sourceName})`
                : `1. Drag across image to crop area (${sourceName})`}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setCrop({ x: 2, y: 2, w: 96, h: 96 })}
                className="px-2 py-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold"
              >
                {lang === 'bn' ? 'সম্পূর্ণ' : 'Full'}
              </button>
              <button
                onClick={() => setCrop({ x: 4, y: 12, w: 92, h: 24 })}
                className="px-2 py-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold"
              >
                {lang === 'bn' ? 'পরিচয় অংশ' : 'Identity Header'}
              </button>
              <button
                onClick={() => setCrop({ x: 4, y: 34, w: 92, h: 30 })}
                className="px-2 py-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold"
              >
                {lang === 'bn' ? 'চুক্তি ও পারমিট' : 'Permit & Contract'}
              </button>
              <button
                onClick={() => setCrop({ x: 4, y: 62, w: 92, h: 28 })}
                className="px-2 py-1 rounded bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold"
              >
                {lang === 'bn' ? 'ইতিহাস টেবিল' : 'History Table'}
              </button>
              <button
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-stone-900 text-white font-semibold"
              >
                <RotateCw className="w-3 h-3" />
                <span>{rotation}°</span>
              </button>
            </div>
          </div>

          <div
            ref={stageRef}
            onMouseDown={handleStageMouseDown}
            onMouseMove={handleStageMouseMove}
            onMouseUp={handleStageMouseUp}
            onMouseLeave={handleStageMouseUp}
            className="relative w-full bg-stone-900 rounded-lg overflow-hidden select-none cursor-crosshair border border-stone-300"
          >
            <img
              ref={imgRef}
              src={sourceUrl}
              alt="Source Document for Crop and OCR"
              crossOrigin="anonymous"
              onLoad={() => setImageLoadedTick((t) => t + 1)}
              style={{ transform: `rotate(${rotation}deg)` }}
              className="w-full max-h-[540px] object-contain mx-auto pointer-events-none transition-transform duration-150"
              referrerPolicy="no-referrer"
            />
            {/* Interactive Crop Overlay */}
            <div
              style={{
                left: `${crop.x}%`,
                top: `${crop.y}%`,
                width: `${crop.w}%`,
                height: `${crop.h}%`,
              }}
              className="absolute border-2 border-amber-400 bg-amber-400/15 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] pointer-events-none"
            >
              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-stone-950/80 text-amber-300 text-[10px] font-mono">
                {Math.round(crop.w)}% × {Math.round(crop.h)}%
              </span>
            </div>
          </div>

          {/* Fine Crop & Contrast Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px] bg-stone-50 p-3 rounded-lg border border-stone-200">
            <label className="space-y-1">
              <span className="font-semibold text-stone-700 block">Left X: {Math.round(crop.x)}%</span>
              <input
                type="range"
                min={0}
                max={90}
                value={crop.x}
                onChange={(e) => setCrop((c) => ({ ...c, x: Number(e.target.value) }))}
                className="w-full accent-[#0c2340]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-stone-700 block">Top Y: {Math.round(crop.y)}%</span>
              <input
                type="range"
                min={0}
                max={90}
                value={crop.y}
                onChange={(e) => setCrop((c) => ({ ...c, y: Number(e.target.value) }))}
                className="w-full accent-[#0c2340]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-stone-700 block">Width: {Math.round(crop.w)}%</span>
              <input
                type="range"
                min={5}
                max={100}
                value={crop.w}
                onChange={(e) => setCrop((c) => ({ ...c, w: Number(e.target.value) }))}
                className="w-full accent-[#0c2340]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-stone-700 block">Height: {Math.round(crop.h)}%</span>
              <input
                type="range"
                min={5}
                max={100}
                value={crop.h}
                onChange={(e) => setCrop((c) => ({ ...c, h: Number(e.target.value) }))}
                className="w-full accent-[#0c2340]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-stone-700 flex items-center justify-between">
                <span>OCR Contrast</span>
                <input
                  type="checkbox"
                  checked={enhanceOcr}
                  onChange={(e) => setEnhanceOcr(e.target.checked)}
                  className="accent-emerald-700"
                />
              </span>
              <input
                type="range"
                min={90}
                max={190}
                disabled={!enhanceOcr}
                value={contrastLevel}
                onChange={(e) => setContrastLevel(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </label>
          </div>
        </div>

        {/* Right: Cropped Result Preview & Save to Evidence (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-stone-200 p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between text-xs border-b border-stone-200 pb-2">
            <span className="font-bold text-stone-900">
              {lang === 'bn' ? '২. ক্রপ করা ছবি ও SHA-256 হ্যাশ' : lang === 'ar' ? '٢. الصورة المقصوصة وبصمة SHA-256' : '2. Cropped Output & SHA-256 Intake'}
            </span>
            <button
              onClick={handleDownloadCrop}
              disabled={!croppedDataUrl}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-stone-900 hover:bg-stone-800 text-white font-semibold disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'ক্রপ ডাউনলোড' : 'Download Crop'}</span>
            </button>
          </div>

          <div className="bg-stone-100 rounded-lg border border-stone-200 p-2 min-h-[220px] flex items-center justify-center">
            {croppedDataUrl ? (
              <img
                src={croppedDataUrl}
                alt="Cropped Document Preview"
                className="max-h-[280px] object-contain rounded shadow-sm"
              />
            ) : (
              <span className="text-xs text-stone-500">Rendering crop canvas...</span>
            )}
          </div>

          {croppedSha256 && (
            <div className="text-[11px] font-mono bg-stone-50 px-3 py-1.5 rounded border border-stone-200 text-stone-700 truncate">
              SHA-256: {croppedSha256}
            </div>
          )}

          {/* Attach Cropped Scan to Editable Evidence Matrix */}
          <div className="space-y-2.5 pt-2 border-t border-stone-200 text-xs">
            <label className="block font-bold text-stone-800">
              {lang === 'bn'
                ? 'ক্রপ করা স্ক্যান ও OCR লেখা প্রমাণ তালিকায় যুক্ত করুন:'
                : 'Attach Cropped Scan & OCR Text to Evidence Matrix:'}
            </label>
            <select
              value={targetEvidenceId}
              onChange={(e) => setTargetEvidenceId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold"
            >
              <option value="NEW">
                {lang === 'bn' ? '+ সম্পূর্ণ নতুন প্রমাণ আইটেম তৈরি করুন' : '+ Create Brand New Evidence Item'}
              </option>
              {evidenceItems.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.id} — {ev.title} ({ev.status})
                </option>
              ))}
            </select>

            {targetEvidenceId === 'NEW' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newEvidenceTitle}
                  onChange={(e) => setNewEvidenceTitle(e.target.value)}
                  placeholder={lang === 'bn' ? 'নতুন প্রমাণের নাম...' : 'New Evidence Title...'}
                  className="px-3 py-2 rounded-lg border border-stone-300 text-xs"
                />
                <select
                  value={newEvidenceFolder}
                  onChange={(e) => setNewEvidenceFolder(e.target.value)}
                  className="px-2.5 py-2 rounded-lg border border-stone-300 text-xs font-mono"
                >
                  {VERITAS_DRIVE_FOLDERS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={handleSaveToEvidence}
              disabled={!croppedDataUrl}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs transition-colors"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>
                {lang === 'bn'
                  ? 'ক্রপ করা ছবি + SHA-256 + OCR প্রমাণ ভল্টে সেভ করুন'
                  : 'Save Cropped Image + SHA-256 + OCR to Evidence Vault'}
              </span>
            </button>

            {attachedNotice && (
              <div className="px-3 py-2 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] font-semibold">
                {attachedNotice}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Separated Inputs & Multi-AI Lab Runner */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div>
            <h3 className="font-bold text-base text-stone-900 flex items-center gap-2">
              <ScanText className="w-5 h-5 text-[#0c2340]" />
              <span>
                {lang === 'bn'
                  ? '৩. মাল্টি-AI OCR ও আইনি এজেন্ট ল্যাব (আলাদা ইনপুট ও আলাদা ফলাফল)'
                  : '3. Multi-AI OCR & Legal Agent Lab (Separated Inputs & Results)'}
              </span>
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              {lang === 'bn'
                ? 'কোনো পেইড API ছাড়াই ১০০% ফ্রি অফলাইন Tesseract OCR ও ফ্রি ভেরিটাস ইঞ্জিন চালান — পাশাপাশি ফ্রি-টায়ার Gemini, Groq ও OpenRouter (:free) আলাদাভাবে দেখুন।'
                : 'Run 100% free Offline Tesseract OCR ($0) & Veritas Free Engine, plus optional free-tier Gemini, Groq, and OpenRouter (:free) agents with separated outputs.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={handleRunFreeOfflineOcr}
              disabled={offlineOcrRunning}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold shadow-sm disabled:opacity-60"
            >
              {offlineOcrRunning ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ScanText className="w-3.5 h-3.5" />
              )}
              <span>
                {offlineOcrRunning
                  ? lang === 'bn'
                    ? `ফ্রি অফলাইন OCR (${offlineOcrProgress}%)`
                    : `Free Offline OCR (${offlineOcrProgress}%)`
                  : lang === 'bn'
                  ? '০ টাকা ফ্রি অফলাইন OCR (আরবি+ইংরেজি)'
                  : 'Free Offline OCR (AR+EN · $0)'}
              </span>
            </button>
            {(
              [
                { id: 'ocr', label: lang === 'bn' ? '১. OCR লেখা বের করুন' : '1. OCR Extract' },
                { id: 'agent-analysis', label: lang === 'bn' ? '২. প্রমাণ বিশ্লেষণ' : '2. Evidence Audit' },
                { id: 'legal-research', label: lang === 'bn' ? '৩. আইনি গবেষণা' : '3. Legal Research' },
                { id: 'court-petition', label: lang === 'bn' ? '৪. আদালত পিটিশন' : '4. Court Petition' },
              ] as { id: AiLabMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                  mode === m.id
                    ? 'bg-[#0c2340] text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Separated Input Boxes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-stone-800">
                {lang === 'bn' ? 'দলিল / OCR টেক্সট ইনপুট (সম্পাদনাযোগ্য)' : 'Document / OCR Text Input (Editable)'}
              </label>
              <button
                onClick={() => setOcrManualInput('')}
                className="text-[11px] text-stone-500 hover:text-rose-700 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>{lang === 'bn' ? 'মুছুন' : 'Clear'}</span>
              </button>
            </div>
            <textarea
              rows={5}
              value={ocrManualInput}
              onChange={(e) => setOcrManualInput(e.target.value)}
              dir="auto"
              placeholder={
                lang === 'bn'
                  ? 'এখানে দলিলের লেখা পেস্ট করুন, অথবা ক্রপ করা ছবি থেকে "১. OCR লেখা বের করুন" চালান...'
                  : "Paste raw Arabic/English document text here, or run '1. OCR Extract' to populate directly from your cropped image..."
              }
              className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-stone-50/40 font-arabic-heading leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-stone-800 block">
              {lang === 'bn' ? 'AI এজেন্টের নির্দেশনা ও প্রশ্ন' : 'Agent Task Directive & Focus Questions'}
            </label>
            <textarea
              rows={5}
              value={customDirective}
              onChange={(e) => setCustomDirective(e.target.value)}
              dir="auto"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-stone-50/40 leading-relaxed"
            />
          </div>
        </div>

        {/* Provider & WAI Agent Selection + Run Trigger */}
        <div className="space-y-3 pt-2 border-t border-stone-200">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(
              [
                { id: 'free-local', title: 'Veritas Free Engine ($0 · Always On)' },
                { id: 'gemini', title: `Gemini Free (${getP('gemini').model})` },
                { id: 'wai', title: `WAI Free (${getP('wai').model})` },
                { id: 'openrouter', title: `OpenRouter (${getP('openrouter').model})` },
                { id: 'groq', title: `Groq Free (${getP('groq').model})` },
                { id: 'deepseek', title: `DeepSeek Optional (${getP('deepseek').model})` },
                { id: 'openai', title: `OpenAI Optional (${getP('openai').model})` },
              ] as { id: AiProviderId; title: string }[]
            ).map((p) => (
              <label
                key={p.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer font-semibold"
              >
                <input
                  type="checkbox"
                  checked={selectedProviders[p.id]}
                  onChange={() =>
                    setSelectedProviders((prev) => ({ ...prev, [p.id]: !prev[p.id] }))
                  }
                  className="accent-[#0c2340]"
                />
                <span>{p.title}</span>
              </label>
            ))}
          </div>

          {/* Custom WAI Agents Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50/50 border border-indigo-200 rounded-xl p-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-bold text-indigo-950">
                <Bot className="w-3.5 h-3.5 text-indigo-700" />
                <span>{lang === 'bn' ? 'WAI কাস্টম এজেন্ট:' : 'WAI Agents:'}</span>
              </span>
              {customAgentsList.map((agent) => (
                <label
                  key={agent.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-indigo-200 bg-white cursor-pointer font-semibold text-indigo-950"
                >
                  <input
                    type="checkbox"
                    checked={selectedAgentIds[agent.id] ?? agent.enabled}
                    onChange={() =>
                      setSelectedAgentIds((prev) => ({
                        ...prev,
                        [agent.id]: !(prev[agent.id] ?? agent.enabled),
                      }))
                    }
                    className="accent-indigo-700"
                  />
                  <span>{agent.name}</span>
                </label>
              ))}
              {onAddCustomAgent && (
                <button
                  type="button"
                  onClick={() => setShowQuickWaiForm((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white font-bold"
                >
                  <Plus className="w-3 h-3" />
                  <span>{lang === 'bn' ? 'নতুন WAI এজেন্ট' : 'New WAI Agent'}</span>
                </button>
              )}
            </div>

            <button
              onClick={() => handleRunSeparatedLab()}
              disabled={runningLab}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0c2340] hover:bg-[#173a66] text-white text-xs font-bold shadow-sm disabled:opacity-60"
            >
              {runningLab ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#c6a44b]" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#c6a44b]" />
              )}
              <span>
                {runningLab
                  ? lang === 'bn'
                    ? 'আলাদা AI ল্যাব চলছে...'
                    : 'Running Separated AI Lab...'
                  : lang === 'bn'
                  ? 'নির্বাচিত AI ও WAI এজেন্ট চালান'
                  : 'Run Selected AI & WAI Agents'}
              </span>
            </button>
          </div>

          {showQuickWaiForm && (
            <form
              onSubmit={handleCreateQuickWaiAgent}
              className="p-3 rounded-xl border border-indigo-200 bg-white grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
            >
              <input
                type="text"
                value={quickWaiName}
                onChange={(e) => setQuickWaiName(e.target.value)}
                placeholder={lang === 'bn' ? 'নতুন WAI এজেন্টের নাম...' : 'New WAI Agent Name...'}
                className="px-2.5 py-1.5 rounded border border-stone-300"
              />
              <select
                value={quickWaiProvider}
                onChange={(e) =>
                  setQuickWaiProvider(e.target.value as CustomAiAgent['provider'])
                }
                className="px-2.5 py-1.5 rounded border border-stone-300 font-mono"
              >
                <option value="auto">Auto Free Engine</option>
                <option value="free-local">Veritas Free Built-In ($0)</option>
                <option value="wai">WAI Free Gateway</option>
                <option value="openrouter">OpenRouter (:free)</option>
                <option value="groq">Groq (Free Tier)</option>
                <option value="gemini">Gemini (Free Tier)</option>
                <option value="openai">OpenAI (Optional)</option>
              </select>
              <input
                type="text"
                value={quickWaiPrompt}
                onChange={(e) => setQuickWaiPrompt(e.target.value)}
                placeholder="Agent system prompt..."
                className="px-2.5 py-1.5 rounded border border-stone-300"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-indigo-700 text-white font-bold hover:bg-indigo-600"
              >
                {lang === 'bn' ? 'সেভ ও সক্রিয় করুন' : 'Save & Enable'}
              </button>
            </form>
          )}
        </div>

        {labError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{labError}</span>
          </div>
        )}

        {/* Separated Agent Result Cards */}
        {activeResults.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
            {activeResults.map((res) => (
              <div
                key={res.provider}
                className="rounded-xl border border-stone-300 bg-stone-50/70 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2">
                    <div>
                      <div className="font-bold text-sm text-[#0c2340]">{res.label}</div>
                      <div className="text-[11px] font-mono text-stone-500">
                        {res.model} · {res.durationMs}ms
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                        res.status === 'ok'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : res.status === 'missing_key'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {res.status === 'ok'
                        ? 'COMPLETED'
                        : res.status === 'missing_key'
                        ? 'KEY NEEDED IN SECRETS'
                        : 'ERROR'}
                    </span>
                  </div>

                  {res.status === 'ok' ? (
                    <pre
                      dir="auto"
                      className="text-xs leading-relaxed text-stone-900 whitespace-pre-wrap break-words font-arabic-heading bg-white p-3.5 rounded-lg border border-stone-200 max-h-80 overflow-y-auto"
                    >
                      {res.output}
                    </pre>
                  ) : (
                    <div className="text-xs text-stone-700 bg-white p-3.5 rounded-lg border border-stone-200 space-y-2">
                      <p className="font-semibold text-amber-900">{res.error}</p>
                      <button
                        onClick={() => handleRunSeparatedLab(res.provider)}
                        className="px-2.5 py-1 rounded bg-stone-900 text-white text-[11px] font-semibold"
                      >
                        Retry {res.provider.toUpperCase()}
                      </button>
                    </div>
                  )}
                </div>

                {res.status === 'ok' && res.output && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                    <button
                      onClick={() => handleCopy(res.provider, res.output)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-stone-300 hover:bg-stone-100 font-semibold"
                    >
                      {copiedKey === res.provider ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{lang === 'bn' ? 'কপি' : 'Copy'}</span>
                    </button>
                    <button
                      onClick={() => setOcrManualInput(res.output)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-stone-300 hover:bg-stone-100 font-semibold"
                    >
                      <ScanText className="w-3 h-3 text-blue-700" />
                      <span>{lang === 'bn' ? 'OCR ইনপুটে নিন' : 'Use as OCR Input'}</span>
                    </button>
                    <button
                      onClick={() =>
                        onAddResearchFromLab(
                          `${res.label} — ${sourceName}`,
                          `RD 53/2023 · ${res.model}`,
                          res.output,
                          res.label
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-semibold"
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>{lang === 'bn' ? 'গবেষণায় সেভ করুন' : 'Save to Research'}</span>
                    </button>
                    <button
                      onClick={() => onAppendToPetition(res.output)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0c2340] hover:bg-[#173a66] text-white font-semibold"
                    >
                      <Scale className="w-3 h-3 text-[#c6a44b]" />
                      <span>{lang === 'bn' ? 'পিটিশনে যোগ করুন' : 'Add to Court Petition'}</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Batch Multimodal 4-Layer OCR & Side-by-Side Split Viewer */}
      {onSaveFourLayerDoc && onDeleteFourLayerDoc && (
        <BatchFourLayerOcrPanel
          lang={lang}
          documents={fourLayerDocs}
          onSaveDocument={onSaveFourLayerDoc}
          onDeleteDocument={onDeleteFourLayerDoc}
          onPushToEvidenceMatrix={(doc) => {
            onAttachCroppedEvidence({
              targetEvidenceId: 'NEW',
              newTitle: doc.originalFile.fileName,
              newTitleAr: doc.translations.ar || doc.originalFile.fileName,
              newCategory: doc.classification,
              driveFolder: '02_MOL_FILINGS',
              fileName: doc.originalFile.fileName,
              sha256: doc.originalFile.sha256,
              croppedImageUrl: doc.originalFile.dataUrl || '',
              ocrText: doc.humanCorrectedText || doc.rawAiOcrOutput,
            });
          }}
        />
      )}

      {/* Live Camera Document Scanner Modal */}
      {showCameraModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-xs p-4 flex items-center justify-center">
          <div className="bg-white rounded-2xl border border-stone-300 w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="bg-stone-900 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Camera className="w-4 h-4 text-amber-400" />
                <span>
                  {lang === 'bn'
                    ? 'ডকুমেন্ট ক্যামেরা স্ক্যানার (সাদা-কালো হাই-কন্ট্রাস্ট OCR)'
                    : lang === 'ar'
                    ? 'ماسح المستندات بالكاميرا (تحويل عالي التباين لـ OCR)'
                    : 'Live Document Camera Scanner (Grayscale Legal Scan)'}
                </span>
              </div>
              <button
                onClick={handleCloseCameraScanner}
                className="p-1 text-stone-400 hover:text-white rounded-lg"
                aria-label="Close Camera Scanner"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {cameraError ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="font-bold">Camera Unavailable</div>
                    <div>{cameraError}</div>
                  </div>
                </div>
              ) : (
                <div className="bg-stone-950 rounded-xl overflow-hidden border border-stone-800 aspect-video flex items-center justify-center">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-stone-500">
                  {lang === 'bn'
                    ? 'ছবি তোলার পর তা স্বয়ংক্রিয়ভাবে OCR ক্রপ ক্যানভাসে লোড হবে।'
                    : 'Captured frame loads directly into the Crop + Grayscale Contrast OCR Studio.'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCloseCameraScanner}
                    className="px-4 py-2 rounded-lg border border-stone-300 bg-white text-stone-800 font-semibold"
                  >
                    {lang === 'bn' ? 'বন্ধ করুন' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    disabled={!cameraReady}
                    onClick={handleCaptureCameraFrame}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold disabled:opacity-50"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{lang === 'bn' ? 'স্ক্যান ক্যাপচার করুন' : 'Capture Legal Scan'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
