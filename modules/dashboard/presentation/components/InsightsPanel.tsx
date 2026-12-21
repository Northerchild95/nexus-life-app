import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { Card } from '@/core/components/Card';
import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';
import {
  AchievementsCard,
  FinanceCard,
  WeeklyTrendsChart,
} from '@/modules/insights/presentation/components';
import { useInsights } from '@/modules/insights/presentation/hooks';

type Reading = {
  key: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  tone: string;
  color: string;
  text: string;
};

type Props = {
  /** Cambia cuando se mutan datos en Inicio para recalcular las lecturas. */
  refreshKey?: number;
};

export function InsightsPanel({ refreshKey = 0 }: Props) {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();
  const { insight, isLoading, isError } = useInsights(refreshKey);

  if (isLoading) {
    return (
      <View className="gap-3 pb-32">
        <Text className="text-xl font-semibold text-ink dark:text-dark-ink">
          {t('insights.title')}
        </Text>
        <Card className="items-center justify-center py-8">
          <Text className="text-muted dark:text-dark-muted">
            {t('dashboard.insightsPanel.loading')}
          </Text>
        </Card>
      </View>
    );
  }

  if (isError || !insight) {
    return (
      <View className="gap-3 pb-32">
        <Text className="text-xl font-semibold text-ink dark:text-dark-ink">
          {t('insights.title')}
        </Text>
        <Card className="items-center justify-center py-8">
          <Text className="text-muted dark:text-dark-muted">
            {t('dashboard.insightsPanel.error')}
          </Text>
        </Card>
      </View>
    );
  }

  const { productivity, finance } = insight;

  const brandColor = isDark ? palette.dark.brand300 : palette.light.brand700;
  const successColor = isDark ? palette.dark.success : palette.light.success;
  const warningColor = isDark ? palette.dark.warning : palette.light.warning;

  const tasksReading =
    productivity.tasksTotal === 0
      ? t('dashboard.insightsPanel.tasksNone')
      : productivity.tasksCompleted >= productivity.tasksTotal
        ? t('dashboard.insightsPanel.tasksAllDone')
        : t('dashboard.insightsPanel.tasksProgress', {
            completed: productivity.tasksCompleted,
            total: productivity.tasksTotal,
          });

  const habitsReading =
    productivity.habitsTotal === 0
      ? t('dashboard.insightsPanel.habitsNone')
      : productivity.habitsCompleted >= productivity.habitsTotal
        ? t('dashboard.insightsPanel.habitsAllDone')
        : t('dashboard.insightsPanel.habitsProgress', {
            completed: productivity.habitsCompleted,
            total: productivity.habitsTotal,
          });

  const financeReading =
    finance.expenseCount === 0
      ? t('dashboard.insightsPanel.financeNone')
      : t('dashboard.insightsPanel.financeSpent', {
          amount: `$${finance.totalSpent.toFixed(2)}`,
          category: finance.topCategory,
        });

  const hasActivity =
    productivity.tasksTotal > 0 || productivity.habitsTotal > 0 || finance.expenseCount > 0;

  const readings: Reading[] = hasActivity
    ? [
        {
          key: 'tasks',
          icon: 'checkmark-done-circle',
          tone: 'bg-brand-50 dark:bg-brand-500/15',
          color: brandColor,
          text: tasksReading,
        },
        {
          key: 'habits',
          icon: 'leaf',
          tone: 'bg-success/10 dark:bg-success-dark/15',
          color: successColor,
          text: habitsReading,
        },
        {
          key: 'finance',
          icon: 'wallet',
          tone: 'bg-warning/10 dark:bg-warning-dark/15',
          color: warningColor,
          text: financeReading,
        },
      ]
    : [
        {
          key: 'empty',
          icon: 'sparkles',
          tone: 'bg-brand-50 dark:bg-brand-500/15',
          color: brandColor,
          text: t('dashboard.insightsPanel.empty'),
        },
      ];

  return (
    <View className="gap-4 pb-32">
      <Text className="text-xl font-semibold text-ink dark:text-dark-ink">
        {t('insights.title')}
      </Text>

      <Card variant="tinted" className="gap-4">
        <View className="flex-row items-center gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-600">
            <Ionicons name="sparkles" color={palette.light.card} size={18} />
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-ink dark:text-dark-ink">
              {t('dashboard.insightsPanel.dailyTitle')}
            </Text>
            <Text className="text-sm text-muted dark:text-dark-muted">
              {t('dashboard.insightsPanel.dailySubtitle')}
            </Text>
          </View>
        </View>

        <View className="gap-3">
          {readings.map((reading) => (
            <View
              key={reading.key}
              className="flex-row gap-3 rounded-2xl bg-card/70 px-3 py-3 dark:bg-dark-card/70">
              <View
                className={cn(
                  'mt-0.5 h-7 w-7 items-center justify-center rounded-full',
                  reading.tone,
                )}>
                <Ionicons name={reading.icon} color={reading.color} size={14} />
              </View>
              <Text className="flex-1 text-sm leading-6 text-ink dark:text-dark-ink">
                {reading.text}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <FinanceCard stats={insight.finance} />
      <WeeklyTrendsChart trends={insight.weeklyTrends} />
      <AchievementsCard achievements={insight.achievements} />
    </View>
  );
}
