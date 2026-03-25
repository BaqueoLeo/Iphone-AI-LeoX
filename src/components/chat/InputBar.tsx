import React, { useState, useCallback } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';
import { MediaContent } from '@/types';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { useMediaPicker } from '@/hooks/useMediaPicker';

interface InputBarProps {
  onSend: (text: string, media?: MediaContent) => void;
  disabled?: boolean;
  onStop?: () => void;
  isThinking?: boolean;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function InputBar({ onSend, disabled = false, onStop, isThinking = false }: InputBarProps) {
  const [text, setText] = useState('');
  const [pendingMedia, setPendingMedia] = useState<MediaContent | null>(null);
  const { state: recordState, duration, startRecording, stopRecording, cancelRecording } =
    useAudioRecorder();
  const { pickFromGallery, pickFromCamera } = useMediaPicker();

  const isRecording = recordState === 'recording';
  const hasContent = text.trim().length > 0 || pendingMedia !== null;

  const handleSend = useCallback(() => {
    if (!hasContent || disabled) return;
    onSend(text.trim(), pendingMedia || undefined);
    setText('');
    setPendingMedia(null);
  }, [hasContent, disabled, onSend, text, pendingMedia]);

  const handleMicPress = useCallback(async () => {
    if (isRecording) {
      const uri = await stopRecording();
      if (uri) {
        onSend('', { type: 'audio', uri, duration });
      }
    } else {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        await startRecording();
      } catch (err) {
        Alert.alert('Permission Error', 'Microphone access is required to record audio.');
      }
    }
  }, [isRecording, stopRecording, startRecording, onSend, duration]);

  const handleCameraPress = useCallback(() => {
    Alert.alert('Add Media', 'Choose source', [
      {
        text: 'Camera',
        onPress: async () => {
          Alert.alert('Camera', 'Choose type', [
            {
              text: 'Photo',
              onPress: async () => {
                const media = await pickFromCamera('image');
                if (media) setPendingMedia(media);
              },
            },
            {
              text: 'Video',
              onPress: async () => {
                const media = await pickFromCamera('video');
                if (media) setPendingMedia(media);
              },
            },
            { text: 'Cancel', style: 'cancel' },
          ]);
        },
      },
      {
        text: 'Photo Library',
        onPress: async () => {
          const media = await pickFromGallery('both');
          if (media) setPendingMedia(media);
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, [pickFromCamera, pickFromGallery]);

  if (isRecording) {
    return (
      <View style={styles.recordingBar}>
        <TouchableOpacity onPress={cancelRecording} style={styles.cancelBtn}>
          <Ionicons name="trash-outline" size={22} color={Colors.destructive} />
        </TouchableOpacity>
        <View style={styles.recordingInfo}>
          <View style={styles.recordingDot} />
          <Text style={styles.recordingTime}>{formatDuration(duration)}</Text>
          <Text style={styles.recordingLabel}>Recording...</Text>
        </View>
        <TouchableOpacity onPress={handleMicPress} style={styles.sendBtn} activeOpacity={0.8}>
          <Ionicons name="send" size={18} color={Colors.white} />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Pending media preview */}
      {pendingMedia && (
        <View style={styles.mediaPreviewRow}>
          <View style={styles.mediaPreview}>
            <Ionicons
              name={pendingMedia.type === 'video' ? 'videocam' : 'image'}
              size={16}
              color={Colors.textSecondary}
            />
            <Text style={styles.mediaPreviewText} numberOfLines={1}>
              {pendingMedia.type === 'video' ? 'Video' : 'Image'} attached
            </Text>
            <TouchableOpacity onPress={() => setPendingMedia(null)}>
              <Ionicons name="close-circle" size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.inputRow}>
        {/* Camera button */}
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={handleCameraPress}
          disabled={disabled}
          activeOpacity={0.7}
        >
          <Ionicons
            name="camera-outline"
            size={24}
            color={disabled ? Colors.textTertiary : Colors.textSecondary}
          />
        </TouchableOpacity>

        {/* Text input */}
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder={`Message ${isThinking ? '(LeoX is thinking...)' : 'LeoX'}`}
          placeholderTextColor={Colors.placeholder}
          multiline
          maxLength={4000}
          returnKeyType="default"
          editable={!disabled}
          onSubmitEditing={handleSend}
        />

        {/* Send / Mic / Stop button */}
        {isThinking ? (
          <TouchableOpacity style={[styles.sendBtn, styles.stopBtn]} onPress={onStop} activeOpacity={0.8}>
            <Ionicons name="stop" size={16} color={Colors.white} />
          </TouchableOpacity>
        ) : hasContent ? (
          <TouchableOpacity
            style={styles.sendBtn}
            onPress={handleSend}
            disabled={disabled}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-up" size={18} color={Colors.white} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={handleMicPress}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <Ionicons
              name="mic-outline"
              size={24}
              color={disabled ? Colors.textTertiary : Colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
    borderTopWidth: 0.5,
    borderTopColor: Colors.border,
    paddingBottom: Platform.OS === 'ios' ? 0 : Spacing.sm,
  },
  mediaPreviewRow: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  mediaPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  mediaPreviewText: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    flex: 1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    backgroundColor: Colors.inputBackground,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    maxHeight: 120,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.userBubble,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopBtn: {
    backgroundColor: Colors.destructive,
  },
  recordingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
    backgroundColor: Colors.background,
    borderTopWidth: 0.5,
    borderTopColor: Colors.border,
  },
  cancelBtn: {
    padding: Spacing.xs,
  },
  recordingInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.destructive,
  },
  recordingTime: {
    ...Typography.subheadline,
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  recordingLabel: {
    ...Typography.subheadline,
    color: Colors.textSecondary,
  },
});
