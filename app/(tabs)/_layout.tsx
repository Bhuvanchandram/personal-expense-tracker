import { Tabs, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/theme/theme';

function AppTabBar({ state, navigation }: any) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const tabs = [
    {
      route: state.routes.find((r: any) => r.name === 'home'),
      icon: 'home-outline',
      label: 'Home',
    },
    {
      route: state.routes.find((r: any) => r.name === 'history'),
      icon: 'time-outline',
      label: 'History',
    },
    {
      route: state.routes.find((r: any) => r.name === 'reports'),
      icon: 'pie-chart-outline',
      label: 'Reports',
    },
    {
      route: state.routes.find((r: any) => r.name === 'profile'),
      icon: 'person-circle-outline',
      label: 'Profile',
    },
  ].filter((item) => item.route);
  const renderTab = (item: any) => {
    const focused = state.routes[state.index]?.key === item.route.key;
    return (
      <Pressable
        key={item.route.key}
        accessibilityRole="button"
        accessibilityState={{ selected: focused }}
        onPress={() => navigation.navigate(item.route.name)}
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
          minHeight: 54,
        }}
      >
        <Ionicons
          name={item.icon}
          size={21}
          color={focused ? colors.primary : colors.muted}
        />
        <Text
          style={{
            fontSize: 10,
            fontWeight: focused ? '800' : '600',
            color: focused ? colors.primary : colors.muted,
          }}
        >
          {item.label}
        </Text>
      </Pressable>
    );
  };
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingTop: 7,
        paddingHorizontal: 7,
        shadowColor: colors.shadow,
        shadowOpacity: 0.08,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: -4 },
        elevation: 14,
      }}
    >
      <View style={{ height: 58, flexDirection: 'row', alignItems: 'center' }}>
        {renderTab(tabs[0])}
        {renderTab(tabs[1])}
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add expense"
            onPress={() => router.push('/expense/add')}
            style={({ pressed }) => ({
              width: 62,
              height: 62,
              borderRadius: 22,
              marginTop: -27,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.primary,
              borderWidth: 5,
              borderColor: colors.surface,
              shadowColor: colors.primary,
              shadowOpacity: 0.3,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 5 },
              elevation: 10,
              transform: [{ scale: pressed ? 0.94 : 1 }],
            })}
          >
            <Ionicons name="add" size={32} color="#FFFFFF" />
            <Text
              style={{
                fontSize: 9,
                fontWeight: '900',
                color: '#FFFFFF',
                marginTop: -4,
              }}
            >
              ADD
            </Text>
          </Pressable>
        </View>
        {renderTab(tabs[2])}
        {renderTab(tabs[3])}
      </View>
    </View>
  );
}
export default function Layout() {
  const { colors } = useAppTheme();
  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
      <Tabs.Screen name="reports" options={{ title: 'Reports' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
