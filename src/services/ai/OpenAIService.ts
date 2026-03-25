import { IAIProvider, uriToBase64 } from './types';
import { Message, AISettings } from '@/types';

export class OpenAIService implements IAIProvider {
  async sendMessage(
    messages: Message[],
    settings: AISettings,
    signal?: AbortSignal
  ): Promise<string> {
    const apiKey = settings.openaiApiKey;
    if (!apiKey) throw new Error('OpenAI API key not configured. Go to Settings to add it.');

    const systemMsg = {
      role: 'system' as const,
      content: settings.systemPrompt,
    };

    const formattedMessages = await Promise.all(
      messages.map(async (m) => {
        if (m.media) {
          if (m.media.type === 'image' || m.media.type === 'video') {
            const imageUri = m.media.type === 'video' && m.media.thumbnail
              ? m.media.thumbnail
              : m.media.uri;
            try {
              const base64 = await uriToBase64(imageUri);
              const mimeType = m.media.mimeType || 'image/jpeg';
              return {
                role: m.role as 'user' | 'assistant',
                content: [
                  {
                    type: 'image_url' as const,
                    image_url: { url: `data:${mimeType};base64,${base64}` },
                  },
                  ...(m.content ? [{ type: 'text' as const, text: m.content }] : []),
                ],
              };
            } catch {
              // Fallback to text
            }
          } else if (m.media.type === 'audio') {
            return {
              role: m.role as 'user' | 'assistant',
              content: m.content || '[Audio message - transcription unavailable]',
            };
          }
        }
        return {
          role: m.role as 'user' | 'assistant',
          content: m.content,
        };
      })
    );

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [systemMsg, ...formattedMessages],
        max_tokens: 2048,
        temperature: 0.7,
      }),
      signal,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({})) as { error?: { message?: string } };
      throw new Error(`OpenAI error: ${err?.error?.message || response.statusText}`);
    }

    const data = await response.json() as {
      choices: Array<{ message: { content: string } }>;
    };
    return data.choices[0]?.message?.content || '';
  }

  async transcribeAudio(audioUri: string, apiKey: string): Promise<string> {
    const base64 = await uriToBase64(audioUri);
    const byteChars = atob(base64);
    const byteArray = new Uint8Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) {
      byteArray[i] = byteChars.charCodeAt(i);
    }

    const formData = new FormData();
    formData.append('file', new Blob([byteArray], { type: 'audio/m4a' }), 'audio.m4a');
    formData.append('model', 'whisper-1');

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: formData,
    });

    if (!response.ok) throw new Error('Whisper transcription failed');
    const data = await response.json() as { text: string };
    return data.text || '';
  }
}
