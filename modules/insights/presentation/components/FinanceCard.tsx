import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { Card } from '@/core/components/Card';
import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import type { FinanceStats } from '../../domain/entities';

type Props = {
  stats: FinanceStats;
};

export function FinanceCard({ stats }: Props) {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();
  const brandColor = isDark ? palette.dark.brand300 : palette.light.brand700;
  const successColor = isDark ? palette.dark.success : palette.light.success;

  return (
    <Card className="gap-4">
      <View className="flex-row items-center gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/15">
          <Ionicons name="wallet" size={19} color={brandColor} />
        </View>
        <Text className="text-lg font-semibold text-ink dark:text-dark-ink">
          {t('insights.financeToday')}
        </Text>
      </View>

      <View className="rounded-2xl bg-brand-50 px-4 py-4 dark:bg-brand-500/15">
        <Text className="text-xs font-semibold uppercase tracking-[1.2px] text-brand-700 dark:text-brand-300">
          {t('insights.totalSpent')}
        </Text>
        <Text
          className="mt-1 text-3xl font-bold text-ink dark:text-dark-ink"
          style={{ fontVariant: ['tabular-nums'] }}>
          ${stats.totalSpent.toFixed(2)}
        </Text>
        <View className="mt-2 flex-row flex-wrap items-center gap-2">
          <Text className="text-sm text-muted dark:text-dark-muted">
            {t('insights.expensesCount', { count: stats.expenseCount })}
          </Text>
          {stats.verifiedExpenses > 0 ? (
            <View className="flex-row items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 dark:bg-success-dark/15">
              <Ionicons name="checkmark-circle" size={13} color={successColor} />
              <Text className="text-xs font-semibold text-success dark:text-success-dark">
                {t('insights.verifiedCount', { count: stats.verifiedExpenses })}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1 gap-1 rounded-2xl bg-surface-strong p-3.5 dark:bg-dark-surface-strong">
          <Text className="text-xs font-medium text-muted dark:text-dark-muted">
            {t('insights.average')}
          </Text>
          <Text className="text-lg font-bold text-ink dark:text-dark-ink">
            ${stats.averageExpense.toFixed(2)}
          </Text>
        </View>

        <View className="flex-1 gap-1 rounded-2xl bg-surface-strong p-3.5 dark:bg-dark-surface-strong">
          <Text className="text-xs font-medium text-muted dark:text-dark-muted">
            {t('insights.topCategory')}
          </Text>
          <Text
            className="text-lg font-bold text-ink dark:text-dark-ink"
            numberOfLines={1}
            ellipsizeMode="tail">
            {stats.topCategory}
          </Text>
          <Text className="text-xs font-medium text-muted dark:text-dark-muted">
            ${stats.topCategoryAmount.toFixed(2)}
          </Text>
        </View>
      </View>
    </Card>
  );
}
