import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing } from '../constants/colors';

interface Props {
  icon: string;
  label: string;
  temperature: number;
  windspeed: number;
  city: string;
}

export function WeatherSummary({
  icon,
  label,
  temperature,
  windspeed,
  city,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.icon}>{icon}</Text>
        <View style={styles.details}>
          <Text style={styles.city}>{city}</Text>
          <Text style={styles.label}>{label}</Text>
        </View>
        <View style={styles.stats}>
          <Text style={styles.temp}>{Math.round(temperature)}°</Text>
          <Text style={styles.wind}>{Math.round(windspeed)} km/u</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 48,
    marginRight: Spacing.md,
  },
  details: {
    flex: 1,
  },
  city: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  label: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  stats: {
    alignItems: 'flex-end',
  },
  temp: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
  },
  wind: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
