import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { AIModel, MODEL_LABELS, MODEL_COLORS } from '@/types';

const MODELS: AIModel[] = [
  'claude-3-5-sonnet-20241022',
  'gpt-4o',
  'gemini-1.5-pro',
  'ollama',
];

interface ModelSelectorProps {
  selectedModel: AIModel;
  onSelect: (model: AIModel) => void;
}

export function ModelSelector({ selectedModel, onSelect }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);

  const handleSelect = (model: AIModel) => {
    onSelect(model);
    setOpen(false);
  };

  return (
    <>
      <TouchableOpacity style={styles.trigger} onPress={() => setOpen(true)} activeOpacity={0.7}>
        <View style={[styles.dot, { backgroundColor: MODEL_COLORS[selectedModel] }]} />
        <Text style={styles.label} numberOfLines={1}>
          {MODEL_LABELS[selectedModel]}
        </Text>
        <Ionicons name="chevron-down" size={14} color={Colors.textSecondary} />
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Select AI Model</Text>
            {MODELS.map((model) => (
              <TouchableOpacity
                key={model}
                style={[styles.option, selectedModel === model && styles.optionSelected]}
                onPress={() => handleSelect(model)}
                activeOpacity={0.7}
              >
                <View style={[styles.optionDot, { backgroundColor: MODEL_COLORS[model] }]} />
                <Text style={styles.optionLabel}>{MODEL_LABELS[model]}</Text>
                {selectedModel === model && (
                  <Ionicons name="checkmark" size={18} color={Colors.accent} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    maxWidth: 180,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    ...Typography.caption1,
    color: Colors.textPrimary,
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    width: '100%',
    gap: Spacing.xs,
  },
  sheetTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  optionSelected: {
    backgroundColor: Colors.surfaceElevated,
  },
  optionDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  optionLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
  },
});
