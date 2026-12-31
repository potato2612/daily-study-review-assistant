import type { AiConfig, ReviewEntry } from './types';

const HISTORY_KEY = 'review-history-v1';
const CONFIG_KEY = 'review-ai-config-v1';

export const defaultConfig: AiConfig = {
  baseUrl: 'https://api.deepseek.com/v1',
  apiKey: '',
  model: 'deepseek-chat',
};

export function loadHistory(): ReviewEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(entries: ReviewEntry[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
}

export function loadConfig(): AiConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return defaultConfig;
    const parsed = JSON.parse(raw) as Partial<AiConfig>;
    return {
      baseUrl: parsed.baseUrl?.trim() || defaultConfig.baseUrl,
      apiKey: parsed.apiKey || '',
      model: parsed.model?.trim() || defaultConfig.model,
    };
  } catch {
    return defaultConfig;
  }
}

export function saveConfig(config: AiConfig) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}
