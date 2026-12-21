import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Mascot } from '@/core/components/Mascot';
import type { MainTabParamList, RootStackParamList } from '@/core/navigation/types';
import { palette } from '@/core/theme/palette';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';
import { DashboardScreen } from '@/modules/dashboard/presentation/screens/DashboardScreen';
import { FinanceScreen } from '@/modules/finance/presentation/screens/FinanceScreen';
import { HabitsScreen } from '@/modules/habits/presentation/screens/HabitsScreen';
import { ProfileScreen } from '@/modules/profile/presentation/screens/ProfileScreen';
import { TasksScreen } from '@/modules/tasks/presentation/screens/TasksScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

const tabMeta: Record<
  keyof MainTabParamList,
  { icon: keyof typeof Ionicons.glyphMap; labelKey: string }
> = {
  Dashboard: { icon: 'grid', labelKey: 'tabs.dashboard' },
  Habits: { icon: 'leaf', labelKey: 'tabs.habits' },
  Tasks: { icon: 'checkmark-circle', labelKey: 'tabs.tasks' },
  Finance: { icon: 'wallet', labelKey: 'tabs.finance' },
  Profile: { icon: 'person', labelKey: 'tabs.profile' },
};

type AppTabBarProps = BottomTabBarProps & {
  onOpenAssistant: () => void;
};

function AppTabBar({ state, navigation, onOpenAssistant }: AppTabBarProps) {
  const insets = useSafeAreaInsets();
  const isDark = useResolvedColorScheme() === 'dark';
  const { t } = useTranslation();

  const bottom = Math.max(insets.bottom, 10);
  const activeColor = isDark ? palette.dark.brand700 : palette.light.brand600;
  const inactiveColor = isDark ? palette.dark.muted : palette.light.muted;
  const brandColor = isDark ? palette.dark.brand400 : palette.light.brand600;

  const renderTab = (route: (typeof state.routes)[number], index: number) => {
    const meta = tabMeta[route.name as keyof MainTabParamList];
    if (!meta) return null;
    const isFocused = state.index === index;
    const label = t(meta.labelKey);

    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name, route.params);
      }
    };

    const onLongPress = () => {
      navigation.emit({ type: 'tabLongPress', target: route.key });
    };

    return (
      <Pressable
        key={route.key}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        accessibilityLabel={label}
        onPress={onPress}
        onLongPress={onLongPress}
        className="min-h-[56px] flex-1 items-center justify-center gap-1 px-0.5 py-1 active:opacity-70">
        <View
          className={cn(
            'h-8 w-11 items-center justify-center rounded-2xl',
            isFocused && 'bg-brand-50 dark:bg-brand-500/15',
          )}>
          <Ionicons name={meta.icon} size={20} color={isFocused ? activeColor : inactiveColor} />
        </View>
        <Text
          numberOfLines={1}
          className={cn('text-[11px]', isFocused ? 'font-bold' : 'font-semibold')}
          style={{ color: isFocused ? activeColor : inactiveColor }}>
          {label}
        </Text>
      </Pressable>
    );
  };

  const indexed = state.routes.map((route, index) => ({ route, index }));
  const leftRoutes = indexed.slice(0, 3);
  const rightRoutes = indexed.slice(3);

  return (
    <View
      pointerEvents="box-none"
      className="absolute bottom-0 left-0 right-0"
      style={{ height: bottom + 96 }}>
      <View
        className="absolute left-4 right-4 h-[72px] flex-row items-center rounded-[28px] border border-border bg-card dark:border-dark-border dark:bg-dark-card"
        style={{
          bottom,
          shadowColor: isDark ? '#000000' : palette.light.ink,
          shadowOpacity: isDark ? 0.45 : 0.12,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: 10,
        }}>
        <View className="flex-1 flex-row items-center">
          {leftRoutes.map(({ route, index }) => renderTab(route, index))}
        </View>
        <View className="w-[60px]" />
        <View className="flex-1 flex-row items-center">
          {rightRoutes.map(({ route, index }) => renderTab(route, index))}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('assistant.open')}
        onPress={onOpenAssistant}
        className="absolute left-1/2 h-14 w-14 items-center justify-center rounded-full border-[3px] border-surface bg-brand-600 shadow-lift dark:border-dark-surface"
        style={{ bottom: bottom + 12, marginLeft: -28 }}>
        {({ pressed }) => (
          <View
            className={cn(
              'h-full w-full items-center justify-center rounded-full',
              pressed && 'opacity-85',
            )}>
            <View className="h-10 w-10 items-center justify-center rounded-full bg-white">
              <Mascot pose="wave" size={36} animated={false} />
            </View>
          </View>
        )}
      </Pressable>
    </View>
  );
}

export function MainTabsNavigator() {
  const isDark = useResolvedColorScheme() === 'dark';
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <View className="flex-1">
      <Tab.Navigator
        tabBar={(props) => (
          <AppTabBar {...props} onOpenAssistant={() => navigation.navigate('Assistant')} />
        )}
        screenOptions={{
          headerShown: false,
          sceneStyle: {
            backgroundColor: isDark ? palette.dark.surface : palette.light.surface,
          },
        }}>
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Habits" component={HabitsScreen} />
        <Tab.Screen name="Tasks" component={TasksScreen} />
        <Tab.Screen name="Finance" component={FinanceScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </View>
  );
}
