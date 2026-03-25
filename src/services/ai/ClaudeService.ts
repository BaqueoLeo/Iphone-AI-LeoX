import { IAIProvider, uriToBase64 } from './types';
import { Message, AISettings } from '@/types';

type ClaudeContentBlock =
  | { type: 'text'; text: string }
  | { type: 'image'; source: { type: 'base64'; media_type: string; data: string } };

interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string | ClaudeContentBlock[];
}

export class ClaudeService implements IAIProvider {
  async sendMessage(
    messages: Message[],
    settings: AISettings,
    signal?: AbortSignal
  ): Promise<string> {
    const apiKey = settings.anthropicApiKey;
    if (!apiKey) throw new Error('Anthropic API key not configured. Go to Settings to add it.');

    const claudeMessages: ClaudeMessage[] = await Promise.all(
      messages.map(async (m): Promise<ClaudeMessage> => {
        if (m.media) {
          const isImageLike = m.media.type === 'image' || m.media.type === 'video';
          const imageUri = m.media.type === 'video' && m.media.thumbnail
            ? m.media.thumbnail
            : m.media.uri;

          if (isImageLike) {
            try {
              const base64 = await uriToBase64(imageUri);
              const mimeType = (m.media.type === 'video' ? 'image/jpeg' : (m.media.mimeType || 'image/jpeg')) as
                | 'image/jpeg'
                | 'image/png'
                | 'image/gif'
                | 'image/webp';

              const blocks: ClaudeContentBlock[] = [
                {
                  type: 'image',
                  source: { type: 'base64', media_type: mimeType, data: base64 },
                },
              ];
              if (m.content) blocks.push({ type: 'text', text: m.content });

              return {
                role: m.role as 'user' | 'assistant',
                content: blocks,
              };
            } catch {
              // Fallback to text
            }
          }
        }

        return {
          role: m.role as 'user' | 'assistant',
          content: m.content || (m.media?.type === 'audio' ? '[Audio message]' : ''),
        };
      })
    );

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2048,
        system: settings.systemPrompt,
        messages: claudeMessages,
      }),
      signal,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({})) as { error?: { message?: string } };
      throw new Error(`Claude error: ${err?.error?.message || response.statusText}`);
    }

    const data = await response.json() as {
      content?: Array<{ type: string; text?: string }>;
    };
    return data.content?.find((b) => b.type === 'text')?.text || '';
  }
}
