import { Message, AISettings } from '@/types';

export interface IAIProvider {
  sendMessage(
    messages: Message[],
    settings: AISettings,
    signal?: AbortSignal
  ): Promise<string>;
}

/** Convert a local file URI to base64 string */
export async function uriToBase64(uri: string): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
