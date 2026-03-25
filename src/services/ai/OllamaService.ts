import { IAIProvider, uriToBase64 } from './types';
import { Message, AISettings } from '@/types';

export class OllamaService implements IAIProvider {
  async sendMessage(
    messages: Message[],
    settings: AISettings,
    signal?: AbortSignal
  ): Promise<string> {
    const baseUrl = settings.ollamaBaseUrl || 'http://localhost:11434';
    const model = settings.ollamaModel || 'llama3.2';

    const formattedMessages = await Promise.all(
      messages.map(async (m) => {
        let content = m.content || '';

        if (m.media) {
          if (m.media.type === 'audio') {
            content = m.content || '[Audio message]';
          } else if (m.media.type === 'image' || m.media.type === 'video') {
            try {
              const imageUri = m.media.type === 'video' && m.media.thumbnail
                ? m.media.thumbnail
                : m.media.uri;
              const base64 = await uriToBase64(imageUri);
              return {
                role: m.role,
                content,
                images: [base64],
              };
            } catch {
              content = `[Image: ${m.media.uri}]`;
            }
          }
        }

        return { role: m.role, content };
      })
    );

    const systemMsg = {
      role: 'system',
      content: settings.systemPrompt,
    };

    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [systemMsg, ...formattedMessages],
        stream: false,
      }),
      signal,
    });

    if (!response.ok) {
      throw new Error(
        `Ollama error: ${response.statusText}. Make sure Ollama is running at ${baseUrl}`
      );
    }

    const data = await response.json() as {
      message?: { content?: string };
    };
    return data.message?.content || '';
  }
}
