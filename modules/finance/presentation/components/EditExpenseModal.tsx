import type { NavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard, Modal, Pressable, Text, View } from 'react-native';

import { Button } from '@/core/components/Button';
import { Card } from '@/core/components/Card';
import { Input } from '@/core/components/Input';
import type { MainTabParamList } from '@/core/navigation/types';
import { createExpenseRepository } from '@/modules/finance/data/repositories';
import type { Expense, ExpenseCategory } from '@/modules/finance/domain/entities';
import { GetExpensesUseCase } from '@/modules/finance/domain/useCases';
import { useExpenseActions } from '../hooks';

type Props = {
  visible: boolean;
  expenseId: string | null;
  onClose: () => void;
  onSuccess: () => void;
};

const CATEGORY_KEYS = [
  'food',
  'transport',
  'entertainment',
  'shopping',
  'health',
  'bills',
  'education',
  'other',
  'custom',
] as ExpenseCategory[];

export function EditExpenseModal({ visible, expenseId, onClose, onSuccess }: Props) {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [customCategory, setCustomCategory] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [expense, setExpense] = useState<Expense | null>(null);
  const { updateExpense, isLoading } = useExpenseActions();

  useEffect(() => {
    const loadExpense = async () => {
      if (expenseId) {
        try {
          const repository = createExpenseRepository();
          const getExpensesUseCase = new GetExpensesUseCase(repository);
          const expenses = await getExpensesUseCase.execute();
          const foundExpense = expenses.find((e) => e.id === expenseId);
          if (foundExpense) {
            setExpense(foundExpense);
            setTitle(foundExpense.title);
            setAmount(foundExpense.amount.toString());
            setDate(foundExpense.date);
            setCategory(foundExpense.category);
            setCustomCategory(foundExpense.customCategory || '');
            setError(null);
          }
        } catch (error) {
          console.error('Error loading expense:', error);
        }
      }
    };
    loadExpense();
  }, [expenseId]);

  const handleSubmit = async () => {
    if (!title.trim() || !expense) return;

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError(t('finance.errorAmount'));
      return;
    }

    if (category === 'custom' && !customCategory.trim()) {
      setError(t('finance.errorCustomCategory'));
      return;
    }

    setError(null);
    Keyboard.dismiss();

    try {
      await updateExpense(expense.id, {
        title: title.trim(),
        amount: parsedAmount,
        date,
        category,
        customCategory: category === 'custom' ? customCategory.trim() : undefined,
      });
      setTitle('');
      setAmount('');
      setDate('');
      setCategory('food');
      setCustomCategory('');
      setError(null);
      onSuccess();
      onClose();
      // Navigate to Finance screen
      navigation.navigate('Finance' as never);
    } catch (error) {
      const message = error instanceof Error ? error.message : t('finance.errorUpdating');
      setError(message);
    }
  };

  const handleClose = () => {
    setTitle('');
    setAmount('');
    setDate('');
    setCategory('food');
    setCustomCategory('');
    setError(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}>
      <Pressable className="flex-1 bg-black/50" onPress={handleClose}>
        <Pressable className="flex-1 items-center justify-center p-6" onPress={(e) => e.stopPropagation()}>
          <Card className="w-full max-w-md gap-4 p-6">
            <Text className="text-2xl font-bold text-ink dark:text-dark-ink">{t('finance.editExpenseTitle')}</Text>

            <Input
              label={t('finance.titleLabel')}
              value={title}
              onChangeText={setTitle}
              placeholder={t('finance.titlePlaceholder')}
              error={error || undefined}
            />

            <Input
              label={t('finance.amountLabel')}
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              keyboardType="decimal-pad"
            />

            <Input
              label={t('finance.dateLabel')}
              value={date}
              onChangeText={setDate}
              placeholder={t('finance.datePlaceholder')}
            />

            <View className="gap-2">
              <Text className="text-sm font-medium text-ink dark:text-dark-ink">{t('finance.categoryLabel')}</Text>
              <View className="flex-row flex-wrap gap-2">
                {CATEGORY_KEYS.map((cat) => (
                  <Pressable
                    key={cat}
                    className={`rounded-xl border px-3 py-2 ${
                      category === cat
                        ? 'border-brand-500 bg-brand-50 dark:border-brand-400 dark:bg-brand-500/25'
                        : 'border-border bg-card dark:bg-dark-card'
                    }`}
                    onPress={() => setCategory(cat)}>
                    <Text
                      className={`text-xs font-semibold ${
                        category === cat
                          ? 'text-brand-700 dark:text-brand-200'
                          : 'text-muted dark:text-dark-muted'
                      }`}>
                      {t(`finance.categories.${cat}`)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {category === 'custom' && (
              <Input
                label={t('finance.customCategoryLabel')}
                value={customCategory}
                onChangeText={setCustomCategory}
                placeholder={t('finance.customCategoryPlaceholder')}
                error={error || undefined}
              />
            )}

            <View className="flex-row gap-3 pt-2">
              <View className="flex-1">
                <Button
                  label={t('common.cancel')}
                  onPress={handleClose}
                  variant="secondary"
                />
              </View>
              <View className="flex-1">
                <Button
                  label={t('finance.saveChanges')}
                  onPress={handleSubmit}
                  loading={isLoading}
                  disabled={!title.trim() || !amount || isLoading}
                />
              </View>
            </View>
          </Card>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
