import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/theme';
import { Message, MODEL_LABELS } from '@/types';
import { AIAvatar } from '@/components/ui/AIAvatar';
import { AudioMessage } from './AudioMessage';
import { MediaMessage } from './MediaMessage';

interface MessageBubbleProps {
  message: Message;
  aiName?: string;
  showAvatar?: boolean;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessageBubble({ message, aiName = 'LeoX', showAvatar = true }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAI]}>
      {!isUser && showAvatar && (
        <View style={styles.avatarWrapper}>
          <AIAvatar size={28} name={aiName} />
        </View>
      )}

      <View style={[styles.bubbleGroup, isUser ? styles.bubbleGroupUser : styles.bubbleGroupAI]}>
        {/* Media content */}
        {message.media && message.media.type !== 'audio' && (
          <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAI, styles.mediaBubble]}>
            <MediaMessage media={message.media} isUser={isUser} />
            {message.content ? (
              <Text style={[styles.text, isUser ? styles.textUser : styles.textAI]}>
                {message.content}
              </Text>
            ) : null}
          </View>
        )}

        {/* Audio content */}
        {message.media && message.media.type === 'audio' && (
          <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAI]}>
            <AudioMessage
              uri={message.media.uri}
              duration={message.media.duration}
              isUser={isUser}
            />
            {message.content ? (
              <Text style={[styles.text, isUser ? styles.textUser : styles.textAI, { marginTop: 4 }]}>
                {message.content}
              </Text>
            ) : null}
          </View>
        )}

        {/* Text-only content */}
        {!message.media && message.content ? (
          <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAI]}>
            <Text style={[styles.text, isUser ? styles.textUser : styles.textAI]}>
              {message.content}
            </Text>
          </View>
        ) : null}

        {/* Timestamp + model */}
        <View style={[styles.meta, isUser ? styles.metaUser : styles.metaAI]}>
          {!isUser && message.model && (
            <Text style={styles.modelLabel}>{MODEL_LABELS[message.model]}</Text>
          )}
          <Text style={styles.time}>{formatTime(new Date(message.timestamp))}</Text>
        </View>
      </View>

      {!isUser && showAvatar && <View style={styles.avatarSpacer} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginVertical: 3,
    paddingHorizontal: Spacing.md,
    gap: 8,
  },
  rowUser: {
    justifyContent: 'flex-end',
  },
  rowAI: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
  },
  avatarWrapper: {
    marginBottom: 16,
  },
  avatarSpacer: {
    width: 28,
  },
  bubbleGroup: {
    maxWidth: '75%',
    gap: 3,
  },
  bubbleGroupUser: {
    alignItems: 'flex-end',
  },
  bubbleGroupAI: {
    alignItems: 'flex-start',
  },
  bubble: {
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  bubbleUser: {
    backgroundColor: Colors.userBubble,
    borderBottomRightRadius: 4,
  },
  bubbleAI: {
    backgroundColor: Colors.aiBubble,
    borderBottomLeftRadius: 4,
  },
  mediaBubble: {
    padding: 0,
    overflow: 'hidden',
  },
  text: {
    ...Typography.body,
    lineHeight: 22,
  },
  textUser: {
    color: Colors.white,
  },
  textAI: {
    color: Colors.textPrimary,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 4,
  },
  metaUser: {
    justifyContent: 'flex-end',
  },
  metaAI: {
    justifyContent: 'flex-start',
  },
  modelLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
  },
  time: {
    ...Typography.caption2,
    color: Colors.textTertiary,
  },
});
