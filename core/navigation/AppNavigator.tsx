import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';

import { AuthNavigator } from '@/core/navigation/AuthNavigator';
import { MainTabsNavigator } from '@/core/navigation/MainTabsNavigator';
import type { RootStackParamList } from '@/core/navigation/types';
import { useAppStore } from '@/core/store/appStore';
import { palette } from '@/core/theme/palette';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';
import { AssistantScreen } from '@/modules/assistant/presentation/screens/AssistantScreen';

const RootStack = createNativeStackNavigator<RootStackParamList>();

const lightNavigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: palette.light.brand600,
    background: palette.light.surface,
    card: palette.light.card,
    text: palette.light.ink,
    border: palette.light.border,
    notification: palette.light.danger,
  },
};

const darkNavigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: palette.dark.brand700,
    background: palette.dark.surface,
    card: palette.dark.card,
    text: palette.dark.ink,
    border: palette.dark.border,
    notification: palette.dark.danger,
  },
};

export function AppNavigator() {
  const isAuthenticated = useAppStore((state) => state.session.isAuthenticated);
  const authLoading = useAppStore((state) => state.loading.auth);
  const isDark = useResolvedColorScheme() === 'dark';

  if (authLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-surface dark:bg-dark-surface">
        <ActivityIndicator
          color={isDark ? palette.dark.brand700 : palette.light.brand600}
          size="large"
        />
      </View>
    );
  }

  return (
    <NavigationContainer theme={isDark ? darkNavigationTheme : lightNavigationTheme}>
      {isAuthenticated ? (
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          <RootStack.Screen name="MainTabs" component={MainTabsNavigator} />
          <RootStack.Screen
            name="Assistant"
            component={AssistantScreen}
            options={{
              // Full-screen presentation prevents tab header icons from
              // showing behind the assistant close button on the dimmed
              // background of a regular modal.
              presentation: 'fullScreenModal',
              animation: 'slide_from_bottom',
              contentStyle: {
                backgroundColor: isDark ? palette.dark.surface : palette.light.surface,
              },
            }}
          />
        </RootStack.Navigator>
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
}
