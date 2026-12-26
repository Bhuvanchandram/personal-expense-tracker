
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

import {
  Button,
  Card,
  Copy,
  Field,
  Heading,
  Row,
  Screen,
  Choice,
} from '@/components/ui';

import { getSettings, listCategories } from '@/lib/db';
import {
  saveSplit,
  listSplits,
  getSplitPeople,
} from '@/lib/split';

import {
  APP_NAME,
  APP_WEBSITE_URL,
  APP_APK_URL,
} from '@/config';

import {
  formatMoney,
  parseAmount,
} from '@/lib/types';

import { useAppTheme } from '@/theme/theme';

type Person = {
  id: string;
  name: string;
  value: string;
};

type ReceiptPerson = {
  name: string;
  share_minor: number;
};

type ReceiptData = {
  title: string;
  total_minor: number;
  currency: string;
};

function SplitReceipt({
  data,
  participants,
}: {
  data: ReceiptData;
  participants: ReceiptPerson[];
}) {
  return (
    <View
      collapsable={false}
      style={{
        width: 300,
        backgroundColor: '#F7FBF8',
        padding: 18,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: '#D7E9DF',
      }}
    >
      <View
        style={{
          alignItems: 'center',
          paddingBottom: 14,
          borderBottomWidth: 1,
          borderBottomColor: '#D7E9DF',
        }}
      >
        <View
          style={{
            width: 46,
            height: 46,
            borderRadius: 15,
            backgroundColor: '#DDF4E8',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 8,
          }}
        >
          <Ionicons
            name="receipt-outline"
            size={25}
            color="#137A51"
          />
        </View>

        <Text
          style={{
            fontSize: 12,
            fontWeight: '900',
            letterSpacing: 1.4,
            color: '#137A51',
          }}
        >
          SPLIT RECEIPT
        </Text>

        <Text
          style={{
            fontSize: 21,
            fontWeight: '900',
            color: '#163A2B',
            marginTop: 5,
            textAlign: 'center',
          }}
        >
          {APP_NAME}
        </Text>

        <Text
          style={{
            fontSize: 14,
            fontWeight: '700',
            color: '#52665B',
            marginTop: 4,
          }}
        >
          {data.title}
        </Text>
      </View>

      <View style={{ paddingTop: 14, paddingBottom: 8 }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingBottom: 9,
            borderBottomWidth: 1,
            borderBottomColor: '#D7E9DF',
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: '800',
              color: '#52665B',
            }}
          >
            PERSON
          </Text>

          <Text
            style={{
              fontSize: 12,
              fontWeight: '800',
              color: '#52665B',
            }}
          >
            SHARE
          </Text>
        </View>

        {participants.map((person, index) => (
          <View
            key={`${person.name}-${index}`}
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: 11,
              borderBottomWidth: 1,
              borderBottomColor: '#E4EFE8',
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontSize: 14,
                fontWeight: '700',
                color: '#163A2B',
                flex: 1,
                marginRight: 10,
              }}
            >
              {person.name}
            </Text>

            <Text
              style={{
                fontSize: 14,
                fontWeight: '900',
                color: '#168653',
              }}
            >
              {formatMoney(person.share_minor, data.currency)}
            </Text>
          </View>
        ))}
      </View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#E5F5EB',
          borderRadius: 13,
          padding: 13,
          marginTop: 8,
        }}
      >
        <Text
          style={{
            fontSize: 14,
            fontWeight: '900',
            color: '#163A2B',
          }}
        >
          TOTAL
        </Text>

        <Text
          style={{
            fontSize: 18,
            fontWeight: '900',
            color: '#137A51',
          }}
        >
          {formatMoney(data.total_minor, data.currency)}
        </Text>
      </View>

      <View
        style={{
          paddingTop: 15,
          marginTop: 13,
          borderTopWidth: 1,
          borderTopColor: '#D7E9DF',
          gap: 5,
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontWeight: '900',
            color: '#137A51',
            letterSpacing: 0.8,
          }}
        >
          SPLIT SORTED BY {APP_NAME.toUpperCase()}
        </Text>

        <Text style={{ fontSize: 11, color: '#52665B' }}>
          Track your spending with the app
        </Text>

        <Text
          style={{
            fontSize: 11,
            fontWeight: '700',
            color: '#1469B8',
          }}
        >
          {APP_WEBSITE_URL}
        </Text>

        <Text
          style={{
            fontSize: 11,
            color: '#52665B',
            marginTop: 3,
          }}
        >
          Get the Android app
        </Text>

        <Text
          style={{
            fontSize: 11,
            fontWeight: '700',
            color: '#1469B8',
          }}
        >
          {APP_APK_URL}
        </Text>
      </View>
    </View>
  );
}

export default function SplitScreen() {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();

  const receiptRef = useRef<any>(null);

  const [mode, setMode] = useState<
    'equal' | 'amount' | 'percent'
  >('equal');

  const [title, setTitle] = useState('Meal');
  const [total, setTotal] = useState('1000');
  const [currency, setCurrency] = useState('INR');

  const [categories, setCategories] = useState<any[]>([]);
  const [categoryId, setCategoryId] = useState('');

  const [people, setPeople] = useState<Person[]>([
    { id: 'self', name: 'You', value: '' },
    { id: 'p1', name: 'Friend 1', value: '' },
    { id: 'p2', name: 'Friend 2', value: '' },
  ]);

  const [history, setHistory] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [sharing, setSharing] = useState(false);

  const [
    shareOverride,
    setShareOverride,
  ] = useState<{
    data: ReceiptData;
    participants: ReceiptPerson[];
  } | null>(null);

  const totalMinor = parseAmount(total) || 0;

  useEffect(() => {
    (async () => {
      const settings = await getSettings(db);

      setCurrency(settings?.currency ?? 'INR');

      const cats = await listCategories(db);

      setCategories(cats);

      setCategoryId(
        cats.find(
          (c) => c.name.toLowerCase() === 'food'
        )?.id ?? cats[0]?.id ?? ''
      );

      const name = [
        settings?.first_name,
        settings?.last_name,
      ]
        .filter(Boolean)
        .join(' ') || 'You';

      setPeople((current) =>
        current.map((person, index) =>
          index === 0
            ? { ...person, name }
            : person
        )
      );

      setHistory(await listSplits(db));
    })().catch((error) => {
      console.error('Could not load split data:', error);
    });
  }, [db]);

  const computed = useMemo(() => {
    if (!people.length) return [];

    if (mode === 'equal') {
      const each = Math.floor(
        totalMinor / people.length
      );

      return people.map((person, index) => {
        const share =
          index === 0
            ? totalMinor - each * (people.length - 1)
            : each;

        return {
          ...person,
          share,
          percent: totalMinor
            ? (share / totalMinor) * 100
            : 0,
        };
      });
    }

    if (mode === 'amount') {
      return people.map((person) => {
        const share = parseAmount(person.value) || 0;

        return {
          ...person,
          share,
          percent: totalMinor
            ? (share / totalMinor) * 100
            : 0,
        };
      });
    }

    const percents = people.map((person) =>
      Math.max(0, Number(person.value) || 0)
    );

    const raw = percents.map(
      (value) => (totalMinor * value) / 100
    );

    const rounded = raw.map(Math.floor);

    const remaining =
      totalMinor -
      rounded.reduce((sum, value) => sum + value, 0);

    const order = raw
      .map((value, index) => ({
        index,
        remainder: value - Math.floor(value),
      }))
      .sort((a, b) => b.remainder - a.remainder);

    for (let i = 0; i < remaining; i++) {
      rounded[order[i % order.length].index]++;
    }

    return people.map((person, index) => ({
      ...person,
      share: rounded[index],
      percent: percents[index],
    }));
  }, [people, mode, totalMinor]);

  const allocated = computed.reduce(
    (sum, person) => sum + person.share,
    0
  );

  const percentTotal = people.reduce(
    (sum, person) => sum + (Number(person.value) || 0),
    0
  );

  const splitValuesValid =
    mode === 'percent'
      ? Math.abs(percentTotal - 100) < 0.01
      : allocated === totalMinor;

  const valid =
    totalMinor > 0 &&
    splitValuesValid &&
    allocated === totalMinor &&
    people.every((person) => person.name.trim()) &&
    people.length >= 2;

  function update(
    id: string,
    patch: Partial<Person>
  ) {
    setPeople((current) =>
      current.map((person) =>
        person.id === id
          ? { ...person, ...patch }
          : person
      )
    );
  }

  async function create() {
    if (!valid) {
      Alert.alert(
        'Check the split',
        'Make sure every person has a name and the shares add up to the full bill.'
      );
      return;
    }

    setSaving(true);

    try {
      await saveSplit(db, {
        title,
        totalMinor,
        currency,
        splitType: mode,
        categoryId,
        people: computed.map((person) => ({
          name: person.name,
          shareMinor: person.share,
          percent: person.percent,
          isSelf: person.id === 'self',
        })),
      });

      setHistory(await listSplits(db));

      Alert.alert(
        'Split saved',
        'Only your share has been added to your expenses.'
      );
    } catch (error) {
      Alert.alert(
        'Could not save this split',
        error instanceof Error
          ? error.message
          : 'Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function shareImage(
    data: ReceiptData,
    participants: ReceiptPerson[]
  ) {
    if (!receiptRef.current) {
      Alert.alert(
        'Receipt not ready',
        'Please try again in a moment.'
      );
      return;
    }

    setSharing(true);
    setShareOverride({ data, participants });

    try {
      // Allow React Native to render the selected receipt first.
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          setTimeout(resolve, 200);
        });
      });

      // Capture the receipt as a PNG.
      const uri = await receiptRef.current.capture();

      if (!uri) {
        throw new Error(
          'Could not create the receipt image.'
        );
      }

      // Check whether native sharing is available.
      const available = await Sharing.isAvailableAsync();

      if (!available) {
        throw new Error(
          'Sharing is not available on this device.'
        );
      }

      // Open Android's native share sheet with the PNG.
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share your split receipt',
        UTI: 'public.png',
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Please try again.';

      Alert.alert(
        'Could not share the split',
        message
      );
    } finally {
      setShareOverride(null);
      setSharing(false);
    }
  }

  async function shareExisting(item: any) {
    try {
      const participants = await getSplitPeople(
        db,
        item.id
      );

      await shareImage(
        {
          title: item.title,
          total_minor: item.total_minor,
          currency: item.currency,
        },
        participants.map((person) => ({
          name: person.name,
          share_minor: person.share_minor,
        }))
      );
    } catch {
      Alert.alert(
        'Could not load this split',
        'Please try again.'
      );
    }
  }

  async function shareNew() {
    await shareImage(
      {
        title,
        total_minor: totalMinor,
        currency,
      },
      computed.map((person) => ({
        name: person.name,
        share_minor: person.share,
      }))
    );
  }

  const fieldStyle = {
    padding: 10,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
  };

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <Row style={{ marginBottom: 14 }}>
          <Pressable
            onPress={() => router.back()}
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.surfaceAlt,
            }}
          >
            <Ionicons
              name="arrow-back"
              size={21}
              color={colors.text}
            />
          </Pressable>

          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: '900',
                letterSpacing: 1,
                color: colors.primary,
              }}
            >
              BETA FEATURE
            </Text>

            <Heading
              style={{
                fontSize: 27,
                marginBottom: 0,
              }}
            >
              Split a bill
            </Heading>
          </View>

          <View style={{ width: 42 }} />
        </Row>

        <Copy>
          Share a meal, trip or group purchase. Only your part
          is counted as your expense.
        </Copy>

        <Card>
          <Field
            label="What was this for?"
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Dinner at a restaurant"
          />

          <Field
            label={`Total bill (${currency})`}
            value={total}
            onChangeText={setTotal}
            keyboardType="decimal-pad"
          />

          <Text
            style={{
              fontWeight: '900',
              color: colors.text,
              marginBottom: 9,
            }}
          >
            What kind of expense is this?
          </Text>

          <Row
            style={{
              justifyContent: 'flex-start',
              flexWrap: 'wrap',
            }}
          >
            {categories.map((category) => (
              <Choice
                key={category.id}
                title={category.name}
                selected={categoryId === category.id}
                onPress={() => setCategoryId(category.id)}
              />
            ))}
          </Row>

          <Text
            style={{
              fontWeight: '900',
              color: colors.text,
              marginBottom: 9,
              marginTop: 8,
            }}
          >
            How would you like to split?
          </Text>

          <Row
            style={{
              justifyContent: 'flex-start',
              flexWrap: 'wrap',
            }}
          >
            <Choice
              title="Equally"
              selected={mode === 'equal'}
              onPress={() => setMode('equal')}
            />

            <Choice
              title="By amount"
              selected={mode === 'amount'}
              onPress={() => setMode('amount')}
            />

            <Choice
              title="By percentage"
              selected={mode === 'percent'}
              onPress={() => setMode('percent')}
            />
          </Row>

          {people.map((person, index) => (
            <View
              key={person.id}
              style={{
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <Row>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontWeight: '900',
                      marginBottom: 5,
                      color: colors.text,
                    }}
                  >
                    {person.id === 'self'
                      ? 'Your share'
                      : `Friend ${index}`}
                  </Text>

                  <TextInput
                    value={person.name}
                    onChangeText={(value) =>
                      update(person.id, { name: value })
                    }
                    placeholder="Person's name"
                    placeholderTextColor={colors.muted}
                    editable={person.id !== 'self'}
                    style={fieldStyle}
                  />
                </View>

                {mode !== 'equal' && (
                  <View style={{ width: 118 }}>
                    <Text
                      style={{
                        fontSize: 11,
                        marginBottom: 5,
                        color: colors.text,
                      }}
                    >
                      {mode === 'amount'
                        ? `Amount (${currency})`
                        : 'Share (%)'}
                    </Text>

                    <TextInput
                      value={person.value}
                      onChangeText={(value) =>
                        update(person.id, { value })
                      }
                      keyboardType="decimal-pad"
                      placeholder={
                        mode === 'amount' ? '0.00' : '0'
                      }
                      placeholderTextColor={colors.muted}
                      style={fieldStyle}
                    />
                  </View>
                )}

                {person.id !== 'self' && (
                  <Pressable
                    accessibilityLabel={`Remove ${person.name}`}
                    onPress={() =>
                      setPeople((current) =>
                        current.filter(
                          (item) => item.id !== person.id
                        )
                      )
                    }
                    style={{ padding: 6 }}
                  >
                    <Ionicons
                      name="close-circle-outline"
                      size={20}
                      color={colors.danger}
                    />
                  </Pressable>
                )}
              </Row>

              <Text
                style={{
                  fontWeight: '800',
                  marginTop: 7,
                  color: colors.primary,
                }}
              >
                {formatMoney(
                  computed[index]?.share ?? 0,
                  currency
                )}
                {' · '}
                {(computed[index]?.percent ?? 0).toFixed(1)}%
              </Text>
            </View>
          ))}

          <Pressable
            onPress={() =>
              setPeople((current) => [
                ...current,
                {
                  id: `p${Date.now()}`,
                  name: `Friend ${current.length}`,
                  value: '',
                },
              ])
            }
            style={{
              padding: 12,
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                fontWeight: '900',
                color: colors.primary,
              }}
            >
              ＋ Add another person
            </Text>
          </Pressable>

          <Row>
            <Text
              style={{
                fontWeight: '800',
                color: colors.text,
              }}
            >
              Allocated
            </Text>

            <Text
              style={{
                fontWeight: '900',
                color: colors.text,
              }}
            >
              {formatMoney(allocated, currency)}
              {' / '}
              {formatMoney(totalMinor, currency)}
            </Text>
          </Row>

          <Text
            style={{
              fontSize: 12,
              color: valid ? colors.success : colors.danger,
              marginTop: 6,
            }}
          >
            {valid
              ? 'The split adds up correctly.'
              : 'Adjust shares so they add up to the total bill.'}
          </Text>

          <Button
            title="Save split"
            onPress={create}
            loading={saving}
            disabled={!valid || saving}
          />

          <Button
            title={
              sharing
                ? 'Preparing image…'
                : 'Share split as image'
            }
            secondary
            onPress={shareNew}
            disabled={!valid || sharing}
            loading={sharing}
          />

          <Copy style={{ fontSize: 11 }}>
            Your friends receive a designed receipt image.
            The website and app download links are included
            inside the receipt.
          </Copy>
        </Card>

        <Heading
          style={{
            fontSize: 20,
            marginTop: 8,
          }}
        >
          Recent splits
        </Heading>

        {history.length === 0 ? (
          <Copy>
            Your saved bill splits will appear here.
          </Copy>
        ) : (
          history.map((item) => (
            <Card
              key={item.id}
              style={{ padding: 14 }}
            >
              <Row>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontWeight: '900',
                      color: colors.text,
                    }}
                  >
                    {item.title}
                  </Text>

                  <Copy style={{ marginBottom: 0 }}>
                    {item.people_count} people ·{' '}
                    {new Date(
                      item.created_at
                    ).toLocaleDateString()}
                  </Copy>
                </View>

                <Text
                  style={{
                    fontWeight: '900',
                    color: colors.text,
                  }}
                >
                  {formatMoney(
                    item.total_minor,
                    item.currency
                  )}
                </Text>
              </Row>

              <Pressable
                onPress={() => shareExisting(item)}
                style={{
                  paddingTop: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Ionicons
                  name="logo-whatsapp"
                  size={18}
                  color="#25A366"
                />

                <Text
                  style={{
                    fontWeight: '900',
                    color: '#25A366',
                  }}
                >
                  Share receipt image
                </Text>
              </Pressable>
            </Card>
          ))
        )}

        <Copy
          style={{
            textAlign: 'center',
            fontSize: 11,
          }}
        >
          Beta feature · Shared receipts include app
          information and download links.
        </Copy>

        <Heading
          style={{
            fontSize: 19,
            marginTop: 10,
          }}
        >
          Share preview
        </Heading>

        <Copy>
          This is how the bill will look when you send it.
        </Copy>

        <ViewShot
          ref={receiptRef}
          options={{
            format: 'png',
            quality: 1,
            result: 'tmpfile',
          }}
          style={{
            alignSelf: 'center',
            marginBottom: 18,
          }}
        >
          <SplitReceipt
            data={
              shareOverride?.data ?? {
                title,
                total_minor: totalMinor,
                currency,
              }
            }
            participants={
              shareOverride?.participants ??
              computed.map((person) => ({
                name: person.name,
                share_minor: person.share,
              }))
            }
          />
        </ViewShot>
      </ScrollView>
    </Screen>
  );
}
