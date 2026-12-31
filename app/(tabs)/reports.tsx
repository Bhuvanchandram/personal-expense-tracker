import { useCallback, useMemo, useState } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import {
  Screen,
  Heading,
  Copy,
  Card,
  Row,
  SectionTitle,
} from '@/components/ui';
import { formatMoney } from '@/lib/types';
import { useAppTheme } from '@/theme/theme';
const monthLabel = (date: Date) =>
  date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
export default function Reports() {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();
  const [month, setMonth] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [rows, setRows] = useState<any[]>([]);
  const [daily, setDaily] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const load = useCallback(async () => {
    const start = new Date(
      month.getFullYear(),
      month.getMonth(),
      1,
    ).toISOString();
    const end = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      1,
    ).toISOString();
    setRows(
      await db.getAllAsync<any>(
        'SELECT category_name_snapshot AS category,SUM(amount_minor) AS total,COUNT(*) AS count,currency FROM transactions WHERE occurred_at>=? AND occurred_at<? GROUP BY category_name_snapshot,currency ORDER BY total DESC',
        start,
        end,
      ),
    );
    setDaily(
      await db.getAllAsync<any>(
        `SELECT CAST(strftime('%d',occurred_at) AS INTEGER) AS day,SUM(amount_minor) AS total FROM transactions WHERE occurred_at>=? AND occurred_at<? GROUP BY day ORDER BY day`,
        start,
        end,
      ),
    );
    setPayments(
      await db.getAllAsync<any>(
        `SELECT COALESCE(payment_name_snapshot,'Not specified') AS label,SUM(amount_minor) AS total,COUNT(*) AS count FROM transactions WHERE occurred_at>=? AND occurred_at<? GROUP BY payment_name_snapshot ORDER BY total DESC`,
        start,
        end,
      ),
    );
  }, [db, month]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  const total = rows.reduce((s, i) => s + i.total, 0);
  const count = rows.reduce((s, i) => s + i.count, 0);
  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  const average = count
    ? Math.round(
        total /
          Math.max(
            month.getMonth() === new Date().getMonth() &&
              month.getFullYear() === new Date().getFullYear()
              ? new Date().getDate()
              : daysInMonth,
            1,
          ),
      )
    : 0;
  const dailyMax = Math.max(...daily.map((i) => i.total), 1);
  const currency = rows[0]?.currency ?? 'INR';
  const bars = useMemo(
    () =>
      Array.from(
        { length: daysInMonth },
        (_, i) => daily.find((item) => item.day === i + 1)?.total ?? 0,
      ),
    [daily, daysInMonth],
  );
  function shiftMonth(d: number) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + d, 1));
  }
  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 25 }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: '800',
            color: colors.primary,
            letterSpacing: 1,
          }}
        >
          YOUR MONEY, CLEARER
        </Text>
        <Heading style={{ fontSize: 29, marginTop: 4 }}>Reports</Heading>
        <Copy>Understand where your spending goes.</Copy>
        <Card style={{ padding: 13 }}>
          <Row>
            <Pressable onPress={() => shiftMonth(-1)} style={{ padding: 8 }}>
              <Ionicons name="chevron-back" size={21} color={colors.text} />
            </Pressable>
            <Text
              style={{ fontSize: 15, fontWeight: '800', color: colors.text }}
            >
              {monthLabel(month)}
            </Text>
            <Pressable onPress={() => shiftMonth(1)} style={{ padding: 8 }}>
              <Ionicons name="chevron-forward" size={21} color={colors.text} />
            </Pressable>
          </Row>
        </Card>
        <Card
          style={{
            backgroundColor: colors.hero,
            borderColor: colors.hero,
            padding: 20,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: '#D8D3FF',
              fontWeight: '800',
              letterSpacing: 0.7,
            }}
          >
            TOTAL SPENDING
          </Text>
          <Text
            style={{
              fontSize: 32,
              color: '#FFFFFF',
              fontWeight: '900',
              marginTop: 7,
            }}
          >
            {formatMoney(total, currency)}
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
              <Text style={{ fontSize: 11, color: '#D8D3FF' }}>
                Transactions
              </Text>
              <Text
                style={{
                  fontSize: 18,
                  color: '#FFFFFF',
                  fontWeight: '900',
                  marginTop: 3,
                }}
              >
                {count}
              </Text>
            </View>
            <View>
              <Text style={{ fontSize: 11, color: '#D8D3FF' }}>
                Daily average
              </Text>
              <Text
                style={{
                  fontSize: 18,
                  color: '#FFFFFF',
                  fontWeight: '900',
                  marginTop: 3,
                }}
              >
                {formatMoney(average, currency)}
              </Text>
            </View>
            <View>
              <Text style={{ fontSize: 11, color: '#D8D3FF' }}>
                Top category
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 14,
                  color: '#FFFFFF',
                  fontWeight: '900',
                  marginTop: 3,
                  maxWidth: 88,
                }}
              >
                {rows[0]?.category ?? '—'}
              </Text>
            </View>
          </Row>
        </Card>
        <SectionTitle>Daily spending</SectionTitle>
        <Card style={{ padding: 16 }}>
          {daily.length === 0 ? (
            <Copy>No spending recorded for this month yet.</Copy>
          ) : (
            <>
              <Row style={{ alignItems: 'flex-end', height: 132, gap: 3 }}>
                {bars.map((value, index) => (
                  <View
                    key={index}
                    style={{
                      flex: 1,
                      height: '100%',
                      justifyContent: 'flex-end',
                      alignItems: 'center',
                    }}
                  >
                    <View
                      style={{
                        width: '78%',
                        minHeight: value > 0 ? 4 : 2,
                        height: `${Math.max((value / dailyMax) * 100, value > 0 ? 5 : 2)}%`,
                        backgroundColor:
                          value > 0 ? colors.primary : colors.surfaceAlt,
                        borderRadius: 4,
                      }}
                    />
                  </View>
                ))}
              </Row>
              <Row style={{ marginTop: 10 }}>
                <Text style={{ fontSize: 10, color: colors.muted }}>
                  1 {month.toLocaleDateString(undefined, { month: 'short' })}
                </Text>
                <Text style={{ fontSize: 10, color: colors.muted }}>
                  {daysInMonth}{' '}
                  {month.toLocaleDateString(undefined, { month: 'short' })}
                </Text>
              </Row>
            </>
          )}
        </Card>
        <SectionTitle
          action={
            <Pressable onPress={() => router.push('/reports/categories')}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '800',
                  color: colors.primary,
                }}
              >
                View all
              </Text>
            </Pressable>
          }
        >
          Spending by category
        </SectionTitle>
        <Pressable onPress={() => router.push('/reports/categories')}>
          <Card style={{ padding: 16 }}>
            {rows.length === 0 ? (
              <Copy>No category data for this month.</Copy>
            ) : (
              <>
                {rows.slice(0, 4).map((item, index) => (
                  <View
                    key={item.category}
                    style={{
                      marginBottom:
                        index === Math.min(rows.length, 4) - 1 ? 0 : 15,
                    }}
                  >
                    <Row>
                      <Text
                        style={{
                          fontWeight: '800',
                          color: colors.text,
                          fontSize: 13,
                        }}
                      >
                        {item.category}
                      </Text>
                      <Text
                        style={{
                          fontWeight: '800',
                          color: colors.text,
                          fontSize: 13,
                        }}
                      >
                        {formatMoney(item.total, currency)}
                      </Text>
                    </Row>
                    <View
                      style={{
                        height: 8,
                        borderRadius: 8,
                        backgroundColor: colors.surfaceAlt,
                        overflow: 'hidden',
                        marginTop: 8,
                      }}
                    >
                      <View
                        style={{
                          height: 8,
                          width: `${total ? (item.total / total) * 100 : 0}%`,
                          backgroundColor: [
                            colors.primary,
                            colors.accent,
                            '#F3A64A',
                            '#E879A8',
                          ][index % 4],
                          borderRadius: 8,
                        }}
                      />
                    </View>
                    <Text
                      style={{
                        fontSize: 10,
                        color: colors.muted,
                        marginTop: 4,
                      }}
                    >
                      {total ? Math.round((item.total / total) * 100) : 0}% ·{' '}
                      {item.count} expenses
                    </Text>
                  </View>
                ))}
                <Row style={{ marginTop: 13 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: colors.primary,
                      fontWeight: '900',
                    }}
                  >
                    Explore all categories
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={17}
                    color={colors.primary}
                  />
                </Row>
              </>
            )}
          </Card>
        </Pressable>
        <SectionTitle
          action={
            <Pressable onPress={() => router.push('/reports/payments')}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '800',
                  color: colors.primary,
                }}
              >
                View all
              </Text>
            </Pressable>
          }
        >
          Payment breakdown
        </SectionTitle>
        <Pressable onPress={() => router.push('/reports/payments')}>
          <Card style={{ padding: 16 }}>
            {payments.length === 0 ? (
              <Copy>No payment data for this month.</Copy>
            ) : (
              <>
                {payments.slice(0, 4).map((item) => (
                  <Row
                    key={item.label}
                    style={{
                      paddingVertical: 8,
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '800', color: colors.text }}>
                        {item.label}
                      </Text>
                      <Text
                        style={{
                          fontSize: 10,
                          color: colors.muted,
                          marginTop: 3,
                        }}
                      >
                        {item.count} expenses
                      </Text>
                    </View>
                    <Text style={{ fontWeight: '900', color: colors.text }}>
                      {formatMoney(item.total, currency)}
                    </Text>
                  </Row>
                ))}
                <Row style={{ marginTop: 13 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: colors.primary,
                      fontWeight: '900',
                    }}
                  >
                    Explore payment methods
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={17}
                    color={colors.primary}
                  />
                </Row>
              </>
            )}
          </Card>
        </Pressable>
        <Copy style={{ textAlign: 'center', fontSize: 11 }}>
          Reports are calculated locally from your saved expenses.
        </Copy>
      </ScrollView>
    </Screen>
  );
}
