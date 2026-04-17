import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AdviceCard } from '../../components/AdviceCard';
import { EmptyState } from '../../components/EmptyState';
import { WeatherBadge } from '../../components/WeatherBadge';
import { WeatherSummary } from '../../components/WeatherSummary';
import { Colors, Spacing } from '../../constants/colors';
import { useKNMIWarnings } from '../../hooks/useKNMIWarnings';
import { usePreferences } from '../../hooks/usePreferences';
import { useWeatherData } from '../../hooks/useWeatherData';
import {
  detectConditions,
  selectAdvice,
  summarizeWeather,
  weatherCodeToIcon,
  weatherCodeToLabel,
} from '../../utils/adviceEngine';
import { formatTime } from '../../utils/format';
import { getPostcode } from '../../utils/storage';

export default function Home() {
  const router = useRouter();
  const [postcode, setPostcode] = useState<string | null | undefined>(undefined);
  const { preferences } = usePreferences();
  const { weather, location, loading, refreshing, error, fromCache, refresh } =
    useWeatherData(postcode ?? null);
  const {
    warnings,
    loading: warningsLoading,
    refresh: refreshWarnings,
  } = useKNMIWarnings(postcode ?? null);

  useEffect(() => {
    (async () => {
      const value = await getPostcode();
      if (!value) {
        router.replace('/onboarding');
        return;
      }
      setPostcode(value);
    })();
  }, [router]);

  const handleRefresh = async () => {
    await Promise.all([refresh(), refreshWarnings()]);
  };

  if (postcode === undefined || loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loading}>
          <ActivityIndicator color={Colors.primary} size="large" />
          <Text style={styles.loadingText}>Adviezen ophalen…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const highestWarning = warnings.find((w) => w.level === 'red')
    ?? warnings.find((w) => w.level === 'orange')
    ?? warnings[0];

  const summary = weather ? summarizeWeather(weather) : null;
  const conditions = weather ? detectConditions(weather, warnings) : null;
  const advice = conditions ? selectAdvice(conditions, preferences) : [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing || warningsLoading}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Vandaag in</Text>
          <Text style={styles.city}>
            {location?.name ?? `Postcode ${postcode}`}
          </Text>
        </View>

        {fromCache && weather ? (
          <View style={styles.cacheBanner}>
            <Text style={styles.cacheText}>
              Laatst bijgewerkt: {formatTime(weather.fetchedAt)}
            </Text>
          </View>
        ) : null}

        {error && !weather ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {highestWarning ? (
          <WeatherBadge
            level={highestWarning.level}
            title={highestWarning.title}
            description={highestWarning.description}
          />
        ) : null}

        {weather && summary ? (
          <WeatherSummary
            icon={weatherCodeToIcon(summary.weathercode)}
            label={weatherCodeToLabel(summary.weathercode)}
            temperature={summary.temperature}
            windspeed={summary.windspeed}
            city={location?.name ?? `Postcode ${postcode}`}
          />
        ) : null}

        <Text style={styles.sectionTitle}>Adviezen</Text>

        {advice.length === 0 ? (
          <EmptyState />
        ) : (
          advice.map((card) => <AdviceCard key={card.id} data={card} />)
        )}

        <View style={styles.footer}>
          <Pressable
            onPress={() => router.push('/(tabs)/settings')}
            hitSlop={10}
          >
            <Text style={styles.settingsLink}>Instellingen</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.md,
    color: Colors.textSecondary,
    fontSize: 14,
  },
  header: {
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  greeting: {
    fontSize: 14,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '600',
  },
  city: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.primary,
    marginTop: 4,
  },
  cacheBanner: {
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  cacheText: {
    fontSize: 13,
    color: '#92400E',
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    color: Colors.warningRed,
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  footer: {
    marginTop: Spacing.xl,
    alignItems: 'flex-end',
  },
  settingsLink: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
});
