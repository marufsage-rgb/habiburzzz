import React, { useEffect, useState } from 'react';
import {
  Sliders,
  Eye,
  EyeOff,
  RotateCcw,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  LayoutGrid,
  Sparkles,
  Bot,
  Plus,
  Trash2,
  RefreshCw,
  Activity,
  KeyRound,
  Scale,
  X,
} from 'lucide-react';
import {
  AiProviderId,
  CaseMetadata,
  ControlSystemSettings,
  CustomAiAgent,
  Language,
} from '../types/legal';
import {
  DEFAULT_CONTROL_SETTINGS,
  MENU_MODULE_DEFINITIONS,
} from '../data/controlDefaults';
import { CASE_METADATA } from '../data/legalCaseData';
import { buildApiKeyOverrides, getWaiBaseUrlOverride } from '../utils/aiPayload';

interface ControlSettingsPanelProps {
  lang: Language;
  settings: ControlSystemSettings;
  onUpdateSettings: (next: ControlSystemSettings) => void;
  caseMetadata: CaseMetadata;
  onUpdateCaseMetadata: (next: CaseMetadata) => void;
  onResetAllCustom: () => void;
  onNavigateTab: (tabId: string) => void;
}

type ProviderAvailability = Record<AiProviderId, boolean> & {
  diagnostics?: {
    geminiPlaceholderDetected?: boolean;
    waiBaseUrl?: string;
  };
};

interface ProviderTestResult {
  testing: boolean;
  status?: 'ok' | 'missing_key' | 'error';
  message?: string;
  durationMs?: number;
}

const AI_MODEL_CHOICES: Record<AiProviderId, { label: string; models: string[]; secretName: string; placeholderHint: string }> = {
  'free-local': {
    label: 'Veritas Free Built-In Engine ($0 · Always Ready)',
    models: ['veritas-free-rd53-ocr'],
    secretName: 'NONE ($0 Free Built-In)',
    placeholderHint: '',
  },
  gemini: {
    label: 'Google Gemini (Free AI Studio Tier)',
    models: ['gemini-4-hydrogen', 'gemini-2.5-flash', 'gemini-3.5-flash-lite', 'gemini-4-neon', 'gemini-4-argon'],
    secretName: 'GEMINI_API_KEY',
    placeholderHint: 'AIzaSy...',
  },
  groq: {
    label: 'Groq Vision & Fast OCR (Free Developer Tier)',
    models: [
      'meta-llama/llama-4-scout-17b-16e-instruct',
      'qwen/qwen3.8-27b',
      'llama-3.3-70b-versatile',
      'llama-3.1-8b-instant',
    ],
    secretName: 'GROQ_API_KEY',
    placeholderHint: 'gsk_...',
  },
  openrouter: {
    label: 'OpenRouter :free Models Gateway ($0 Free)',
    models: [
      'meta-llama/llama-3.3-70b-instruct:free',
      'qwen/qwen2.5-vl-72b-instruct:free',
      'google/gemma-3-27b-it:free',
      'deepseek/deepseek-chat-v3-0324:free',
    ],
    secretName: 'OPENROUTER_API_KEY',
    placeholderHint: 'sk-or-v1-...',
  },
  wai: {
    label: 'WAI Free AI Agent Gateway (Auto Free Fallback)',
    models: [
      'meta-llama/llama-3.3-70b-instruct:free',
      'qwen/qwen2.5-vl-72b-instruct:free',
      'meta-llama/llama-4-scout-17b-16e-instruct',
    ],
    secretName: 'WAI_API_KEY',
    placeholderHint: 'wai-... / sk-or-v1-... / gsk_...',
  },
  deepseek: {
    label: 'DeepSeek Forensic Agent (Optional Key)',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    secretName: 'DEEPSEEK_API_KEY',
    placeholderHint: 'sk-...',
  },
  openai: {
    label: 'OpenAI Agent (Optional Key)',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'],
    secretName: 'OPENAI_API_KEY',
    placeholderHint: 'sk-proj-... / sk-...',
  },
};

export const ControlSettingsPanel: React.FC<ControlSettingsPanelProps> = ({
  lang,
  settings,
  onUpdateSettings,
  caseMetadata,
  onUpdateCaseMetadata,
  onResetAllCustom,
  onNavigateTab,
}) => {
  const [availability, setAvailability] = useState<ProviderAvailability>({
    'free-local': true,
    gemini: false,
    groq: false,
    deepseek: false,
    openai: false,
    openrouter: false,
    wai: false,
  });
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [testResults, setTestResults] = useState<Partial<Record<AiProviderId, ProviderTestResult>>>({});
  const [revealedKeys, setRevealedKeys] = useState<Partial<Record<AiProviderId, boolean>>>({});
  const [testingAll, setTestingAll] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // New WAI Custom Agent Builder form state
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentRole, setNewAgentRole] = useState<CustomAiAgent['role']>('legal-research');
  const [newAgentProvider, setNewAgentProvider] = useState<CustomAiAgent['provider']>('auto');
  const [newAgentModel, setNewAgentModel] = useState('');
  const [newAgentPrompt, setNewAgentPrompt] = useState(
    'Analyze against Oman Labour Law Royal Decree 53/2023 (Art. 12(3), 53, 61, 63-68, 82). Provide concise Bangla summary + Arabic legal points.'
  );

  const fetchProviderStatus = () => {
    setLoadingProviders(true);
    fetch('/api/ai/providers')
      .then((res) => res.json())
      .then((data: ProviderAvailability) => {
        setAvailability(data);
        setLoadingProviders(false);
      })
      .catch(() => {
        setLoadingProviders(false);
      });
  };

  useEffect(() => {
    fetchProviderStatus();
  }, []);

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 2600);
  };

  const toggleTabVisibility = (tabId: string) => {
    if (tabId === 'control-studio') return; // Never lock user out of Control Panel
    onUpdateSettings({
      ...settings,
      visibleTabs: {
        ...settings.visibleTabs,
        [tabId]: !settings.visibleTabs[tabId],
      },
    });
  };

  const applyPreset = (preset: 'all' | 'custom-focused' | 'court-only') => {
    const nextVisible: Record<string, boolean> = {};
    for (const mod of MENU_MODULE_DEFINITIONS) {
      if (mod.id === 'control-studio') {
        nextVisible[mod.id] = true;
      } else if (preset === 'all') {
        nextVisible[mod.id] = true;
      } else if (preset === 'custom-focused') {
        nextVisible[mod.id] = ['mol-memo', 'ocr-lab', 'evidence', 'petition-research'].includes(
          mod.id
        );
      } else {
        nextVisible[mod.id] = ['mol-memo', 'petition-research', 'checklist'].includes(mod.id);
      }
    }
    onUpdateSettings({
      ...settings,
      visibleTabs: nextVisible,
      showHeroMarquee: preset === 'all',
      showExplainerBanner: preset === 'all',
      showHelplinesFooter: preset !== 'court-only',
    });
    flashNotice(
      preset === 'all'
        ? 'All system modules enabled.'
        : preset === 'custom-focused'
        ? 'Focused custom workspace active (OCR Lab + Evidence + Petition + Memo).'
        : 'Minimal Court Filing mode active.'
    );
  };

  const applyMolFormVerifiedFacts = () => {
    onUpdateCaseMetadata({
      ...caseMetadata,
      employmentStartDate: '2015-09-08',
      serviceYears: 11,
      workPermitNo: '10706994',
      civilId: '103352388',
      commercialRegNo: '1834525',
      contractRegisteredSalaryOMR: 60.0,
      passportStatus:
        'جواز السفر A16392355 (ساري حتى 2034/10/07) محتجز لدى صاحب العمل دون سند قانوني',
    });
    flashNotice('Applied MOL Worker Form (2015-09-08 joining, Contract 3791415, Passport A16392355).');
  };

  const getProviderCfg = (id: AiProviderId) =>
    settings.aiProviders?.[id] || DEFAULT_CONTROL_SETTINGS.aiProviders[id];

  const toggleAiProvider = (id: AiProviderId) => {
    const current = getProviderCfg(id);
    onUpdateSettings({
      ...settings,
      aiProviders: {
        ...DEFAULT_CONTROL_SETTINGS.aiProviders,
        ...settings.aiProviders,
        [id]: {
          ...current,
          enabled: !current.enabled,
        },
      },
    });
  };

  const changeAiModel = (id: AiProviderId, model: string) => {
    const current = getProviderCfg(id);
    onUpdateSettings({
      ...settings,
      aiProviders: {
        ...DEFAULT_CONTROL_SETTINGS.aiProviders,
        ...settings.aiProviders,
        [id]: {
          ...current,
          model,
        },
      },
    });
  };

  const changeAiKey = (id: AiProviderId, apiKey: string) => {
    const current = getProviderCfg(id);
    const trimmed = apiKey.trim();
    onUpdateSettings({
      ...settings,
      aiProviders: {
        ...DEFAULT_CONTROL_SETTINGS.aiProviders,
        ...settings.aiProviders,
        [id]: {
          ...current,
          apiKey,
          enabled: trimmed ? true : current.enabled,
        },
      },
    });
  };

  const changeAiEndpoint = (id: AiProviderId, customEndpoint: string) => {
    const current = getProviderCfg(id);
    onUpdateSettings({
      ...settings,
      aiProviders: {
        ...DEFAULT_CONTROL_SETTINGS.aiProviders,
        ...settings.aiProviders,
        [id]: {
          ...current,
          customEndpoint,
        },
      },
    });
  };

  const handleTestProvider = async (id: AiProviderId) => {
    const cfg = getProviderCfg(id);
    setTestResults((prev) => ({
      ...prev,
      [id]: { testing: true },
    }));
    try {
      const apiKeyOverrides = buildApiKeyOverrides(settings);
      const waiBaseUrl = getWaiBaseUrlOverride(settings);
      const res = await fetch('/api/ai/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: id,
          model: cfg.model,
          apiKeyOverrides,
          waiBaseUrl,
        }),
      });
      const data = (await res.json()) as {
        status: 'ok' | 'missing_key' | 'error';
        output?: string;
        error?: string;
        durationMs?: number;
      };
      setTestResults((prev) => ({
        ...prev,
        [id]: {
          testing: false,
          status: data.status,
          durationMs: data.durationMs,
          message:
            data.status === 'ok'
              ? `Connected (${data.durationMs || 0}ms): ${data.output || 'OK'}`
              : data.error || 'Connection test failed',
        },
      }));
    } catch (err) {
      setTestResults((prev) => ({
        ...prev,
        [id]: {
          testing: false,
          status: 'error',
          message: err instanceof Error ? err.message : 'Network error during AI test',
        },
      }));
    }
  };

  const handleTestAllActive = async () => {
    setTestingAll(true);
    const ids = (Object.keys(AI_MODEL_CHOICES) as AiProviderId[]).filter(
      (id) => id === 'free-local' || getProviderCfg(id).enabled || Boolean(getProviderCfg(id).apiKey?.trim())
    );
    await Promise.all(ids.map((id) => handleTestProvider(id)));
    setTestingAll(false);
    flashNotice(
      lang === 'bn'
        ? `${ids.length}টি সক্রিয় AI প্রোভাইডার টেস্ট সম্পন্ন হয়েছে।`
        : `Completed live test for ${ids.length} active AI providers.`
    );
  };

  const customAgents = settings.customAgents || DEFAULT_CONTROL_SETTINGS.customAgents;

  const handleAddCustomAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgentName.trim()) return;
    const created: CustomAiAgent = {
      id: `wai-${Date.now()}`,
      name: newAgentName.trim(),
      role: newAgentRole,
      provider: newAgentProvider,
      model: newAgentModel.trim(),
      systemPrompt: newAgentPrompt.trim(),
      enabled: true,
      createdAt: new Date().toISOString(),
    };
    onUpdateSettings({
      ...settings,
      customAgents: [created, ...customAgents],
    });
    setNewAgentName('');
    setNewAgentModel('');
    flashNotice(
      lang === 'bn'
        ? `নতুন WAI এজেন্ট "${created.name}" যুক্ত হয়েছে।`
        : `Added new WAI Agent "${created.name}".`
    );
  };

  const handleToggleCustomAgent = (agentId: string) => {
    onUpdateSettings({
      ...settings,
      customAgents: customAgents.map((a) =>
        a.id === agentId ? { ...a, enabled: !a.enabled } : a
      ),
    });
  };

  const handleDeleteCustomAgent = (agentId: string) => {
    onUpdateSettings({
      ...settings,
      customAgents: customAgents.filter((a) => a.id !== agentId),
    });
  };

  const enabledTabsCount = MENU_MODULE_DEFINITIONS.filter(
    (m) => settings.visibleTabs[m.id] !== false
  ).length;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0c2340] text-[#c6a44b] flex items-center justify-center shrink-0">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-stone-900 font-arabic-calligraphy">
                {lang === 'ar'
                  ? 'لوحة التحكم المخصصة وإعدادات الوحدات والذكاء الاصطناعي'
                  : lang === 'bn'
                  ? 'কাস্টম কন্ট্রোল সিস্টেম, মেনু মডিউল এবং AI ল্যাব সেটিংস'
                  : 'Custom Control System, Menu Modules & Multi-AI Lab Settings'}
              </h2>
              <p className="text-xs text-stone-600 mt-0.5">
                {lang === 'bn'
                  ? 'যেকোনো মেনু মডিউল বা সিস্টেম ব্যানার চালু/বন্ধ বা সরান, মামলার তথ্য এডিট করুন এবং Gemini, Groq, DeepSeek ও OpenAI এজেন্ট নিয়ন্ত্রণ করুন।'
                  : lang === 'ar'
                  ? 'إظهار أو إخفاء أو إزالة أي وحدة نظام، وتخصيص بيانات القضية، وضبط محركات الذكاء الاصطناعي.'
                  : 'Show, hide, or strip any system module, customize case party metadata, and configure separated AI OCR/Legal Agents (Gemini, Groq, DeepSeek, OpenAI).'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onNavigateTab('ocr-lab')}
              className="px-3 py-1.5 rounded-lg bg-[#0c2340] text-white text-xs font-bold hover:bg-[#173a66] transition-colors"
            >
              {lang === 'bn' ? 'ছবি ক্রপ ও AI ল্যাব খুলুন' : lang === 'ar' ? 'فتح مختبر OCR' : 'Open Crop OCR & AI Lab'}
            </button>
            <button
              onClick={() => onNavigateTab('petition-research')}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-600 transition-colors"
            >
              {lang === 'bn' ? 'গবেষণা ও পিটিশন খুলুন' : lang === 'ar' ? 'فتح البحث والعريضة' : 'Open Research & Petition'}
            </button>
            <button
              onClick={() => {
                onUpdateSettings(DEFAULT_CONTROL_SETTINGS);
                onUpdateCaseMetadata(CASE_METADATA);
                onResetAllCustom();
                flashNotice(lang === 'bn' ? 'ডিফল্ট সেটিংস ফিরিয়ে আনা হয়েছে।' : 'Restored default system settings and metadata.');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-stone-700"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'সব রিসেট করুন' : lang === 'ar' ? 'إعادة تعيين الكل' : 'Reset All'}</span>
            </button>
          </div>
        </div>

        {savedNotice && (
          <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Al Seeb 8:00 AM Hearing Quick Launch & Readiness Strip */}
        <div className="p-3.5 rounded-xl bg-[#0c2340] text-white flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-[#c6a44b] shrink-0" />
            <div>
              <strong className="block text-[#c6a44b]">
                {lang === 'bn'
                  ? 'সকাল ৮:০০ আল সিব আদালত শুনানি (2533/1401/2026) — দ্রুত প্রবেশ'
                  : '8:00 AM Al Seeb Primary Court Hearing (2533/1401/2026) — Quick Prep'}
              </strong>
              <span className="text-[11px] text-slate-300">
                {lang === 'bn'
                  ? 'সব ম্যানুয়াল API Key ও ফ্রি অফলাইন ইঞ্জিন মেমোরেন্ডাম, ভয়েস কোচ, OCR ও পিটিশনে সরাসরি কাজ করবে।'
                  : 'Manual API keys pasted below + Free Veritas Built-In Engine immediately power Memo, OCR, Petition & Voices AI.'}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onNavigateTab('mol-memo')}
              className="px-2.5 py-1.5 rounded bg-white/15 hover:bg-white/25 font-bold"
            >
              {lang === 'bn' ? '১. MOL পাতা' : '1. MOL Memo'}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('defense')}
              className="px-2.5 py-1.5 rounded bg-white/15 hover:bg-white/25 font-bold"
            >
              {lang === 'bn' ? '২. মৌখিক বক্তব্য' : '2. Court Defense'}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('voice-chat')}
              className="px-2.5 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-[#0c2340] font-bold"
            >
              {lang === 'bn' ? '৩. লাইভ ভয়েস কোচ' : '3. Voices AI Drill'}
            </button>
          </div>
        </div>
      </div>

      {/* 1. Menu Module Visibility & Remove System Sections */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div>
            <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-[#c6a44b]" />
              <span>
                {lang === 'bn'
                  ? `মেনু মডিউল কন্ট্রোল (${enabledTabsCount}/${MENU_MODULE_DEFINITIONS.length}টি চালু)`
                  : lang === 'ar'
                  ? `التحكم بوحدات القائمة (${enabledTabsCount}/${MENU_MODULE_DEFINITIONS.length} مفعلة)`
                  : `Menu Module Control (${enabledTabsCount}/${MENU_MODULE_DEFINITIONS.length} Active)`}
              </span>
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              {lang === 'bn'
                ? 'নেভিগেশন বার থেকে যেকোনো মডিউল বন্ধ/চালু করুন অথবা অপ্রয়োজনীয় ব্যানার সরিয়ে কাস্টম ওয়ার্কস্পেস তৈরি করুন।'
                : 'Toggle any module ON/OFF from your navigation bar, or strip default system banners to build a 100% custom view.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              onClick={() => applyPreset('all')}
              className="px-3 py-1.5 rounded-md bg-stone-900 text-white font-semibold hover:bg-stone-800"
            >
              {lang === 'bn' ? 'সব মডিউল দেখান' : 'Show All Modules'}
            </button>
            <button
              onClick={() => applyPreset('custom-focused')}
              className="px-3 py-1.5 rounded-md bg-amber-600 text-white font-semibold hover:bg-amber-500"
            >
              {lang === 'bn' ? 'কাস্টম (OCR + প্রমাণ + পিটিশন)' : 'Custom OCR + Evidence + Petition'}
            </button>
            <button
              onClick={() => applyPreset('court-only')}
              className="px-3 py-1.5 rounded-md bg-emerald-700 text-white font-semibold hover:bg-emerald-600"
            >
              {lang === 'bn' ? 'শুধু আদালত ফাইল' : 'Court Filing Only'}
            </button>
          </div>
        </div>

        {/* System Chrome Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label className="flex items-center justify-between p-3 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
            <span className="font-semibold text-stone-800">
              {lang === 'bn' ? 'উপরের মামলার হিরো ব্যানার' : lang === 'ar' ? 'بطاقة القضية العلوية' : 'Top Case Hero Banner'}
            </span>
            <input
              type="checkbox"
              checked={settings.showHeroMarquee}
              onChange={(e) =>
                onUpdateSettings({ ...settings, showHeroMarquee: e.target.checked })
              }
              className="w-4 h-4 accent-[#0c2340]"
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
            <span className="font-semibold text-stone-800">
              {lang === 'bn' ? 'কাজের ব্যাখ্যা স্ট্রিপ' : lang === 'ar' ? 'شريط شرح العمل' : 'Working Explainer Strip'}
            </span>
            <input
              type="checkbox"
              checked={settings.showExplainerBanner}
              onChange={(e) =>
                onUpdateSettings({ ...settings, showExplainerBanner: e.target.checked })
              }
              className="w-4 h-4 accent-[#0c2340]"
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
            <span className="font-semibold text-stone-800">
              {lang === 'bn' ? 'জরুরি হেল্পলাইন ফুটার' : lang === 'ar' ? 'أرقام الطوارئ السفلية' : 'Emergency Helplines Footer'}
            </span>
            <input
              type="checkbox"
              checked={settings.showHelplinesFooter}
              onChange={(e) =>
                onUpdateSettings({ ...settings, showHelplinesFooter: e.target.checked })
              }
              className="w-4 h-4 accent-[#0c2340]"
            />
          </label>
        </div>

        {/* Individual Module Switches */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {MENU_MODULE_DEFINITIONS.map((mod) => {
            const isVisible = settings.visibleTabs[mod.id] !== false;
            const isLocked = mod.id === 'control-studio';
            return (
              <div
                key={mod.id}
                className={`p-3.5 rounded-lg border transition-colors flex flex-col justify-between gap-2 ${
                  isVisible
                    ? 'bg-white border-stone-300'
                    : 'bg-stone-100/80 border-stone-200 opacity-70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-xs text-stone-900">
                      {lang === 'ar'
                        ? mod.labelAr
                        : lang === 'bn'
                        ? mod.labelBn
                        : mod.labelEn}
                    </div>
                    <div className="text-[11px] font-mono text-stone-500">{mod.id}</div>
                  </div>
                  <button
                    disabled={isLocked}
                    onClick={() => toggleTabVisibility(mod.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                      isLocked
                        ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                        : isVisible
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
                    }`}
                  >
                    {isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    <span>
                      {isLocked
                        ? lang === 'bn'
                          ? 'সর্বদা চালু'
                          : 'Always On'
                        : isVisible
                        ? lang === 'bn'
                          ? 'চালু'
                          : 'Visible'
                        : lang === 'bn'
                        ? 'লুকানো'
                        : 'Hidden'}
                    </span>
                  </button>
                </div>
                <p className="text-[11px] text-stone-600 leading-relaxed">
                  {lang === 'bn' ? mod.descriptionBn : lang === 'ar' ? mod.descriptionAr : mod.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Manual Settings Panel API Keys + Server Secrets + Agent Configuration */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div>
            <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#0c2340]" />
              <span>
                {lang === 'bn'
                  ? 'ম্যানুয়াল API Key প্যানেল + ১০০% ফ্রি AI ও WAI ইঞ্জিন'
                  : 'Manual API Key Panel + 100% Free Built-In & WAI AI Engines'}
              </span>
            </h3>
            <p className="text-xs text-stone-600 mt-0.5">
              {lang === 'bn'
                ? 'নিচের প্রতিটি প্রোভাইডারের ঘরে আপনার Gemini, Groq, OpenRouter, WAI, DeepSeek বা OpenAI API Key সরাসরি পেস্ট করে লাইভ টেস্ট ও ব্যবহার করুন। কী না দিলেও ফ্রি ভেরিটাস ইঞ্জিন ($0) চলবে।'
                : 'Paste your own Gemini, Groq, OpenRouter, WAI, DeepSeek, or OpenAI API keys directly below (saved in your browser and proxied via /api/*), or rely on $0 Free Veritas Built-In Engine anytime.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              disabled={testingAll}
              onClick={handleTestAllActive}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold disabled:opacity-60"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>
                {testingAll
                  ? lang === 'bn'
                    ? 'সব টেস্ট হচ্ছে...'
                    : 'Testing All...'
                  : lang === 'bn'
                  ? 'সব সক্রিয় AI টেস্ট করুন'
                  : 'Test All Active'}
              </span>
            </button>
            <button
              type="button"
              onClick={fetchProviderStatus}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-stone-300 bg-stone-50 hover:bg-stone-100 text-xs font-semibold"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingProviders ? 'animate-spin' : ''}`} />
              <span>{lang === 'bn' ? 'Secrets রিচেক' : 'Recheck Server'}</span>
            </button>
            <span className="text-stone-600 font-semibold">
              {lang === 'bn' ? 'ডিফল্ট আউটপুট ভাষা:' : 'Default Output Lang:'}
            </span>
            <select
              value={settings.ocrDefaultLanguage}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  ocrDefaultLanguage: e.target.value as Language,
                })
              }
              className="px-2.5 py-1.5 rounded border border-stone-300 bg-white text-xs font-semibold"
            >
              <option value="ar">Arabic (العربية)</option>
              <option value="bn">Bangla (বাংলা)</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        {/* Live Secret Diagnostics Banner */}
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="block">
              {lang === 'bn'
                ? 'ম্যানুয়াল কী + ফ্রি ভেরিটাস ইঞ্জিন ($0) — উভয়ই সক্রিয়'
                : 'Manual Panel Keys + Veritas Free Built-In Engine ($0 Fallback) Ready'}
            </strong>
            <p className="leading-relaxed">
              {lang === 'bn'
                ? 'এখানে বসানো API Key শুধু আপনার ব্রাউজারে সেভ থাকে এবং JSON ব্যাকআপ এক্সপোর্টে গোপন থাকে। কোনো কী ভুল বা লিমিট শেষ হলেও স্বয়ংক্রিয়ভাবে ফ্রি ভেরিটাস ইঞ্জিন ও অফলাইন OCR চলবে।'
                : 'Manual keys pasted here stay in your local browser storage (automatically stripped from exported JSON backups) and work across Crop/OCR Lab, Research & Petition, and Voices AI.'}
            </p>
          </div>
        </div>

        {availability.diagnostics?.geminiPlaceholderDetected && !getProviderCfg('gemini').apiKey?.trim() && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="block">
                {lang === 'bn'
                  ? 'নোট: সার্ভার GEMINI_API_KEY এখনও সেট করা নেই — নিচের Gemini বক্সে আপনার আসল Key দিন'
                  : 'Note: Server GEMINI_API_KEY is a placeholder — paste your Gemini key in the Gemini card below'}
              </strong>
              <p className="leading-relaxed">
                {lang === 'bn'
                  ? 'অথবা ফ্রি GROQ / OpenRouter (:free) / Gemini কী পেস্ট করুন, অথবা কিছুই না দিয়ে ফ্রি বিল্ট-ইন ইঞ্জিন ব্যবহার করুন।'
                  : 'Paste your Gemini, Groq, OpenRouter, or WAI key right below and click Test, or run at $0 with the built-in Free Engine.'}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(Object.keys(AI_MODEL_CHOICES) as AiProviderId[]).map((providerId) => {
            const meta = AI_MODEL_CHOICES[providerId];
            const cfg = getProviderCfg(providerId);
            const hasManualKey = Boolean(cfg.apiKey?.trim());
            const isServerConfigured = availability[providerId];
            const isReady = providerId === 'free-local' || hasManualKey || isServerConfigured;
            const testState = testResults[providerId];
            const isRevealed = Boolean(revealedKeys[providerId]);
            const isCustomModel = !meta.models.includes(cfg.model);

            return (
              <div
                key={providerId}
                className="p-4 rounded-xl border border-stone-200 bg-stone-50/60 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-xs text-stone-900">{meta.label}</div>
                    <div className="text-[11px] font-mono text-stone-500 mt-0.5">
                      Env: {meta.secretName}
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.enabled}
                      onChange={() => toggleAiProvider(providerId)}
                      className="w-4 h-4 accent-[#0c2340]"
                    />
                    <span>{cfg.enabled ? (lang === 'bn' ? 'সক্রিয়' : 'Active') : (lang === 'bn' ? 'বন্ধ' : 'Off')}</span>
                  </label>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px]">
                  {loadingProviders && !hasManualKey ? (
                    <span className="text-stone-500 font-mono">Checking server secret...</span>
                  ) : hasManualKey ? (
                    <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        {lang === 'bn' ? 'ম্যানুয়াল প্যানেল Key সক্রিয়' : 'Manual Panel Key Active'}
                      </span>
                    </span>
                  ) : isReady ? (
                    <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        {providerId === 'free-local'
                          ? lang === 'bn'
                            ? 'সর্বদা সক্রিয় ($0 ফ্রি)'
                            : 'Always Active ($0 Free)'
                          : lang === 'bn'
                          ? 'Secrets-এ যুক্ত আছে'
                          : 'Server Secret Active'}
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-800 font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>
                        {lang === 'bn'
                          ? 'নিচে API Key পেস্ট করুন (নাহলে ফ্রি ফলব্যাক)'
                          : 'Paste Key Below (Free Fallback Ready)'}
                      </span>
                    </span>
                  )}

                  <button
                    type="button"
                    disabled={testState?.testing}
                    onClick={() => handleTestProvider(providerId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0c2340] hover:bg-[#173a66] text-white text-[11px] font-bold disabled:opacity-60"
                  >
                    <Activity className="w-3 h-3 text-[#c6a44b]" />
                    <span>
                      {testState?.testing
                        ? lang === 'bn'
                          ? 'টেস্ট হচ্ছে...'
                          : 'Testing...'
                        : lang === 'bn'
                        ? 'লাইভ টেস্ট'
                        : 'Test'}
                    </span>
                  </button>
                </div>

                {/* Manual API Key Input Box (hidden only for free-local) */}
                {providerId !== 'free-local' && (
                  <div className="space-y-1.5">
                    <label className="flex items-center justify-between text-[11px] font-semibold text-stone-700">
                      <span className="inline-flex items-center gap-1">
                        <KeyRound className="w-3 h-3 text-[#0c2340]" />
                        <span>
                          {lang === 'bn'
                            ? 'ম্যানুয়াল API Key (সরাসরি পেস্ট করুন)'
                            : 'Manual API Key Override'}
                        </span>
                      </span>
                      {hasManualKey && (
                        <button
                          type="button"
                          onClick={() => changeAiKey(providerId, '')}
                          className="inline-flex items-center gap-0.5 text-[10px] text-rose-700 hover:underline font-bold"
                        >
                          <X className="w-3 h-3" />
                          <span>{lang === 'bn' ? 'মুছুন' : 'Clear'}</span>
                        </button>
                      )}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type={isRevealed ? 'text' : 'password'}
                        value={cfg.apiKey || ''}
                        onChange={(e) => changeAiKey(providerId, e.target.value)}
                        autoComplete="off"
                        spellCheck={false}
                        placeholder={`${meta.placeholderHint} (${meta.secretName})`}
                        className="flex-1 px-2.5 py-1.5 rounded border border-stone-300 bg-white text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedKeys((prev) => ({
                            ...prev,
                            [providerId]: !prev[providerId],
                          }))
                        }
                        className="p-1.5 rounded border border-stone-300 bg-white hover:bg-stone-100 text-stone-600"
                        title={isRevealed ? 'Hide API Key' : 'Show API Key'}
                      >
                        {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {providerId === 'wai' && (
                      <div className="pt-1">
                        <label className="block text-[10.5px] font-semibold text-stone-600 mb-0.5">
                          {lang === 'bn'
                            ? 'WAI কাস্টম Endpoint URL (ঐচ্ছিক)'
                            : 'WAI Custom Endpoint URL (Optional)'}
                        </label>
                        <input
                          type="url"
                          value={cfg.customEndpoint || ''}
                          onChange={(e) => changeAiEndpoint('wai', e.target.value)}
                          placeholder="https://openrouter.ai/api/v1/chat/completions"
                          className="w-full px-2.5 py-1.5 rounded border border-stone-300 bg-white text-[11px] font-mono"
                        />
                      </div>
                    )}
                  </div>
                )}

                {testState && !testState.testing && testState.message && (
                  <div
                    className={`px-2.5 py-1.5 rounded border text-[11px] font-mono break-words ${
                      testState.status === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : testState.status === 'missing_key'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    {testState.message}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-stone-700">
                    {lang === 'bn' ? 'সক্রিয় মডেল' : 'Active Model'}
                  </label>
                  <select
                    value={isCustomModel ? '__custom__' : cfg.model}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') {
                        changeAiModel(providerId, e.target.value);
                      }
                    }}
                    className="w-full px-2.5 py-1.5 rounded border border-stone-300 bg-white text-xs font-mono"
                  >
                    {meta.models.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                    {providerId !== 'free-local' && (
                      <option value="__custom__">
                        {isCustomModel ? `Custom: ${cfg.model}` : 'Custom Model ID...'}
                      </option>
                    )}
                  </select>
                  {providerId !== 'free-local' && (
                    <input
                      type="text"
                      value={cfg.model}
                      onChange={(e) => changeAiModel(providerId, e.target.value)}
                      placeholder="Custom model ID (optional)"
                      className="w-full px-2.5 py-1 rounded border border-stone-200 bg-white/80 text-[11px] font-mono text-stone-700"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* 2B. Custom WAI Agent Builder (+ Add New WAI Agent Option) */}
        <div className="pt-4 border-t border-stone-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-bold text-sm text-[#0c2340] flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#c6a44b]" />
                <span>
                  {lang === 'bn'
                    ? `নতুন WAI কাস্টম এজেন্ট বিল্ডার (${customAgents.length}টি তৈরি করা)`
                    : `Custom WAI AI Agents Builder (${customAgents.length} Configured)`}
                </span>
              </h4>
              <p className="text-xs text-stone-600 mt-0.5">
                {lang === 'bn'
                  ? 'নিজের পছন্দমতো আলাদা WAI এজেন্ট তৈরি করুন (যেমন: বাংলা হুরুপ গবেষক, আরবি পিটিশন লেখক, বেতন অডিটর) এবং ল্যাব থেকে একসাথে চালান।'
                  : 'Create specialized WAI Agents with custom legal instructions and automatic routing across WAI, OpenRouter, Groq, OpenAI, or Gemini.'}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleAddCustomAgent}
            className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 space-y-3 text-xs"
          >
            <div className="font-bold text-indigo-950 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-700" />
              <span>
                {lang === 'bn' ? '+ নতুন WAI এজেন্ট যোগ করুন' : '+ Add New WAI Agent'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={newAgentName}
                onChange={(e) => setNewAgentName(e.target.value)}
                placeholder={
                  lang === 'bn' ? 'এজেন্টের নাম (যেমন: WAI শর্টেজ অডিটর)' : 'Agent Name...'
                }
                className="px-3 py-2 rounded-lg border border-stone-300 bg-white"
              />
              <select
                value={newAgentRole}
                onChange={(e) => setNewAgentRole(e.target.value as CustomAiAgent['role'])}
                className="px-2.5 py-2 rounded-lg border border-stone-300 bg-white"
              >
                <option value="legal-research">
                  {lang === 'bn' ? 'আইনি গবেষণা এজেন্ট' : 'Legal Research Agent'}
                </option>
                <option value="court-petition">
                  {lang === 'bn' ? 'আদালত পিটিশন এজেন্ট' : 'Court Petition Agent'}
                </option>
                <option value="ocr">
                  {lang === 'bn' ? 'ডকুমেন্ট OCR এজেন্ট' : 'Document OCR Agent'}
                </option>
                <option value="agent-analysis">
                  {lang === 'bn' ? 'প্রমাণ যাচাই ও অডিট' : 'Evidence Audit Agent'}
                </option>
                <option value="custom">
                  {lang === 'bn' ? 'কাস্টম বিশেষজ্ঞ এজেন্ট' : 'Custom Specialist Agent'}
                </option>
              </select>
              <select
                value={newAgentProvider}
                onChange={(e) =>
                  setNewAgentProvider(e.target.value as CustomAiAgent['provider'])
                }
                className="px-2.5 py-2 rounded-lg border border-stone-300 bg-white font-mono"
              >
                <option value="auto">Auto (Best Free Working Engine)</option>
                <option value="free-local">Veritas Free Built-In ($0)</option>
                <option value="wai">WAI Free Gateway</option>
                <option value="openrouter">OpenRouter (:free)</option>
                <option value="groq">Groq (Free Tier)</option>
                <option value="gemini">Gemini (Free Tier)</option>
                <option value="openai">OpenAI (Optional)</option>
                <option value="deepseek">DeepSeek (Optional)</option>
              </select>
              <input
                type="text"
                value={newAgentModel}
                onChange={(e) => setNewAgentModel(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'মডেল আইডি (খালি রাখলে অটো)'
                    : 'Model override (optional)'
                }
                className="px-3 py-2 rounded-lg border border-stone-300 bg-white font-mono"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <textarea
                rows={2}
                value={newAgentPrompt}
                onChange={(e) => setNewAgentPrompt(e.target.value)}
                placeholder="System instruction for this WAI agent..."
                className="flex-1 px-3 py-2 rounded-lg border border-stone-300 bg-white"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-600 text-white font-bold shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'bn' ? 'WAI এজেন্ট যুক্ত করুন' : 'Create WAI Agent'}</span>
              </button>
            </div>
          </form>

          {customAgents.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {customAgents.map((agent) => (
                <div
                  key={agent.id}
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    agent.enabled
                      ? 'bg-white border-indigo-200'
                      : 'bg-stone-100 border-stone-200 opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-stone-900">{agent.name}</div>
                      <div className="text-[10.5px] font-mono text-stone-500">
                        {agent.role} · engine: {agent.provider.toUpperCase()}
                        {agent.model ? ` (${agent.model})` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={agent.enabled}
                        onChange={() => handleToggleCustomAgent(agent.id)}
                        className="w-4 h-4 accent-indigo-700 cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomAgent(agent.id)}
                        className="p-1 rounded text-stone-400 hover:text-rose-700 hover:bg-rose-50"
                        title="Delete WAI Agent"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-stone-600 line-clamp-2">{agent.systemPrompt}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3. Custom Case & Party Metadata Editor */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div>
            <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-700" />
              <span>
                {lang === 'bn'
                  ? 'কাস্টম মামলা ও পক্ষের তথ্য সম্পাদক'
                  : 'Custom Case Parties & Statutory References Editor'}
              </span>
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              {lang === 'bn'
                ? 'এখানে যেকোনো তথ্য পরিবর্তন করলে তা সাথে সাথে মেমোরেন্ডাম, গবেষণা, পিটিশন এবং সব এক্সপোর্টে আপডেট হবে।'
                : 'Edit any field below—updates immediately propagate to your Legal Memorandum, Research Synthesis, Court Petition, and HTML Export.'}
            </p>
          </div>
          <button
            onClick={applyMolFormVerifiedFacts}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {lang === 'bn'
                ? 'MOL ফর্মের তথ্য সিঙ্ক করুন (2015-09-08 / পাসপোর্ট A16392355)'
                : 'Sync Scanned MOL Form (2015-09-08 / Passport A16392355)'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Worker Name (Arabic)</label>
            <input
              type="text"
              value={caseMetadata.workerNameAr}
              onChange={(e) =>
                onUpdateCaseMetadata({ ...caseMetadata, workerNameAr: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-stone-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Worker Name (English)</label>
            <input
              type="text"
              value={caseMetadata.workerNameEn}
              onChange={(e) =>
                onUpdateCaseMetadata({ ...caseMetadata, workerNameEn: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-stone-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Civil ID / Work Permit</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={caseMetadata.civilId}
                onChange={(e) =>
                  onUpdateCaseMetadata({ ...caseMetadata, civilId: e.target.value })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-stone-300 font-mono"
              />
              <input
                type="text"
                value={caseMetadata.workPermitNo}
                onChange={(e) =>
                  onUpdateCaseMetadata({ ...caseMetadata, workPermitNo: e.target.value })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-stone-300 font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Employer Name (Arabic)</label>
            <input
              type="text"
              value={caseMetadata.employerNameAr}
              onChange={(e) =>
                onUpdateCaseMetadata({ ...caseMetadata, employerNameAr: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-stone-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Commercial Reg (CR)</label>
            <input
              type="text"
              value={caseMetadata.commercialRegNo}
              onChange={(e) =>
                onUpdateCaseMetadata({ ...caseMetadata, commercialRegNo: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Joining Date & Service Years</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={caseMetadata.employmentStartDate}
                onChange={(e) =>
                  onUpdateCaseMetadata({ ...caseMetadata, employmentStartDate: e.target.value })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-stone-300 font-mono"
              />
              <input
                type="number"
                value={caseMetadata.serviceYears}
                onChange={(e) =>
                  onUpdateCaseMetadata({
                    ...caseMetadata,
                    serviceYears: Number(e.target.value) || 0,
                  })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-stone-300 font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Al Seeb Labour &amp; Prior Case Nos</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={caseMetadata.sjcCaseNo}
                onChange={(e) =>
                  onUpdateCaseMetadata({ ...caseMetadata, sjcCaseNo: e.target.value })
                }
                placeholder="2533/1401/2026"
                className="w-full px-2.5 py-2 rounded-lg border border-stone-300 font-mono"
              />
              <input
                type="text"
                value={caseMetadata.seebCaseNo || ''}
                onChange={(e) =>
                  onUpdateCaseMetadata({ ...caseMetadata, seebCaseNo: e.target.value })
                }
                placeholder="2026/1404/954 · CTR-2601-3344"
                className="w-full px-2.5 py-2 rounded-lg border border-stone-300 font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-amber-800 mb-1">
              Isolated Barka Civil Ref (1005/1215/2026 — Never Merge)
            </label>
            <input
              type="text"
              value={caseMetadata.barkaCivilRefNo || '1005/1215/2026'}
              onChange={(e) =>
                onUpdateCaseMetadata({ ...caseMetadata, barkaCivilRefNo: e.target.value })
              }
              className="w-full px-2.5 py-2 rounded-lg border border-amber-300 bg-amber-50/40 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">MOL Complaint Ref / Huroob Ref</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={caseMetadata.molComplaintRef}
                onChange={(e) =>
                  onUpdateCaseMetadata({ ...caseMetadata, molComplaintRef: e.target.value })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-stone-300 font-mono"
              />
              <input
                type="text"
                value={caseMetadata.desertionRefApproved}
                onChange={(e) =>
                  onUpdateCaseMetadata({ ...caseMetadata, desertionRefApproved: e.target.value })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-stone-300 font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-stone-700 mb-1">WPS Salary vs Sham Contract (OMR)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.5"
                value={caseMetadata.actualMonthlySalaryOMR}
                onChange={(e) =>
                  onUpdateCaseMetadata({
                    ...caseMetadata,
                    actualMonthlySalaryOMR: Number(e.target.value) || 0,
                  })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-stone-300 font-mono"
              />
              <input
                type="number"
                step="0.5"
                value={caseMetadata.contractRegisteredSalaryOMR}
                onChange={(e) =>
                  onUpdateCaseMetadata({
                    ...caseMetadata,
                    contractRegisteredSalaryOMR: Number(e.target.value) || 0,
                  })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-stone-300 font-mono"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
