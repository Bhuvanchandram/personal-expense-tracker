import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Heading, Copy, Card, Button, Row } from '@/components/ui';
import { formatMoney, parseAmount } from '@/lib/types';
import {
  addEventExpense,
  getEventLedger,
  getSplitEvent,
  listEventExpenses,
  listEventParticipants,
  setSplitEventStatus,
  type EventStatus,
} from '@/lib/split2-db';
import { allocateEqual } from '@/lib/split2';
import { useAppTheme } from '@/theme/theme';

export default function SplitEventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    db = useSQLiteContext(),
    { colors } = useAppTheme();
  const [event, setEvent] = useState<any>(null),
    [people, setPeople] = useState<any[]>([]),
    [expenses, setExpenses] = useState<any[]>([]),
    [ledger, setLedger] = useState<any>(null);
  const [title, setTitle] = useState(''),
    [amount, setAmount] = useState(''),
    [payer, setPayer] = useState(''),
    [selected, setSelected] = useState<string[]>([]),
    [showForm, setShowForm] = useState(false),
    [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    if (!id) return;
    const e = await getSplitEvent(db, id);
    setEvent(e);
    const p = await listEventParticipants(db, id);
    setPeople(p);
    setPayer((current) => current || p[0]?.id || '');
    setSelected((current) =>
      current.length ? current : p.filter((x) => x.is_active).map((x) => x.id),
    );
    setExpenses(await listEventExpenses(db, id));
    setLedger(await getEventLedger(db, id));
  }, [db, id]);
  useFocusEffect(
    useCallback(() => {
      load().catch((e) => Alert.alert('Could not load event', e.message));
    }, [load]),
  );
  async function saveExpense() {
    const minor = parseAmount(amount);
    if (!minor) {
      Alert.alert('Enter a valid amount');
      return;
    }
    setSaving(true);
    try {
      const shares = allocateEqual(minor, selected);
      await addEventExpense(db, id, {
        title,
        amountMinor: minor,
        currency: event.currency,
        payerId: payer,
        splitMethod: 'equal',
        occurredAt: new Date().toISOString(),
        allocations: shares,
      });
      setTitle('');
      setAmount('');
      setShowForm(false);
      await load();
    } catch (e) {
      Alert.alert(
        'Could not save expense',
        e instanceof Error ? e.message : 'Please try again.',
      );
    } finally {
      setSaving(false);
    }
  }
  async function changeStatus(status: EventStatus) {
    try {
      await setSplitEventStatus(db, id, status);
      await load();
    } catch (e) {
      Alert.alert(
        'Could not update event',
        e instanceof Error ? e.message : 'Please try again.',
      );
    }
  }
  if (!event)
    return (
      <Screen>
        <Copy>Loading event…</Copy>
      </Screen>
    );
  const active = people.filter((p) => p.is_active);
  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <Row style={{ alignItems: 'center', marginBottom: 10 }}>
          <Pressable
            onPress={() => router.back()}
            style={{ padding: 8, marginLeft: -8 }}
          >
            <Ionicons name="arrow-back" size={23} color={colors.text} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: '900',
                letterSpacing: 1.3,
                color: colors.primary,
              }}
            >
              ORVYN · SPLIT EVENT
            </Text>
            <Heading style={{ fontSize: 25, marginTop: 2, marginBottom: 0 }}>
              {event.title}
            </Heading>
          </View>
        </Row>
        <Card style={{ padding: 16 }}>
          <Row>
            <View style={{ flex: 1 }}>
              <Copy
                style={{ fontSize: 11, fontWeight: '800', marginBottom: 3 }}
              >
                EVENT CURRENCY
              </Copy>
              <Text
                style={{ fontSize: 18, fontWeight: '900', color: colors.text }}
              >
                {event.currency}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Copy
                style={{ fontSize: 11, fontWeight: '800', marginBottom: 3 }}
              >
                STATUS
              </Copy>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '900',
                  color: colors.primary,
                }}
              >
                {event.status.toUpperCase()}
              </Text>
            </View>
          </Row>
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 10 }}>
            {people.length} participants · {expenses.length} expenses
          </Text>
        </Card>
        <Text
          style={{
            fontSize: 17,
            fontWeight: '900',
            color: colors.text,
            marginTop: 20,
            marginBottom: 10,
          }}
        >
          Participant balances
        </Text>
        {ledger?.balances.map((b: any) => (
          <Card key={b.participantId} style={{ padding: 12, marginBottom: 7 }}>
            <Row>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: colors.text }}>
                  {b.name}
                </Text>
                <Text
                  style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}
                >
                  Paid {formatMoney(b.paidMinor, event.currency)} · Share{' '}
                  {formatMoney(b.shareMinor, event.currency)}
                </Text>
              </View>
              <Text
                style={{
                  fontWeight: '900',
                  color: b.netMinor >= 0 ? '#16A36A' : colors.danger,
                }}
              >
                {b.netMinor >= 0 ? '+' : '−'}
                {formatMoney(Math.abs(b.netMinor), event.currency)}
              </Text>
            </Row>
          </Card>
        ))}
        {event.status === 'active' && (
          <Button
            title={showForm ? 'Close expense form' : '＋ Add expense'}
            onPress={() => setShowForm((v) => !v)}
          />
        )}
        {showForm && (
          <Card style={{ padding: 15, marginTop: 12 }}>
            <Text
              style={{
                fontWeight: '900',
                fontSize: 16,
                color: colors.text,
                marginBottom: 12,
              }}
            >
              Record an expense
            </Text>
            <Text
              style={{
                fontSize: 12,
                fontWeight: '800',
                color: colors.text,
                marginBottom: 5,
              }}
            >
              DESCRIPTION
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Hotel booking"
              placeholderTextColor={colors.muted}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                padding: 12,
                color: colors.text,
                backgroundColor: colors.background,
                marginBottom: 10,
              }}
            />
            <Text
              style={{
                fontSize: 12,
                fontWeight: '800',
                color: colors.text,
                marginBottom: 5,
              }}
            >
              AMOUNT ({event.currency})
            </Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.muted}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                padding: 12,
                color: colors.text,
                backgroundColor: colors.background,
                marginBottom: 10,
              }}
            />
            <Text
              style={{
                fontSize: 12,
                fontWeight: '800',
                color: colors.text,
                marginBottom: 6,
              }}
            >
              PAID BY
            </Text>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 7,
                marginBottom: 12,
              }}
            >
              {active.map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() => setPayer(p.id)}
                  style={{
                    borderWidth: 1,
                    borderColor:
                      payer === p.id ? colors.primary : colors.border,
                    backgroundColor:
                      payer === p.id ? colors.softPrimary : colors.surface,
                    borderRadius: 12,
                    padding: 10,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '800',
                      color: payer === p.id ? colors.primary : colors.text,
                    }}
                  >
                    {p.name}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text
              style={{
                fontSize: 12,
                fontWeight: '800',
                color: colors.text,
                marginBottom: 6,
              }}
            >
              SPLIT BETWEEN
            </Text>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 7,
                marginBottom: 14,
              }}
            >
              {active.map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() =>
                    setSelected((s) =>
                      s.includes(p.id)
                        ? s.filter((x) => x !== p.id)
                        : [...s, p.id],
                    )
                  }
                  style={{
                    borderWidth: 1,
                    borderColor: selected.includes(p.id)
                      ? colors.primary
                      : colors.border,
                    backgroundColor: selected.includes(p.id)
                      ? colors.softPrimary
                      : colors.surface,
                    borderRadius: 12,
                    padding: 10,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '800',
                      color: selected.includes(p.id)
                        ? colors.primary
                        : colors.text,
                    }}
                  >
                    {selected.includes(p.id) ? '✓ ' : ''}
                    {p.name}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Button
              title="Save expense"
              onPress={saveExpense}
              loading={saving}
            />
            <Copy style={{ fontSize: 11, marginTop: 7, marginBottom: 0 }}>
              This first entry flow uses equal shares. Custom, exact and
              percentage allocations are being added next.
            </Copy>
          </Card>
        )}
        <Text
          style={{
            fontSize: 17,
            fontWeight: '900',
            color: colors.text,
            marginTop: 22,
            marginBottom: 10,
          }}
        >
          Expenses
        </Text>
        {expenses.length === 0 ? (
          <Copy>No expenses recorded yet.</Copy>
        ) : (
          expenses.map((e: any) => (
            <Card key={e.id} style={{ padding: 13, marginBottom: 7 }}>
              <Row>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: colors.text }}>
                    {e.title}
                  </Text>
                  <Text
                    style={{ fontSize: 11, color: colors.muted, marginTop: 3 }}
                  >
                    Paid by {e.payer_name} ·{' '}
                    {new Date(e.occurred_at).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={{ fontWeight: '900', color: colors.text }}>
                  {formatMoney(e.amount_minor, event.currency)}
                </Text>
              </Row>
            </Card>
          ))
        )}
        {event.status === 'active' && (
          <Button
            secondary
            title="Mark event completed"
            onPress={() => changeStatus('completed')}
          />
        )}
        {event.status === 'completed' && (
          <Button title="Reopen event" onPress={() => changeStatus('active')} />
        )}
      </ScrollView>
    </Screen>
  );
}
