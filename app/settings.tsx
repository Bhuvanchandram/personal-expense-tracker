import { useCallback, useState } from 'react';
import { ScrollView, Text, View, Alert, Pressable } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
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
  SectionTitle,
  PaymentMark,
} from '@/components/ui';
import {
  getSettings,
  updateSettings,
  listCategories,
  addCategory,
  renameCategory,
  deleteCategory,
  listPayments,
  addPayment,
  removePayment,
  listExpenses,
  listQuickAdd,
  saveQuickAdd,
  deleteQuickAdd,
} from '@/lib/db';
import { expensesToCsv } from '@/lib/csv';
import { CURRENCIES, PAYMENT_TYPES } from '@/lib/types';
import { ThemeChoice, useAppTheme } from '@/theme/theme';

const avatarOptions = [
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
  'sunny',
  'leaf',
  'star',
  'moon',
  'heart',
  'game',
  'alien',
];
const themeOptions: {
  value: ThemeChoice;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { value: 'light', label: 'Light', icon: 'sunny-outline' },
  { value: 'dark', label: 'Dark', icon: 'moon-outline' },
];
export default function Settings() {
  const db = useSQLiteContext();
  const { colors, choice, setTheme, refreshSettings } = useAppTheme();
  const [settings, setSettings] = useState<any>({});
  const [categories, setCategories] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [quickAdds, setQuickAdds] = useState<any[]>([]);
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [avatar, setAvatar] = useState('person-circle');
  const [newCategory, setNewCategory] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editingName, setEditingName] = useState('');
  const [paymentName, setPaymentName] = useState('');
  const [paymentType, setPaymentType] = useState('upi');
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const [quickCategory, setQuickCategory] = useState('');
  const load = useCallback(async () => {
    const [profile, catRows, paymentRows, quickRows] = await Promise.all([
      getSettings(db),
      listCategories(db),
      listPayments(db),
      listQuickAdd(db),
    ]);
    setSettings(profile ?? {});
    setBiometricEnabled(Boolean(profile?.app_lock));
    setFirst(profile?.first_name ?? '');
    setLast(profile?.last_name ?? '');
    setAvatar(profile?.profile_icon ?? 'person-circle');
    setCategories(catRows);
    setPayments(paymentRows);
    setQuickAdds(quickRows);
    if (!quickCategory && catRows[0]) setQuickCategory(catRows[0].id);
  }, [db, quickCategory]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  async function saveProfile() {
    if (!first.trim()) {
      Alert.alert('First name required', 'Please enter your first name.');
      return;
    }
    await updateSettings(db, {
      first_name: first.trim(),
      last_name: last.trim(),
      profile_icon: avatar,
    });
    await refreshSettings();
    await load();
    Alert.alert('Saved', 'Your profile has been updated.');
  }
  async function exportCsv() {
    try {
      const rows = await listExpenses(db);
      const csv = expensesToCsv(rows);
      const path = `${FileSystem.cacheDirectory ?? ''}expenses-export.csv`;
      await FileSystem.writeAsStringAsync(path, csv, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      if (await Sharing.isAvailableAsync())
        await Sharing.shareAsync(path, {
          mimeType: 'text/csv',
          dialogTitle: 'Export expenses',
        });
      else
        Alert.alert(
          'Export ready',
          'Your expense file has been saved in the app storage.',
        );
    } catch {
      Alert.alert('Could not export expenses', 'Please try again in a moment.');
    }
  }
  async function createCategory() {
    try {
      await addCategory(db, newCategory);
      setNewCategory('');
      await load();
    } catch {
      Alert.alert(
        'Could not add category',
        'Please choose a different category name and try again.',
      );
    }
  }
  async function removeCategory(item: any) {
    const replacement = categories.find((category) => category.id !== item.id);
    if (!replacement) {
      Alert.alert(
        'Keep at least one category',
        'Add another category before removing this one.',
      );
      return;
    }
    Alert.alert(
      'Reassign and delete?',
      `Expenses in ${item.name} will be moved to ${replacement.name}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: async () => {
            await deleteCategory(db, item.id, replacement.id);
            await load();
          },
        },
      ],
    );
  }
  async function createPayment() {
    if (!paymentName.trim()) {
      Alert.alert(
        'Enter a name',
        'Add a display name for this payment method.',
      );
      return;
    }
    try {
      await addPayment(db, { type: paymentType, name: paymentName.trim() });
      setPaymentName('');
      await load();
    } catch {
      Alert.alert(
        'Could not add payment option',
        'Please check the name and try again.',
      );
    }
  }
  async function toggleBiometric() {
    if (biometricEnabled) {
      await updateSettings(db, { app_lock: 0 });
      setBiometricEnabled(false);
      await load();
      Alert.alert(
        'Biometric lock turned off',
        'Your app will open without an extra unlock step.',
      );
      return;
    }
    const hardware = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!hardware || !enrolled) {
      Alert.alert(
        'Set up phone security first',
        'Add a fingerprint or face unlock in your phone settings, then try again.',
      );
      return;
    }
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Confirm fingerprint lock',
      cancelLabel: 'Cancel',
      fallbackLabel: 'Use device screen lock',
    });
    if (result.success) {
      await updateSettings(db, { app_lock: 1 });
      setBiometricEnabled(true);
      await load();
      Alert.alert(
        'Biometric lock is on',
        'We will ask you to unlock when you reopen the app.',
      );
    }
  }
  async function createQuickAdd() {
    const amount = Math.round(Number(quickAmount) * 100);
    if (
      !quickName.trim() ||
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      !quickCategory
    ) {
      Alert.alert(
        'Missing details',
        'Enter a shortcut name, valid amount and category.',
      );
      return;
    }
    await saveQuickAdd(db, {
      name: quickName.trim(),
      amount,
      currency: settings.currency ?? 'INR',
      categoryId: quickCategory,
    });
    setQuickName('');
    setQuickAmount('');
    await load();
  }
  return (
    <Screen style={{ paddingTop: 12 }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 34 }}
      >
        <Row style={{ marginBottom: 17 }}>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 12,
                color: colors.primary,
                fontWeight: '900',
                letterSpacing: 1,
              }}
            >
              PERSONALISE
            </Text>
            <Heading style={{ fontSize: 29, marginTop: 3 }}>Settings</Heading>
            <Copy style={{ marginBottom: 0 }}>
              Make your tracker work the way you do.
            </Copy>
          </View>
          <Pressable
            onPress={() => router.back()}
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="close" size={21} color={colors.text} />
          </Pressable>
        </Row>
        <Card style={{ padding: 17 }}>
          <Row style={{ justifyContent: 'flex-start', marginBottom: 15 }}>
            <Avatar icon={avatar} size={58} />
            <View style={{ flex: 1 }}>
              <Text
                style={{ fontSize: 17, fontWeight: '900', color: colors.text }}
              >
                {first || 'Your profile'}
              </Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 3 }}>
                Personal details · Stored on this device
              </Text>
            </View>
          </Row>
          <Field
            label="First name"
            value={first}
            onChangeText={setFirst}
            placeholder="First name"
            autoCapitalize="words"
          />
          <Field
            label="Last name (optional)"
            value={last}
            onChangeText={setLast}
            placeholder="Last name"
            autoCapitalize="words"
          />
          <Text
            style={{
              fontSize: 12,
              fontWeight: '800',
              color: colors.text,
              marginBottom: 9,
            }}
          >
            Profile icon
          </Text>
          <View
            style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 9 }}
          >
            {avatarOptions.map((item) => (
              <Pressable
                key={item}
                onPress={() => setAvatar(item)}
                style={{
                  padding: 3,
                  borderRadius: 25,
                  borderWidth: avatar === item ? 2 : 1,
                  borderColor: avatar === item ? colors.primary : colors.border,
                  marginRight: 7,
                  marginBottom: 7,
                }}
              >
                <Avatar icon={item} size={34} />
              </Pressable>
            ))}
          </View>
          <Button title="Save profile" onPress={saveProfile} />
        </Card>
        <SectionTitle>Appearance</SectionTitle>
        <Card style={{ padding: 16 }}>
          <Text
            style={{ fontWeight: '800', color: colors.text, marginBottom: 4 }}
          >
            Choose your theme
          </Text>
          <Copy>System follows your device. Light and Dark stay fixed.</Copy>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {themeOptions.map((item) => (
              <Pressable
                key={item.value}
                onPress={() => setTheme(item.value)}
                style={{
                  flex: 1,
                  minWidth: 88,
                  alignItems: 'center',
                  paddingVertical: 14,
                  borderRadius: 16,
                  marginRight: 6,
                  backgroundColor:
                    choice === item.value
                      ? colors.softPrimary
                      : colors.surfaceAlt,
                  borderWidth: choice === item.value ? 1.5 : 1,
                  borderColor:
                    choice === item.value ? colors.primary : colors.border,
                }}
              >
                <Ionicons
                  name={item.icon}
                  size={21}
                  color={choice === item.value ? colors.primary : colors.muted}
                />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '800',
                    color: choice === item.value ? colors.primary : colors.text,
                    marginTop: 6,
                  }}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>
        <SectionTitle>Preferences</SectionTitle>
        <Card style={{ padding: 16 }}>
          <Text
            style={{ fontWeight: '800', color: colors.text, marginBottom: 5 }}
          >
            Default currency
          </Text>
          <Copy>
            Changing this affects new expenses and display preferences. It does
            not convert historical amounts.
          </Copy>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {CURRENCIES.map((item) => (
              <Choice
                key={item}
                title={item}
                selected={settings.currency === item}
                onPress={async () => {
                  await updateSettings(db, { currency: item });
                  await load();
                }}
              />
            ))}
          </View>
        </Card>
        <SectionTitle>Expense categories</SectionTitle>
        <Card style={{ padding: 16 }}>
          {categories.map((item) => (
            <View
              key={item.id}
              style={{
                paddingVertical: 9,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              {editingId === item.id ? (
                <>
                  <Field
                    label="Category name"
                    value={editingName}
                    onChangeText={setEditingName}
                  />
                  <Row>
                    <Pressable
                      onPress={async () => {
                        try {
                          await renameCategory(db, item.id, editingName);
                          setEditingId('');
                          await load();
                        } catch {
                          Alert.alert(
                            'Could not rename category',
                            'Please try a different name.',
                          );
                        }
                      }}
                    >
                      <Text
                        style={{ fontWeight: '800', color: colors.primary }}
                      >
                        Save
                      </Text>
                    </Pressable>
                    <Pressable onPress={() => setEditingId('')}>
                      <Text style={{ fontWeight: '800', color: colors.muted }}>
                        Cancel
                      </Text>
                    </Pressable>
                  </Row>
                </>
              ) : (
                <Row>
                  <Text
                    style={{ fontWeight: '700', color: colors.text, flex: 1 }}
                  >
                    {item.name}
                  </Text>
                  <Pressable
                    onPress={() => {
                      setEditingId(item.id);
                      setEditingName(item.name);
                    }}
                    style={{ padding: 7 }}
                  >
                    <Ionicons
                      name="create-outline"
                      size={18}
                      color={colors.primary}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() => removeCategory(item)}
                    style={{ padding: 7 }}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={colors.danger}
                    />
                  </Pressable>
                </Row>
              )}
            </View>
          ))}
          <View style={{ marginTop: 15 }}>
            <Field
              label="New category"
              value={newCategory}
              onChangeText={setNewCategory}
              placeholder="e.g. Coffee"
            />
            <Button title="Add category" onPress={createCategory} />
          </View>
        </Card>
        <SectionTitle>Payment methods</SectionTitle>
        <Card style={{ padding: 16 }}>
          {[
            { type: 'upi', label: 'UPI' },
            { type: 'cash', label: 'Cash' },
            { type: 'debit_card', label: 'Debit Card' },
            { type: 'credit_card', label: 'Credit Card' },
            { type: 'other', label: 'Other methods' },
          ].map((group) => {
            const items = payments.filter((item) => item.type === group.type);
            if (!items.length) return null;
            return (
              <View key={group.type} style={{ marginBottom: 10 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '900',
                    color: colors.muted,
                    marginTop: 8,
                    marginBottom: 4,
                  }}
                >
                  {group.label.toUpperCase()}
                </Text>
                {items.map((item) => (
                  <Row
                    key={item.id}
                    style={{
                      paddingVertical: 8,
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 10,
                        flex: 1,
                      }}
                    >
                      <PaymentMark name={item.display_name} size={32} />
                      <Text style={{ fontWeight: '800', color: colors.text }}>
                        {item.display_name}
                      </Text>
                    </View>
                    <Pressable
                      accessibilityLabel={`Remove ${item.display_name}`}
                      onPress={() =>
                        Alert.alert(
                          'Remove this option?',
                          `${item.display_name} will no longer appear for new expenses. Past expenses will stay unchanged.`,
                          [
                            { text: 'Keep it', style: 'cancel' },
                            {
                              text: 'Remove',
                              style: 'destructive',
                              onPress: async () => {
                                await removePayment(db, item.id);
                                await load();
                              },
                            },
                          ],
                        )
                      }
                    >
                      <Ionicons
                        name="close-circle-outline"
                        size={20}
                        color={colors.danger}
                      />
                    </Pressable>
                  </Row>
                ))}
              </View>
            );
          })}
          <View style={{ marginTop: 14 }}>
            <Field
              label="Display name"
              value={paymentName}
              onChangeText={setPaymentName}
              placeholder={
                paymentType === 'upi'
                  ? 'e.g. Google Pay or PhonePe'
                  : paymentType === 'cash'
                    ? 'e.g. Cash'
                    : paymentType === 'debit_card'
                      ? 'e.g. HDFC Debit Card'
                      : paymentType === 'credit_card'
                        ? 'e.g. HDFC Millennia'
                        : 'Payment name'
              }
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {PAYMENT_TYPES.map((item) => (
                <Choice
                  key={item.value}
                  title={item.label}
                  selected={paymentType === item.value}
                  onPress={() => setPaymentType(item.value)}
                />
              ))}
            </View>
            <Button title="Add payment method" onPress={createPayment} />
            <Copy style={{ fontSize: 11 }}>
              Only names are saved. Never enter card numbers, security codes,
              PINs or banking passwords.
            </Copy>
          </View>
        </Card>
        <SectionTitle>Quick Add shortcuts</SectionTitle>
        <Card style={{ padding: 16 }}>
          {quickAdds.map((item) => (
            <Row
              key={item.id}
              style={{
                paddingVertical: 8,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: colors.text }}>
                  {item.name}
                </Text>
                <Text
                  style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}
                >
                  {item.currency} {(item.amount_minor / 100).toFixed(2)}
                </Text>
              </View>
              <Pressable
                onPress={async () => {
                  await deleteQuickAdd(db, item.id);
                  await load();
                }}
              >
                <Ionicons
                  name="trash-outline"
                  size={19}
                  color={colors.danger}
                />
              </Pressable>
            </Row>
          ))}
          <View style={{ marginTop: 14 }}>
            <Field
              label="Shortcut name"
              value={quickName}
              onChangeText={setQuickName}
              placeholder="e.g. Morning coffee"
            />
            <Field
              label="Amount"
              value={quickAmount}
              onChangeText={setQuickAmount}
              placeholder="0.00"
              keyboardType="decimal-pad"
            />
            <Text
              style={{
                fontSize: 12,
                fontWeight: '800',
                color: colors.text,
                marginBottom: 9,
              }}
            >
              Category
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {categories.map((item) => (
                <Choice
                  key={item.id}
                  title={item.name}
                  selected={quickCategory === item.id}
                  onPress={() => setQuickCategory(item.id)}
                />
              ))}
            </View>
            <Button title="Save Quick Add" onPress={createQuickAdd} />
          </View>
        </Card>
        <SectionTitle>App lock</SectionTitle>
        <Card style={{ padding: 16 }}>
          <Row style={{ justifyContent: 'flex-start', gap: 12 }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 15,
                backgroundColor: colors.softPrimary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="finger-print" size={25} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '900', color: colors.text }}>
                Biometric unlock
              </Text>
              <Copy style={{ marginBottom: 0, fontSize: 12 }}>
                Ask for your phone&apos;s biometric unlock when you reopen the
                app.
              </Copy>
            </View>
            <Pressable
              accessibilityRole="switch"
              accessibilityState={{ checked: biometricEnabled }}
              onPress={toggleBiometric}
              style={{
                width: 54,
                height: 32,
                borderRadius: 18,
                backgroundColor: biometricEnabled
                  ? colors.primary
                  : colors.surfaceAlt,
                justifyContent: 'center',
                padding: 3,
                alignItems: biometricEnabled ? 'flex-end' : 'flex-start',
              }}
            >
              <View
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  backgroundColor: '#FFFFFF',
                }}
              />
            </Pressable>
          </Row>
          <Copy style={{ fontSize: 11, marginTop: 10, marginBottom: 0 }}>
            This adds an unlock screen. It does not encrypt the database file.
          </Copy>
        </Card>
        <SectionTitle>Data & privacy</SectionTitle>
        <Card style={{ padding: 16 }}>
          <Row style={{ marginBottom: 7 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 9,
                flex: 1,
              }}
            >
              <Ionicons
                name="download-outline"
                color={colors.primary}
                size={21}
              />
              <Text style={{ fontWeight: '800', color: colors.text }}>
                Export your expenses
              </Text>
            </View>
            <Ionicons
              name="shield-checkmark-outline"
              color={colors.success}
              size={20}
            />
          </Row>
          <Copy>
            Export your transaction history as a CSV file to share or keep as a
            backup.
          </Copy>
          <Button title="Export CSV" onPress={exportCsv} />
          <View
            style={{
              height: 1,
              backgroundColor: colors.border,
              marginVertical: 15,
            }}
          />
          <Row style={{ justifyContent: 'flex-start', gap: 9 }}>
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={{ fontWeight: '800', color: colors.text }}>
              Your data stays on this device
            </Text>
          </Row>
          <Copy style={{ marginTop: 6, marginBottom: 0 }}>
            Your expenses are stored on this device. Biometric unlock can add an
            extra step before opening the app.
          </Copy>
        </Card>
        <Text
          style={{
            fontSize: 11,
            color: colors.muted,
            textAlign: 'center',
            marginTop: 5,
          }}
        >
          Expense Tracker · Version 3.0.0 · Built for mindful spending
        </Text>
      </ScrollView>
    </Screen>
  );
}
