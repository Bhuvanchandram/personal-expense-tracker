import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { migrate } from '@/database/schema';
import { ThemeProvider, useAppTheme } from '@/theme/theme';
import { Button } from '@/components/ui';

function BiometricGate({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(false);
  const [promptKey, setPromptKey] = useState(1);
  const busy = useRef(false);
  const readLock = useCallback(async () => {
    const row = await db.getFirstAsync<{ app_lock: number }>(
      'SELECT app_lock FROM settings WHERE id=1',
    );
    const on = Boolean(row?.app_lock);
    setEnabled(on);
    setLocked(on);
    setReady(true);
  }, [db]);
  const unlock = useCallback(async () => {
    if (busy.current || !enabled) return;
    busy.current = true;
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock your expenses',
        cancelLabel: 'Not now',
        fallbackLabel: 'Use device screen lock',
      });
      if (result.success) setLocked(false);
    } catch {
    } finally {
      busy.current = false;
    }
  }, [enabled]);
  useEffect(() => {
    readLock().catch(() => setReady(true));
  }, [readLock]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        if (enabled) setLocked(true);
      } else if (state === 'active') {
        readLock()
          .then(() => setPromptKey((v) => v + 1))
          .catch(() => {});
      }
    });
    return () => sub.remove();
  }, [enabled, readLock]);
  useEffect(() => {
    if (ready && enabled && locked && promptKey > 0) unlock();
  }, [ready, enabled, locked, promptKey, unlock]);
  if (!ready) return null;
  return (
    <>
      {children}
      {locked && enabled && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999,
            backgroundColor: colors.background,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 30,
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
          }}
        >
          <View
            style={{
              width: 86,
              height: 86,
              borderRadius: 28,
              backgroundColor: colors.softPrimary,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 20,
            }}
          >
            <Ionicons name="finger-print" size={48} color={colors.primary} />
          </View>
          <Text style={{ fontSize: 25, fontWeight: '900', color: colors.text }}>
            Welcome back
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: colors.muted,
              textAlign: 'center',
              marginTop: 8,
              marginBottom: 24,
            }}
          >
            Unlock to see your expenses.
          </Text>
          <Button title="Unlock with biometrics" onPress={unlock} />
          <Pressable
            onPress={() => setPromptKey((v) => v + 1)}
            style={{ padding: 12 }}
          >
            <Text style={{ color: colors.primary, fontWeight: '800' }}>
              Try again
            </Text>
          </Pressable>
        </View>
      )}
    </>
  );
}
function AppStack() {
  const { isDark, colors } = useAppTheme();
  return (
    <>
      <StatusBar
        style={isDark ? 'light' : 'dark'}
        backgroundColor={colors.background}
      />
      <BiometricGate>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="expense/add"
            options={{ headerShown: false, presentation: 'modal' }}
          />
          <Stack.Screen name="settings" options={{ headerShown: false }} />
          <Stack.Screen name="split" options={{ headerShown: false }} />
          <Stack.Screen name="cloud-sync" options={{ headerShown: false }} />
          <Stack.Screen
            name="reports/categories"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="reports/payments"
            options={{ headerShown: false }}
          />
        </Stack>
      </BiometricGate>
    </>
  );
}
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName="expenses-v1.db" onInit={migrate}>
        <ThemeProvider>
          <AppStack />
        </ThemeProvider>
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}
