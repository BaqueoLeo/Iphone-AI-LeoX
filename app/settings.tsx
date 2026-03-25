import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '@/context/SettingsContext';
import { useChat } from '@/context/ChatContext';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';

function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

function SettingRow({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  multiline = false,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  multiline?: boolean;
  keyboardType?: 'default' | 'url';
}) {
  const [showKey, setShowKey] = useState(false);

  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.settingInput, multiline && styles.multilineInput]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textTertiary}
          secureTextEntry={secureTextEntry && !showKey}
          multiline={multiline}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType={keyboardType}
        />
        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setShowKey((v) => !v)}
            style={styles.eyeBtn}
            activeOpacity={0.7}
          >
            <Ionicons
              name={showKey ? 'eye-off' : 'eye'}
              size={18}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const { settings, updateSettings, resetSettings } = useSettings();
  const { clearChat } = useChat();

  const [openaiKey, setOpenaiKey] = useState(settings.openaiApiKey);
  const [geminiKey, setGeminiKey] = useState(settings.geminiApiKey);
  const [anthropicKey, setAnthropicKey] = useState(settings.anthropicApiKey);
  const [ollamaUrl, setOllamaUrl] = useState(settings.ollamaBaseUrl);
  const [ollamaModel, setOllamaModel] = useState(settings.ollamaModel);
  const [aiName, setAiName] = useState(settings.aiName);
  const [systemPrompt, setSystemPrompt] = useState(settings.systemPrompt);

  const handleSave = async () => {
    await updateSettings({
      openaiApiKey: openaiKey.trim(),
      geminiApiKey: geminiKey.trim(),
      anthropicApiKey: anthropicKey.trim(),
      ollamaBaseUrl: ollamaUrl.trim() || 'http://localhost:11434',
      ollamaModel: ollamaModel.trim() || 'llama3.2',
      aiName: aiName.trim() || 'LeoX',
      systemPrompt: systemPrompt.trim(),
    });
    router.back();
  };

  const handleClearChat = () => {
    Alert.alert('Clear Chat', 'This will delete all messages. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => clearChat(),
      },
    ]);
  };

  const handleReset = () => {
    Alert.alert('Reset Settings', 'This will reset all settings to defaults. API keys will be cleared.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          await resetSettings();
          router.back();
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* AI Personality */}
        <SectionHeader title="AI PERSONALITY" />
        <View style={styles.card}>
          <SettingRow
            label="AI Name"
            value={aiName}
            onChangeText={setAiName}
            placeholder="LeoX"
          />
          <View style={styles.divider} />
          <SettingRow
            label="System Prompt"
            value={systemPrompt}
            onChangeText={setSystemPrompt}
            placeholder="You are LeoX, a helpful AI assistant..."
            multiline
          />
        </View>

        {/* API Keys */}
        <SectionHeader title="API KEYS" />
        <View style={styles.card}>
          <SettingRow
            label="OpenAI"
            value={openaiKey}
            onChangeText={setOpenaiKey}
            placeholder="sk-..."
            secureTextEntry
          />
          <View style={styles.divider} />
          <SettingRow
            label="Google Gemini"
            value={geminiKey}
            onChangeText={setGeminiKey}
            placeholder="AIza..."
            secureTextEntry
          />
          <View style={styles.divider} />
          <SettingRow
            label="Anthropic (Claude)"
            value={anthropicKey}
            onChangeText={setAnthropicKey}
            placeholder="sk-ant-..."
            secureTextEntry
          />
        </View>

        {/* Ollama Local */}
        <SectionHeader title="LOCAL AI (OLLAMA)" />
        <View style={styles.card}>
          <SettingRow
            label="Base URL"
            value={ollamaUrl}
            onChangeText={setOllamaUrl}
            placeholder="http://localhost:11434"
            keyboardType="url"
          />
          <View style={styles.divider} />
          <SettingRow
            label="Model"
            value={ollamaModel}
            onChangeText={setOllamaModel}
            placeholder="llama3.2"
          />
        </View>
        <Text style={styles.hint}>
          Ollama runs AI models locally on your computer or network. Make sure Ollama is running and accessible from your device.
        </Text>

        {/* Danger Zone */}
        <SectionHeader title="DATA" />
        <View style={styles.card}>
          <TouchableOpacity style={styles.dangerRow} onPress={handleClearChat} activeOpacity={0.7}>
            <Ionicons name="trash-outline" size={20} color={Colors.destructive} />
            <Text style={styles.dangerText}>Clear Chat History</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.dangerRow} onPress={handleReset} activeOpacity={0.7}>
            <Ionicons name="refresh-outline" size={20} color={Colors.destructive} />
            <Text style={styles.dangerText}>Reset All Settings</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.versionRow}>
          <Text style={styles.versionText}>LeoX AI v1.0.0</Text>
        </View>
      </ScrollView>

      {/* Save button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.8}>
          <Text style={styles.saveBtnText}>Save Settings</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxxl,
  },
  sectionHeader: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    marginTop: Spacing.xl,
    marginBottom: Spacing.xs,
    marginHorizontal: Spacing.xl,
  },
  card: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  settingRow: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  settingLabel: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  eyeBtn: {
    padding: 4,
    marginLeft: 8,
  },
  divider: {
    height: 0.5,
    backgroundColor: Colors.border,
    marginLeft: Spacing.lg,
  },
  hint: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.sm,
    lineHeight: 18,
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  dangerText: {
    ...Typography.body,
    color: Colors.destructive,
  },
  versionRow: {
    alignItems: 'center',
    marginTop: Spacing.xxl,
  },
  versionText: {
    ...Typography.footnote,
    color: Colors.textTertiary,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.background,
    borderTopWidth: 0.5,
    borderTopColor: Colors.border,
  },
  saveBtn: {
    backgroundColor: Colors.userBubble,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  saveBtnText: {
    ...Typography.headline,
    color: Colors.white,
  },
});
