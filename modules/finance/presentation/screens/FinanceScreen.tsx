import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View, ActivityIndicator } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { ConfirmDialog } from '@/core/components';
import { Card } from '@/core/components/Card';
import { Header } from '@/core/components/Header';
import { ScreenContainer } from '@/core/components/ScreenContainer';
import { formatCurrency } from '../utils/formatCurrency';
import i18n from '@/core/i18n/i18n';
import { registerScreenRefresher } from '@/core/state/screenRefresh';
import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import { EditExpenseModal, ExpenseCharts, getCategoryColor } from '@/modules/finance/presentation/components';
import { useExpenseActions, useExpenses } from '../hooks';
import type { Expense } from '../../domain/entities';

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const locale = i18n.language === 'es' ? 'es-ES' : 'en-US';
  return date.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
};

const ExpenseRow = ({
  expense,
  index,
  onVerify,
  onEdit,
  onDelete,
}: {
  expense: Expense;
  index: number;
  onVerify: (id: string, isVerified: boolean) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}) => {
  const { t } = useTranslation();
  const rowIsDark = useIsDarkMode();
  const categoryColor = getCategoryColor(expense.category, rowIsDark);
  const isVerified = expense.isVerified;

  const rowSuccessColor = rowIsDark ? palette.dark.success : palette.light.success;
  const rowBrandColor = rowIsDark ? palette.dark.brand300 : palette.light.brand700;
  const rowDangerColor = rowIsDark ? palette.dark.danger : palette.light.danger;

  const handleVerify = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onVerify(expense.id, isVerified);
  }, [expense.id, isVerified, onVerify]);

  const handleEdit = useCallback(() => {
    void Haptics.selectionAsync();
    onEdit(expense.id);
  }, [expense.id, onEdit]);

  const handleDelete = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDelete(expense.id);
  }, [expense.id, onDelete]);

  const CATEGORY_ICONS = {
    food: 'restaurant-outline',
    transport: 'car-outline',
    entertainment: 'film-outline',
    shopping: 'cart-outline',
    health: 'medkit-outline',
    bills: 'document-outline',
    education: 'school-outline',
    other: 'ellipsis-vertical',
    custom: 'wallet-outline',
  } as const;

  return (
    <Pressable
      onPress={handleEdit}
      hitSlop={10}
      className="overflow-hidden rounded-3xl border bg-card dark:bg-dark-card transition-colors duration-200"
      style={{ borderLeftWidth: 4, borderLeftColor: categoryColor }}
    >
      {({ pressed }) => (
        <Animated.View
          entering={FadeInUp.delay(index * 60).duration(240).springify().damping(22)}
          className="px-5 py-3"
          style={{ opacity: pressed ? 0.92 : 1 }}>
          {/* Header row: avatar + title left, actions right */}
          <View className="flex-row items-start gap-2">
            <View className="h-10 w-10 items-center justify-center rounded-xl flex-shrink-0" style={{ backgroundColor: categoryColor }}>
              <Ionicons name={CATEGORY_ICONS[expense.category]} size={18} color="white" />
            </View>

            <View className="flex-1 min-w-0">
              <View className="flex-row items-start gap-1.5">
                <Text className="text-base font-semibold text-ink dark:text-dark-ink">
                  {expense.title}
                </Text>
                {isVerified && <Ionicons name="checkmark-circle" size={14} color={rowSuccessColor} />}
              </View>
              <View className="mt-1 flex-row items-center gap-1.5">
                <View className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: categoryColor }} />
                <Text className="text-sm text-muted dark:text-dark-muted flex-shrink">
                  {expense.category === 'custom' && expense.customCategory
                    ? expense.customCategory
                    : t(`finance.categories.${expense.category}`)}
                </Text>
                <View className="h-3 w-px bg-border dark:bg-dark-border flex-shrink-0" />
                <Text className="text-sm text-muted dark:text-dark-muted flex-shrink-0">
                  {formatDate(expense.date)}
                </Text>
              </View>
            </View>

            {/* Actions: fila horizontal a la derecha, siempre visibles */}
            <View className="flex-row items-center gap-2 flex-shrink-0" style={{ maxWidth: 90 }}>
              <Pressable
                onPress={handleVerify}
                hitSlop={6}
                className="h-8 w-8 items-center justify-center rounded-xl border border-border bg-surface-soft dark:border-dark-border dark:bg-dark-surface">
                {({ pressed: p }) => (
                  <Ionicons
                    name={isVerified ? 'close-circle' : 'checkmark-circle'}
                    size={14}
                    style={{ transform: [{ scale: p ? 0.92 : 1 }] }}
                    color={isVerified ? (rowIsDark ? palette.dark.muted : palette.light.muted) : rowSuccessColor}
                  />
                )}
              </Pressable>
              <Pressable
                onPress={handleEdit}
                hitSlop={6}
                className="h-8 w-8 items-center justify-center rounded-xl border border-border bg-surface-soft dark:border-dark-border dark:bg-dark-surface">
                {({ pressed: p }) => (
                  <Ionicons
                    name="create"
                    size={14}
                    style={{ transform: [{ scale: p ? 0.92 : 1 }] }}
                    color={rowBrandColor}
                  />
                )}
              </Pressable>
              <Pressable
                onPress={handleDelete}
                hitSlop={6}
                className="h-8 w-8 items-center justify-center rounded-xl border border-danger/20 bg-danger/10 dark:border-danger-dark/20 dark:bg-danger-dark/15">
                {({ pressed: p }) => (
                  <Ionicons
                    name="trash-outline"
                    size={14}
                    style={{ transform: [{ scale: p ? 0.92 : 1 }] }}
                    color={rowDangerColor}
                  />
                )}
              </Pressable>
            </View>
          </View>

          {/* Divider */}
          <View className="my-1.5 h-px bg-border dark:bg-dark-border" />

          {/* Amount: abajo */}
          <View className="flex-row items-end gap-0.5">
            <Text
              className="text-lg font-bold text-ink dark:text-dark-ink"
              style={{ fontVariant: ['tabular-nums'] }}>
              {formatCurrency(expense.amount)}
            </Text>
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
};

export function FinanceScreen() {
  const { t } = useTranslation();
  const { expenses, isLoading, isError, error, refresh } = useExpenses();
  const { deleteExpense, updateExpense } = useExpenseActions();
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null);
  const [isDeleteDialogVisible, setIsDeleteDialogVisible] = useState(false);
  const [expenseToEditId, setExpenseToEditId] = useState<string | null>(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  // Refresh every time the tab regains focus, e.g. after closing the assistant
  // modal where new expenses may have been logged.
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  useEffect(() => registerScreenRefresher(refresh), [refresh]);

  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const verifiedCount = expenses.filter((e) => e.isVerified).length;

  const isDark = useIsDarkMode();
  const successColor = isDark ? palette.dark.success : palette.light.success;

  const handleDeleteExpense = (id: string) => {
    setExpenseToDelete(id);
    setIsDeleteDialogVisible(true);
  };

  const confirmDeleteExpense = async () => {
    if (!expenseToDelete) return;

    try {
      await deleteExpense(expenseToDelete);
      refresh();
      setIsDeleteDialogVisible(false);
      setExpenseToDelete(null);
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  const cancelDeleteExpense = () => {
    setIsDeleteDialogVisible(false);
    setExpenseToDelete(null);
  };

  const handleToggleVerify = async (id: string, currentStatus: boolean) => {
    try {
      await updateExpense(id, { isVerified: !currentStatus });
      refresh();
    } catch (error) {
      console.error('Error toggling verify status:', error);
    }
  };

  const handleEditExpense = (id: string) => {
    setExpenseToEditId(id);
    setIsEditModalVisible(true);
  };

  const closeEditModal = () => {
    setIsEditModalVisible(false);
    setExpenseToEditId(null);
  };

  return (
    <ScreenContainer scrollable contentClassName="gap-4 mb-8">
      <Header title={t('finance.title')} subtitle={t('finance.subtitle')} />

      <Card variant="ink" className="gap-4">
        <Text className="text-xs font-semibold uppercase tracking-[0.14em] text-dark-muted">
          {t('finance.totalSpent')}
        </Text>
        <Text
          className="text-3xl font-bold text-white"
          style={{ fontVariant: ['tabular-nums'] }}>
          {formatCurrency(totalSpent)}
        </Text>
        <View className="flex-row items-center gap-4">
          <Text className="text-sm leading-6 text-dark-muted">
            {expenses.length === 1
              ? t('finance.expenseSingular', { count: expenses.length })
              : t('finance.expensePlural', { count: expenses.length })}
          </Text>
          {verifiedCount > 0 && (
            <View className="flex-row items-center gap-1">
              <Ionicons name="checkmark-circle" size={16} color={successColor} />
              <Text className="text-sm font-medium text-success dark:text-success-dark">
                {t('finance.verified', { count: verifiedCount })}
              </Text>
            </View>
          )}
        </View>
      </Card>

      <Card className="gap-3">
        <View className="flex-row items-center justify-between">
          <Text className="text-lg font-semibold text-ink dark:text-dark-ink">{t('finance.recentExpenses')}</Text>
          <Pressable
            onPress={refresh}
            className="rounded-lg px-2 py-1.5 active:bg-surface-strong dark:active:bg-dark-surface-strong">
            <Text className="text-sm font-semibold text-brand-700 dark:text-brand-300">
              {t('finance.refresh')}
            </Text>
          </Pressable>
        </View>

        {isLoading && !expenses.length ? (
          <View className="items-center justify-center gap-3 py-10">
            <ActivityIndicator
              size="small"
              color={isDark ? palette.dark.brand400 : palette.light.brand600}
            />
            <Text className="text-sm font-medium text-muted dark:text-dark-muted">
              {t('finance.loadingExpenses')}
            </Text>
          </View>
        ) : isError ? (
          <View className="items-center justify-center gap-2 py-10">
            <View className="h-12 w-12 items-center justify-center rounded-full bg-danger/10 dark:bg-danger-dark/15">
              <Ionicons
                name="alert-circle-outline"
                size={22}
                color={isDark ? palette.dark.danger : palette.light.danger}
              />
            </View>
            <Text className="text-center text-sm font-semibold text-ink dark:text-dark-ink">
              {error || t('finance.errorLoading')}
            </Text>
          </View>
        ) : expenses.length === 0 ? (
          <View className="items-center justify-center gap-2 py-10">
            <View className="h-12 w-12 items-center justify-center rounded-full bg-surface-strong dark:bg-dark-surface-strong">
              <Ionicons
                name="receipt-outline"
                size={22}
                color={isDark ? palette.dark.muted : palette.light.muted}
              />
            </View>
            <Text className="text-center text-sm font-semibold text-ink dark:text-dark-ink">
              {t('finance.noExpenses')}
            </Text>
            <Text className="max-w-[260px] text-center text-xs leading-5 text-muted dark:text-dark-muted">
              {t('finance.noExpensesHint')}
            </Text>
          </View>
        ) : (
          expenses
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map((expense, index) => (
              <ExpenseRow
                key={expense.id}
                index={index}
                expense={expense}
                onVerify={handleToggleVerify}
                onEdit={handleEditExpense}
                onDelete={handleDeleteExpense}
              />
            ))
        )}
      </Card>

      <ExpenseCharts expenses={expenses} />

      <ConfirmDialog
        visible={isDeleteDialogVisible}
        title={t('finance.deleteTitle')}
        message={t('finance.deleteMessage')}
        confirmText={t('common.delete')}
        cancelText={t('common.cancel')}
        onConfirm={confirmDeleteExpense}
        onCancel={cancelDeleteExpense}
        destructive
      />
      <EditExpenseModal
        visible={isEditModalVisible}
        expenseId={expenseToEditId}
        onClose={closeEditModal}
        onSuccess={refresh}
      />
    </ScreenContainer>
  );
}
