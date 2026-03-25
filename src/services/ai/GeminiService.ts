import { IAIProvider, uriToBase64 } from './types';
import { Message, AISettings } from '@/types';

export class GeminiService implements IAIProvider {
  async sendMessage(
    messages: Message[],
    settings: AISettings,
    signal?: AbortSignal
  ): Promise<string> {
    const apiKey = settings.geminiApiKey;
    if (!apiKey) throw new Error('Google Gemini API key not configured. Go to Settings to add it.');

    const contents = await Promise.all(
      messages.map(async (m) => {
        const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

        if (m.media) {
          const isImageLike = m.media.type === 'image' || m.media.type === 'video';
          const imageUri = m.media.type === 'video' && m.media.thumbnail
            ? m.media.thumbnail
            : m.media.uri;

          if (isImageLike) {
            try {
              const base64 = await uriToBase64(imageUri);
              const mimeType = m.media.type === 'video' ? 'image/jpeg' : (m.media.mimeType || 'image/jpeg');
              parts.push({ inlineData: { mimeType, data: base64 } });
            } catch {
              // Fallback
            }
          }
        }

        if (m.content) {
          parts.push({ text: m.content });
        } else if (m.media?.type === 'audio') {
          parts.push({ text: '[Audio message]' });
        }

        return {
          role: m.role === 'assistant' ? 'model' : 'user',
          parts,
        };
      })
    );

    const systemInstruction = {
      parts: [{ text: settings.systemPrompt }],
    };

    const body = {
      system_instruction: systemInstruction,
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({})) as { error?: { message?: string } };
      throw new Error(`Gemini error: ${err?.error?.message || response.statusText}`);
    }

    const data = await response.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }
}
