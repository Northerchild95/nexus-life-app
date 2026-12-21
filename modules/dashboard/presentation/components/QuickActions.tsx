import { Ionicons } from '@expo/vector-icons';
import type { NavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/core/components/Card';
import type { MainTabParamList } from '@/core/navigation/types';
import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';

type Props = {
  onCreateTask?: () => void;
  onCreateHabit?: () => void;
  onCreateExpense?: () => void;
};

export function QuickActions({ onCreateTask, onCreateHabit, onCreateExpense }: Props) {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const isDark = useIsDarkMode();

  const brandColor = isDark ? palette.dark.brand300 : palette.light.brand700;
  const successColor = isDark ? palette.dark.success : palette.light.success;
  const warningColor = isDark ? palette.dark.warning : palette.light.warning;
  const mutedColor = isDark ? palette.dark.muted : palette.light.muted;

  const actions = [
    {
      key: 'newTask',
      label: t('dashboard.quickAction.newTask'),
      caption: t('dashboard.quickAction.newTaskCaption'),
      icon: 'add-circle' as const,
      tone: 'bg-brand-50 dark:bg-brand-500/15',
      color: brandColor,
      onPress: onCreateTask,
    },
    {
      key: 'newHabit',
      label: t('dashboard.quickAction.newHabit'),
      caption: t('dashboard.quickAction.newHabitCaption'),
      icon: 'leaf' as const,
      tone: 'bg-success/10 dark:bg-success-dark/15',
      color: successColor,
      onPress: onCreateHabit,
    },
    {
      key: 'logExpense',
      label: t('dashboard.quickAction.logExpense'),
      caption: t('dashboard.quickAction.logExpenseCaption'),
      icon: 'card' as const,
      tone: 'bg-warning/10 dark:bg-warning-dark/15',
      color: warningColor,
      onPress: onCreateExpense,
    },
    {
      key: 'viewProfile',
      label: t('dashboard.quickAction.viewProfile'),
      caption: t('dashboard.quickAction.viewProfileCaption'),
      icon: 'person' as const,
      tone: 'bg-surface-strong dark:bg-dark-surface-strong',
      color: mutedColor,
      onPress: () => navigation.navigate('Profile'),
    },
  ];

  return (
    <View className="gap-3">
      <Text className="text-xl font-semibold text-ink dark:text-dark-ink">
        {t('dashboard.quickActions')}
      </Text>
      <View className="flex-row flex-wrap gap-3">
        {actions.map((action) => (
          <Pressable
            key={action.key}
            accessibilityRole="button"
            accessibilityLabel={`${action.label}. ${action.caption}`}
            onPress={action.onPress}
            className="min-w-[47%] flex-1">
            {({ pressed }) => (
              <Card
                variant="outlined"
                className={cn('gap-3 px-4 py-4', pressed && 'opacity-80')}>
                <View className={`h-11 w-11 items-center justify-center rounded-2xl ${action.tone}`}>
                  <Ionicons name={action.icon} color={action.color} size={21} />
                </View>
                <View>
                  <Text className="text-base font-semibold text-ink dark:text-dark-ink">
                    {action.label}
                  </Text>
                  <Text className="mt-1 text-sm leading-5 text-muted dark:text-dark-muted">
                    {action.caption}
                  </Text>
                </View>
              </Card>
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}
