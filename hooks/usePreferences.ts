import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_PREFERENCES, UserPreferences } from '../constants/types';
import { getPreferences, setPreferences as saveprefs } from '../utils/storage';

export function usePreferences() {
  const [preferences, setPreferencesState] =
    useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const prefs = await getPreferences();
      if (active) {
        setPreferencesState(prefs);
        setLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const update = useCallback(async (next: UserPreferences) => {
    setPreferencesState(next);
    await saveprefs(next);
  }, []);

  return { preferences, setPreferences: update, loaded };
}
