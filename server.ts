import express from 'express';
import dotenv from 'dotenv';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GoogleGenAI,
  LiveServerMessage,
  Modality,
  ThinkingLevel,
} from '@google/genai';
import { WebSocketServer } from 'ws';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
const hasGeminiKey = Boolean(geminiApiKey && geminiApiKey !== 'MY_GEMINI_API_KEY');

const sharedGeminiClient = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const ttsAi = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const liveAi = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

function getGeminiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return undefined;
  return key;
}

function isGeminiKeyPlaceholder(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key.startsWith('__AISTUDIO'));
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = getGeminiKey();
  if (!apiKey) return null;
  if (sharedGeminiClient && apiKey === geminiApiKey) return sharedGeminiClient;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getTtsGeminiClient(): GoogleGenAI | null {
  const apiKey = getGeminiKey();
  if (!apiKey) return null;
  if (ttsAi && apiKey === geminiApiKey) return ttsAi;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getLiveGeminiClient(): GoogleGenAI | null {
  const apiKey = getGeminiKey();
  if (!apiKey) return null;
  if (liveAi && apiKey === geminiApiKey) return liveAi;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

type ProviderId =
  | 'gemini'
  | 'groq'
  | 'deepseek'
  | 'openai'
  | 'openrouter'
  | 'wai'
  | 'anthropic';

type LabTaskMode = 'ocr' | 'agent-analysis' | 'legal-research' | 'court-petition';

interface CustomAgentInput {
  id: string;
  name: string;
  role: string;
  provider: ProviderId | 'auto';
  model?: string;
  systemPrompt?: string;
}

interface LabRequestBody {
  mode?: LabTaskMode;
  providers?: ProviderId[];
  modelOverrides?: Partial<Record<ProviderId, string>>;
  customAgents?: CustomAgentInput[];
  imageBase64?: string;
  imageMimeType?: string;
  ocrText?: string;
  evidenceContext?: string;
  caseSummary?: string;
  customPrompt?: string;
  language?: 'ar' | 'en' | 'bn';
}

interface ProviderResult {
  provider: ProviderId | string;
  agentId?: string;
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

function buildSystemInstruction(
  mode: LabTaskMode,
  language: 'ar' | 'en' | 'bn',
  extraSystemPrompt?: string
): string {
  const langLabel =
    language === 'ar'
      ? 'Arabic primary with exact English/Latin reference IDs preserved'
      : language === 'bn'
      ? 'Bangla analytical summary plus exact Arabic legal citations and English IDs'
      : 'English legal analysis plus exact Arabic statutory clauses';

  const veritasGuard =
    'VERITAS POLICY: Never fabricate dates, amounts, or article numbers. Never mark an unverified fact as legally settled unless grounded in the provided document or Oman Labour Law (Royal Decree 53/2023: Art. 12(3) retaliatory complaint dismissal, Art. 53 contract/role mismatch, Art. 61 EOSB >= 1 basic wage/year not Art. 37, Art. 63-68 disciplinary investigation/notice and Art. 68 25% cap on proven intentional loss/damage, Art. 82 certified sick leave not Art. 66).';

  const customBlock = extraSystemPrompt?.trim()
    ? `\n\nAGENT ROLE DIRECTIVE:\n${extraSystemPrompt.trim()}`
    : '';

  if (mode === 'ocr') {
    return `${veritasGuard} Output Language: ${langLabel}. Perform faithful, verbatim OCR transcription of every Arabic and English line, stamp, table cell, ID number, date, CR number, contract number, wage figure, and verification UUID visible in the cropped document image. Then list structured key-value fields at the bottom.${customBlock}`;
  }
  if (mode === 'legal-research') {
    return `${veritasGuard} Output Language: ${langLabel}. Conduct Oman Labour Law (Royal Decree 53/2023) legal research correlating the provided case records, OCR text, timeline chronology, and active evidence matrix. Flag gaps requiring original physical proof.${customBlock}`;
  }
  if (mode === 'court-petition') {
    return `${veritasGuard} Draft a formal Arabic court pleading / memorandum section (مع ملخص موجز عند الحاجة) ready for Barka Primary Court (المحكمة الابتدائية ببركاء), citing verified evidence IDs (E-01..) and verified Royal Decree 53/2023 articles.${customBlock}`;
  }
  return `${veritasGuard} Output Language: ${langLabel}. Audit the provided document/OCR text for evidentiary value, timeline contradictions (e.g., complaint before desertion notice), wage discrepancies (WPS vs registered 60 OMR contract), and recommended physical folder placement.${customBlock}`;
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

function formatGeminiError(rawMsg: string): string {
  if (
    rawMsg.includes('API_KEY_INVALID') ||
    rawMsg.includes('API key not valid') ||
    rawMsg.includes('ACCESS_TOKEN_TYPE_UNSUPPORTED') ||
    rawMsg.includes('PERMISSION_DENIED') ||
    rawMsg.includes('401') ||
    rawMsg.includes('403')
  ) {
    return 'Gemini API key is not active or invalid. Open AI Studio Settings > Secrets and verify GEMINI_API_KEY.';
  }
  if (rawMsg.includes('RESOURCE_EXHAUSTED') || rawMsg.includes('429')) {
    return 'Gemini quota exceeded (429). Try gemini-4-hydrogen or check billing/quota in Settings > Secrets.';
  }
  return rawMsg;
}

async function runGeminiProvider(
  body: LabRequestBody,
  requestedModel?: string,
  extraSystemPrompt?: string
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
    const language = body.language || 'bn';
    const systemInstruction = buildSystemInstruction(mode, language, extraSystemPrompt);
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
    const rawMsg = err instanceof Error ? err.message : 'Gemini request failed.';
    return {
      provider: 'gemini',
      label: 'Gemini Legal & Vision OCR',
      model,
      status: 'error',
      durationMs: Date.now() - started,
      output: '',
      error: formatGeminiError(rawMsg),
    };
  }
}

async function runAnthropicProvider(
  body: LabRequestBody,
  requestedModel?: string,
  extraSystemPrompt?: string
): Promise<ProviderResult> {
  const started = Date.now();
  const model = requestedModel?.trim() || 'claude-3-5-sonnet-latest';
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    return {
      provider: 'anthropic',
      label: 'Anthropic Claude Agent',
      model,
      status: 'missing_key',
      durationMs: Date.now() - started,
      output: '',
      error: 'Configure ANTHROPIC_API_KEY in Settings > Secrets to enable Claude Agent.',
    };
  }

  try {
    const mode = body.mode || 'ocr';
    const language = body.language || 'bn';
    const systemInstruction = buildSystemInstruction(mode, language, extraSystemPrompt);
    const userText = buildUserPrompt(body);

    const contentParts: Array<
      | { type: 'text'; text: string }
      | {
          type: 'image';
          source: { type: 'base64'; media_type: string; data: string };
        }
    > = [];

    if (body.imageBase64) {
      contentParts.push({
        type: 'image',
        source: {
          type: 'base64',
          media_type: body.imageMimeType || 'image/png',
          data: body.imageBase64,
        },
      });
    }
    contentParts.push({ type: 'text', text: userText });

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 2048,
        system: systemInstruction,
        messages: [{ role: 'user', content: contentParts }],
      }),
    });

    const data = (await res.json()) as {
      content?: Array<{ type: string; text?: string }>;
      error?: { message?: string };
    };

    if (!res.ok) {
      return {
        provider: 'anthropic',
        label: 'Anthropic Claude Agent',
        model,
        status: 'error',
        durationMs: Date.now() - started,
        output: '',
        error: data?.error?.message || `HTTP ${res.status} from Anthropic`,
      };
    }

    const textOut = (data.content || [])
      .filter((c) => c.type === 'text' && c.text)
      .map((c) => c.text)
      .join('\n')
      .trim();

    return {
      provider: 'anthropic',
      label: 'Anthropic Claude Agent',
      model,
      status: 'ok',
      durationMs: Date.now() - started,
      output: textOut,
    };
  } catch (err) {
    return {
      provider: 'anthropic',
      label: 'Anthropic Claude Agent',
      model,
      status: 'error',
      durationMs: Date.now() - started,
      output: '',
      error: err instanceof Error ? err.message : 'Anthropic request failed.',
    };
  }
}

async function discoverGroqModel(apiKey: string, supportsVisionNeeded: boolean): Promise<string | null> {
  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { data?: Array<{ id: string }> };
    const ids = (data.data || []).map((m) => m.id).filter((id) => !/whisper|guard|tts|playai/i.test(id));
    if (ids.length === 0) return null;
    if (supportsVisionNeeded) {
      const vision = ids.find((id) => /scout|maverick|vision|llama-4/i.test(id));
      if (vision) return vision;
    }
    const preferred =
      ids.find((id) => /llama-3\.3-70b|llama-4|gpt-oss-120b|qwen|llama-3\.1-8b/i.test(id)) ||
      ids[0];
    return preferred || null;
  } catch {
    return null;
  }
}

async function runOpenAiCompatibleProvider(
  provider: 'groq' | 'deepseek' | 'openai' | 'openrouter' | 'wai',
  body: LabRequestBody,
  requestedModel?: string,
  extraSystemPrompt?: string
): Promise<ProviderResult> {
  const started = Date.now();
  const waiBaseUrl =
    process.env.WAI_BASE_URL?.trim() || 'https://openrouter.ai/api/v1/chat/completions';
  const waiDefaultModel = process.env.WAI_MODEL?.trim() || 'openai/gpt-4o-mini';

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
      label: 'OpenAI / OpenRouter Agent',
      envKey: 'OPENAI_API_KEY',
      url: 'https://api.openai.com/v1/chat/completions',
      defaultTextModel: 'gpt-4o-mini',
      defaultVisionModel: 'gpt-4o-mini',
      supportsVision: true,
    },
    openrouter: {
      label: 'OpenRouter Multi-Model Agent',
      envKey: 'OPENROUTER_API_KEY',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      defaultTextModel: 'openai/gpt-4o-mini',
      defaultVisionModel: 'openai/gpt-4o-mini',
      supportsVision: true,
    },
    wai: {
      label: 'WAI Custom AI Agent Gateway',
      envKey: 'WAI_API_KEY',
      url: waiBaseUrl,
      defaultTextModel: waiDefaultModel,
      defaultVisionModel: waiDefaultModel,
      supportsVision: true,
    },
  } as const;

  const cfg = configMap[provider];
  let apiKey = process.env[cfg.envKey]?.trim();
  let effectiveUrl: string = cfg.url;

  // Smart key resolution for OpenRouter and WAI so users with OPENROUTER_API_KEY or WAI_API_KEY work seamlessly
  if (!apiKey && provider === 'openrouter') {
    const maybeOpenAi = process.env.OPENAI_API_KEY?.trim();
    if (maybeOpenAi?.startsWith('sk-or-v1-')) {
      apiKey = maybeOpenAi;
    }
  }
  if (!apiKey && provider === 'wai') {
    const fallbackOpenRouter = process.env.OPENROUTER_API_KEY?.trim();
    const fallbackOpenAi = process.env.OPENAI_API_KEY?.trim();
    const fallbackGroq = process.env.GROQ_API_KEY?.trim();
    if (fallbackOpenRouter) {
      apiKey = fallbackOpenRouter;
      effectiveUrl = 'https://openrouter.ai/api/v1/chat/completions';
    } else if (fallbackOpenAi) {
      apiKey = fallbackOpenAi;
      effectiveUrl = fallbackOpenAi.startsWith('sk-or-v1-')
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';
    } else if (fallbackGroq) {
      apiKey = fallbackGroq;
      effectiveUrl = 'https://api.groq.com/openai/v1/chat/completions';
    }
  }

  if (!apiKey) {
    return {
      provider,
      label: cfg.label,
      model: requestedModel || cfg.defaultTextModel,
      status: 'missing_key',
      durationMs: Date.now() - started,
      output: '',
      error: `Configure ${cfg.envKey} in AI Studio Settings > Secrets to enable ${cfg.label}.`,
    };
  }

  // Detect if user placed an OpenRouter key (sk-or-v1-...) into any provider secret
  const isOpenRouterKey =
    provider === 'openrouter' ||
    apiKey.startsWith('sk-or-v1-') ||
    effectiveUrl.includes('openrouter.ai');
  const endpointUrl = isOpenRouterKey
    ? 'https://openrouter.ai/api/v1/chat/completions'
    : effectiveUrl;

  const hasImage = Boolean(body.imageBase64);
  let model =
    requestedModel?.trim() ||
    (hasImage && cfg.supportsVision ? cfg.defaultVisionModel : cfg.defaultTextModel);

  if (isOpenRouterKey) {
    if (model === 'gpt-4o-mini' || model === 'gpt-4o' || model === 'gpt-4.1-mini') {
      model = `openai/${model}`;
    } else if (model === 'deepseek-chat' || model === 'deepseek-reasoner') {
      model = 'deepseek/deepseek-chat';
    } else if (!model.includes('/')) {
      model = 'google/gemini-2.5-flash';
    }
  } else if (effectiveUrl.includes('api.groq.com') && model.includes('/') && !/llama|qwen|meta-llama/i.test(model)) {
    model = 'llama-3.3-70b-versatile';
  }

  const mode = body.mode || 'ocr';
  const language = body.language || 'bn';
  const systemInstruction = buildSystemInstruction(mode, language, extraSystemPrompt);
  const userText = buildUserPrompt(body);

  const makePayload = (chosenModel: string) => {
    const isGroqEndpoint = endpointUrl.includes('api.groq.com');
    const canSendVision =
      cfg.supportsVision &&
      (!isGroqEndpoint || /scout|maverick|vision|llama-4/i.test(chosenModel));
    const userContent =
      hasImage && canSendVision
        ? [
            { type: 'text', text: userText },
            {
              type: 'image_url',
              image_url: {
                url: `data:${body.imageMimeType || 'image/png'};base64,${body.imageBase64}`,
              },
            },
          ]
        : hasImage
        ? `${userText}\n\n[Note: Image binary omitted for text-only model ${chosenModel}; analyze based on extracted OCR text and case context above.]`
        : userText;

    return {
      model: chosenModel,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: userContent },
      ],
      temperature: 0.2,
    };
  };

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };
  if (isOpenRouterKey) {
    headers['HTTP-Referer'] = process.env.APP_URL || 'http://localhost:3000';
    headers['X-Title'] = 'Oman Labour Court Dossier';
  }

  const invoke = async (chosenModel: string) => {
    const res = await fetch(endpointUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(makePayload(chosenModel)),
    });
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      error?: { message?: string };
    };
    return { res, data };
  };

  try {
    let { res, data } = await invoke(model);

    // If Groq rejects model ID (tier / deprecation), auto-discover active model and retry once
    if (
      !res.ok &&
      endpointUrl.includes('api.groq.com') &&
      /does not exist|do not have access|decommissioned|not found/i.test(
        data?.error?.message || ''
      )
    ) {
      const discovered = await discoverGroqModel(apiKey, hasImage);
      if (discovered && discovered !== model) {
        model = discovered;
        const retry = await invoke(model);
        res = retry.res;
        data = retry.data;
      }
    }

    // If OpenRouter returns error on requested model, fall back to a reliable OpenRouter model once
    if (!res.ok && isOpenRouterKey && model !== 'openai/gpt-4o-mini') {
      model = 'openai/gpt-4o-mini';
      const retry = await invoke(model);
      res = retry.res;
      data = retry.data;
    }

    if (!res.ok) {
      return {
        provider,
        label: isOpenRouterKey && provider !== 'openrouter' ? `${cfg.label} (OpenRouter)` : cfg.label,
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
      label: isOpenRouterKey && provider !== 'openrouter' ? `${cfg.label} (OpenRouter)` : cfg.label,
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

async function runSingleProviderDispatch(
  provider: ProviderId,
  body: LabRequestBody,
  requestedModel?: string,
  extraSystemPrompt?: string
): Promise<ProviderResult> {
  if (provider === 'gemini') {
    return runGeminiProvider(body, requestedModel, extraSystemPrompt);
  }
  if (provider === 'anthropic') {
    return runAnthropicProvider(body, requestedModel, extraSystemPrompt);
  }
  return runOpenAiCompatibleProvider(provider, body, requestedModel, extraSystemPrompt);
}

async function runCustomAgent(
  agent: CustomAgentInput,
  body: LabRequestBody
): Promise<ProviderResult> {
  const effectiveBody: LabRequestBody = {
    ...body,
    mode:
      agent.role === 'ocr' ||
      agent.role === 'agent-analysis' ||
      agent.role === 'legal-research' ||
      agent.role === 'court-petition'
        ? agent.role
        : body.mode || 'agent-analysis',
  };

  if (agent.provider !== 'auto') {
    const res = await runSingleProviderDispatch(
      agent.provider,
      effectiveBody,
      agent.model || body.modelOverrides?.[agent.provider],
      agent.systemPrompt
    );
    return {
      ...res,
      provider: `agent:${agent.id}`,
      agentId: agent.id,
      label: agent.name,
    };
  }

  // 'auto' picks first configured working provider in priority order
  const order: ProviderId[] = [
    'wai',
    'openrouter',
    'groq',
    'openai',
    'gemini',
    'deepseek',
    'anthropic',
  ];
  let lastResult: ProviderResult | null = null;
  for (const cand of order) {
    const res = await runSingleProviderDispatch(
      cand,
      effectiveBody,
      agent.model || body.modelOverrides?.[cand],
      agent.systemPrompt
    );
    lastResult = res;
    if (res.status === 'ok') {
      return {
        ...res,
        provider: `agent:${agent.id}`,
        agentId: agent.id,
        label: `${agent.name} (${cand.toUpperCase()})`,
      };
    }
  }
  return {
    provider: `agent:${agent.id}`,
    agentId: agent.id,
    label: agent.name,
    model: agent.model || 'auto',
    status: lastResult?.status || 'missing_key',
    durationMs: lastResult?.durationMs || 0,
    output: '',
    error:
      lastResult?.error ||
      'No active AI secret configured in Settings > Secrets. Add GROQ_API_KEY, OPENAI_API_KEY, OPENROUTER_API_KEY, WAI_API_KEY, or GEMINI_API_KEY.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/ai/providers', (_req, res) => {
    const geminiConfigured = Boolean(getGeminiKey());
    const groqConfigured = Boolean(process.env.GROQ_API_KEY?.trim());
    const deepseekConfigured = Boolean(process.env.DEEPSEEK_API_KEY?.trim());
    const openaiConfigured = Boolean(process.env.OPENAI_API_KEY?.trim());
    const openrouterConfigured = Boolean(
      process.env.OPENROUTER_API_KEY?.trim() ||
        process.env.OPENAI_API_KEY?.trim()?.startsWith('sk-or-v1-')
    );
    const waiConfigured = Boolean(
      process.env.WAI_API_KEY?.trim() || openrouterConfigured || openaiConfigured || groqConfigured
    );
    const anthropicConfigured = Boolean(process.env.ANTHROPIC_API_KEY?.trim());

    res.json({
      gemini: geminiConfigured,
      groq: groqConfigured,
      deepseek: deepseekConfigured,
      openai: openaiConfigured,
      openrouter: openrouterConfigured,
      wai: waiConfigured,
      anthropic: anthropicConfigured,
      diagnostics: {
        geminiPlaceholderDetected: isGeminiKeyPlaceholder(),
        waiBaseUrl:
          process.env.WAI_BASE_URL?.trim() || 'https://openrouter.ai/api/v1/chat/completions',
      },
    });
  });

  app.post('/api/ai/test', async (req, res) => {
    const { provider, model } = (req.body || {}) as {
      provider?: ProviderId;
      model?: string;
    };
    const target: ProviderId = provider || 'gemini';
    const result = await runSingleProviderDispatch(
      target,
      {
        mode: 'agent-analysis',
        language: 'en',
        ocrText: 'Connection health test. Reply strictly with: OK',
        customPrompt: 'Reply strictly with: OK',
      },
      model
    );
    res.json(result);
  });

  app.post('/api/ai/lab', async (req, res) => {
    const body = (req.body || {}) as LabRequestBody;
    const requestedProviders: ProviderId[] = Array.isArray(body.providers)
      ? body.providers
      : [];
    const customAgents: CustomAgentInput[] = Array.isArray(body.customAgents)
      ? body.customAgents
      : [];

    if (requestedProviders.length === 0 && customAgents.length === 0) {
      requestedProviders.push('gemini');
    }

    const providerTasks = requestedProviders.map((provider) =>
      runSingleProviderDispatch(provider, body, body.modelOverrides?.[provider])
    );
    const agentTasks = customAgents.map((agent) => runCustomAgent(agent, body));

    const results = await Promise.all([...providerTasks, ...agentTasks]);
    res.json({
      mode: body.mode || 'ocr',
      executedAt: new Date().toISOString(),
      results,
    });
  });

  type VoicePersona = 'counsel' | 'judge' | 'mol-officer' | 'interpreter';
  interface VoiceHistoryMessage {
    role: 'user' | 'assistant';
    text: string;
  }

  function buildVoiceSystemPrompt(
    persona: VoicePersona,
    language: 'ar' | 'en' | 'bn',
    caseSummary?: string,
    evidenceContext?: string
  ): string {
    const langInstruction =
      language === 'bn'
        ? 'Speak primarily in clear, empathetic Bangla (বাংলা), including exact Omani Arabic legal terms and Royal Decree 53/2023 articles only where helpful.'
        : language === 'ar'
        ? 'تحدث باللغة العربية الفصحى المهنية المناسبة للمحاكم العمانية مع وضوح وإيجاز يناسب المحادثة الصوتية.'
        : 'Speak clearly and concisely in English suitable for natural spoken voice conversation, referencing exact Omani legal terms.';

    const roleDirective =
      persona === 'judge'
        ? 'ROLE: You are the Labour Judge (قاضي الدائرة العمالية) at Barka Primary Court (Case 1005/1215/2026) practicing a realistic hearing with the worker. Ask 1 focused courtroom question at a time or evaluate the worker’s spoken answer politely and suggest a sharper Arabic sentence if needed.'
        : persona === 'mol-officer'
        ? 'ROLE: You are a Ministry of Labour (MOL) Settlement Conciliator reviewing Complaint REF2603150080, Grievance REFXG 20261009001, and Desertion Report DCA-20260802114. Discuss legality calmly and ask clarifying questions.'
        : persona === 'interpreter'
        ? 'ROLE: You are a bilingual Court & MOL Voice Interpreter. Translate what the speaker just said into formal Omani courtroom Arabic FIRST (clearly articulated), followed by a brief 1-sentence confirmation in the requested language.'
        : 'ROLE: You are a senior Oman Labour Law Voice Advisor helping Muhammad Habibur Rahman (Maruf) prepare for his MOL settlement and Barka Court case under Royal Decree 53/2023 (Art. 12(3), 53, 61, 63-68, 82). Keep replies natural for spoken audio: 2 to 5 concise sentences, direct, reassuring, and never fabricate facts.';

    return [
      roleDirective,
      langInstruction,
      caseSummary ? `ACTIVE CASE CONTEXT:\n${caseSummary}` : '',
      evidenceContext ? `EVIDENCE MATRIX:\n${evidenceContext}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  app.post('/api/voice/chat', async (req, res) => {
    const body = (req.body || {}) as {
      persona?: VoicePersona;
      language?: 'ar' | 'en' | 'bn';
      message?: string;
      history?: VoiceHistoryMessage[];
      caseSummary?: string;
      evidenceContext?: string;
      providers?: ProviderId[];
      modelOverrides?: Partial<Record<ProviderId, string>>;
    };

    const userMessage = (body.message || '').trim();
    if (!userMessage) {
      res.status(400).json({ error: 'Voice message text is required.' });
      return;
    }

    const persona: VoicePersona = body.persona || 'counsel';
    const language = body.language || 'bn';
    const systemPrompt = buildVoiceSystemPrompt(
      persona,
      language,
      body.caseSummary,
      body.evidenceContext
    );

    const historyLines = (body.history || [])
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'WORKER' : 'ASSISTANT'}: ${m.text}`)
      .join('\n');

    const combinedPrompt = historyLines
      ? `RECENT CONVERSATION:\n${historyLines}\n\nLATEST SPOKEN TURN FROM WORKER:\n${userMessage}\n\nRespond naturally as a spoken voice turn:`
      : `SPOKEN TURN FROM WORKER:\n${userMessage}\n\nRespond naturally as a spoken voice turn:`;

    const requestedProviders: ProviderId[] =
      Array.isArray(body.providers) && body.providers.length > 0
        ? body.providers
        : ['gemini', 'wai', 'openrouter', 'openai', 'groq', 'deepseek', 'anthropic'];

    const results: ProviderResult[] = [];
    let winner: ProviderResult | null = null;

    // Query in priority order until we get a live response so voice turns stay fast
    for (const provider of requestedProviders) {
      const requestedModel = body.modelOverrides?.[provider];
      const syntheticBody: LabRequestBody = {
        mode: 'agent-analysis',
        language,
        customPrompt: systemPrompt,
        ocrText: combinedPrompt,
      };
      const result = await runSingleProviderDispatch(
        provider,
        syntheticBody,
        requestedModel
      );
      results.push(result);
      if (result.status === 'ok' && result.output.trim()) {
        winner = result;
        break;
      }
    }

    res.json({
      executedAt: new Date().toISOString(),
      winner,
      results,
    });
  });

  app.post('/api/voice/tts', async (req, res) => {
    const { text, voiceName = 'Kore', style } = (req.body || {}) as {
      text?: string;
      voiceName?: string;
      style?: string;
    };

    if (!text?.trim()) {
      res.status(400).json({ status: 'error', error: 'Text is required for TTS.' });
      return;
    }

    const ttsClient = getTtsGeminiClient();
    if (!ttsClient) {
      res.json({
        status: 'unavailable',
        error: 'GEMINI_API_KEY not configured for Gemini TTS; using browser voice synthesis.',
      });
      return;
    }

    try {
      const response = await ttsClient.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: text.slice(0, 1200),
                ...(style ? { speechMetadata: { style } } : {}),
              } as { text: string },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.json({
          status: 'error',
          error: 'No audio returned by Gemini TTS; using browser speech.',
        });
        return;
      }

      res.json({
        status: 'ok',
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini TTS failed.';
      res.json({
        status: 'error',
        error: formatGeminiError(msg),
      });
    }
  });

  app.post('/api/voice/transcribe', async (req, res) => {
    const { audioBase64, mimeType = 'audio/webm', language = 'bn' } = (req.body || {}) as {
      audioBase64?: string;
      mimeType?: string;
      language?: 'ar' | 'en' | 'bn';
    };

    if (!audioBase64) {
      res.status(400).json({ status: 'error', error: 'Audio recording data is required.' });
      return;
    }

    // 1. Try Gemini audio transcription if configured
    const transcribeClient = getGeminiClient();
    if (transcribeClient) {
      try {
        const response = await transcribeClient.models.generateContent({
          model: 'gemini-3.5-transcribe',
          contents: {
            parts: [
              { inlineData: { mimeType, data: audioBase64 } },
              {
                text: `Transcribe the spoken audio accurately verbatim (${language === 'bn' ? 'Bangla/Arabic/English' : language === 'ar' ? 'Arabic/English' : 'English/Arabic'}). Output only the transcript text.`,
              },
            ],
          },
        });
        const transcript = (response.text || '').trim();
        if (transcript) {
          res.json({ status: 'ok', provider: 'gemini-3.5-transcribe', transcript });
          return;
        }
      } catch {
        // Fall through to Groq Whisper if available
      }
    }

    // 2. Fallback to Groq Whisper transcription if GROQ_API_KEY supports audio
    const groqKey = process.env.GROQ_API_KEY?.trim();
    if (groqKey) {
      try {
        const buf = Buffer.from(audioBase64, 'base64');
        const ext = mimeType.includes('mp4') ? 'm4a' : mimeType.includes('wav') ? 'wav' : 'webm';
        const form = new FormData();
        form.append('file', new Blob([buf], { type: mimeType }), `voice.${ext}`);
        form.append('model', 'whisper-large-v3-turbo');
        if (language === 'ar' || language === 'bn' || language === 'en') {
          form.append('language', language);
        }

        const whisperRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${groqKey}` },
          body: form,
        });
        if (whisperRes.ok) {
          const wData = (await whisperRes.json()) as { text?: string };
          if (wData.text?.trim()) {
            res.json({ status: 'ok', provider: 'groq-whisper', transcript: wData.text.trim() });
            return;
          }
        }
      } catch {
        // Ignore and return clean error below
      }
    }

    res.json({
      status: 'error',
      error:
        'Audio transcription requires either browser Speech Recognition (Chrome/Edge mic) or an active GEMINI_API_KEY / Groq Whisper model.',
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

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    if (request.url?.startsWith('/api/voice/live')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', async (clientWs, req) => {
    const liveClient = getLiveGeminiClient();
    if (!liveClient) {
      clientWs.send(
        JSON.stringify({
          error:
            'Gemini Live API requires an active GEMINI_API_KEY in Settings > Secrets. Switch to Hands-Free Hybrid Voice mode to talk using OpenRouter / WAI / Groq.',
        })
      );
      clientWs.close();
      return;
    }

    const reqUrl = new URL(req.url || '/api/voice/live', 'http://localhost:3000');
    const langParam = (reqUrl.searchParams.get('lang') || 'bn') as 'ar' | 'en' | 'bn';
    const personaParam = (reqUrl.searchParams.get('persona') || 'counsel') as VoicePersona;
    const voiceName = reqUrl.searchParams.get('voice') || 'Zephyr';

    try {
      const session = await liveClient.live.connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
          systemInstruction: buildVoiceSystemPrompt(personaParam, langParam),
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== 1) return;
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ inputTranscript: content.inputTranscription.text })
              );
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(
                JSON.stringify({ outputTranscript: content.outputTranscription.text })
              );
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
          onerror: (err: unknown) => {
            if (clientWs.readyState === 1) {
              const raw = err instanceof Error ? err.message : 'Gemini Live session error.';
              clientWs.send(JSON.stringify({ error: formatGeminiError(raw) }));
            }
          },
          onclose: () => {
            if (clientWs.readyState === 1) {
              clientWs.close();
            }
          },
        },
      });

      clientWs.send(JSON.stringify({ ready: true }));

      clientWs.on('message', (raw) => {
        try {
          const parsed = JSON.parse(raw.toString()) as { audio?: string; text?: string };
          if (parsed.audio) {
            session.sendRealtimeInput({
              audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
            });
          } else if (parsed.text) {
            session.sendRealtimeInput({ text: parsed.text });
          }
        } catch {
          // Ignore malformed frame
        }
      });

      clientWs.on('close', () => {
        try {
          session.close();
        } catch {
          // Ignore close cleanup error
        }
      });
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Failed to open Gemini Live session.';
      if (clientWs.readyState === 1) {
        clientWs.send(JSON.stringify({ error: formatGeminiError(raw) }));
        clientWs.close();
      }
    }
  });

  const port = Number(process.env.PORT || 3000);
  server.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
