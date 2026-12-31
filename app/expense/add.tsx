import { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  Text,
  Alert,
  Pressable,
  View,
  TextInput,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import {
  Screen,
  Heading,
  Copy,
  Field,
  Button,
  Card,
  Row,
  PaymentMark,
} from '@/components/ui';
import {
  addExpense,
  listCategories,
  listPayments,
  updateExpense,
  getSettings,
} from '@/lib/db';
import { parseAmount } from '@/lib/types';
import { useAppTheme } from '@/theme/theme';
const categoryGlyph: Record<string, keyof typeof Ionicons.glyphMap> = {
  restaurant: 'restaurant-outline',
  cart: 'cart-outline',
  bus: 'bus-outline',
  car: 'car-outline',
  home: 'home-outline',
  heart: 'heart-outline',
  film: 'film-outline',
  book: 'book-outline',
  bag: 'bag-handle-outline',
  receipt: 'receipt-outline',
  pricetag: 'pricetag-outline',
};
const paymentGroups = [
  { type: 'upi', label: 'UPI' },
  { type: 'cash', label: 'Cash' },
  { type: 'debit_card', label: 'Debit Card' },
  { type: 'credit_card', label: 'Credit Card' },
  { type: 'other', label: 'Others' },
];
export default function AddExpense() {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();
  const params = useLocalSearchParams<{ id?: string }>();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString());
  const [categories, setCategories] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [category, setCategory] = useState('');
  const [payment, setPayment] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    (async () => {
      const [cats, pays, settings] = await Promise.all([
        listCategories(db),
        listPayments(db),
        getSettings(db),
      ]);
      if (!active) return;
      setCategories(cats);
      setPayments(pays);
      setCurrency(settings?.currency ?? 'INR');
      if (cats[0]) setCategory(cats[0].id);
      if (params.id) {
        const expense = await db.getFirstAsync<any>(
          'SELECT * FROM transactions WHERE id=?',
          params.id,
        );
        if (expense && active) {
          setAmount((expense.amount_minor / 100).toFixed(2));
          setNote(expense.note ?? '');
          setDate(expense.occurred_at);
          setCategory(expense.category_id);
          setPayment(expense.payment_method_id ?? '');
          setCurrency(expense.currency);
        }
      }
    })().catch(() =>
      Alert.alert(
        'Could not open this expense',
        'Please close this screen and try again.',
      ),
    );
    return () => {
      active = false;
    };
  }, [db, params.id]);
  const selectedDate = new Date(date);
  const validDate = !Number.isNaN(selectedDate.getTime());
  function updatePart(part: 'date' | 'time', picked: Date) {
    const current = validDate ? new Date(date) : new Date();
    if (part === 'date')
      current.setFullYear(
        picked.getFullYear(),
        picked.getMonth(),
        picked.getDate(),
      );
    else current.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
    setDate(current.toISOString());
  }
  function openDate() {
    DateTimePickerAndroid.open({
      value: validDate ? selectedDate : new Date(),
      mode: 'date',
      display: 'calendar',
      onChange: (event, picked) => {
        if (event.type === 'set' && picked) updatePart('date', picked);
      },
    });
  }
  function openTime() {
    DateTimePickerAndroid.open({
      value: validDate ? selectedDate : new Date(),
      mode: 'time',
      display: 'clock',
      is24Hour: false,
      onChange: (event, picked) => {
        if (event.type === 'set' && picked) updatePart('time', picked);
      },
    });
  }
  async function save() {
    const minor = parseAmount(amount);
    if (!minor) {
      Alert.alert('Enter an amount', 'Add an amount greater than zero.');
      return;
    }
    if (!category) {
      Alert.alert('Choose a category', 'Select what this expense was for.');
      return;
    }
    const occurred = new Date(date);
    if (Number.isNaN(occurred.getTime())) {
      Alert.alert(
        'Choose a valid date',
        'Please select the date and time again.',
      );
      return;
    }
    setSaving(true);
    try {
      const input = {
        amount: minor,
        currency,
        categoryId: category,
        paymentId: payment || undefined,
        note: note.trim(),
        occurredAt: occurred.toISOString(),
      };
      if (params.id) await updateExpense(db, params.id, input);
      else await addExpense(db, input);
      router.back();
    } catch {
      Alert.alert(
        'Could not save this expense',
        'Your details are still here. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  }
  const grouped = useMemo(
    () =>
      paymentGroups
        .map((group) => ({
          ...group,
          items: payments.filter((p) => p.type === group.type),
        }))
        .filter((group) => group.items.length),
    [payments],
  );
  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <Row style={{ marginBottom: 16 }}>
          <Pressable
            onPress={() => router.back()}
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              backgroundColor: colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="close" size={22} color={colors.text} />
          </Pressable>
          <Text
            style={{
              fontSize: 12,
              color: colors.muted,
              fontWeight: '900',
              letterSpacing: 0.8,
            }}
          >
            {params.id ? 'EDIT EXPENSE' : 'NEW EXPENSE'}
          </Text>
          <View style={{ width: 42 }} />
        </Row>
        <Heading style={{ fontSize: 29 }}>
          {params.id ? 'Edit expense' : 'Add an expense'}
        </Heading>
        <Copy>Just add the amount and what it was for.</Copy>
        <Card
          style={{
            backgroundColor: colors.hero,
            borderColor: colors.hero,
            padding: 19,
            marginTop: 6,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: '#D8D3FF',
              fontWeight: '800',
              letterSpacing: 0.8,
            }}
          >
            HOW MUCH DID YOU SPEND?
          </Text>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', marginTop: 9 }}
          >
            <Text
              style={{
                fontSize: 29,
                fontWeight: '900',
                color: '#FFFFFF',
                marginRight: 8,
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
                      : currency}
            </Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              placeholderTextColor="#B8B2E8"
              keyboardType="decimal-pad"
              selectionColor="#FFFFFF"
              style={{
                flex: 1,
                fontSize: 38,
                fontWeight: '900',
                color: '#FFFFFF',
                padding: 0,
              }}
            />
          </View>
          <Text style={{ fontSize: 11, color: '#D8D3FF', marginTop: 8 }}>
            Currency: {currency}
          </Text>
        </Card>
        <Text
          style={{
            fontSize: 14,
            fontWeight: '900',
            color: colors.text,
            marginTop: 20,
            marginBottom: 11,
          }}
        >
          What was it for? *
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {categories.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setCategory(item.id)}
              style={{
                width: '31.5%',
                minHeight: 82,
                marginRight: '1.8%',
                marginBottom: 9,
                borderRadius: 17,
                borderWidth: 1.5,
                borderColor:
                  category === item.id ? colors.primary : colors.border,
                backgroundColor:
                  category === item.id ? colors.softPrimary : colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
                padding: 8,
              }}
            >
              <Ionicons
                name={categoryGlyph[item.icon] ?? 'pricetag-outline'}
                size={25}
                color={category === item.id ? colors.primary : colors.muted}
              />
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 11,
                  fontWeight: '800',
                  color: category === item.id ? colors.primary : colors.text,
                  marginTop: 6,
                }}
              >
                {item.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text
          style={{
            fontSize: 14,
            fontWeight: '900',
            color: colors.text,
            marginTop: 13,
            marginBottom: 4,
          }}
        >
          How did you pay?
        </Text>
        <Copy>Choose an app, card or cash. This is optional.</Copy>
        <Pressable
          onPress={() => setPayment('')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 12,
            borderRadius: 15,
            borderWidth: 1.3,
            borderColor: !payment ? colors.primary : colors.border,
            backgroundColor: !payment ? colors.softPrimary : colors.surface,
            marginBottom: 10,
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              backgroundColor: colors.surfaceAlt,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons
              name="remove-circle-outline"
              size={20}
              color={colors.muted}
            />
          </View>
          <Text
            style={{
              fontWeight: '800',
              color: colors.text,
              marginLeft: 11,
              flex: 1,
            }}
          >
            Not specified
          </Text>
          {!payment && (
            <Ionicons
              name="checkmark-circle"
              color={colors.primary}
              size={20}
            />
          )}
        </Pressable>
        {grouped.map((group) => (
          <View key={group.type} style={{ marginBottom: 13 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                marginBottom: 9,
                marginTop: 7,
                padding: 10,
                borderRadius: 14,
                backgroundColor: colors.surfaceAlt,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <PaymentMark
                name={group.type === 'upi' ? 'UPI' : group.label}
                size={38}
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '900',
                    color: colors.text,
                  }}
                >
                  {group.label}
                </Text>
                <Text
                  style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}
                >
                  {group.type === 'upi'
                    ? 'Choose the UPI app you used'
                    : group.type === 'cash'
                      ? 'Pay directly with cash'
                      : `Choose your ${group.label.toLowerCase()}`}
                </Text>
              </View>
              <Ionicons name="chevron-down" size={18} color={colors.muted} />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {group.items.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => setPayment(item.id)}
                  style={{
                    width: '47.5%',
                    minHeight: 68,
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 9,
                    borderRadius: 15,
                    borderWidth: 1.3,
                    borderColor:
                      payment === item.id ? colors.primary : colors.border,
                    backgroundColor:
                      payment === item.id ? colors.softPrimary : colors.surface,
                  }}
                >
                  <PaymentMark name={item.display_name} size={40} />
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 12,
                      fontWeight: '800',
                      color: colors.text,
                      marginLeft: 8,
                      flex: 1,
                    }}
                  >
                    {item.display_name}
                  </Text>
                  {payment === item.id && (
                    <Ionicons
                      name="checkmark-circle"
                      size={17}
                      color={colors.primary}
                    />
                  )}
                </Pressable>
              ))}
            </View>
          </View>
        ))}
        <View style={{ marginTop: 14 }}>
          <Field
            label="Note (optional)"
            value={note}
            onChangeText={setNote}
            placeholder="Add a little detail"
          />
        </View>
        <Text
          style={{
            fontSize: 13,
            fontWeight: '800',
            color: colors.text,
            marginBottom: 9,
          }}
        >
          When did you spend it?
        </Text>
        <Row style={{ marginBottom: 14 }}>
          <Pressable
            onPress={openDate}
            style={{
              flex: 1,
              padding: 13,
              borderRadius: 15,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
            }}
          >
            <Row style={{ justifyContent: 'flex-start', gap: 8 }}>
              <Ionicons
                name="calendar-outline"
                size={19}
                color={colors.primary}
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 10,
                    color: colors.muted,
                    fontWeight: '700',
                  }}
                >
                  DATE
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    color: colors.text,
                    fontWeight: '800',
                    marginTop: 3,
                  }}
                >
                  {validDate
                    ? selectedDate.toLocaleDateString(undefined, {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Choose date'}
                </Text>
              </View>
            </Row>
          </Pressable>
          <Pressable
            onPress={openTime}
            style={{
              flex: 1,
              padding: 13,
              borderRadius: 15,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
            }}
          >
            <Row style={{ justifyContent: 'flex-start', gap: 8 }}>
              <Ionicons name="time-outline" size={19} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 10,
                    color: colors.muted,
                    fontWeight: '700',
                  }}
                >
                  TIME
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    color: colors.text,
                    fontWeight: '800',
                    marginTop: 3,
                  }}
                >
                  {validDate
                    ? selectedDate.toLocaleTimeString(undefined, {
                        hour: 'numeric',
                        minute: '2-digit',
                      })
                    : 'Choose time'}
                </Text>
              </View>
            </Row>
          </Pressable>
        </Row>
        <Button
          title={params.id ? 'Save changes' : 'Save expense'}
          loading={saving}
          disabled={saving}
          onPress={save}
        />
        <Button title="Cancel" secondary onPress={() => router.back()} />
      </ScrollView>
    </Screen>
  );
}
