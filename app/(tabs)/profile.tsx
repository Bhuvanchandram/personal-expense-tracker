import { useCallback, useState } from 'react';
import { ScrollView, Text, View, Pressable, Linking } from 'react-native';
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
  Button,
} from '@/components/ui';
import { getSettings } from '@/lib/db';
import { DEVELOPER_NAME, DEVELOPER_GITHUB } from '@/config';
import { useAppTheme } from '@/theme/theme';
export default function Profile() {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();
  const [profile, setProfile] = useState<any>({});
  const load = useCallback(
    async () => setProfile((await getSettings(db)) ?? {}),
    [db],
  );
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  const name =
    [profile.first_name, profile.last_name].filter(Boolean).join(' ') ||
    'Your profile';
  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: '900',
            color: colors.primary,
            letterSpacing: 1,
          }}
        >
          YOUR SPACE
        </Text>
        <Heading style={{ fontSize: 30, marginTop: 4 }}>Profile</Heading>
        <Copy>Make your tracker feel like yours.</Copy>
        <Card style={{ alignItems: 'center', paddingVertical: 25 }}>
          <Avatar icon={profile.profile_icon ?? 'person-circle'} size={88} />
          <Text
            style={{
              fontSize: 22,
              fontWeight: '900',
              color: colors.text,
              marginTop: 13,
            }}
          >
            {name}
          </Text>
          <Text style={{ fontSize: 13, color: colors.muted, marginTop: 4 }}>
            {profile.currency ?? 'INR'} · Saved on this device
          </Text>
          <Button
            title="Edit profile and settings"
            onPress={() => router.push('/settings')}
          />
        </Card>
        <Text
          style={{
            fontSize: 16,
            fontWeight: '900',
            color: colors.text,
            marginBottom: 10,
          }}
        >
          Personalise your app
        </Text>
        <Pressable
          onPress={() => router.push('/split-events')}
          style={{ marginBottom: 9 }}
        >
          <Card style={{ padding: 15, marginBottom: 0 }}>
            <Row>
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  backgroundColor: '#E9F8EF',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="people" size={21} color="#16845B" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '900', color: colors.text }}>
                  Orvyn Split 2.0
                </Text>
                <Text
                  style={{ fontSize: 12, color: colors.muted, marginTop: 3 }}
                >
                  Manage group expenses and settlements
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={19} color={colors.muted} />
            </Row>
          </Card>
        </Pressable>
        <Pressable
          onPress={() => router.push('/cloud-sync')}
          style={{ marginBottom: 9 }}
        >
          <Card style={{ padding: 15, marginBottom: 0 }}>
            <Row>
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
                  name="cloud-upload-outline"
                  size={21}
                  color={colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '900', color: colors.text }}>
                  Cloud backup
                </Text>
                <Text
                  style={{ fontSize: 12, color: colors.muted, marginTop: 3 }}
                >
                  Connect your own Supabase project
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={19} color={colors.muted} />
            </Row>
          </Card>
        </Pressable>
        {[
          {
            icon: 'person-outline',
            title: 'Personal details',
            subtitle: 'Name and profile picture',
          },
          {
            icon: 'color-palette-outline',
            title: 'Appearance',
            subtitle: 'System, Light or Dark theme',
          },
          {
            icon: 'wallet-outline',
            title: 'Payment methods',
            subtitle: 'UPI apps, cash and cards',
          },
          {
            icon: 'finger-print-outline',
            title: 'Fingerprint lock',
            subtitle: profile.app_lock ? 'On' : 'Off',
          },
          {
            icon: 'download-outline',
            title: 'Export expenses',
            subtitle: 'Keep a copy of your spending',
          },
        ].map((item) => (
          <Pressable
            key={item.title}
            onPress={() => router.push('/settings')}
            style={{ marginBottom: 9 }}
          >
            <Card style={{ padding: 15, marginBottom: 0 }}>
              <Row>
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
                    name={item.icon as any}
                    size={21}
                    color={colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: colors.text }}>
                    {item.title}
                  </Text>
                  <Text
                    style={{ fontSize: 12, color: colors.muted, marginTop: 3 }}
                  >
                    {item.subtitle}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={19}
                  color={colors.muted}
                />
              </Row>
            </Card>
          </Pressable>
        ))}
        <Copy style={{ textAlign: 'center', fontSize: 11, marginTop: 10 }}>
          ORVYN · OWN EVERY RUPEE.
        </Copy>
        <Pressable onPress={() => Linking.openURL(DEVELOPER_GITHUB)}>
          <Text
            style={{
              textAlign: 'center',
              fontSize: 12,
              fontWeight: '800',
              color: colors.primary,
              marginTop: 6,
            }}
          >
            Developed by {DEVELOPER_NAME} ↗
          </Text>
        </Pressable>
        <Text
          style={{
            textAlign: 'center',
            fontSize: 10,
            color: colors.muted,
            marginTop: 4,
          }}
        >
          Open source · MIT License
        </Text>
      </ScrollView>
    </Screen>
  );
}
