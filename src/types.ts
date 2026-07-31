export type NeonThemeMode = 'tri-neon' | 'yellow-neon' | 'blue-red-neon';
export type ViewMode = 'browser' | 'mobile';

export type KeyProvider =
  | 'gemini'
  | 'openrouter'
  | 'openai'
  | 'groq'
  | 'anthropic'
  | 'deepseek'
  | 'huggingface'
  | 'cohere'
  | 'mistral'
  | 'replicate'
  | 'perplexity'
  | 'custom';

export interface KeyStatus {
  id: string;
  key: string;
  fullKey: string;
  provider: KeyProvider;
  active: boolean;
  useCount: number;
  maxRequests: number;
  lastError: string | null;
  lastUsedAt: string | null;
  createdAt: string;
  remainingPercentage: number;
}

export interface Stats {
  total: number;
  active: number;
  dead: number;
  byProvider: Record<string, number>;
}

export interface FirebaseConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  collectionName?: string;
  enabled?: boolean;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
  maxRequestsPerKey: number;
  totalRequestsHandled: number;
  masterApiKey: string;
  securityPin: string;
  firebaseEnabled?: boolean;
  stats: Stats;
  keys: KeyStatus[];
}
