import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing } from '../constants/colors';
import { WarningLevel } from '../constants/types';

interface Props {
  level: WarningLevel;
  title: string;
  description?: string;
}

const LEVEL_COLORS: Record<WarningLevel, string> = {
  yellow: Colors.warningYellow,
  orange: Colors.warningOrange,
  red: Colors.warningRed,
};

const LEVEL_LABELS: Record<WarningLevel, string> = {
  yellow: 'Code geel',
  orange: 'Code oranje',
  red: 'Code rood',
};

export function WeatherBadge({ level, title, description }: Props) {
  const color = LEVEL_COLORS[level];
  return (
    <View style={[styles.wrapper, { backgroundColor: color }]}>
      <View style={styles.header}>
        <Text style={styles.levelText}>{LEVEL_LABELS[level]}</Text>
        <Text style={styles.icon}>⚠️</Text>
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>
      {description ? (
        <Text style={styles.description} numberOfLines={3}>
          {description}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: Radius,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  levelText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  icon: {
    fontSize: 20,
  },
  title: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    color: '#FFF',
    opacity: 0.9,
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
});
