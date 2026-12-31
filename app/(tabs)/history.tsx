import { useCallback, useMemo, useState } from 'react';
import { ScrollView, Text, Alert, Pressable, View } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import {
  Screen,
  Heading,
  Copy,
  Field,
  Card,
  Row,
  SectionTitle,
} from '@/components/ui';
import { listExpenses, deleteExpense, listCategories } from '@/lib/db';
import { formatMoney } from '@/lib/types';
import { useAppTheme } from '@/theme/theme';

export default function History() {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();
  const [rows, setRows] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'highest'>('newest');
  const load = useCallback(async () => {
    setRows(await listExpenses(db, search));
    setCategories(await listCategories(db));
  }, [db, search]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  const visible = useMemo(() => {
    const result = rows.filter(
      (item) => category === 'All' || item.category_id === category,
    );
    if (sort === 'oldest') result.reverse();
    if (sort === 'highest')
      result.sort((a, b) => b.amount_minor - a.amount_minor);
    return result;
  }, [rows, category, sort]);
  const total = visible.reduce((sum, item) => sum + item.amount_minor, 0);
  async function remove(id: string) {
    Alert.alert('Delete this expense?', 'This action cannot be undone.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Delete expense',
        style: 'destructive',
        onPress: async () => {
          await deleteExpense(db, id);
          await load();
        },
      },
    ]);
  }
  return (
    <Screen style={{ paddingTop: 14 }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: '800',
            color: colors.primary,
            letterSpacing: 1,
          }}
        >
          YOUR ACTIVITY
        </Text>
        <Heading style={{ fontSize: 29, marginTop: 4 }}>
          Expense history
        </Heading>
        <Copy>Find and review every expense you&apos;ve recorded.</Copy>
        <Field
          label="Search expenses"
          value={search}
          onChangeText={setSearch}
          placeholder="Search notes, categories or amount"
          autoCapitalize="none"
        />
        <Card
          style={{
            backgroundColor: colors.hero,
            borderColor: colors.hero,
            padding: 17,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              color: '#D8D3FF',
              fontWeight: '800',
              letterSpacing: 0.6,
            }}
          >
            FILTERED SPENDING
          </Text>
          <Text
            style={{
              fontSize: 27,
              color: '#FFFFFF',
              fontWeight: '900',
              marginTop: 5,
            }}
          >
            {formatMoney(total, visible[0]?.currency ?? 'INR')}
          </Text>
          <Text style={{ fontSize: 12, color: '#D8D3FF', marginTop: 3 }}>
            {visible.length}{' '}
            {visible.length === 1 ? 'transaction' : 'transactions'}
          </Text>
        </Card>
        <SectionTitle>Category</SectionTitle>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 6 }}
        >
          <Pressable
            onPress={() => setCategory('All')}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 20,
              marginRight: 7,
              backgroundColor:
                category === 'All' ? colors.primary : colors.surface,
              borderWidth: 1,
              borderColor: category === 'All' ? colors.primary : colors.border,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: '800',
                color: category === 'All' ? '#FFFFFF' : colors.text,
              }}
            >
              All
            </Text>
          </Pressable>
          {categories.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setCategory(item.id)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderRadius: 20,
                marginRight: 7,
                backgroundColor:
                  category === item.id ? colors.primary : colors.surface,
                borderWidth: 1,
                borderColor:
                  category === item.id ? colors.primary : colors.border,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '800',
                  color: category === item.id ? '#FFFFFF' : colors.text,
                }}
              >
                {item.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <SectionTitle
          action={
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {(
                [
                  { value: 'newest', label: 'Newest' },
                  { value: 'oldest', label: 'Oldest' },
                  { value: 'highest', label: 'Highest' },
                ] as const
              ).map((item) => (
                <Pressable
                  key={item.value}
                  onPress={() => setSort(item.value)}
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 6,
                    borderRadius: 9,
                    backgroundColor:
                      sort === item.value
                        ? colors.softPrimary
                        : colors.surfaceAlt,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: '800',
                      color:
                        sort === item.value ? colors.primary : colors.muted,
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          }
        >
          Transactions
        </SectionTitle>
        {visible.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: 25 }}>
            <Ionicons name="search-outline" size={30} color={colors.muted} />
            <Text
              style={{ fontWeight: '800', color: colors.text, marginTop: 8 }}
            >
              No matching expenses
            </Text>
            <Copy style={{ textAlign: 'center' }}>
              Try another search or category.
            </Copy>
          </Card>
        ) : (
          visible.map((item) => (
            <Card key={item.id} style={{ padding: 15 }}>
              <Row>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontWeight: '800',
                      color: colors.text,
                      fontSize: 15,
                    }}
                  >
                    {item.category_name_snapshot}
                  </Text>
                  <Text
                    style={{ fontSize: 11, color: colors.muted, marginTop: 4 }}
                  >
                    {new Date(item.occurred_at).toLocaleString()}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '900',
                    color: colors.text,
                  }}
                >
                  {formatMoney(item.amount_minor, item.currency)}
                </Text>
              </Row>
              {!!item.note && (
                <Text
                  style={{ color: colors.muted, fontSize: 12, marginTop: 8 }}
                >
                  {item.note}
                </Text>
              )}
              {!!item.edited_at && (
                <Text
                  style={{
                    color: colors.primary,
                    fontSize: 10,
                    fontWeight: '800',
                    marginTop: 6,
                  }}
                >
                  EDITED
                </Text>
              )}
              <View
                style={{
                  height: 1,
                  backgroundColor: colors.border,
                  marginVertical: 12,
                }}
              />
              <Row>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/expense/add',
                      params: { id: item.id },
                    })
                  }
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                >
                  <Ionicons
                    name="create-outline"
                    color={colors.primary}
                    size={17}
                  />
                  <Text
                    style={{
                      fontWeight: '800',
                      color: colors.primary,
                      fontSize: 12,
                    }}
                  >
                    Edit
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => remove(item.id)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                >
                  <Ionicons
                    name="trash-outline"
                    color={colors.danger}
                    size={16}
                  />
                  <Text
                    style={{
                      fontWeight: '800',
                      color: colors.danger,
                      fontSize: 12,
                    }}
                  >
                    Delete
                  </Text>
                </Pressable>
              </Row>
            </Card>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}
