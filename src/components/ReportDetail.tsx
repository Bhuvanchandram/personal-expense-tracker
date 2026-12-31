import { useCallback, useState } from 'react';
import { ScrollView, Text, Pressable, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import {
  Card,
  Copy,
  Heading,
  Row,
  Screen,
  Choice,
  PaymentMark,
} from '@/components/ui';
import { formatMoney } from '@/lib/types';
import { useAppTheme } from '@/theme/theme';

type Kind = 'category' | 'payment';
type Range = 'month' | 'last' | 'year' | 'all';
function bounds(range: Range) {
  const now = new Date();
  if (range === 'all')
    return {
      start: '1970-01-01T00:00:00.000Z',
      end: '2999-01-01T00:00:00.000Z',
    };
  if (range === 'year')
    return {
      start: new Date(now.getFullYear(), 0, 1).toISOString(),
      end: new Date(now.getFullYear() + 1, 0, 1).toISOString(),
    };
  const offset = range === 'last' ? 1 : 0;
  return {
    start: new Date(
      now.getFullYear(),
      now.getMonth() - offset,
      1,
    ).toISOString(),
    end: new Date(
      now.getFullYear(),
      now.getMonth() - offset + 1,
      1,
    ).toISOString(),
  };
}
export default function ReportDetail({ kind }: { kind: Kind }) {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();
  const [range, setRange] = useState<Range>('month');
  const [rows, setRows] = useState<any[]>([]);
  const [currency, setCurrency] = useState('INR');
  const [filter, setFilter] = useState('All');
  const load = useCallback(async () => {
    const { start, end } = bounds(range);
    const sql =
      kind === 'category'
        ? `SELECT category_name_snapshot AS label, SUM(amount_minor) AS total, COUNT(*) AS count, currency FROM transactions WHERE occurred_at>=? AND occurred_at<? GROUP BY category_name_snapshot,currency ORDER BY total DESC`
        : `SELECT COALESCE(payment_name_snapshot,'Not specified') AS label, COALESCE(payment_type_snapshot,'other') AS type, SUM(amount_minor) AS total, COUNT(*) AS count, currency FROM transactions WHERE occurred_at>=? AND occurred_at<? GROUP BY payment_name_snapshot,payment_type_snapshot,currency ORDER BY total DESC`;
    const result = await db.getAllAsync<any>(sql, start, end);
    setRows(result);
    setCurrency(result[0]?.currency ?? 'INR');
  }, [db, kind, range]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  const labels = [
    'All',
    ...(kind === 'payment'
      ? ['UPI', 'Cash', 'Debit Card', 'Credit Card', 'Others']
      : Array.from(new Set(rows.map((row) => row.label)))),
  ];
  const filtered = rows.filter(
    (row) =>
      filter === 'All' ||
      (kind === 'payment'
        ? String(row.type) ===
          (filter === 'UPI'
            ? 'upi'
            : filter === 'Cash'
              ? 'cash'
              : filter === 'Debit Card'
                ? 'debit_card'
                : filter === 'Credit Card'
                  ? 'credit_card'
                  : 'other')
        : row.label.toLowerCase() === filter.toLowerCase()),
  );
  const total = filtered.reduce((sum, row) => sum + row.total, 0);
  const title =
    kind === 'category' ? 'Spending by category' : 'Payment breakdown';
  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <Row style={{ marginBottom: 15 }}>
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
            <Ionicons name="arrow-back" size={21} color={colors.text} />
          </Pressable>
          <Text
            style={{
              fontSize: 12,
              fontWeight: '900',
              color: colors.muted,
              letterSpacing: 0.7,
            }}
          >
            YOUR REPORT
          </Text>
          <View style={{ width: 42 }} />
        </Row>
        <Heading style={{ fontSize: 27 }}>{title}</Heading>
        <Copy>
          Highest spending appears first. Choose a time period or filter below.
        </Copy>
        <View
          style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 }}
        >
          {(
            [
              { value: 'month', label: 'This month' },
              { value: 'last', label: 'Last month' },
              { value: 'year', label: 'This year' },
              { value: 'all', label: 'All time' },
            ] as { value: Range; label: string }[]
          ).map((item) => (
            <Choice
              key={item.value}
              title={item.label}
              selected={range === item.value}
              onPress={() => setRange(item.value)}
            />
          ))}
        </View>
        <Text
          style={{
            fontSize: 12,
            fontWeight: '900',
            color: colors.muted,
            marginBottom: 8,
          }}
        >
          FILTER {kind === 'category' ? 'CATEGORIES' : 'PAYMENT TYPES'}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 12 }}
        >
          {labels.map((label) => (
            <Choice
              key={label}
              title={label}
              selected={filter === label}
              onPress={() => setFilter(label)}
            />
          ))}
        </ScrollView>
        <Card
          style={{
            backgroundColor: colors.hero,
            borderColor: colors.hero,
            padding: 18,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              color: '#D8D3FF',
              fontWeight: '800',
              letterSpacing: 0.7,
            }}
          >
            FILTERED TOTAL
          </Text>
          <Text
            style={{
              fontSize: 29,
              fontWeight: '900',
              color: '#FFFFFF',
              marginTop: 7,
            }}
          >
            {formatMoney(total, currency)}
          </Text>
          <Text style={{ fontSize: 12, color: '#D8D3FF', marginTop: 4 }}>
            {filtered.length} {filtered.length === 1 ? 'group' : 'groups'} ·
            Sorted highest to lowest
          </Text>
        </Card>
        {filtered.length === 0 ? (
          <Card>
            <Copy>
              No spending found for this filter. Try another time period.
            </Copy>
          </Card>
        ) : (
          filtered.map((row, index) => (
            <Card
              key={`${row.label}-${row.type ?? ''}-${row.currency ?? ''}`}
              style={{ padding: 15 }}
            >
              <Row>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 11,
                    flex: 1,
                  }}
                >
                  {kind === 'payment' ? (
                    <PaymentMark name={row.label} size={40} />
                  ) : (
                    <View
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 14,
                        backgroundColor: colors.softPrimary,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons
                        name="pricetag-outline"
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '900', color: colors.text }}>
                      {row.label}
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        color: colors.muted,
                        marginTop: 3,
                      }}
                    >
                      {row.count} {row.count === 1 ? 'expense' : 'expenses'} ·{' '}
                      {total ? Math.round((row.total / total) * 100) : 0}%
                    </Text>
                  </View>
                </View>
                <Text style={{ fontWeight: '900', color: colors.text }}>
                  {formatMoney(row.total, row.currency ?? currency)}
                </Text>
              </Row>
              <View
                style={{
                  height: 7,
                  backgroundColor: colors.surfaceAlt,
                  borderRadius: 8,
                  overflow: 'hidden',
                  marginTop: 12,
                }}
              >
                <View
                  style={{
                    height: 7,
                    width: `${total ? (row.total / total) * 100 : 0}%`,
                    backgroundColor:
                      index % 2 === 0 ? colors.primary : colors.accent,
                    borderRadius: 8,
                  }}
                />
              </View>
            </Card>
          ))
        )}
        <Copy style={{ textAlign: 'center', fontSize: 11 }}>
          All figures are calculated on your device.
        </Copy>
      </ScrollView>
    </Screen>
  );
}
