import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '@/constants/theme';

interface AudioMessageProps {
  uri: string;
  duration?: number;
  isUser?: boolean;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function AudioMessage({ uri, duration = 0, isUser = false }: AudioMessageProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [soundObj, setSoundObj] = useState<Audio.Sound | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const togglePlay = useCallback(async () => {
    if (isPlaying && soundObj) {
      await soundObj.pauseAsync();
      setIsPlaying(false);
      return;
    }

    if (soundObj) {
      await soundObj.playAsync();
      setIsPlaying(true);
      return;
    }

    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true },
        (status) => {
          if (!status.isLoaded) return;
          if (status.positionMillis !== undefined) {
            setElapsed(Math.round(status.positionMillis / 1000));
          }
          if (status.didJustFinish) {
            setIsPlaying(false);
            setElapsed(0);
            sound.unloadAsync();
            setSoundObj(null);
          }
        }
      );
      setSoundObj(sound);
      setIsPlaying(true);
    } catch (err) {
      console.error('Audio playback error:', err);
    }
  }, [uri, isPlaying, soundObj]);

  const textColor = isUser ? Colors.white : Colors.textPrimary;
  const iconColor = isUser ? Colors.white : Colors.textSecondary;
  const barColor = isUser ? 'rgba(255,255,255,0.6)' : Colors.border;
  const activeBarColor = isUser ? Colors.white : Colors.userBubble;
  const totalDur = duration || 30;
  const progress = elapsed / totalDur;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={togglePlay} style={styles.playBtn} activeOpacity={0.7}>
        <Ionicons
          name={isPlaying ? 'pause' : 'play'}
          size={20}
          color={iconColor}
        />
      </TouchableOpacity>

      {/* Waveform bars */}
      <View style={styles.waveform}>
        {Array.from({ length: 24 }).map((_, i) => {
          const height = 6 + Math.sin(i * 0.8 + 1) * 6 + Math.cos(i * 1.3) * 4;
          const isActive = i / 24 <= progress;
          return (
            <View
              key={i}
              style={[
                styles.bar,
                {
                  height: Math.max(4, height),
                  backgroundColor: isActive ? activeBarColor : barColor,
                },
              ]}
            />
          );
        })}
      </View>

      <Text style={[styles.time, { color: textColor }]}>
        {isPlaying ? formatDuration(elapsed) : formatDuration(totalDur)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 160,
  },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  waveform: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 28,
  },
  bar: {
    width: 3,
    borderRadius: 2,
  },
  time: {
    ...Typography.caption1,
    minWidth: 36,
    textAlign: 'right',
  },
});
