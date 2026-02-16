import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import * as Haptics from 'expo-haptics';
import { spacing } from '../../../shared/theme';

interface PinInputProps {
  onComplete: (pin: string) => void;
  error?: string;
}

const PIN_LENGTH = 4;

const KEYS: readonly (string | 'delete')[] = [
  '1', '2', '3',
  '4', '5', '6',
  '7', '8', '9',
  '', '0', 'delete',
] as const;

export function PinInput({ onComplete, error }: PinInputProps) {
  const theme = useTheme();
  const [pin, setPin] = useState('');

  const handlePress = useCallback((key: string | 'delete') => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (key === 'delete') {
      setPin((prev) => prev.slice(0, -1));
      return;
    }

    if (key === '') {
      return;
    }

    setPin((prev) => {
      const next = prev + key;
      if (next.length === PIN_LENGTH) {
        setTimeout(() => {
          onComplete(next);
          setPin('');
        }, 100);
      }
      return next.length <= PIN_LENGTH ? next : prev;
    });
  }, [onComplete]);

  const dots = Array.from({ length: PIN_LENGTH }, (_, i) => (
    <View
      key={i}
      style={[
        styles.dot,
        {
          backgroundColor: i < pin.length
            ? theme.colors.primary
            : theme.colors.surfaceVariant,
          borderColor: error
            ? theme.colors.error
            : theme.colors.outline,
        },
      ]}
    />
  ));

  return (
    <View style={styles.container}>
      <View style={styles.dotsContainer}>
        {dots}
      </View>

      {error ? (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {error}
        </Text>
      ) : null}

      <View style={styles.keypad}>
        {KEYS.map((key, index) => {
          if (key === '') {
            return <View key={index} style={styles.keyButton} />;
          }

          return (
            <Pressable
              key={index}
              style={({ pressed }) => [
                styles.keyButton,
                {
                  backgroundColor: pressed
                    ? theme.colors.surfaceVariant
                    : theme.colors.surface,
                  borderRadius: 48,
                },
              ]}
              onPress={() => handlePress(key)}
              accessibilityRole="button"
              accessibilityLabel={key === 'delete' ? 'Apagar' : key}
            >
              <Text
                style={[
                  styles.keyText,
                  { color: theme.colors.onSurface },
                ]}
              >
                {key === 'delete' ? '\u232B' : key}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
  },
  errorText: {
    fontSize: 14,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 300,
    gap: spacing.md,
  },
  keyButton: {
    width: 72,
    height: 72,
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontSize: 28,
    fontWeight: '500',
  },
});
