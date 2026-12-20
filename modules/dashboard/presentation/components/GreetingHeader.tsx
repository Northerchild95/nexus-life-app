import { Ionicons } from '@expo/vector-icons';
import type { NavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

import type { MainTabParamList } from '@/core/navigation/types';
import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';

type Props = {
  userName?: string;
};

const formatTodayLabel = (locale: string, now: Date): string => {
  const parts = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).formatToParts(now);
  const weekday = parts.find((part) => part.type === 'weekday')?.value ?? '';
  const day = parts.find((part) => part.type === 'day')?.value ?? '';
  const month = (parts.find((part) => part.type === 'month')?.value ?? '').replace('.', '');
  return [weekday, day, month].filter(Boolean).join(' ');
};

const getInitials = (name?: string): string =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') ?? '';

export function GreetingHeader({ userName }: Props) {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const isDark = useIsDarkMode();

  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12
      ? t('dashboard.greeting.morning')
      : hour < 19
        ? t('dashboard.greeting.afternoon')
        : t('dashboard.greeting.evening');
  const locale = i18n.language.startsWith('es') ? 'es-ES' : 'en-US';
  const dateLabel = `${t('dashboard.today')} · ${formatTodayLabel(locale, now)}`;
  const initials = getInitials(userName);

  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <View className="h-1.5 w-1.5 rounded-full bg-brand-600 dark:bg-brand-400" />
          <Text
            className="flex-1 text-[11px] font-semibold uppercase tracking-[1.8px] text-brand-700 dark:text-brand-300"
            numberOfLines={1}>
            {dateLabel}
          </Text>
        </View>
        <Text
          className="text-[30px] font-bold leading-9 tracking-tight text-ink dark:text-dark-ink"
          numberOfLines={2}>
          {userName ? t('dashboard.greeting.withName', { greeting, name: userName }) : greeting}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('dashboard.openProfile')}
        onPress={() => navigation.navigate('Profile')}
        hitSlop={4}
        className="h-11 w-11 items-center justify-center">
        {({ pressed }) => (
          <View
            className={cn(
              'h-11 w-11 items-center justify-center rounded-full border border-brand-200 bg-brand-100 dark:border-brand-500/40 dark:bg-brand-500/20',
              pressed && 'opacity-80',
            )}>
            {initials ? (
              <Text className="text-sm font-bold text-brand-700 dark:text-brand-300">{initials}</Text>
            ) : (
              <Ionicons
                name="person"
                size={20}
                color={isDark ? palette.dark.brand300 : palette.light.brand700}
              />
            )}
          </View>
        )}
      </Pressable>
    </View>
  );
}
