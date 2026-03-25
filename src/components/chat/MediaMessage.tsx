import React from 'react';
import { View, Image, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Typography } from '@/constants/theme';
import { MediaContent } from '@/types';

interface MediaMessageProps {
  media: MediaContent;
  isUser?: boolean;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function MediaMessage({ media, isUser = false }: MediaMessageProps) {
  const imageUri = media.type === 'video' && media.thumbnail ? media.thumbnail : media.uri;

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: imageUri }}
        style={styles.image}
        resizeMode="cover"
      />
      {media.type === 'video' && (
        <View style={styles.videoOverlay}>
          <View style={styles.playCircle}>
            <Ionicons name="play" size={24} color={Colors.white} />
          </View>
          {media.duration !== undefined && (
            <View style={styles.durationBadge}>
              <Text style={styles.durationText}>{formatDuration(media.duration)}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    maxWidth: 240,
    maxHeight: 240,
  },
  image: {
    width: 220,
    height: 200,
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  playCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  durationText: {
    ...Typography.caption2,
    color: Colors.white,
  },
});
