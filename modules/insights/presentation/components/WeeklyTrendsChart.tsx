import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { Card } from '@/core/components/Card';
import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';
import type { WeeklyTrend } from '../../domain/entities';

const BAR_AREA_HEIGHT = 96;

type Props = {
  trends: WeeklyTrend[];
};

type BarProps = {
  value: number;
  max: number;
  toneClass: string;
  textClass: string;
  widthClass: string;
};

function Bar({ value, max, toneClass, textClass, widthClass }: BarProps) {
  const height =
    value > 0 ? Math.max(8, Math.round((value / max) * (BAR_AREA_HEIGHT - 18))) : 2;

  return (
    <View className="items-center justify-end gap-1" style={{ height: BAR_AREA_HEIGHT }}>
      <Text className={cn('text-[10px] font-semibold', value > 0 ? textClass : 'text-muted dark:text-dark-muted')}>
        {value}
      </Text>
      <View
        className={cn(
          widthClass,
          'rounded-full',
          value > 0 ? toneClass : 'bg-surface-strong dark:bg-dark-surface-strong',
        )}
        style={{ height }}
      />
    </View>
  );
}

export function WeeklyTrendsChart({ trends }: Props) {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();
  const mutedColor = isDark ? palette.dark.muted : palette.light.muted;

  if (trends.length === 0) {
    return null;
  }

  // Semanas de la más antigua a la actual: la semana en curso queda a la derecha.
  const ordered = [...trends].sort((a, b) => b.weekNumber - a.weekNumber);
  const hasActivity = ordered.some(
    (week) => week.tasksCompleted > 0 || week.habitsCompleted > 0 || week.totalSpent > 0,
  );

  const maxActivity = Math.max(
    1,
    ...ordered.flatMap((week) => [week.tasksCompleted, week.habitsCompleted]),
  );
  const maxSpending = Math.max(1, ...ordered.map((week) => week.totalSpent));

  const weekLabel = (weekNumber: number) =>
    weekNumber <= 1 ? t('insights.currentWeek') : t('insights.weeksAgo', { count: weekNumber - 1 });

  return (
    <Card className="gap-4">
      <Text className="text-lg font-semibold text-ink dark:text-dark-ink">
        {t('insights.weeklyTrendsTitle')}
      </Text>

      {hasActivity ? (
        <>
          <View className="flex-row items-center gap-4">
            <View className="flex-row items-center gap-1.5">
              <View className="h-2.5 w-2.5 rounded-full bg-brand-500" />
              <Text className="text-xs font-medium text-muted dark:text-dark-muted">
                {t('insights.tasksLabel')}
              </Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <View className="h-2.5 w-2.5 rounded-full bg-success dark:bg-success-dark" />
              <Text className="text-xs font-medium text-muted dark:text-dark-muted">
                {t('insights.habitsLabel')}
              </Text>
            </View>
          </View>

          <View className="flex-row items-end justify-between gap-2">
            {ordered.map((week) => (
              <View
                key={`activity-${week.weekNumber}`}
                accessible
                accessibilityLabel={`${weekLabel(week.weekNumber)}: ${week.tasksCompleted} ${t(
                  'insights.tasksLabel',
                )}, ${week.habitsCompleted} ${t('insights.habitsLabel')}`}
                className="flex-1 items-center gap-2">
                <View className="flex-row items-end justify-center gap-1.5">
                  <Bar
                    value={week.tasksCompleted}
                    max={maxActivity}
                    toneClass="bg-brand-500"
                    textClass="text-brand-700 dark:text-brand-300"
                    widthClass="w-3"
                  />
                  <Bar
                    value={week.habitsCompleted}
                    max={maxActivity}
                    toneClass="bg-success dark:bg-success-dark"
                    textClass="text-success dark:text-success-dark"
                    widthClass="w-3"
                  />
                </View>
                <Text
                  className="text-[10px] font-medium text-muted dark:text-dark-muted"
                  numberOfLines={1}>
                  {weekLabel(week.weekNumber)}
                </Text>
              </View>
            ))}
          </View>

          <View className="gap-3 border-t border-border pt-4 dark:border-dark-border">
            <View className="flex-row items-center gap-1.5">
              <View className="h-2.5 w-2.5 rounded-full bg-warning dark:bg-warning-dark" />
              <Text className="text-sm font-medium text-ink dark:text-dark-ink">
                {t('insights.spending')}
              </Text>
            </View>

            <View className="flex-row items-end justify-between gap-2">
              {ordered.map((week) => (
                <View
                  key={`spending-${week.weekNumber}`}
                  accessible
                  accessibilityLabel={`${weekLabel(week.weekNumber)}: ${t(
                    'insights.spending',
                  )} $${week.totalSpent.toFixed(2)}`}
                  className="flex-1 items-center gap-2">
                  <View
                    className="items-center justify-end gap-1"
                    style={{ height: BAR_AREA_HEIGHT }}>
                    <Text
                      className={cn(
                        'text-[10px] font-semibold',
                        week.totalSpent > 0
                          ? 'text-warning dark:text-warning-dark'
                          : 'text-muted dark:text-dark-muted',
                      )}>
                      {`$${Math.round(week.totalSpent)}`}
                    </Text>
                    <View
                      className={cn(
                        'w-4 rounded-full',
                        week.totalSpent > 0
                          ? 'bg-warning dark:bg-warning-dark'
                          : 'bg-surface-strong dark:bg-dark-surface-strong',
                      )}
                      style={{
                        height:
                          week.totalSpent > 0
                            ? Math.max(
                                8,
                                Math.round((week.totalSpent / maxSpending) * (BAR_AREA_HEIGHT - 18)),
                              )
                            : 2,
                      }}
                    />
                  </View>
                  <Text
                    className="text-[10px] font-medium text-muted dark:text-dark-muted"
                    numberOfLines={1}>
                    {weekLabel(week.weekNumber)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </>
      ) : (
        <View className="items-center gap-2 rounded-2xl bg-surface-strong px-4 py-6 dark:bg-dark-surface-strong">
          <Ionicons name="bar-chart-outline" size={22} color={mutedColor} />
          <Text className="text-center text-sm leading-6 text-muted dark:text-dark-muted">
            {t('insights.weeklyTrendsEmpty')}
          </Text>
        </View>
      )}
    </Card>
  );
}
