import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '@/context/SettingsContext';
import { useChat } from '@/context/ChatContext';
import { sendToAI, transcribeAudio } from '@/services/ai/AIService';
import { MessageList } from '@/components/chat/MessageList';
import { InputBar } from '@/components/chat/InputBar';
import { AIAvatar } from '@/components/ui/AIAvatar';
import { ModelSelector } from '@/components/ui/ModelSelector';
import { Colors, Typography, Spacing } from '@/constants/theme';
import { MediaContent, AIModel } from '@/types';

export default function ChatScreen() {
  const { settings, setModel } = useSettings();
  const {
    messages,
    isThinking,
    addUserMessage,
    addAIMessage,
    updateAIMessage,
    setThinking,
    stopGeneration,
    getAbortSignal,
  } = useChat();

  const handleSend = useCallback(
    async (text: string, media?: MediaContent) => {
      if (!text && !media) return;

      let displayText = text;

      // Transcribe audio if needed
      if (media?.type === 'audio') {
        try {
          const transcript = await transcribeAudio(media.uri, settings);
          displayText = transcript || text;
        } catch {
          displayText = text || '[Audio message]';
        }
      }

      addUserMessage(displayText, media);
      addAIMessage(settings.selectedModel);
      setThinking(true);

      const signal = getAbortSignal();

      try {
        const allMessages = [
          ...messages,
          { id: 'tmp', role: 'user' as const, content: displayText, media, timestamp: new Date() },
        ];

        const response = await sendToAI(allMessages, settings, signal);
        updateAIMessage(response);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          updateAIMessage('[Stopped]');
          return;
        }
        const msg = err instanceof Error ? err.message : 'An error occurred';
        updateAIMessage(`Error: ${msg}`);
      } finally {
        setThinking(false);
      }
    },
    [messages, settings, addUserMessage, addAIMessage, updateAIMessage, setThinking, getAbortSignal]
  );

  const handleModelChange = useCallback(
    (model: AIModel) => {
      setModel(model);
    },
    [setModel]
  );

  const hasMessages = messages.length > 0;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <AIAvatar size={36} name={settings.aiName} isActive={isThinking} />
          <View>
            <Text style={styles.headerName}>{settings.aiName}</Text>
            <ModelSelector
              selectedModel={settings.selectedModel}
              onSelect={handleModelChange}
            />
          </View>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/settings')}
          style={styles.settingsBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="ellipsis-horizontal-circle" size={28} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        {!hasMessages ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyAvatar}>
              <AIAvatar size={80} name={settings.aiName} />
            </View>
            <Text style={styles.emptyTitle}>Hi, I'm {settings.aiName}</Text>
            <Text style={styles.emptySubtitle}>
              Your personal AI assistant. Ask me anything, share photos or videos, or send a voice message.
            </Text>
          </View>
        ) : (
          <MessageList
            messages={messages}
            isThinking={isThinking}
            aiName={settings.aiName}
          />
        )}

        <InputBar
          onSend={handleSend}
          disabled={isThinking}
          onStop={stopGeneration}
          isThinking={isThinking}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  headerName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  settingsBtn: {
    padding: Spacing.xs,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxxl,
    gap: Spacing.md,
  },
  emptyAvatar: {
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    ...Typography.title2,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});
