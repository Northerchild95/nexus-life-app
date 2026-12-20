import { Ionicons } from '@expo/vector-icons';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';
import type { DashboardMetric } from '@/modules/dashboard/domain/entities';

type Props = {
  metrics: DashboardMetric[];
};

type MetricProgress = { current: number; total: number };

type Tone = {
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  fill: string;
};

const getTone = (type: DashboardMetric['type'], isDark: boolean): Tone => {
  switch (type) {
    case 'habits':
      return {
        icon: 'leaf',
        iconBg: 'bg-success/10 dark:bg-success-dark/15',
        iconColor: isDark ? palette.dark.success : palette.light.success,
        fill: 'bg-success dark:bg-success-dark',
      };
    case 'budget':
      return {
        icon: 'wallet',
        iconBg: 'bg-warning/10 dark:bg-warning-dark/15',
        iconColor: isDark ? palette.dark.warning : palette.light.warning,
        fill: 'bg-warning dark:bg-warning-dark',
      };
    case 'tasks':
    default:
      return {
        icon: 'checkmark-circle',
        iconBg: 'bg-brand-50 dark:bg-brand-500/15',
        iconColor: isDark ? palette.dark.brand300 : palette.light.brand600,
        fill: 'bg-brand-600 dark:bg-brand-500',
      };
  }
};

const getProgress = (metric: DashboardMetric): MetricProgress | null => {
  if (metric.progress && metric.progress.total > 0) {
    return {
      current: Math.max(0, Math.min(metric.progress.current, metric.progress.total)),
      total: metric.progress.total,
    };
  }
  const [currentRaw, totalRaw] = metric.value.split('/').map((part) => Number.parseInt(part, 10));
  if (Number.isFinite(currentRaw) && Number.isFinite(totalRaw) && totalRaw > 0) {
    return { current: Math.max(0, Math.min(currentRaw, totalRaw)), total: totalRaw };
  }
  return null;
};

export function DailySummary({ metrics }: Props) {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();

  if (metrics.length === 0) return null;

  return (
    <View className="gap-3">
      <Text className="text-xl font-semibold text-ink dark:text-dark-ink">
        {t('dashboard.dailySummary')}
      </Text>

      <View className="flex-row overflow-hidden rounded-4xl bg-card shadow-card dark:bg-dark-card dark:shadow-dark-card">
        {metrics.map((metric, index) => {
          const tone = getTone(metric.type, isDark);
          const progress = getProgress(metric);
          const ratio = progress ? progress.current / progress.total : 0;

          return (
            <Fragment key={metric.type}>
              {index > 0 ? <View className="w-px bg-border dark:bg-dark-border" /> : null}
              <View className="flex-1 gap-2.5 px-4 py-4">
                <View className="flex-row items-center gap-2">
                  <View className={cn('h-8 w-8 items-center justify-center rounded-xl', tone.iconBg)}>
                    <Ionicons name={tone.icon} size={17} color={tone.iconColor} />
                  </View>
                  <Text
                    className="flex-1 text-sm font-semibold text-ink dark:text-dark-ink"
                    numberOfLines={1}>
                    {metric.label}
                  </Text>
                </View>

                <View>
                  <Text
                    className="text-[28px] font-bold leading-8 text-ink dark:text-dark-ink"
                    style={{ fontVariant: ['tabular-nums'] }}>
                    {metric.value}
                  </Text>
                  <Text className="mt-0.5 text-xs text-muted dark:text-dark-muted" numberOfLines={1}>
                    {metric.caption}
                  </Text>
                </View>

                {metric.type === 'habits' && progress ? (
                  <View className="flex-row gap-1">
                    {Array.from({ length: progress.total }).map((_, dotIndex) => (
                      <View
                        key={dotIndex}
                        className={cn(
                          'h-1.5 flex-1 rounded-full',
                          dotIndex < progress.current
                            ? tone.fill
                            : 'bg-surface-strong dark:bg-dark-surface-strong',
                        )}
                      />
                    ))}
                  </View>
                ) : (
                  <View className="h-1.5 overflow-hidden rounded-full bg-surface-strong dark:bg-dark-surface-strong">
                    <View
                      className={cn('h-full rounded-full', tone.fill)}
                      style={{ width: `${Math.min(1, Math.max(0, ratio)) * 100}%` }}
                    />
                  </View>
                )}
              </View>
            </Fragment>
          );
        })}
      </View>
    </View>
  );
}
