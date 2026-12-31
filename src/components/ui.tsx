import React from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { siGooglepay, siPhonepe, siPaytm } from 'simple-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/theme/theme';

export function Screen({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        uiStyles.screen,
        { backgroundColor: colors.background },
        style,
        { paddingTop: Math.max(insets.top + 8, 18) },
      ]}
    >
      {children}
    </View>
  );
}
export function Heading({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const { colors } = useAppTheme();
  return (
    <Text style={[uiStyles.heading, { color: colors.text }, style]}>
      {children}
    </Text>
  );
}
export function Copy({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const { colors } = useAppTheme();
  return (
    <Text style={[uiStyles.copy, { color: colors.muted }, style]}>
      {children}
    </Text>
  );
}
export function SectionTitle({
  children,
  action,
}: {
  children: string;
  action?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={uiStyles.sectionTitle}>
      <Text style={[uiStyles.sectionText, { color: colors.text }]}>
        {children}
      </Text>
      {action}
    </View>
  );
}
export function Button({
  title,
  onPress,
  secondary = false,
  danger = false,
  disabled = false,
  loading = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
}) {
  const { colors } = useAppTheme();
  const backgroundColor = danger
    ? colors.danger
    : secondary
      ? colors.softPrimary
      : colors.primary;
  const color = secondary ? colors.primary : '#FFFFFF';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        uiStyles.button,
        {
          backgroundColor,
          opacity: disabled ? 0.45 : pressed ? 0.82 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <Text style={[uiStyles.buttonText, { color }]}>{title}</Text>
      )}
    </Pressable>
  );
}
export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline = false,
  autoCapitalize = 'sentences',
  secureTextEntry = false,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: any;
  multiline?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  secureTextEntry?: boolean;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={uiStyles.fieldWrap}>
      <Text style={[uiStyles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboardType}
        multiline={multiline}
        autoCapitalize={autoCapitalize}
        secureTextEntry={secureTextEntry}
        selectionColor={colors.primary}
        style={[
          uiStyles.input,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            color: colors.text,
          },
          multiline && uiStyles.multiline,
        ]}
      />
    </View>
  );
}
export function Choice({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        uiStyles.choice,
        {
          borderColor: selected ? colors.primary : colors.border,
          backgroundColor: selected ? colors.softPrimary : colors.surface,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text
        style={{
          color: selected ? colors.primary : colors.text,
          fontWeight: '700',
          fontSize: 13,
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        uiStyles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function Row({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[uiStyles.row, style]}>{children}</View>;
}
const avatarGlyphs: Record<string, keyof typeof Ionicons.glyphMap> = {
  'person-circle': 'person-circle',
  person: 'person',
  man: 'man',
  woman: 'woman',
  happy: 'happy',
  sunny: 'sunny',
  rocket: 'rocket',
  paw: 'paw',
  flower: 'flower',
  planet: 'planet',
  sparkles: 'sparkles',
  leaf: 'leaf',
  star: 'star',
  alien: 'planet',
  game: 'game-controller',
  cat: 'paw',
  moon: 'moon',
  heart: 'heart',
};
const avatarPalettes: Record<
  string,
  { background: string; foreground: string }
> = {
  man: { background: '#E5F1FF', foreground: '#3476C5' },
  woman: { background: '#FCE8F1', foreground: '#C24E88' },
  happy: { background: '#FFF1D8', foreground: '#C27A20' },
  rocket: { background: '#ECE8FF', foreground: '#6753C8' },
  paw: { background: '#E8F5E9', foreground: '#3D8A57' },
  flower: { background: '#FBE8F5', foreground: '#B84D92' },
  planet: { background: '#E8EEFF', foreground: '#536AC2' },
  sparkles: { background: '#FFF4D8', foreground: '#B88720' },
  leaf: { background: '#E5F5E9', foreground: '#31885A' },
  star: { background: '#FFF0D5', foreground: '#C28A21' },
  moon: { background: '#E8EAFE', foreground: '#6566B5' },
  heart: { background: '#FFE8EC', foreground: '#C64C65' },
  glasses: { background: '#E6F2F5', foreground: '#397C8A' },
  game: { background: '#EEE8FF', foreground: '#7153C5' },
  alien: { background: '#E7F5E7', foreground: '#43894A' },
};
export function Avatar({
  icon = 'person-circle',
  size = 48,
}: {
  icon?: string;
  size?: number;
}) {
  const { colors } = useAppTheme();
  const glyph = avatarGlyphs[icon] ?? 'person-circle';
  const palette = avatarPalettes[icon];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: palette?.background ?? colors.softPrimary,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Ionicons
        name={glyph}
        size={size * 0.53}
        color={palette?.foreground ?? colors.primary}
      />
    </View>
  );
}
const paymentStyles: Record<
  string,
  { background: string; foreground: string }
> = {
  'google pay': { background: '#FFFFFF', foreground: '#4285F4' },
  phonepe: { background: '#FFFFFF', foreground: '#5F259F' },
  paytm: { background: '#FFFFFF', foreground: '#002970' },
  bhim: { background: '#FFFFFF', foreground: '#4B5563' },
  upi: { background: '#FFFFFF', foreground: '#4B5563' },
  cash: { background: '#E7F6EF', foreground: '#16845B' },
  'debit card': { background: '#E9EEFF', foreground: '#344DAD' },
  'credit card': { background: '#F1EAFE', foreground: '#6D42B5' },
};
export function PaymentMark({
  name,
  size = 38,
}: {
  name: string;
  size?: number;
}) {
  const key = name.toLowerCase().trim();
  const item = paymentStyles[key] ?? {
    background: '#EAE8FF',
    foreground: '#5546E8',
  };
  const icon =
    key === 'google pay'
      ? siGooglepay
      : key === 'phonepe'
        ? siPhonepe
        : key === 'paytm'
          ? siPaytm
          : null;
  const cardIcon = key.includes('debit')
    ? 'card-outline'
    : key.includes('credit')
      ? 'card'
      : key === 'cash'
        ? 'cash-outline'
        : key === 'upi'
          ? 'phone-portrait-outline'
          : null;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.25,
        backgroundColor: item.background,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        overflow: 'hidden',
      }}
    >
      {icon ? (
        <Svg width={size * 0.72} height={size * 0.72} viewBox="0 0 24 24">
          <Path d={icon.path} fill={`#${icon.hex}`} />
        </Svg>
      ) : cardIcon ? (
        <Ionicons
          name={cardIcon as keyof typeof Ionicons.glyphMap}
          size={size * 0.58}
          color={item.foreground}
        />
      ) : key === 'bhim' ? (
        <View style={{ alignItems: 'center' }}>
          <Text
            style={{
              fontSize: size * 0.28,
              fontWeight: '900',
              color: '#4B5563',
            }}
          >
            BHIM
          </Text>
          <View style={{ flexDirection: 'row', gap: 2, marginTop: 2 }}>
            <View
              style={{
                width: size * 0.18,
                height: 3,
                backgroundColor: '#F28C28',
                borderRadius: 2,
              }}
            />
            <View
              style={{
                width: size * 0.18,
                height: 3,
                backgroundColor: '#159B62',
                borderRadius: 2,
              }}
            />
          </View>
        </View>
      ) : (
        <Text
          style={{
            fontSize: size * 0.35,
            fontWeight: '900',
            color: item.foreground,
          }}
        >
          {name.slice(0, 1).toUpperCase()}
        </Text>
      )}
    </View>
  );
}
export const uiStyles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  heading: {
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.7,
    marginBottom: 5,
  },
  copy: { fontSize: 14, lineHeight: 21, marginBottom: 14 },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 12,
  },
  sectionText: { fontSize: 17, fontWeight: '800', letterSpacing: -0.25 },
  button: {
    minHeight: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 13,
    marginVertical: 5,
  },
  buttonText: { fontSize: 15, fontWeight: '800' },
  fieldWrap: { gap: 8, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 16,
    minHeight: 52,
  },
  multiline: { minHeight: 92, textAlignVertical: 'top' },
  choice: {
    borderWidth: 1.3,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginRight: 8,
    marginBottom: 9,
  },
  card: { borderWidth: 1, borderRadius: 22, padding: 17, marginBottom: 13 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
});
