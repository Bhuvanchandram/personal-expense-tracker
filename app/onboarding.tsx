import { useMemo, useState } from 'react';
import { ScrollView, Text, View, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import {
  Avatar,
  Button,
  Card,
  Choice,
  Copy,
  Field,
  Heading,
  Row,
  Screen,
} from '@/components/ui';
import { CURRENCIES } from '@/lib/types';
import { updateSettings } from '@/lib/db';
import { ThemeChoice, useAppTheme } from '@/theme/theme';

const avatars = [
  'person-circle',
  'person',
  'man',
  'woman',
  'happy',
  'rocket',
  'paw',
  'flower',
  'planet',
  'sparkles',
];
const themes: { value: ThemeChoice; label: string; description: string }[] = [
  {
    value: 'system',
    label: 'System',
    description: 'Follow your device setting',
  },
  { value: 'light', label: 'Light', description: 'Bright and crisp' },
  { value: 'dark', label: 'Dark', description: 'Easy on the eyes' },
];
export default function Onboarding() {
  const db = useSQLiteContext();
  const { colors, setTheme } = useAppTheme();
  const [step, setStep] = useState(0);
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [avatar, setAvatar] = useState('person-circle');
  const [currency, setCurrency] = useState('INR');
  const [theme, setThemeChoice] = useState<ThemeChoice>('system');
  const [saving, setSaving] = useState(false);
  const progress = useMemo(() => `${step + 1} of 3`, [step]);
  async function finish() {
    if (!first.trim()) {
      Alert.alert(
        'Your name is needed',
        'Please enter your first name to continue.',
      );
      setStep(0);
      return;
    }
    setSaving(true);
    try {
      await updateSettings(db, {
        first_name: first.trim(),
        last_name: last.trim(),
        profile_icon: avatar,
        currency,
        theme,
      });
      await setTheme(theme);
      router.replace('/(tabs)/home');
    } catch {
      Alert.alert(
        'Could not finish setup',
        'Please try again. Your details have not been lost.',
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <Screen style={{ paddingTop: 24 }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 34 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Row style={{ marginBottom: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 13,
                backgroundColor: colors.softPrimary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="wallet" size={21} color={colors.primary} />
            </View>
            <Text
              style={{ fontSize: 16, fontWeight: '900', color: colors.text }}
            >
              Expense Tracker
            </Text>
          </View>
          <Text
            style={{ fontSize: 12, color: colors.muted, fontWeight: '700' }}
          >
            SETUP {progress}
          </Text>
        </Row>
        <View
          style={{
            height: 5,
            borderRadius: 8,
            backgroundColor: colors.surfaceAlt,
            overflow: 'hidden',
            marginBottom: 28,
          }}
        >
          <View
            style={{
              height: 5,
              width: `${((step + 1) / 3) * 100}%`,
              backgroundColor: colors.primary,
              borderRadius: 8,
            }}
          />
        </View>
        {step === 0 && (
          <>
            <Ionicons
              name="sparkles"
              size={42}
              color={colors.primary}
              style={{ marginBottom: 12 }}
            />
            <Heading style={{ fontSize: 31 }}>
              Let&apos;s make this yours.
            </Heading>
            <Copy>
              First, tell us what to call you. Your information stays on this
              device.
            </Copy>
            <Card style={{ marginTop: 12 }}>
              <View style={{ alignItems: 'center', marginBottom: 17 }}>
                <Avatar icon={avatar} size={76} />
                <Text
                  style={{ color: colors.muted, fontSize: 12, marginTop: 8 }}
                >
                  Choose a profile icon
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                }}
              >
                {avatars.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setAvatar(item)}
                    style={{
                      padding: 5,
                      borderRadius: 20,
                      borderWidth: avatar === item ? 2 : 1,
                      borderColor:
                        avatar === item ? colors.primary : colors.border,
                      margin: 4,
                    }}
                  >
                    <Avatar icon={item} size={40} />
                  </Pressable>
                ))}
              </View>
              <View style={{ height: 12 }} />
              <Field
                label="First name *"
                value={first}
                onChangeText={setFirst}
                placeholder="What should we call you?"
                autoCapitalize="words"
              />
              <Field
                label="Last name (optional)"
                value={last}
                onChangeText={setLast}
                placeholder="Your last name"
                autoCapitalize="words"
              />
            </Card>
          </>
        )}
        {step === 1 && (
          <>
            <Ionicons
              name="wallet"
              size={42}
              color={colors.primary}
              style={{ marginBottom: 12 }}
            />
            <Heading style={{ fontSize: 31 }}>Choose your currency.</Heading>
            <Copy>
              We&apos;ll use this as the default when you record a new expense.
              You can change it later in Settings.
            </Copy>
            <Card style={{ marginTop: 12 }}>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.muted,
                  fontWeight: '700',
                  marginBottom: 12,
                }}
              >
                DEFAULT CURRENCY
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {CURRENCIES.map((item) => (
                  <Choice
                    key={item}
                    title={`${item === 'INR' ? '₹' : item === 'USD' ? '$' : item === 'EUR' ? '€' : item === 'GBP' ? '£' : item}  ${item}`}
                    selected={currency === item}
                    onPress={() => setCurrency(item)}
                  />
                ))}
              </View>
              <View
                style={{
                  backgroundColor: colors.surfaceAlt,
                  borderRadius: 16,
                  padding: 16,
                  marginTop: 12,
                }}
              >
                <Text style={{ fontSize: 12, color: colors.muted }}>
                  EXAMPLE
                </Text>
                <Text
                  style={{
                    fontSize: 28,
                    fontWeight: '900',
                    color: colors.text,
                    marginTop: 4,
                  }}
                >
                  {currency === 'INR'
                    ? '₹'
                    : currency === 'USD'
                      ? '$'
                      : currency === 'EUR'
                        ? '€'
                        : currency === 'GBP'
                          ? '£'
                          : ''}
                  1,250.00
                </Text>
              </View>
            </Card>
          </>
        )}
        {step === 2 && (
          <>
            <Ionicons
              name="color-palette"
              size={42}
              color={colors.primary}
              style={{ marginBottom: 12 }}
            />
            <Heading style={{ fontSize: 31 }}>Make it comfortable.</Heading>
            <Copy>
              Pick how Expense Tracker should look. You can switch themes any
              time in Settings.
            </Copy>
            <Card style={{ marginTop: 12 }}>
              {themes.map((item) => (
                <Pressable
                  key={item.value}
                  onPress={() => setThemeChoice(item.value)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: 14,
                    borderBottomWidth: item.value === 'dark' ? 0 : 1,
                    borderColor: colors.border,
                    gap: 12,
                  }}
                >
                  <View
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 14,
                      backgroundColor: colors.softPrimary,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons
                      name={
                        item.value === 'system'
                          ? 'phone-portrait-outline'
                          : item.value === 'light'
                            ? 'sunny-outline'
                            : 'moon-outline'
                      }
                      size={21}
                      color={colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontWeight: '800',
                        color: colors.text,
                        fontSize: 15,
                      }}
                    >
                      {item.label}
                    </Text>
                    <Text
                      style={{
                        color: colors.muted,
                        fontSize: 12,
                        marginTop: 3,
                      }}
                    >
                      {item.description}
                    </Text>
                  </View>
                  <Ionicons
                    name={
                      theme === item.value
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    color={theme === item.value ? colors.primary : colors.muted}
                    size={22}
                  />
                </Pressable>
              ))}
            </Card>
            <View
              style={{
                backgroundColor: colors.softPrimary,
                borderRadius: 18,
                padding: 16,
                marginTop: 6,
              }}
            >
              <Text style={{ color: colors.primary, fontWeight: '800' }}>
                You&apos;re all set, {first.trim() || 'friend'}!
              </Text>
              <Text
                style={{ color: colors.text, lineHeight: 21, marginTop: 5 }}
              >
                Add expenses in seconds, review your history and understand your
                spending with simple reports.
              </Text>
            </View>
          </>
        )}
        <View style={{ height: 18 }} />
        <Button
          title={step === 2 ? 'Finish setup' : 'Continue'}
          loading={saving}
          disabled={saving}
          onPress={() =>
            step === 2
              ? finish()
              : step === 0 && !first.trim()
                ? Alert.alert(
                    'Your name is needed',
                    'Please enter your first name to continue.',
                  )
                : setStep(step + 1)
          }
        />
        {step > 0 && (
          <Button title="Back" secondary onPress={() => setStep(step - 1)} />
        )}
        <Copy style={{ textAlign: 'center', marginTop: 12, fontSize: 11 }}>
          Private by design · Your expenses stay on this device
        </Copy>
      </ScrollView>
    </Screen>
  );
}
