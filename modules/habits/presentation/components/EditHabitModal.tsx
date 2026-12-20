import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard, Modal, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/core/components/Button';
import { Card } from '@/core/components/Card';
import { Input } from '@/core/components/Input';
import type { Habit, HabitFrequency } from '@/modules/habits/domain/entities';
import { useHabitActions } from '../hooks';
import { GetHabitsUseCase } from '@/modules/habits/domain/useCases';
import { createHabitsRepository } from '@/modules/habits/data/repositories';

type Props = {
  visible: boolean;
  habitId: string | null;
  onClose: () => void;
  onSuccess: () => void;
};

export function EditHabitModal({ visible, habitId, onClose, onSuccess }: Props) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [targetCount, setTargetCount] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [habit, setHabit] = useState<Habit | null>(null);
  const { updateHabit, isLoading } = useHabitActions();

  useEffect(() => {
    const loadHabit = async () => {
      if (habitId) {
        try {
          const repository = createHabitsRepository();
          const getHabitsUseCase = new GetHabitsUseCase(repository);
          const habits = await getHabitsUseCase.execute();
          const foundHabit = habits.find((h) => h.id === habitId);
          if (foundHabit) {
            setHabit(foundHabit);
            setTitle(foundHabit.title);
            setDescription(foundHabit.description || '');
            setFrequency(foundHabit.frequency);
            setTargetCount(foundHabit.targetCount.toString());
            setError(null);
          }
        } catch (error) {
          console.error('Error loading habit:', error);
        }
      }
    };
    loadHabit();
  }, [habitId]);

  const handleSubmit = async () => {
    if (!title.trim() || !habit) return;
    setError(null);
    Keyboard.dismiss();

    try {
      await updateHabit(habit.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        frequency,
        targetCount: parseInt(targetCount, 10) || 1,
      });
      setTitle('');
      setDescription('');
      setFrequency('daily');
      setTargetCount('1');
      setError(null);
      onSuccess();
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : t('habits.errorUpdating');
      setError(message);
    }
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setFrequency('daily');
    setTargetCount('1');
    setError(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}>
      <Pressable className="flex-1 bg-black/60" onPress={handleClose}>
        <Pressable className="flex-1 items-center justify-center p-6" onPress={(e) => e.stopPropagation()}>
          <Card className="w-full max-w-md gap-4 p-6 rounded-4xl border border-border dark:border-dark-border shadow-2xl">
            {/* Header with Title and Close button */}
            <View className="flex-row items-center justify-between pb-1">
              <View className="flex-row items-center gap-2.5">
                <View className="h-9 w-9 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/15">
                  <Ionicons name="pencil-outline" size={20} color="#2563eb" />
                </View>
                <Text className="text-xl font-bold text-ink dark:text-dark-ink">{t('habits.editHabitTitle')}</Text>
              </View>
              <Pressable
                onPress={handleClose}
                className="h-8 w-8 items-center justify-center rounded-full bg-surface-soft dark:bg-dark-surface border border-border dark:border-dark-border">
                <Ionicons name="close" size={16} color="#5c6c86" />
              </Pressable>
            </View>

            <Input
              label={t('habits.titleLabel')}
              value={title}
              onChangeText={setTitle}
              placeholder={t('habits.titlePlaceholderEdit')}
              error={error || undefined}
            />

            <Input
              label={t('habits.descriptionOptional')}
              value={description}
              onChangeText={setDescription}
              placeholder={t('habits.descriptionPlaceholder')}
            />

            {/* Segmented Control Frequency */}
            <View className="gap-2">
              <Text className="text-xs font-bold uppercase tracking-[1.2px] text-muted dark:text-dark-muted">{t('habits.frequency')}</Text>
              <View className="flex-row rounded-2xl bg-surface-soft dark:bg-dark-surface p-1.5 border border-border dark:border-dark-border gap-1">
                {(['daily', 'weekly', 'monthly'] as HabitFrequency[]).map((f) => (
                  <Pressable
                    key={f}
                    className={`flex-1 rounded-xl py-2.5 items-center justify-center ${
                      frequency === f
                        ? 'bg-card dark:bg-dark-card shadow-sm border border-border/60 dark:border-dark-border'
                        : 'bg-transparent'
                    }`}
                    onPress={() => setFrequency(f)}>
                    <Text
                      className={`text-xs font-bold ${
                        frequency === f ? 'text-brand-600 dark:text-brand-400' : 'text-muted dark:text-dark-muted'
                      }`}>
                      {f === 'daily' ? t('habits.daily') : f === 'weekly' ? t('habits.weekly') : t('habits.monthly')}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View className="gap-2">
              <Input
                label={t('habits.targetTimes')}
                value={targetCount}
                onChangeText={setTargetCount}
                placeholder="1"
              />
              {/* Quick Target Chips */}
              <View className="flex-row gap-2 pt-1">
                {['1', '2', '3', '5'].map((num) => (
                  <Pressable
                    key={num}
                    onPress={() => setTargetCount(num)}
                    className={`px-3 py-1.5 rounded-xl border ${
                      targetCount === num
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/15'
                        : 'border-border dark:border-dark-border bg-surface-soft dark:bg-dark-surface'
                    }`}>
                    <Text className={`text-xs font-semibold ${targetCount === num ? 'text-brand-600 dark:text-brand-400' : 'text-muted'}`}>
                      {num} {num === '1' ? 'vez' : 'veces'}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View className="flex-row gap-3 pt-3">
              <View className="flex-1">
                <Button
                  label={t('common.cancel')}
                  onPress={handleClose}
                  variant="secondary"
                />
              </View>
              <View className="flex-1">
                <Button
                  label={t('habits.saveChanges')}
                  onPress={handleSubmit}
                  loading={isLoading}
                  disabled={!title.trim() || isLoading}
                />
              </View>
            </View>
          </Card>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

