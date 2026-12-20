import { useCallback, useEffect, useMemo, useState, type ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Button } from '@/core/components/Button';
import { Card } from '@/core/components/Card';
import { ConfirmDialog } from '@/core/components/ConfirmDialog';
import { Header } from '@/core/components/Header';
import { ScreenContainer } from '@/core/components/ScreenContainer';
import { registerScreenRefresher } from '@/core/state/screenRefresh';
import { palette } from '@/core/theme/palette';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';
import type { Task } from '@/modules/tasks/domain/entities';
import { useTaskActions } from '@/modules/tasks/presentation/hooks/useTaskActions';
import { useTasks } from '@/modules/tasks/presentation/hooks';
import { CreateTaskModal, EditTaskModal, TaskListItem } from '@/modules/tasks/presentation/components';

const pad = (value: number) => `${value}`.padStart(2, '0');

const toDayKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

type IoniconName = ComponentProps<typeof Ionicons>['name'];

type StatCardProps = {
  label: string;
  caption: string;
  value: number;
  total: number;
  icon: IoniconName;
  iconColor: string;
  /** Pinta su proporción sobre el total de tareas (rail bajo el contador). */
  fillClassName: string;
};

function StatCard({
  label,
  caption,
  value,
  total,
  icon,
  iconColor,
  fillClassName,
}: StatCardProps) {
  const share = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;

  return (
    <Card className="flex-1 gap-2.5">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-[11px] font-bold uppercase tracking-[1.2px] text-muted dark:text-dark-muted">
          {label}
        </Text>
        <View className="h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-soft dark:bg-dark-surface-strong">
          <Ionicons name={icon} size={14} color={iconColor} />
        </View>
      </View>
      <Text
        className="text-3xl font-extrabold leading-9 tracking-tight text-ink dark:text-dark-ink"
        style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <Text className="text-[11px] leading-4 text-slate-500 dark:text-slate-400">{caption}</Text>
      <View className="h-1 w-full overflow-hidden rounded-full bg-surface-soft dark:bg-dark-surface-strong">
        <View
          className={`h-full rounded-full ${fillClassName}`}
          style={{ width: `${share}%` }}
        />
      </View>
    </Card>
  );
}

export function TasksScreen() {
  const { t } = useTranslation();
  const isDark = useResolvedColorScheme() === 'dark';
  const { tasks, isLoading, error, loadTasks } = useTasks();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const { completeTask, deleteTask, updateTask } = useTaskActions();

  const handleToggleComplete = useCallback(
    async (id: string) => {
      const current = tasks.find((task) => task.id === id);
      if (!current) return;

      if (current.status === 'completed') {
        await updateTask(id, { status: 'pending' });
        return;
      }

      await completeTask(id);
    },
    [tasks, completeTask, updateTask],
  );

  const handleEditTask = useCallback((id: string) => {
    setEditingTaskId(id);
    setShowEditModal(true);
  }, []);

  const handleRequestDelete = useCallback((id: string) => {
    const task = tasks.find((candidate) => candidate.id === id) ?? null;
    setDeletingTask(task);
  }, [tasks]);

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingTask) return;
    await deleteTask(deletingTask.id);
    setDeletingTask(null);
  }, [deletingTask, deleteTask]);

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
    const totalTasks = tasks.length;
    const completedShare = totalTasks > 0 ? Math.round((stats.completedCount / totalTasks) * 100) : 0;
    const isAccomplished = totalTasks > 0 && stats.completedCount === totalTasks;

    content = (
      <ScreenContainer scrollable contentClassName="gap-4 mb-8">
        <Header title={t('tasks.title')} subtitle={t('tasks.subtitle')} />

        <Card className="gap-4">
          <Animated.View entering={FadeInUp.delay(60).duration(260).springify().damping(20)}>
            <View className="flex-row items-center justify-between gap-3">
              <View className="flex-1">
                <View className="flex-row items-center gap-2">
                  <View className="h-5 w-5 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-500/15">
                    <Ionicons
                      name="trending-up-outline"
                      size={12}
                      color={isDark ? palette.dark.brand400 : palette.light.brand600}
                    />
                  </View>
                  <Text className="text-[11px] font-bold uppercase tracking-[1.2px] text-muted dark:text-dark-muted">
                    {t('tasks.executionPulse')}
                  </Text>
                </View>
                <Text
                  className="mt-1.5 text-2xl font-extrabold leading-7 tracking-tight text-ink dark:text-dark-ink"
                  style={{ fontVariant: ['tabular-nums'] }}>
                  {t('tasks.highImpact', { count: stats.highPriorityCount })}
                </Text>
              </View>
              {stats.dueSoonCount > 0 ? (
                <View className="items-end rounded-2xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 dark:border-amber-500/30 dark:bg-amber-500/15">
                  <Text className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                    {t('tasks.dueSoonCount', { count: stats.dueSoonCount })}
                  </Text>
                </View>
              ) : null}
            </View>
          </Animated.View>

          <View className="h-1.5 w-full overflow-hidden rounded-full bg-surface-soft dark:bg-dark-surface-strong">
            <View
              className="h-full rounded-full bg-brand-500 dark:bg-brand-400"
              style={{ width: `${totalTasks > 0 ? Math.min(100, completedShare) : 0}%` }}
            />
          </View>

          <View className="gap-1">
            <Text className="text-sm leading-5 text-slate-600 dark:text-slate-400">
              {stats.dueSoonCount > 0
                ? t('tasks.workloadDueSoon', { count: stats.dueSoonCount })
                : t('tasks.workloadClear')}
            </Text>
            <Text className="text-[11px] text-slate-500 dark:text-slate-400">
              {isAccomplished
                ? t('tasks.accomplishedAll')
                : t('tasks.completionRate', { percent: completedShare, total: totalTasks })}
            </Text>
          </View>
        </Card>

        <Card className="gap-3">
          <Animated.View entering={FadeInUp.delay(120).duration(260).springify().damping(20)}>
            <View className="flex-row items-center justify-between gap-2">
              <View className="flex-row items-center gap-2">
                <Ionicons
                  name="list-outline"
                  size={18}
                  color={isDark ? palette.dark.brand400 : palette.light.brand600}
                />
                <Text className="text-lg font-semibold text-ink dark:text-dark-ink">
                  {t('tasks.upNext')}
                </Text>
              </View>
              <View className="min-w-[24px] items-center rounded-full bg-surface-soft px-2 py-0.5 dark:bg-dark-surface-strong">
                <Text
                  className="text-[11px] font-bold text-muted dark:text-dark-muted"
                  style={{ fontVariant: ['tabular-nums'] }}>
                  {upNext.length}
                </Text>
              </View>
            </View>
          </Animated.View>
          {upNext.length === 0 ? (
            <Text className="text-sm leading-6 text-muted dark:text-dark-muted">
              {t('tasks.noUpNext')}
            </Text>
          ) : (
            <View>
              {upNext.map((task) => (
                <TaskListItem
                  key={task.id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onEdit={handleEditTask}
                  onDelete={handleRequestDelete}
                />
              ))}
            </View>
          )}
        </Card>

        <View className="flex-row gap-3">
          <StatCard
            label={t('tasks.completedStat')}
            caption={t('tasks.completedCaption')}
            value={stats.completedCount}
            total={totalTasks}
            icon="checkmark-circle-outline"
            iconColor={isDark ? palette.dark.success : palette.light.success}
            fillClassName="bg-success dark:bg-success-dark"
          />
          <StatCard
            label={t('tasks.pending')}
            caption={t('tasks.pendingCaption')}
            value={stats.pendingCount}
            total={totalTasks}
            icon="time-outline"
            iconColor={isDark ? palette.dark.warning : palette.light.warning}
            fillClassName="bg-warning dark:bg-warning-dark"
          />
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
      <EditTaskModal
        visible={showEditModal}
        taskId={editingTaskId}
        onClose={() => {
          setShowEditModal(false);
          setEditingTaskId(null);
        }}
        onSuccess={loadTasks}
      />
      <ConfirmDialog
        visible={Boolean(deletingTask)}
        title={t('tasks.deleteTitle')}
        message={t('tasks.deleteMessage')}
        confirmText={t('common.delete')}
        cancelText={t('common.cancel')}
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </>
  );
}
