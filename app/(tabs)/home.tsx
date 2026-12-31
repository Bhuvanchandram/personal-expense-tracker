import { useCallback, useState } from 'react';
import {
  ScrollView,
  Text,
  RefreshControl,
  Pressable,
  View,
  Alert,
} from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import {
  Avatar,
  Card,
  Copy,
  Heading,
  Row,
  Screen,
  SectionTitle,
} from '@/components/ui';
import { formatMoney } from '@/lib/types';
import {
  listExpenses,
  totals,
  listQuickAdd,
  addExpense,
  getSettings,
} from '@/lib/db';
import { useAppTheme } from '@/theme/theme';

const categoryGlyph: Record<string, keyof typeof Ionicons.glyphMap> = {
  Food: 'restaurant-outline',
  Groceries: 'cart-outline',
  Travel: 'bus-outline',
  Petrol: 'car-outline',
  Shopping: 'bag-handle-outline',
  Rent: 'home-outline',
  Bills: 'receipt-outline',
  Health: 'heart-outline',
  Entertainment: 'film-outline',
  Education: 'book-outline',
  Others: 'pricetag-outline',
};
export default function Home() {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();
  const [today, setToday] = useState({ total: 0, count: 0 });
  const [month, setMonth] = useState({ total: 0, count: 0 });
  const [recent, setRecent] = useState<any[]>([]);
  const [quick, setQuick] = useState<any[]>([]);
  const [currency, setCurrency] = useState('INR');
  const [firstName, setFirstName] = useState('');
  const [profileIcon, setProfileIcon] = useState('person-circle');
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => {
    const now = new Date();
    const start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    ).toISOString();
    const end = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
    ).toISOString();
    const monthStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
    ).toISOString();
    const monthEnd = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      1,
    ).toISOString();
    setToday((await totals(db, start, end)) ?? { total: 0, count: 0 });
    setMonth(
      (await totals(db, monthStart, monthEnd)) ?? { total: 0, count: 0 },
    );
    setRecent((await listExpenses(db)).slice(0, 5));
    setQuick(await listQuickAdd(db));
    const settings = await getSettings(db);
    setCurrency(settings?.currency ?? 'INR');
    setFirstName(settings?.first_name ?? '');
    setProfileIcon(settings?.profile_icon ?? 'person-circle');
  }, [db]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  async function runQuick(item: any) {
    try {
      await addExpense(db, {
        amount: item.amount_minor,
        currency: item.currency,
        categoryId: item.category_id,
        paymentId: item.payment_method_id ?? undefined,
        note: item.name,
        occurredAt: new Date().toISOString(),
      });
      await load();
      Alert.alert('Added to your expenses', `${item.name} was saved.`);
    } catch {
      Alert.alert(
        'Could not add this expense',
        'Please try again. Your shortcut is still saved.',
      );
    }
  }
  async function refresh() {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }
  const greeting =
    new Date().getHours() < 12
      ? 'Good morning'
      : new Date().getHours() < 17
        ? 'Good afternoon'
        : 'Good evening';
  return (
    <Screen style={{ paddingTop: 12 }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
          />
        }
      >
        <Row style={{ marginBottom: 18 }}>
          <View style={{ flex: 1 }}>
            <Text
              style={{ fontSize: 13, fontWeight: '700', color: colors.muted }}
            >
              {greeting}
            </Text>
            <Heading style={{ fontSize: 27, marginTop: 2 }}>
              {firstName || 'There'}
            </Heading>
            <Text style={{ fontSize: 13, color: colors.muted }}>
              Here&apos;s your spending snapshot.
            </Text>
          </View>
          <Pressable
            accessibilityLabel="Open settings"
            onPress={() => router.navigate('/(tabs)/profile')}
            style={{ padding: 4 }}
          >
            <Avatar icon={profileIcon} size={48} />
          </Pressable>
        </Row>
        <View
          style={{
            backgroundColor: colors.hero,
            borderRadius: 26,
            padding: 21,
            marginBottom: 13,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              position: 'absolute',
              right: -25,
              top: -38,
              width: 150,
              height: 150,
              borderRadius: 75,
              backgroundColor: '#FFFFFF',
              opacity: 0.055,
            }}
          />
          <View
            style={{
              position: 'absolute',
              right: 48,
              bottom: -75,
              width: 170,
              height: 170,
              borderRadius: 85,
              backgroundColor: '#FFFFFF',
              opacity: 0.045,
            }}
          />
          <Row>
            <Text
              style={{
                color: '#D8D3FF',
                fontWeight: '800',
                fontSize: 12,
                letterSpacing: 1,
              }}
            >
              THIS MONTH
            </Text>
            <Ionicons name="trending-up" size={18} color="#BDB5FF" />
          </Row>
          <Text
            style={{
              fontSize: 34,
              lineHeight: 42,
              color: colors.heroText,
              fontWeight: '900',
              letterSpacing: -1,
              marginTop: 10,
            }}
          >
            {formatMoney(month.total, currency)}
          </Text>
          <Text style={{ fontSize: 13, color: '#D8D3FF', marginTop: 4 }}>
            Total spending so far
          </Text>
          <View
            style={{
              height: 1,
              backgroundColor: '#FFFFFF',
              opacity: 0.16,
              marginVertical: 17,
            }}
          />
          <Row>
            <View>
              <Text style={{ color: '#D8D3FF', fontSize: 12 }}>
                Transactions
              </Text>
              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: 18,
                  fontWeight: '800',
                  marginTop: 3,
                }}
              >
                {month.count}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: '#D8D3FF', fontSize: 12 }}>
                Daily average
              </Text>
              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: 18,
                  fontWeight: '800',
                  marginTop: 3,
                }}
              >
                {formatMoney(
                  Math.round(month.total / Math.max(new Date().getDate(), 1)),
                  currency,
                )}
              </Text>
            </View>
          </Row>
        </View>
        <Card style={{ padding: 16, marginBottom: 4 }}>
          <Row>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.muted,
                  fontWeight: '800',
                  letterSpacing: 0.6,
                }}
              >
                SPENT TODAY
              </Text>
              <Text
                style={{
                  fontSize: 24,
                  color: colors.text,
                  fontWeight: '900',
                  marginTop: 5,
                }}
              >
                {formatMoney(today.total, currency)}
              </Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 2 }}>
                {today.count} {today.count === 1 ? 'expense' : 'expenses'}{' '}
                recorded
              </Text>
            </View>
            <View
              style={{
                width: 46,
                height: 46,
                borderRadius: 16,
                backgroundColor: colors.softPrimary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="sunny-outline" size={23} color={colors.primary} />
            </View>
          </Row>
        </Card>
        <Pressable
          onPress={() => router.push('/split-events')}
          style={{
            marginTop: 13,
            marginBottom: 2,
            backgroundColor: colors.softPrimary,
            borderRadius: 20,
            padding: 15,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Row>
            <View
              style={{
                width: 43,
                height: 43,
                borderRadius: 14,
                backgroundColor: colors.surface,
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
              <Text style={{ fontWeight: '900', color: colors.text }}>
                Orvyn Split 2.0
              </Text>
              <Text style={{ fontSize: 12, color: colors.muted, marginTop: 3 }}>
                Manage group events, shared expenses and settlements.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </Row>
        </Pressable>
        {quick.length > 0 && (
          <>
            <SectionTitle
              action={
                <Text
                  onPress={() => router.push('/settings')}
                  style={{
                    fontSize: 12,
                    fontWeight: '800',
                    color: colors.primary,
                  }}
                >
                  Manage
                </Text>
              }
            >
              Quick Add
            </SectionTitle>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 10 }}
            >
              {quick.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => runQuick(item)}
                  style={({ pressed }) => ({
                    width: 145,
                    padding: 14,
                    borderRadius: 18,
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                    marginRight: 10,
                    opacity: pressed ? 0.75 : 1,
                  })}
                >
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 12,
                      backgroundColor: colors.softPrimary,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 12,
                    }}
                  >
                    <Ionicons name="flash" color={colors.primary} size={18} />
                  </View>
                  <Text
                    numberOfLines={1}
                    style={{ fontWeight: '800', color: colors.text }}
                  >
                    {item.name}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '800',
                      color: colors.primary,
                      marginTop: 4,
                    }}
                  >
                    {formatMoney(item.amount_minor, item.currency)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}
        <SectionTitle
          action={
            <Text
              onPress={() => router.navigate('/(tabs)/history')}
              style={{ fontSize: 12, fontWeight: '800', color: colors.primary }}
            >
              See all
            </Text>
          }
        >
          Recent expenses
        </SectionTitle>
        {recent.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: 25 }}>
            <Ionicons name="receipt-outline" size={34} color={colors.primary} />
            <Text
              style={{
                fontWeight: '800',
                color: colors.text,
                fontSize: 16,
                marginTop: 8,
              }}
            >
              Nothing to track yet
            </Text>
            <Copy style={{ textAlign: 'center', marginTop: 4 }}>
              Your expenses will show up here once you add your first one.
            </Copy>
          </Card>
        ) : (
          <Card style={{ paddingVertical: 4 }}>
            {recent.map((item, index) => (
              <View
                key={item.id}
                style={{
                  paddingVertical: 13,
                  borderBottomWidth: index === recent.length - 1 ? 0 : 1,
                  borderBottomColor: colors.border,
                }}
              >
                <Row>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      flex: 1,
                      gap: 11,
                    }}
                  >
                    <View
                      style={{
                        width: 43,
                        height: 43,
                        borderRadius: 15,
                        backgroundColor: colors.surfaceAlt,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons
                        name={
                          categoryGlyph[item.category_name_snapshot] ??
                          'pricetag-outline'
                        }
                        size={21}
                        color={colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: 14,
                          fontWeight: '800',
                          color: colors.text,
                        }}
                      >
                        {item.category_name_snapshot}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: 11,
                          color: colors.muted,
                          marginTop: 3,
                        }}
                      >
                        {item.note ||
                          new Date(item.occurred_at).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '900',
                      color: colors.text,
                    }}
                  >
                    {formatMoney(item.amount_minor, item.currency)}
                  </Text>
                </Row>
              </View>
            ))}
          </Card>
        )}
        <Copy style={{ textAlign: 'center', fontSize: 11, marginTop: 12 }}>
          Your spending data stays on this device.
        </Copy>
      </ScrollView>
    </Screen>
  );
}
