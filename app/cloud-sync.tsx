import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text } from 'react-native';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import {
  Button,
  Card,
  Copy,
  Field,
  Heading,
  Row,
  Screen,
} from '@/components/ui';
import {
  backupToSupabase,
  createSupabaseAccount,
  lastCloudSync,
  loadCloudConfig,
  restoreFromSupabase,
  saveCloudConfig,
} from '@/lib/cloudSync';
import { useAppTheme } from '@/theme/theme';
export default function CloudSync() {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [stamp, setStamp] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    (async () => {
      const config = await loadCloudConfig();
      if (config) {
        setUrl(config.url);
        setKey(config.anonKey);
      }
      setStamp(await lastCloudSync());
    })().catch(() => {});
  }, []);
  async function config() {
    if (!url.trim() || !key.trim() || !/^https:\/\//.test(url.trim()))
      throw new Error('Enter your Supabase project URL and anon public key.');
    const value = { url: url.trim(), anonKey: key.trim() };
    await saveCloudConfig(value);
    return value;
  }
  async function run(action: 'signup' | 'backup' | 'restore') {
    setBusy(true);
    try {
      const c = await config();
      if (!email.trim() || !password)
        throw new Error('Enter your Supabase account email and password.');
      let result: string;
      if (action === 'signup') {
        await createSupabaseAccount(c, email.trim(), password);
        Alert.alert(
          'Account created',
          'Check your email if your Supabase project requires email confirmation, then sign in and create a backup.',
        );
        return;
      }
      if (action === 'backup')
        result = await backupToSupabase(db, c, email.trim(), password);
      else result = await restoreFromSupabase(db, c, email.trim(), password);
      setStamp(result);
      Alert.alert(
        action === 'backup' ? 'Cloud backup complete' : 'Backup restored',
        action === 'backup'
          ? 'Your local data has been backed up to your own Supabase project.'
          : 'Your local data has been replaced with the selected cloud backup.',
      );
    } catch (e) {
      Alert.alert(
        'Could not complete cloud sync',
        e instanceof Error
          ? e.message
          : 'Please check your connection and try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  function confirmRestore() {
    Alert.alert(
      'Replace data on this phone?',
      'Restoring replaces the current local tracker data with your cloud backup. Export a CSV first if you want an extra copy.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore backup',
          style: 'destructive',
          onPress: () => run('restore'),
        },
      ],
    );
  }
  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <Row style={{ marginBottom: 12 }}>
          <Heading style={{ flex: 1 }}>Cloud backup</Heading>
          <Text
            onPress={() => router.back()}
            style={{ color: colors.primary, fontWeight: '900' }}
          >
            Close
          </Text>
        </Row>
        <Copy>
          Connect your own Supabase project. Your financial data is sent
          directly to the project you control, not to a database operated by
          this app developer.
        </Copy>
        <Card>
          <Text
            style={{ fontWeight: '900', color: colors.text, marginBottom: 10 }}
          >
            1. Your Supabase project
          </Text>
          <Field
            label="Project URL"
            value={url}
            onChangeText={setUrl}
            placeholder="https://your-project.supabase.co"
            autoCapitalize="none"
          />
          <Field
            label="Anon / publishable key"
            value={key}
            onChangeText={setKey}
            placeholder="Your project's public anon key"
            autoCapitalize="none"
          />
          <Text
            style={{
              fontWeight: '900',
              color: colors.text,
              marginTop: 6,
              marginBottom: 8,
            }}
          >
            2. Your Supabase account
          </Text>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            autoCapitalize="none"
          />
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Supabase account password"
            autoCapitalize="none"
            secureTextEntry
          />
          <Button
            title="Create Supabase account"
            secondary
            onPress={() => run('signup')}
            loading={busy}
          />
          <Copy style={{ fontSize: 11 }}>
            The password is used for the sign-in request and is not saved by the
            app. Project URL and public key are stored securely on this device.
          </Copy>
        </Card>
        <Card>
          <Text style={{ fontWeight: '900', color: colors.text }}>
            3. Back up or restore
          </Text>
          <Copy>
            First create your Supabase project, run the SQL setup script
            supplied with this V4 project, then create an account above.
          </Copy>
          <Button
            title="Back up to my Supabase"
            onPress={() => run('backup')}
            loading={busy}
          />
          <Button
            title="Restore from my Supabase"
            secondary
            onPress={confirmRestore}
            disabled={busy}
          />
          <Text style={{ fontSize: 12, color: colors.muted, marginTop: 8 }}>
            Last successful backup or restore:{' '}
            {stamp ? new Date(stamp).toLocaleString() : 'Not yet'}
          </Text>
        </Card>
        <Card>
          <Text
            style={{ fontWeight: '900', color: colors.text, marginBottom: 7 }}
          >
            Your data, your project
          </Text>
          <Copy>
            Use only the Supabase anon / publishable key. Never paste a
            service-role key here. Row Level Security must be enabled by the
            supplied SQL policy. Each account can read and write only its own
            backup row.
          </Copy>
          <Copy style={{ fontSize: 11 }}>
            Cloud backup is a manual snapshot, not continuous background sync.
            Use Back up after making changes on this device. Restore replaces
            local data, so make a CSV backup first.
          </Copy>
        </Card>
      </ScrollView>
    </Screen>
  );
}
