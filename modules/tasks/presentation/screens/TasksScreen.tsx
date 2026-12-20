import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/core/components/Button';
import { Card } from '@/core/components/Card';
import { Header } from '@/core/components/Header';
import { ScreenContainer } from '@/core/components/ScreenContainer';
import { registerScreenRefresher } from '@/core/state/screenRefresh';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';
import type { Task } from '@/modules/tasks/domain/entities';
import { useTasks } from '@/modules/tasks/presentation/hooks';
import { CreateTaskModal } from '@/modules/tasks/presentation/components';

const pad = (value: number) => `${value}`.padStart(2, '0');

const toDayKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parseDay = (value: string) => {
  const day = value.slice(0, 10);
  const parsed = new Date(`${day}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export function TasksScreen() {
  const { t, i18n } = useTranslation();
  const isDark = useResolvedColorScheme() === 'dark';
  const { tasks, isLoading, error, loadTasks } = useTasks();
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Same pattern as CreateTaskModal's onSuccess: expose this screen's refresh
  // so the assistant can invoke it right after saving a task.
  useEffect(() => registerScreenRefresher(loadTasks), [loadTasks]);

  // Load tasks on mount; registerScreenRefresher handles refresh after modal close.
  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const stats = useMemo(() => {
    const highPriorityTasks = tasks.filter(
      (task) => task.priority === 'high' && task.status !== 'completed',
    );
    const completedTasks = tasks.filter((task) => task.status === 'completed');
    const pendingTasks = tasks.filter(
      (task) => task.status === 'pending' || task.status === 'in_progress',
    );

    const today = new Date();
    const todayKey = toDayKey(today);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowKey = toDayKey(tomorrow);

    const dueSoonTasks = pendingTasks.filter((task) => {
      if (!task.dueDate) return false;
      const dueKey = task.dueDate.slice(0, 10);
      return dueKey === todayKey || dueKey === tomorrowKey;
    });

    return {
      highPriorityCount: highPriorityTasks.length,
      dueSoonCount: dueSoonTasks.length,
      completedCount: completedTasks.length,
      pendingCount: pendingTasks.length,
    };
  }, [tasks]);

  const upNext = useMemo(
    () => tasks.filter((task) => task.status !== 'completed').slice(0, 5),
    [tasks],
  );

  const getPriorityLabel = (priority: Task['priority']) => t(`tasks.${priority}`);

  const getStatusLabel = (status: Task['status']) =>
    status === 'in_progress' ? t('tasks.inProgress') : t(`tasks.${status}`);

  const getDueDateLabel = (dueDate?: string) => {
    if (!dueDate) return t('tasks.noDueDate');

    const date = parseDay(dueDate);
    if (!date) return dueDate;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.getTime() === today.getTime()) return t('tasks.today');
    if (date.getTime() === tomorrow.getTime()) return t('tasks.tomorrow');

    return date.toLocaleDateString(i18n.language.startsWith('es') ? 'es-ES' : 'en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  let content;

  if (isLoading && tasks.length === 0) {
    content = (
      <ScreenContainer scrollable contentClassName="gap-4 mb-8">
        <Header title={t('tasks.title')} subtitle={t('tasks.subtitle')} />
        <Card className="items-center gap-3 py-8">
          <ActivityIndicator color={isDark ? '#93c5fd' : '#2563eb'} />
          <Text className="text-base font-medium text-muted dark:text-dark-muted">
            {t('common.loading')}
          </Text>
        </Card>
      </ScreenContainer>
    );
  } else if (error && tasks.length === 0) {
    content = (
      <ScreenContainer scrollable contentClassName="gap-4 mb-8">
        <Header title={t('tasks.title')} subtitle={t('tasks.subtitle')} />
        <Card className="gap-3">
          <Text className="text-base font-semibold text-ink dark:text-dark-ink">
            {t('tasks.errorLoading')}
          </Text>
          <Text className="text-sm leading-6 text-muted dark:text-dark-muted">{error}</Text>
          <Button
            label={t('common.retry')}
            onPress={loadTasks}
            variant="secondary"
          />
        </Card>
      </ScreenContainer>
    );
  } else if (tasks.length === 0) {
    content = (
      <ScreenContainer scrollable contentClassName="gap-4 mb-8">
        <Header title={t('tasks.title')} subtitle={t('tasks.subtitle')} />
        <Card className="items-center gap-3 p-10 rounded-4xl shadow-card">
          <View className="h-16 w-16 items-center justify-center rounded-3xl bg-brand-50 dark:bg-brand-500/15 mb-2">
            <Ionicons name="checkbox-outline" size={32} color="#2563eb" />
          </View>
          <Text className="text-lg font-bold text-ink dark:text-dark-ink">
            {t('tasks.empty')}
          </Text>
          <Text className="text-base text-muted dark:text-dark-muted text-center leading-relaxed">
            {t('tasks.emptyHint')}
          </Text>
          <Button
            label={t('tasks.createTask')}
            onPress={() => setShowCreateModal(true)}
            variant="primary"
            className="w-48"
          />
        </Card>
      </ScreenContainer>
    );
  } else {
    content = (
      <ScreenContainer scrollable contentClassName="gap-4 mb-8">
        <Header title={t('tasks.title')} subtitle={t('tasks.subtitle')} />

        <Card className="gap-4">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1">
              <Text className="text-sm font-medium text-muted dark:text-dark-muted">
                {t('tasks.executionPulse')}
              </Text>
              <Text className="mt-1 text-3xl font-bold text-ink dark:text-dark-ink">
                {t('tasks.highImpact', { count: stats.highPriorityCount })}
              </Text>
            </View>
            {stats.dueSoonCount > 0 ? (
              <View className="rounded-full bg-amber-100 px-3 py-2 dark:bg-amber-900/30">
                <Text className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                  {t('tasks.dueSoonCount', { count: stats.dueSoonCount })}
                </Text>
              </View>
            ) : null}
          </View>
          <Text className="text-base leading-6 text-slate-600 dark:text-slate-400">
            {stats.dueSoonCount > 0
              ? t('tasks.workloadDueSoon', { count: stats.dueSoonCount })
              : t('tasks.workloadClear')}
          </Text>
        </Card>

        <Card className="gap-3">
          <Text className="text-lg font-semibold text-ink dark:text-dark-ink">
            {t('tasks.upNext')}
          </Text>
          {upNext.length === 0 ? (
            <Text className="text-sm leading-6 text-muted dark:text-dark-muted">
              {t('tasks.noUpNext')}
            </Text>
          ) : (
            upNext.map((task) => (
              <View
                key={task.id}
                className="flex-row items-center justify-between rounded-3xl border border-border bg-surface-soft px-4 py-4 dark:border-dark-border dark:bg-dark-surface shadow-sm">
                <View className="flex-row items-center flex-1 pr-3">
                  <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/15 mr-3.5">
                    <Ionicons name="checkbox-outline" size={20} color="#2563eb" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-bold text-ink dark:text-dark-ink">
                      {task.title}
                    </Text>
                    <View className="mt-1 flex-row items-center gap-2">
                      <Text className="text-xs text-muted dark:text-dark-muted">
                        {getStatusLabel(task.status)}
                      </Text>
                      <Text className="text-xs text-muted dark:text-dark-muted">
                        ·
                      </Text>
                      <Text className="text-xs text-brand-600 dark:text-brand-400 font-medium">
                        {getDueDateLabel(task.dueDate)}
                      </Text>
                    </View>
                  </View>
                </View>
                <View className="rounded-full bg-surface-soft dark:bg-dark-card border border-border dark:border-dark-border px-3 py-1">
                  <Text className="text-[10px] font-bold uppercase tracking-wider text-muted dark:text-dark-muted">
                    {getPriorityLabel(task.priority)}
                  </Text>
                </View>
              </View>
            ))
          )}
        </Card>

        <View className="flex-row gap-3">
          <Card className="flex-1 gap-1">
            <Text className="text-sm font-medium text-muted dark:text-dark-muted">
              {t('tasks.completedStat')}
            </Text>
            <Text className="text-2xl font-bold text-ink dark:text-dark-ink">
              {stats.completedCount}
            </Text>
            <Text className="text-sm text-slate-600 dark:text-slate-400">
              {t('tasks.completedCaption')}
            </Text>
          </Card>
          <Card className="flex-1 gap-1">
            <Text className="text-sm font-medium text-muted dark:text-dark-muted">
              {t('tasks.pending')}
            </Text>
            <Text className="text-2xl font-bold text-ink dark:text-dark-ink">
              {stats.pendingCount}
            </Text>
            <Text className="text-sm text-slate-600 dark:text-slate-400">
              {t('tasks.pendingCaption')}
            </Text>
          </Card>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <>
      {content}
      <CreateTaskModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={loadTasks}
      />
    </>
  );
}
