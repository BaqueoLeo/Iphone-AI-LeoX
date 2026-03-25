import React, { useRef, useEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Message } from '@/types';
import { MessageBubble } from './MessageBubble';
import { ThinkingIndicator } from '@/components/ui/ThinkingIndicator';

interface MessageListProps {
  messages: Message[];
  isThinking: boolean;
  aiName?: string;
}

export function MessageList({ messages, isThinking, aiName = 'LeoX' }: MessageListProps) {
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 0 || isThinking) {
      setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length, isThinking]);

  const renderItem = ({ item, index }: { item: Message; index: number }) => {
    const prev = messages[index - 1];
    const showAvatar =
      item.role === 'assistant' &&
      (!prev || prev.role !== 'assistant');

    return (
      <MessageBubble
        message={item}
        aiName={aiName}
        showAvatar={showAvatar}
      />
    );
  };

  return (
    <FlatList
      ref={listRef}
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      ListFooterComponent={
        isThinking ? (
          <View style={styles.thinking}>
            <ThinkingIndicator aiName={aiName} />
          </View>
        ) : null
      }
      onContentSizeChange={() => {
        listRef.current?.scrollToEnd({ animated: true });
      }}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 12,
    paddingBottom: 8,
  },
  thinking: {
    marginTop: 4,
    marginBottom: 4,
  },
});
