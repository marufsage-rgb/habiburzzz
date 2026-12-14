import { AiProviderId, ControlSystemSettings } from '../types/legal';

const PRIORITY_PROVIDER_ORDER: AiProviderId[] = [
  'gemini',
  'wai',
  'openrouter',
  'groq',
  'openai',
  'deepseek',
  'free-local',
];

function isValidManualKey(raw?: string): boolean {
  const trimmed = (raw || '').trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('YOUR_NEW_') ||
    trimmed.startsWith('YOUR_') ||
    trimmed.startsWith('__AISTUDIO') ||
    trimmed === 'MY_GEMINI_API_KEY'
  ) {
    return false;
  }
  return true;
}

export function buildModelOverrides(
  settings: ControlSystemSettings
): Partial<Record<AiProviderId, string>> {
  const map: Partial<Record<AiProviderId, string>> = {};
  (Object.keys(settings.aiProviders || {}) as AiProviderId[]).forEach((id) => {
    const model = settings.aiProviders[id]?.model?.trim();
    if (model) {
      map[id] = model;
    }
  });
  return map;
}

export function buildApiKeyOverrides(
  settings: ControlSystemSettings
): Partial<Record<AiProviderId, string>> {
  const map: Partial<Record<AiProviderId, string>> = {};
  (Object.keys(settings.aiProviders || {}) as AiProviderId[]).forEach((id) => {
    if (id === 'free-local') return;
    const rawKey = settings.aiProviders[id]?.apiKey;
    if (isValidManualKey(rawKey)) {
      map[id] = rawKey!.trim();
    }
  });
  return map;
}

export function getWaiBaseUrlOverride(
  settings: ControlSystemSettings
): string | undefined {
  const url = settings.aiProviders?.wai?.customEndpoint?.trim();
  return url || undefined;
}

export function getOrderedEnabledProviders(
  settings: ControlSystemSettings,
  fallbackOrder: AiProviderId[] = ['gemini', 'wai', 'openrouter', 'groq', 'free-local']
): AiProviderId[] {
  const enabled = PRIORITY_PROVIDER_ORDER.filter(
    (id) => settings.aiProviders?.[id]?.enabled
  );
  const base = enabled.length > 0 ? enabled : fallbackOrder;
  return base.includes('free-local') ? base : [...base, 'free-local'];
}

export function stripApiKeysFromSettings(
  settings?: ControlSystemSettings
): ControlSystemSettings | undefined {
  if (!settings) return undefined;
  const cleanedProviders = { ...settings.aiProviders };
  (Object.keys(cleanedProviders) as AiProviderId[]).forEach((id) => {
    cleanedProviders[id] = {
      ...cleanedProviders[id],
      apiKey: undefined,
    };
  });
  return {
    ...settings,
    aiProviders: cleanedProviders,
  };
}
