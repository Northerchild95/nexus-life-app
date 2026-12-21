import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { formatCurrency } from '../utils/formatCurrency';

import { Card } from '@/core/components/Card';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import type { Expense, ExpenseCategory } from '../../domain/entities';

/**
 * Categorical palette for the breakdown, validated with the dataviz validator:
 * light run on #ffffff (the Card surface), dark run on #111a2d (dark:bg-dark-card).
 * Fixed order per category — a series never cycles and never changes hue when
 * another one appears or disappears. Anything past the eighth series folds into
 * "Other" instead of inventing a ninth hue.
 */
export const SERIES_COLORS_LIGHT = [
  '#257de0', // food
  '#f47230', // transport
  '#00b894', // entertainment
  '#f2a600', // shopping
  '#ee7fac', // health
  '#008a17', // bills
  '#6a4ce2', // education
  '#ec4647', // other
];

export const SERIES_COLORS_DARK = [
  '#338ced', // food
  '#e76624', // transport
  '#00a888', // entertainment
  '#d28e05', // shopping
  '#e24d8b', // health
  '#0aac23', // bills
  '#9887ef', // education
  '#eb6263', // other
];

const CATEGORY_COLOR_INDEX: Record<Exclude<ExpenseCategory, 'custom'>, number> = {
  food: 0,
  transport: 1,
  entertainment: 2,
  shopping: 3,
  health: 4,
  bills: 5,
  education: 6,
  other: 7,
};

const CANONICAL_CATEGORIES = Object.keys(CATEGORY_COLOR_INDEX) as ExpenseCategory[];

/** Series color for one canonical category; custom categories get a neutral dot. */
export function getCategoryColor(category: ExpenseCategory, isDark: boolean): string {
  if (category === 'custom') {
    return isDark ? SERIES_COLORS_DARK[7] : SERIES_COLORS_LIGHT[7];
  }
  return (isDark ? SERIES_COLORS_DARK : SERIES_COLORS_LIGHT)[CATEGORY_COLOR_INDEX[category]];
}

type Slice = {
  key: string;
  label: string;
  amount: number;
  colorIndex: number;
};

/**
 * Canonical categories keep their fixed color slot. Free-text custom categories
 * take whatever slot is left, alphabetically, and any surplus (more custom
 * labels than free slots) folds into "Other" — the bar never shows a ninth hue.
 */
function buildSlices(expenses: Expense[], t: TFunction): Slice[] {
  const canonicalTotals = new Map<ExpenseCategory, number>();
  const customTotals = new Map<string, number>();

  for (const expense of expenses) {
    if (expense.category === 'custom' && expense.customCategory) {
      customTotals.set(
        expense.customCategory,
        (customTotals.get(expense.customCategory) ?? 0) + expense.amount,
      );
    } else {
      const category: ExpenseCategory = expense.category === 'custom' ? 'other' : expense.category;
      canonicalTotals.set(category, (canonicalTotals.get(category) ?? 0) + expense.amount);
    }
  }

  const entries: Slice[] = CANONICAL_CATEGORIES.filter(
    (category) => (canonicalTotals.get(category) ?? 0) > 0,
  ).map((category) => ({
    key: category,
    label: t(`finance.categories.${category}`),
    amount: canonicalTotals.get(category)!,
    colorIndex: CATEGORY_COLOR_INDEX[category as Exclude<ExpenseCategory, 'custom'>],
  }));

  const usedSlots = new Set(entries.map((entry) => entry.colorIndex));
  const freeSlots = SERIES_COLORS_LIGHT.map((_, index) => index).filter((index) => !usedSlots.has(index));

  // Free-text custom categories take whatever slot is left, alphabetically.
  // Anything that does not fit a slot folds into "Other": the bar never shows
  // a ninth hue.
  const customLabels = [...customTotals.keys()].sort();

  customLabels.slice(0, freeSlots.length).forEach((label, index) => {
    entries.push({
      key: `custom:${label}`,
      label,
      amount: customTotals.get(label)!,
      colorIndex: freeSlots[index],
    });
  });

  const surplus = customLabels
    .slice(freeSlots.length)
    .reduce((sum, label) => sum + (customTotals.get(label) ?? 0), 0);

  if (surplus > 0) {
    const other = entries.find((entry) => entry.key === 'other');
    if (other) {
      other.amount += surplus;
    } else {
      const smallest = entries.reduce((min, entry) => (entry.amount < min.amount ? entry : min));
      smallest.key = 'other';
      smallest.label = t('finance.categories.other');
      smallest.colorIndex = CATEGORY_COLOR_INDEX.other;
      entries.push(smallest);
    }
  }

  return entries.sort((a, b) => a.colorIndex - b.colorIndex);
}

export function ExpenseCharts({ expenses }: { expenses: Expense[] }) {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();

  if (expenses.length === 0) {
    return null;
  }

  const slices = buildSlices(expenses, t);
  const colors = isDark ? SERIES_COLORS_DARK : SERIES_COLORS_LIGHT;
  const totalAmount = slices.reduce((sum, slice) => sum + slice.amount, 0);

  return (
    <Card className="gap-4">
      <Text className="text-lg font-semibold text-ink dark:text-dark-ink">{t('finance.breakdownTitle')}</Text>

      {/* Tall segmented bar: 28px tall, 4px rounded ends, 2px surface gaps. */}
      <View className="h-7 flex-row" accessibilityElementsHidden importantForAccessibility="no">
        {slices.map((slice, index) => (
          <View
            key={slice.key}
            className="flex-1"
            style={{
              backgroundColor: colors[slice.colorIndex],
              marginHorizontal: index === 0 || index === slices.length - 1 ? 0 : 1,
              borderTopLeftRadius: index === 0 ? 4 : 0,
              borderBottomLeftRadius: index === 0 ? 4 : 0,
              borderTopRightRadius: index === slices.length - 1 ? 4 : 0,
              borderBottomRightRadius: index === slices.length - 1 ? 4 : 0,
            }}
          />
        ))}
      </View>

      <View className="gap-2">
        <Text className="text-sm font-medium text-muted dark:text-dark-muted">{t('finance.detail')}</Text>
        {slices.map((slice) => {
          const percentage = totalAmount > 0 ? (slice.amount / totalAmount) * 100 : 0;
          return (
            <View key={slice.key} className="flex-row items-center justify-between">
              <View className="flex-1 flex-row items-center gap-2">
                <View className="h-3 w-3 rounded-full" style={{ backgroundColor: colors[slice.colorIndex] }} />
                <Text className="text-sm text-ink dark:text-dark-ink" numberOfLines={1} ellipsizeMode="tail">
                  {slice.label}
                </Text>
              </View>
              <View className="flex-row items-center gap-3">
                <Text
                  className="text-sm font-semibold text-ink dark:text-dark-ink"
                  style={{ fontVariant: ['tabular-nums'] }}>
                  {formatCurrency(slice.amount)}
                </Text>
                <Text
                  className="text-sm text-muted dark:text-dark-muted"
                  style={{ fontVariant: ['tabular-nums'] }}>
                  {`${percentage.toFixed(1)}%`}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      <View className="border-t border-border pt-3">
        <View className="flex-row items-center justify-between">
          <Text className="text-base font-semibold text-ink dark:text-dark-ink">{t('finance.total')}</Text>
          <Text
            className="text-lg font-bold text-ink dark:text-dark-ink"
            style={{ fontVariant: ['tabular-nums'] }}>
            {formatCurrency(totalAmount)}
          </Text>
        </View>
      </View>
    </Card>
  );
}