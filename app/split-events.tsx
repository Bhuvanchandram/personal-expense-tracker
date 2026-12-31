import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Heading, Copy, Card, Button, Row } from '@/components/ui';
import { getSettings } from '@/lib/db';
import {
  createSplitEvent,
  listSplitEvents,
  type EventStatus,
} from '@/lib/split2-db';
import { useAppTheme } from '@/theme/theme';

type EventRow = {
  id: string;
  title: string;
  currency: string;
  status: EventStatus;
  starts_on: string | null;
  ends_on: string | null;
  updated_at: string;
};
const statusLabel: Record<EventStatus, string> = {
  active: 'Active',
  completed: 'Completed',
  settled: 'Settled',
  archived: 'Archived',
};
export default function SplitEventsScreen() {
  const db = useSQLiteContext(),
    { colors } = useAppTheme();
  const [events, setEvents] = useState<EventRow[]>([]),
    [loading, setLoading] = useState(true),
    [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState(''),
    [organiser, setOrganiser] = useState(''),
    [names, setNames] = useState(''),
    [currency, setCurrency] = useState('INR'),
    [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await listSplitEvents(db);
      setEvents(rows as EventRow[]);
      const settings = await getSettings(db);
      setCurrency(settings?.currency ?? 'INR');
      const name = [settings?.first_name, settings?.last_name]
        .filter(Boolean)
        .join(' ');
      setOrganiser(name || 'You');
    } catch (e) {
      Alert.alert(
        'Could not load events',
        e instanceof Error ? e.message : 'Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, [db]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  async function create() {
    const participants = names
      .split(/[,\n]/)
      .map((n) => n.trim())
      .filter(Boolean);
    setSaving(true);
    try {
      const id = await createSplitEvent(db, {
        title,
        currency,
        organiserName: organiser,
        participantNames: participants,
      });
      setTitle('');
      setNames('');
      setShowCreate(false);
      await load();
      router.push({ pathname: '/split-event/[id]', params: { id } });
    } catch (e) {
      Alert.alert(
        'Could not create event',
        e instanceof Error ? e.message : 'Please check the details.',
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <Row style={{ alignItems: 'center', marginBottom: 8 }}>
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
                letterSpacing: 1.5,
                color: colors.primary,
              }}
            >
              ORVYN · GROUP EXPENSES
            </Text>
            <Heading style={{ fontSize: 28, marginTop: 3, marginBottom: 0 }}>
              Split events
            </Heading>
          </View>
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
            <Ionicons name="people" size={22} color={colors.primary} />
          </View>
        </Row>
        <Copy>
          Keep every shared expense, contribution and repayment in one place.
        </Copy>
        <View
          style={{
            backgroundColor: colors.hero,
            borderRadius: 22,
            padding: 18,
            marginBottom: 18,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: '800',
              color: '#D8D3FF',
              letterSpacing: 1,
            }}
          >
            ORVYN SPLIT 2.0
          </Text>
          <Text
            style={{
              fontSize: 21,
              fontWeight: '900',
              color: colors.heroText,
              marginTop: 7,
            }}
          >
            Every group expense.{'\n'}Clearly accounted for.
          </Text>
          <Text style={{ fontSize: 12, color: '#D8D3FF', marginTop: 7 }}>
            Create an event, add people and record expenses as they happen.
          </Text>
        </View>
        <Button
          title={showCreate ? 'Close event form' : '＋ Create an event'}
          onPress={() => setShowCreate((v) => !v)}
        />
        {showCreate && (
          <Card style={{ marginTop: 14, padding: 16 }}>
            <Text
              style={{
                fontSize: 17,
                fontWeight: '900',
                color: colors.text,
                marginBottom: 12,
              }}
            >
              New event
            </Text>
            <Text
              style={{
                fontSize: 12,
                fontWeight: '800',
                color: colors.text,
                marginBottom: 6,
              }}
            >
              EVENT NAME
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Goa trip"
              placeholderTextColor={colors.muted}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                padding: 12,
                color: colors.text,
                backgroundColor: colors.background,
                marginBottom: 12,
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
              ORGANISER
            </Text>
            <TextInput
              value={organiser}
              onChangeText={setOrganiser}
              placeholder="Your name"
              placeholderTextColor={colors.muted}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                padding: 12,
                color: colors.text,
                backgroundColor: colors.background,
                marginBottom: 12,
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
              OTHER PARTICIPANTS
            </Text>
            <TextInput
              value={names}
              onChangeText={setNames}
              multiline
              placeholder="Enter names separated by commas"
              placeholderTextColor={colors.muted}
              style={{
                minHeight: 76,
                textAlignVertical: 'top',
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                padding: 12,
                color: colors.text,
                backgroundColor: colors.background,
                marginBottom: 12,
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
              CURRENCY
            </Text>
            <TextInput
              value={currency}
              onChangeText={setCurrency}
              autoCapitalize="characters"
              placeholder="INR"
              placeholderTextColor={colors.muted}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                padding: 12,
                color: colors.text,
                backgroundColor: colors.background,
                marginBottom: 14,
              }}
            />
            <Button title="Create event" onPress={create} loading={saving} />
            <Copy style={{ fontSize: 11, marginTop: 8, marginBottom: 0 }}>
              Participants are names only. They do not need an account or access
              to Orvyn.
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
          Your events
        </Text>
        {loading ? (
          <Copy>Loading events…</Copy>
        ) : events.length === 0 ? (
          <Card style={{ alignItems: 'center', padding: 24 }}>
            <Ionicons name="receipt-outline" size={34} color={colors.primary} />
            <Text
              style={{
                fontSize: 16,
                fontWeight: '900',
                color: colors.text,
                marginTop: 10,
              }}
            >
              No group events yet
            </Text>
            <Copy
              style={{ textAlign: 'center', marginTop: 4, marginBottom: 0 }}
            >
              Create your first event to start tracking shared expenses.
            </Copy>
          </Card>
        ) : (
          events.map((event) => (
            <Pressable
              key={event.id}
              onPress={() =>
                router.push({
                  pathname: '/split-event/[id]',
                  params: { id: event.id },
                })
              }
              style={{ marginBottom: 10 }}
            >
              <Card style={{ padding: 15, marginBottom: 0 }}>
                <Row>
                  <View
                    style={{
                      width: 43,
                      height: 43,
                      borderRadius: 14,
                      backgroundColor: colors.softPrimary,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons
                      name="people-outline"
                      size={22}
                      color={colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '900',
                        color: colors.text,
                      }}
                    >
                      {event.title}
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: colors.muted,
                        marginTop: 3,
                      }}
                    >
                      {event.currency} · Updated{' '}
                      {new Date(event.updated_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '900',
                        color: colors.primary,
                      }}
                    >
                      {statusLabel[event.status]}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={17}
                      color={colors.muted}
                    />
                  </View>
                </Row>
              </Card>
            </Pressable>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}
