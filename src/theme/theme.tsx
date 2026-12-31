import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { getSettings, updateSettings } from '@/lib/db';

export type ThemeChoice = 'system' | 'light' | 'dark';
export const lightColors = {
  background: '#F4F6FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF1F8',
  text: '#172033',
  muted: '#697386',
  primary: '#5546E8',
  primaryDark: '#3D31C5',
  accent: '#13B8A6',
  border: '#E3E7F0',
  danger: '#D6455D',
  hero: '#352B93',
  heroText: '#FFFFFF',
  softPrimary: '#EAE8FF',
  success: '#14866D',
  shadow: '#172033',
};
export const darkColors = {
  background: '#10121B',
  surface: '#191D2A',
  surfaceAlt: '#242A3A',
  text: '#F3F5FC',
  muted: '#A4ADC1',
  primary: '#A69BFF',
  primaryDark: '#887BFA',
  accent: '#4BD6C2',
  border: '#30384B',
  danger: '#FF7187',
  hero: '#28215F',
  heroText: '#FFFFFF',
  softPrimary: '#302B59',
  success: '#5BD6B2',
  shadow: '#000000',
};
export type AppColors = typeof lightColors;
type ThemeContextValue = {
  choice: ThemeChoice;
  isDark: boolean;
  colors: AppColors;
  setTheme: (choice: ThemeChoice) => Promise<void>;
  refreshSettings: () => Promise<void>;
};
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const systemScheme = useColorScheme();
  const [choice, setChoice] = useState<ThemeChoice>('system');
  const [loaded, setLoaded] = useState(false);
  const refreshSettings = useCallback(async () => {
    const settings = await getSettings(db);
    const next = settings?.theme;
    if (next === 'light' || next === 'dark' || next === 'system')
      setChoice(next);
    setLoaded(true);
  }, [db]);
  useEffect(() => {
    refreshSettings().catch(() => setLoaded(true));
  }, [refreshSettings]);
  const setTheme = useCallback(
    async (next: ThemeChoice) => {
      await updateSettings(db, { theme: next });
      setChoice(next);
    },
    [db],
  );
  const isDark =
    choice === 'dark' || (choice === 'system' && systemScheme === 'dark');
  const colors = useMemo(() => (isDark ? darkColors : lightColors), [isDark]);
  const value = useMemo(
    () => ({ choice, isDark, colors, setTheme, refreshSettings }),
    [choice, isDark, colors, setTheme, refreshSettings],
  );
  if (!loaded) return null;
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
export function useAppTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useAppTheme must be used inside ThemeProvider');
  return value;
}
