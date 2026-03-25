import { Message, AISettings, AIModel } from '@/types';
import { OpenAIService } from './OpenAIService';
import { GeminiService } from './GeminiService';
import { ClaudeService } from './ClaudeService';
import { OllamaService } from './OllamaService';

const openai = new OpenAIService();
const gemini = new GeminiService();
const claude = new ClaudeService();
const ollama = new OllamaService();

export async function sendToAI(
  messages: Message[],
  settings: AISettings,
  signal?: AbortSignal
): Promise<string> {
  const model: AIModel = settings.selectedModel;

  switch (model) {
    case 'gpt-4o':
      return openai.sendMessage(messages, settings, signal);
    case 'gemini-1.5-pro':
      return gemini.sendMessage(messages, settings, signal);
    case 'claude-3-5-sonnet-20241022':
      return claude.sendMessage(messages, settings, signal);
    case 'ollama':
      return ollama.sendMessage(messages, settings, signal);
    default:
      throw new Error(`Unknown model: ${model}`);
  }
}

export async function transcribeAudio(
  audioUri: string,
  settings: AISettings
): Promise<string> {
  // Use OpenAI Whisper if key available, otherwise return placeholder
  if (settings.openaiApiKey) {
    return openai.transcribeAudio(audioUri, settings.openaiApiKey);
  }
  return '[Audio message - add OpenAI API key for transcription]';
}
