import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CATEGORY_LABELS } from '../constants/advice';
import { Colors, Radius, Spacing, Urgency } from '../constants/colors';
import { AdviceCardData } from '../constants/types';

interface Props {
  data: AdviceCardData;
}

const URGENCY_LABEL: Record<AdviceCardData['urgency'], string> = {
  info: 'Tip',
  warning: 'Let op',
  critical: 'Belangrijk',
};

export function AdviceCard({ data }: Props) {
  const accent = Urgency[data.urgency];

  return (
    <View style={[styles.card, { borderLeftColor: accent }]}>
      <View style={styles.header}>
        <Text style={styles.icon}>{data.icon}</Text>
        <View style={styles.headerText}>
          <Text style={styles.category}>{CATEGORY_LABELS[data.category]}</Text>
          <Text style={styles.timing}>{data.timing}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: accent }]}>
          <Text style={styles.badgeText}>{URGENCY_LABEL[data.urgency]}</Text>
        </View>
      </View>
      <Text style={styles.text}>{data.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  icon: {
    fontSize: 28,
    marginRight: Spacing.md,
  },
  headerText: {
    flex: 1,
  },
  category: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  timing: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius / 2,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  text: {
    fontSize: 15,
    lineHeight: 21,
    color: Colors.text,
  },
});
