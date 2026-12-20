import { useTranslation } from 'react-i18next';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { memo, useCallback, useEffect, useState } from 'react';

import { Card } from '@/core/components/Card';
import { Header } from '@/core/components/Header';
import { ScreenContainer } from '@/core/components/ScreenContainer';
import { HabitCharts } from '../components';
import { useHabitActions, useHabitsWithAutoReload } from '../hooks';

// Componente optimizado para evitar re-renderizados innecesarios de toda la lista
const HabitItem = memo(({ habit, onComplete, isCompleting, today }: {
  habit: any;
  onComplete: (id: string) => void;
  isCompleting: boolean;
  today: string;
}) => {
  const { t } = useTranslation();
  const isGoalReached = habit.currentCount >= habit.targetCount;
  const progress = Math.min((habit.currentCount / habit.targetCount) * 100, 100);
  const iconName = habit.frequency === 'daily' ? 'flame-outline' : habit.frequency === 'weekly' ? 'calendar-outline' : 'repeat-outline';

  return (
    <View className="mb-3 flex-row items-center justify-between rounded-3xl border border-border bg-surface-soft dark:border-dark-border dark:bg-dark-surface px-4 py-4 shadow-sm">
      <View className="flex-row items-center flex-1 pr-3">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/15 mr-3.5">
          <Ionicons name={iconName} size={20} className="text-brand-600 dark:text-brand-400" color="#2563eb" />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Text className="text-base font-bold text-ink dark:text-dark-ink">{habit.title}</Text>
            {isGoalReached ? (
              <View className="rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5">
                <Text className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">✓ HECHO</Text>
              </View>
            ) : null}
          </View>
          <Text className="mt-0.5 text-xs text-muted dark:text-dark-muted">
            {t('habits.progressLabel', {
              current: habit.currentCount,
              target: habit.targetCount,
              percent: Math.round(progress),
            })}
          </Text>

          <View className="mt-2.5 h-1.5 w-full rounded-full bg-border dark:bg-dark-border overflow-hidden">
            <View
              className="h-full rounded-full bg-brand-500 dark:bg-brand-400"
              style={{ width: `${progress}%` }}
            />
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={() => onComplete(habit.id)}
        disabled={isGoalReached || isCompleting}
        activeOpacity={0.8}
        className={`h-11 w-11 items-center justify-center rounded-2xl border-2 ${
          isGoalReached
            ? 'border-emerald-500 bg-emerald-500 dark:border-emerald-400 dark:bg-emerald-500'
            : 'border-border dark:border-dark-border bg-card dark:bg-dark-card'
        } ${isGoalReached || isCompleting ? 'opacity-90' : ''}`}
      >
        <Ionicons name="checkmark" size={20} color={isGoalReached ? '#ffffff' : '#94a3b8'} />
      </TouchableOpacity>
    </View>
  );
});

export function HabitsScreen() {
  const { t } = useTranslation();
  const { loadHabits, habits, isLoading } = useHabitsWithAutoReload();
  const { completeHabit } = useHabitActions();
  const [isReady, setIsReady] = useState(false);
  const [completingHabitId, setCompletingHabitId] = useState<string | null>(null);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const today = new Date().toISOString().split('T')[0];

  const completedToday = habits.filter((h) => h.lastCompletedDate === today).length;
  const totalHabits = habits.length;
  const consistency = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;

  const handleCompleteHabit = useCallback(async (habitId: string) => {
    setCompletingHabitId(habitId);
    try {
      await completeHabit(habitId);
      loadHabits();
    } catch (error) {
      console.error('Error completing habit:', error);
    } finally {
      setCompletingHabitId(null);
    }
  }, [completeHabit, loadHabits]);

  const renderHabit = useCallback(({ item }: { item: any }) => (
    <HabitItem
      habit={item}
      onComplete={handleCompleteHabit}
      isCompleting={completingHabitId === item.id}
      today={today}
    />
  ), [handleCompleteHabit, completingHabitId, today]);

  return (
    <ScreenContainer scrollable contentClassName="gap-4">
      <Header title={t('habits.title')} subtitle={t('habits.subtitle')} />

      <Card className="gap-4 p-5">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <View className="flex-row items-center gap-2 mb-1">
              <View className="h-6 w-6 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-500/20">
                <Ionicons name="flame" size={14} color="#2563eb" />
              </View>
              <Text className="text-xs font-bold uppercase tracking-[1.2px] text-muted dark:text-dark-muted">
                {t('habits.completedToday')}
              </Text>
            </View>
            <Text className="text-3xl font-extrabold tracking-tight text-ink dark:text-dark-ink">
              {completedToday} <Text className="text-xl font-medium text-muted">/ {totalHabits}</Text>
            </Text>
          </View>

          <View className="items-end rounded-2xl bg-brand-50 dark:bg-brand-500/15 px-4 py-3 border border-brand-100 dark:border-brand-500/30">
            <View className="flex-row items-center gap-1 mb-0.5">
              <Ionicons name="flash" size={12} color="#1d4ed8" />
              <Text className="text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
                Consistencia
              </Text>
            </View>
            <Text className="text-lg font-extrabold text-brand-700 dark:text-brand-300">
              {consistency}%
            </Text>
          </View>
        </View>

        <View className="h-2 w-full rounded-full bg-surface-soft dark:bg-dark-surface overflow-hidden border border-border/50 dark:border-dark-border">
          <View
            className="h-full rounded-full bg-brand-500 dark:bg-brand-400"
            style={{ width: `${consistency}%` }}
          />
        </View>

        <Text className="text-sm leading-6 text-muted dark:text-dark-muted">
          {totalHabits === 0 ? t('habits.emptyHint') : t('habits.momentumHint')}
        </Text>
      </Card>

      {isReady && <HabitCharts habits={habits} />}

      <Card className="gap-3 mb-12">
        <Text className="text-lg font-semibold text-ink dark:text-dark-ink">{t('habits.todayHabits')}</Text>
      {habits.length === 0 ? (
        <View className="items-center justify-center py-12 px-6">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-500/15 mb-6">
            <Ionicons name="sparkles-outline" size={40} color="#2563eb" />
          </View>
          <Text className="text-xl font-bold text-ink dark:text-dark-ink text-center mb-2">
            {t('habits.noHabitsTitle', 'Tu día es un lienzo')}
          </Text>
          <Text className="text-base text-muted dark:text-dark-muted text-center leading-relaxed max-w-[280px]">
            {t('habits.noHabitsDescription', 'Comienza agregando tu primer hábito para construir una mejor versión de ti.')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={habits}
          renderItem={renderHabit}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
        />
      )}
      </Card>
    </ScreenContainer>
  );
}
