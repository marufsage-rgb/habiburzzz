import express from 'express';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type ProviderId = 'gemini' | 'groq' | 'deepseek' | 'openai';
type LabTaskMode = 'ocr' | 'agent-analysis' | 'legal-research' | 'court-petition';

interface LabRequestBody {
  mode?: LabTaskMode;
  providers?: ProviderId[];
  modelOverrides?: Partial<Record<ProviderId, string>>;
  imageBase64?: string;
  imageMimeType?: string;
  ocrText?: string;
  evidenceContext?: string;
  caseSummary?: string;
  customPrompt?: string;
  language?: 'ar' | 'en' | 'bn';
}

interface ProviderResult {
  provider: ProviderId;
  label: string;
  model: string;
  status: 'ok' | 'missing_key' | 'error';
  durationMs: number;
  output: string;
  error?: string;
}

const VALID_GEMINI_MODELS = new Set([
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
  'gemini-4-neon',
  'gemini-4-argon',
  'gemini-4-carbon',
]);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSystemInstruction(mode: LabTaskMode, language: 'ar' | 'en' | 'bn'): string {
  const langLabel =
    language === 'ar'
      ? 'Arabic primary with exact English/Latin reference IDs preserved'
      : language === 'bn'
      ? 'Bangla analytical summary plus exact Arabic legal citations and English IDs'
      : 'English legal analysis plus exact Arabic statutory clauses';

  const veritasGuard =
    'VERITAS POLICY: Never fabricate dates, amounts, or article numbers. Never mark an unverified fact as legally settled unless grounded in the provided document or Oman Labour Law (Royal Decree 53/2023: Art. 12(3) retaliatory complaint dismissal, Art. 53 contract/role mismatch, Art. 61 EOSB >= 1 basic wage/year not Art. 37, Art. 63-68 disciplinary investigation/notice and Art. 68 25% cap on proven intentional loss/damage, Art. 82 certified sick leave not Art. 66).';

  if (mode === 'ocr') {
    return `${veritasGuard} Output Language: ${langLabel}. Perform faithful, verbatim OCR transcription of every Arabic and English line, stamp, table cell, ID number, date, CR number, contract number, wage figure, and verification UUID visible in the cropped document image. Then list structured key-value fields at the bottom.`;
  }
  if (mode === 'legal-research') {
    return `${veritasGuard} Output Language: ${langLabel}. Conduct Oman Labour Law (Royal Decree 53/2023) legal research correlating the provided case records, OCR text, timeline chronology, and active evidence matrix. Flag gaps requiring original physical proof.`;
  }
  if (mode === 'court-petition') {
    return `${veritasGuard} Draft a formal Arabic court pleading / memorandum section (مع ملخص إنجليزي موجز عند الحاجة) ready for Barka Primary Court (المحكمة الابتدائية ببركاء), citing verified evidence IDs (E-01..) and verified Royal Decree 53/2023 articles.`;
  }
  return `${veritasGuard} Output Language: ${langLabel}. Audit the provided document/OCR text for evidentiary value, timeline contradictions (e.g., complaint before desertion notice), wage discrepancies (WPS vs registered 60 OMR contract), and recommended physical folder placement.`;
}

function buildUserPrompt(body: LabRequestBody): string {
  const parts: string[] = [];
  if (body.customPrompt?.trim()) {
    parts.push(`USER DIRECTIVE:\n${body.customPrompt.trim()}`);
  }
  if (body.caseSummary?.trim()) {
    parts.push(`CASE METADATA & CHRONOLOGY:\n${body.caseSummary.trim()}`);
  }
  if (body.ocrText?.trim()) {
    parts.push(`DOCUMENT / OCR INPUT TEXT:\n${body.ocrText.trim()}`);
  }
  if (body.evidenceContext?.trim()) {
    parts.push(`ACTIVE EVIDENCE MATRIX:\n${body.evidenceContext.trim()}`);
  }
  if (parts.length === 0) {
    return 'Extract all visible Arabic and English text, numbers, dates, and legal identifiers from the attached document image and summarize key findings.';
  }
  return parts.join('\n\n---\n\n');
}

async function runGeminiProvider(
  body: LabRequestBody,
  requestedModel?: string
): Promise<ProviderResult> {
  const started = Date.now();
  const model =
    requestedModel && VALID_GEMINI_MODELS.has(requestedModel)
      ? requestedModel
      : 'gemini-4-hydrogen';

  const ai = getGeminiClient();
  if (!ai) {
    return {
      provider: 'gemini',
      label: 'Gemini Legal & Vision OCR',
      model,
      status: 'missing_key',
      durationMs: Date.now() - started,
      output: '',
      error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
    };
  }

  try {
    const mode = body.mode || 'ocr';
    const language = body.language || 'ar';
    const systemInstruction = buildSystemInstruction(mode, language);
    const promptText = buildUserPrompt(body);

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [];

    if (body.imageBase64) {
      parts.push({
        inlineData: {
          mimeType: body.imageMimeType || 'image/png',
          data: body.imageBase64,
        },
      });
    }
    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: mode === 'ocr' ? ThinkingLevel.LOW : ThinkingLevel.MEDIUM,
        },
      },
    });

    return {
      provider: 'gemini',
      label: 'Gemini Legal & Vision OCR',
      model,
      status: 'ok',
      durationMs: Date.now() - started,
      output: (response.text || '').trim(),
    };
  } catch (err) {
    return {
      provider: 'gemini',
      label: 'Gemini Legal & Vision OCR',
      model,
      status: 'error',
      durationMs: Date.now() - started,
      output: '',
      error: err instanceof Error ? err.message : 'Gemini request failed.',
    };
  }
}

async function runOpenAiCompatibleProvider(
  provider: 'groq' | 'deepseek' | 'openai',
  body: LabRequestBody,
  requestedModel?: string
): Promise<ProviderResult> {
  const started = Date.now();
  const configMap = {
    groq: {
      label: 'Groq Fast OCR / Agent',
      envKey: 'GROQ_API_KEY',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      defaultTextModel: 'llama-3.3-70b-versatile',
      defaultVisionModel: 'meta-llama/llama-4-scout-17b-16e-instruct',
      supportsVision: true,
    },
    deepseek: {
      label: 'DeepSeek Forensic Agent',
      envKey: 'DEEPSEEK_API_KEY',
      url: 'https://api.deepseek.com/chat/completions',
      defaultTextModel: 'deepseek-chat',
      defaultVisionModel: 'deepseek-chat',
      supportsVision: false,
    },
    openai: {
      label: 'OpenAI Pleading Agent',
      envKey: 'OPENAI_API_KEY',
      url: 'https://api.openai.com/v1/chat/completions',
      defaultTextModel: 'gpt-4o-mini',
      defaultVisionModel: 'gpt-4o-mini',
      supportsVision: true,
    },
  } as const;

  const cfg = configMap[provider];
  const hasImage = Boolean(body.imageBase64);
  const model =
    requestedModel?.trim() ||
    (hasImage && cfg.supportsVision ? cfg.defaultVisionModel : cfg.defaultTextModel);

  const apiKey = process.env[cfg.envKey];
  if (!apiKey) {
    return {
      provider,
      label: cfg.label,
      model,
      status: 'missing_key',
      durationMs: Date.now() - started,
      output: '',
      error: `Configure ${cfg.envKey} in Settings > Secrets to enable ${cfg.label} on the server.`,
    };
  }

  const mode = body.mode || 'ocr';
  const language = body.language || 'ar';
  const systemInstruction = buildSystemInstruction(mode, language);
  const userText = buildUserPrompt(body);

  const userContent =
    hasImage && cfg.supportsVision
      ? [
          { type: 'text', text: userText },
          {
            type: 'image_url',
            image_url: {
              url: `data:${body.imageMimeType || 'image/png'};base64,${body.imageBase64}`,
            },
          },
        ]
      : hasImage && !cfg.supportsVision
      ? `${userText}\n\n[Note: Image binary omitted for text-only ${cfg.label}; analyze based on extracted OCR text and case context above.]`
      : userText;

  try {
    const res = await fetch(cfg.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: userContent },
        ],
        temperature: 0.2,
      }),
    });

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string };
    };

    if (!res.ok) {
      return {
        provider,
        label: cfg.label,
        model,
        status: 'error',
        durationMs: Date.now() - started,
        output: '',
        error: data?.error?.message || `HTTP ${res.status} from ${cfg.label}`,
      };
    }

    const content = data?.choices?.[0]?.message?.content || '';
    return {
      provider,
      label: cfg.label,
      model,
      status: 'ok',
      durationMs: Date.now() - started,
      output: content.trim(),
    };
  } catch (err) {
    return {
      provider,
      label: cfg.label,
      model,
      status: 'error',
      durationMs: Date.now() - started,
      output: '',
      error: err instanceof Error ? err.message : `${cfg.label} request failed.`,
    };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/ai/providers', (_req, res) => {
    res.json({
      gemini: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
      groq: Boolean(process.env.GROQ_API_KEY),
      deepseek: Boolean(process.env.DEEPSEEK_API_KEY),
      openai: Boolean(process.env.OPENAI_API_KEY),
    });
  });

  app.post('/api/ai/lab', async (req, res) => {
    const body = (req.body || {}) as LabRequestBody;
    const requestedProviders: ProviderId[] =
      Array.isArray(body.providers) && body.providers.length > 0
        ? body.providers
        : ['gemini'];

    const tasks = requestedProviders.map((provider) => {
      const requestedModel = body.modelOverrides?.[provider];
      if (provider === 'gemini') {
        return runGeminiProvider(body, requestedModel);
      }
      return runOpenAiCompatibleProvider(provider, body, requestedModel);
    });

    const results = await Promise.all(tasks);
    res.json({
      mode: body.mode || 'ocr',
      executedAt: new Date().toISOString(),
      results,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
