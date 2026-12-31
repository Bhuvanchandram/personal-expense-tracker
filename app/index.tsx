import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { getSettings } from '@/lib/db';
import { useAppTheme } from '@/theme/theme';
export default function Index() {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    getSettings(db)
      .then((settings) => {
        if (!active) return;
        router.replace(
          settings?.first_name?.trim() ? '/(tabs)/home' : '/onboarding',
        );
        setReady(true);
      })
      .catch(() => {
        if (active) {
          router.replace('/onboarding');
          setReady(true);
        }
      });
    return () => {
      active = false;
    };
  }, [db]);
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background,
      }}
    >
      {!ready && <ActivityIndicator size="large" color={colors.primary} />}
    </View>
  );
}
