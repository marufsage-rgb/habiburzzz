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
} from 'lucide-react';
import {
  AiProviderId,
  CaseMetadata,
  ControlSystemSettings,
  Language,
} from '../types/legal';
import {
  DEFAULT_CONTROL_SETTINGS,
  MENU_MODULE_DEFINITIONS,
} from '../data/controlDefaults';
import { CASE_METADATA } from '../data/legalCaseData';

interface ControlSettingsPanelProps {
  lang: Language;
  settings: ControlSystemSettings;
  onUpdateSettings: (next: ControlSystemSettings) => void;
  caseMetadata: CaseMetadata;
  onUpdateCaseMetadata: (next: CaseMetadata) => void;
  onResetAllCustom: () => void;
  onNavigateTab: (tabId: string) => void;
}

type ProviderAvailability = Record<AiProviderId, boolean>;

const AI_MODEL_CHOICES: Record<AiProviderId, { label: string; models: string[]; secretName: string }> = {
  gemini: {
    label: 'Google Gemini (OCR & Legal Research)',
    models: ['gemini-4-hydrogen', 'gemini-3.5-flash-lite', 'gemini-4-neon', 'gemini-4-argon'],
    secretName: 'GEMINI_API_KEY',
  },
  groq: {
    label: 'Groq Vision & Fast OCR Agent',
    models: [
      'meta-llama/llama-4-scout-17b-16e-instruct',
      'qwen/qwen3.8-27b',
      'llama-3.3-70b-versatile',
      'llama-3.1-8b-instant',
    ],
    secretName: 'GROQ_API_KEY',
  },
  deepseek: {
    label: 'DeepSeek Forensic Audit Agent',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    secretName: 'DEEPSEEK_API_KEY',
  },
  openai: {
    label: 'OpenAI / OpenRouter Pleading Agent',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'google/gemini-2.5-flash'],
    secretName: 'OPENAI_API_KEY',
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
    gemini: false,
    groq: false,
    deepseek: false,
    openai: false,
  });
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/ai/providers')
      .then((res) => res.json())
      .then((data: ProviderAvailability) => {
        if (!cancelled) {
          setAvailability(data);
          setLoadingProviders(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingProviders(false);
      });
    return () => {
      cancelled = true;
    };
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

  const toggleAiProvider = (id: AiProviderId) => {
    onUpdateSettings({
      ...settings,
      aiProviders: {
        ...settings.aiProviders,
        [id]: {
          ...settings.aiProviders[id],
          enabled: !settings.aiProviders[id].enabled,
        },
      },
    });
  };

  const changeAiModel = (id: AiProviderId, model: string) => {
    onUpdateSettings({
      ...settings,
      aiProviders: {
        ...settings.aiProviders,
        [id]: {
          ...settings.aiProviders[id],
          model,
        },
      },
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

      {/* 2. Server-Side AI Provider & Agent Configuration (No Raw Key Inputs) */}
      <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div>
            <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#0c2340]" />
              <span>
                {lang === 'bn'
                  ? 'মাল্টি-AI ইঞ্জিন কন্ট্রোল (Gemini, Groq OCR, DeepSeek, OpenAI)'
                  : 'Multi-AI Lab Engines (Gemini, Groq OCR, DeepSeek, OpenAI Agents)'}
              </span>
            </h3>
            <p className="text-xs text-stone-600 mt-0.5">
              {lang === 'bn'
                ? 'সকল AI কল নিরাপদ সার্ভার রুট (/api/ai/lab) দিয়ে চলে। AI Studio Settings > Secrets প্যানেলে API কী সেট করা যায়।'
                : 'All AI calls execute securely via server-side routes (/api/ai/lab). Configure provider keys in the AI Studio Settings > Secrets panel.'}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(Object.keys(AI_MODEL_CHOICES) as AiProviderId[]).map((providerId) => {
            const meta = AI_MODEL_CHOICES[providerId];
            const cfg = settings.aiProviders[providerId];
            const isConfigured = availability[providerId];

            return (
              <div
                key={providerId}
                className="p-4 rounded-xl border border-stone-200 bg-stone-50/60 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-xs text-stone-900">{meta.label}</div>
                    <div className="text-[11px] font-mono text-stone-500 mt-0.5">
                      Server Secret: {meta.secretName}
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
                  {loadingProviders ? (
                    <span className="text-stone-500 font-mono">Checking server secret...</span>
                  ) : isConfigured ? (
                    <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{lang === 'bn' ? 'Secrets-এ যুক্ত আছে' : 'Configured in Settings > Secrets'}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-800 font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>
                        {lang === 'bn'
                          ? `Settings > Secrets-এ ${meta.secretName} যোগ করুন`
                          : `Add ${meta.secretName} in Settings > Secrets`}
                      </span>
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                    {lang === 'bn' ? 'সক্রিয় মডেল' : 'Active Model'}
                  </label>
                  <select
                    value={cfg.model}
                    onChange={(e) => changeAiModel(providerId, e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-stone-300 bg-white text-xs font-mono"
                  >
                    {meta.models.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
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
            <label className="block font-semibold text-stone-700 mb-1">Court Case No</label>
            <input
              type="text"
              value={caseMetadata.sjcCaseNo}
              onChange={(e) =>
                onUpdateCaseMetadata({ ...caseMetadata, sjcCaseNo: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono"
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
