export interface AiConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface ReviewEntry {
  id: string;
  createdAt: number;
  learned: string;
  difficulties: string;
  plan: string;
  result: ReviewResult | null;
  error?: string;
}

export interface ReviewResult {
  gains: string;
  diagnosis: string;
  suggestions: string;
  todos: string[];
}
