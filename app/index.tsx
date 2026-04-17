import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Colors } from '../constants/colors';
import { getPostcode } from '../utils/storage';

export default function Index() {
  const [postcode, setPostcode] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    (async () => {
      const value = await getPostcode();
      setPostcode(value);
    })();
  }, []);

  if (postcode === undefined) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  if (!postcode) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
