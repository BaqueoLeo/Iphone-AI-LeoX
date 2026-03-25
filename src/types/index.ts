export type AIModel = 'gpt-4o' | 'gemini-1.5-pro' | 'claude-3-5-sonnet-20241022' | 'ollama';

export type MessageRole = 'user' | 'assistant';

export type MediaType = 'image' | 'video' | 'audio';

export interface MediaContent {
  type: MediaType;
  uri: string;
  mimeType?: string;
  duration?: number; // seconds, for audio/video
  thumbnail?: string; // base64 thumbnail for video
  fileName?: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  media?: MediaContent;
  timestamp: Date;
  model?: AIModel;
  isStreaming?: boolean;
}

export interface AISettings {
  openaiApiKey: string;
  geminiApiKey: string;
  anthropicApiKey: string;
  ollamaBaseUrl: string;
  ollamaModel: string;
  selectedModel: AIModel;
  aiName: string;
  aiPersonality: string;
  systemPrompt: string;
}

export const DEFAULT_SETTINGS: AISettings = {
  openaiApiKey: '',
  geminiApiKey: '',
  anthropicApiKey: '',
  ollamaBaseUrl: 'http://localhost:11434',
  ollamaModel: 'llama3.2',
  selectedModel: 'claude-3-5-sonnet-20241022',
  aiName: 'LeoX',
  aiPersonality: 'professional, friendly, and helpful',
  systemPrompt:
    'You are LeoX, a personal AI assistant. You are professional, friendly, and helpful. You can analyze images and videos, transcribe audio messages, and assist with any task. Respond concisely and clearly.',
};

export const MODEL_LABELS: Record<AIModel, string> = {
  'gpt-4o': 'GPT-4o',
  'gemini-1.5-pro': 'Gemini 1.5 Pro',
  'claude-3-5-sonnet-20241022': 'Claude 3.5 Sonnet',
  ollama: 'Ollama (Local)',
};

export const MODEL_COLORS: Record<AIModel, string> = {
  'gpt-4o': '#10A37F',
  'gemini-1.5-pro': '#4285F4',
  'claude-3-5-sonnet-20241022': '#D97706',
  ollama: '#8B5CF6',
};
