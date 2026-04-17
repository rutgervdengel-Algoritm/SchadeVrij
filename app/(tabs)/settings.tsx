import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORY_ICONS, CATEGORY_LABELS } from '../../constants/advice';
import { Colors, Radius, Spacing } from '../../constants/colors';
import { Category } from '../../constants/types';
import { usePreferences } from '../../hooks/usePreferences';
import { geocodePostcode } from '../../utils/geocoding';
import {
  getPostcodeDigits,
  isValidDutchPostcode,
  normalizePostcode,
} from '../../utils/postcode';
import {
  clearCache,
  getPostcode,
  setPostcode as savePostcode,
} from '../../utils/storage';

const CATEGORY_ORDER: Category[] = ['Auto', 'Woning', 'Tuin', 'Boot', 'Zonnepanelen'];

export default function Settings() {
  const router = useRouter();
  const { preferences, setPreferences, loaded } = usePreferences();
  const [postcodeValue, setPostcodeValue] = useState('');
  const [postcodeError, setPostcodeError] = useState<string | null>(null);
  const [postcodeSaving, setPostcodeSaving] = useState(false);
  const [savedHint, setSavedHint] = useState(false);

  useEffect(() => {
    (async () => {
      const current = await getPostcode();
      if (current) setPostcodeValue(current);
    })();
  }, []);

  const handleCategoryToggle = async (category: Category, enabled: boolean) => {
    await setPreferences({
      ...preferences,
      categories: { ...preferences.categories, [category]: enabled },
    });
  };

  const handleGarageToggle = async (enabled: boolean) => {
    await setPreferences({ ...preferences, hasGarage: enabled });
  };

  const handleSavePostcode = async () => {
    const normalized = normalizePostcode(postcodeValue);
    if (!isValidDutchPostcode(normalized)) {
      setPostcodeError('Voer een geldige Nederlandse postcode in (4 cijfers).');
      return;
    }
    setPostcodeError(null);
    setPostcodeSaving(true);
    try {
      await geocodePostcode(normalized);
      await savePostcode(getPostcodeDigits(normalized));
      await clearCache();
      setSavedHint(true);
      setTimeout(() => setSavedHint(false), 2000);
    } catch (err) {
      setPostcodeError(
        err instanceof Error ? err.message : 'Postcode niet gevonden, probeer opnieuw',
      );
    } finally {
      setPostcodeSaving(false);
    }
  };

  if (!loaded) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loading}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.back}>‹ Terug</Text>
        </Pressable>
        <Text style={styles.title}>Instellingen</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionTitle}>Postcode</Text>
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            value={postcodeValue}
            onChangeText={(t) => {
              setPostcodeValue(t);
              if (postcodeError) setPostcodeError(null);
            }}
            placeholder="1012"
            placeholderTextColor={Colors.textMuted}
            keyboardType="number-pad"
            maxLength={7}
          />
          {postcodeError ? (
            <Text style={styles.error}>{postcodeError}</Text>
          ) : null}
          {savedHint ? (
            <Text style={styles.success}>Postcode opgeslagen.</Text>
          ) : null}
          <Pressable
            style={({ pressed }) => [
              styles.saveButton,
              pressed && styles.buttonPressed,
              postcodeSaving && styles.buttonDisabled,
            ]}
            onPress={handleSavePostcode}
            disabled={postcodeSaving}
          >
            {postcodeSaving ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.saveButtonText}>Postcode opslaan</Text>
            )}
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Categorieën</Text>
        <View style={styles.card}>
          {CATEGORY_ORDER.map((category, idx) => (
            <View
              key={category}
              style={[
                styles.row,
                idx < CATEGORY_ORDER.length - 1 && styles.rowBorder,
              ]}
            >
              <Text style={styles.rowIcon}>{CATEGORY_ICONS[category]}</Text>
              <Text style={styles.rowLabel}>{CATEGORY_LABELS[category]}</Text>
              <Switch
                value={preferences.categories[category]}
                onValueChange={(v) => handleCategoryToggle(category, v)}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor="#FFF"
              />
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Woonsituatie</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowIcon}>🏡</Text>
            <Text style={styles.rowLabel}>Heeft u een garage?</Text>
            <Switch
              value={preferences.hasGarage}
              onValueChange={handleGarageToggle}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor="#FFF"
            />
          </View>
        </View>

        <Text style={styles.footerText}>
          SchadeVrij werkt volledig op je toestel. Geen account, geen tracking.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  back: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
    minWidth: 80,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  headerSpacer: {
    minWidth: 80,
  },
  scroll: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius,
    padding: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: Radius,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  error: {
    color: Colors.warningRed,
    fontSize: 13,
    marginTop: Spacing.sm,
  },
  success: {
    color: Colors.success,
    fontSize: 13,
    marginTop: Spacing.sm,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowIcon: {
    fontSize: 22,
    marginRight: Spacing.md,
  },
  rowLabel: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
  },
  footerText: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: Spacing.xl,
    textAlign: 'center',
    lineHeight: 18,
  },
});
