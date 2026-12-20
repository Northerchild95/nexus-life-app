import { memo, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInUp, FadeOutRight, LinearTransition } from 'react-native-reanimated';

import { palette } from '@/core/theme/palette';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';
import type { Task } from '@/modules/tasks/domain/entities';

type Props = {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};

export const TaskListItem = memo(function TaskListItem({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}: Props) {
  const { t, i18n } = useTranslation();
  const isDark = useResolvedColorScheme() === 'dark';
  const [isToggling, setIsToggling] = useState(false);

  const isCompleted = task.status === 'completed';

  const handleToggle = useCallback(async () => {
    if (isToggling) return;
    setIsToggling(true);
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await onToggleComplete(task.id);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      console.error('Error toggling task completion:', e);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsToggling(false);
    }
  }, [task.id, isToggling, onToggleComplete]);

  const handleEdit = useCallback(() => {
    void Haptics.selectionAsync();
    onEdit(task.id);
  }, [task.id, onEdit]);

  const handleDelete = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onDelete(task.id);
  }, [task.id, onDelete]);

  const getPriorityLabel = (priority: Task['priority']) => t(`tasks.${priority}`);

  const getPriorityStyle = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return {
          bg: isDark ? 'bg-rose-500/15 border-rose-500/30' : 'bg-rose-50 border-rose-200',
          text: isDark ? 'text-rose-300' : 'text-rose-700',
        };
      case 'medium':
        return {
          bg: isDark ? 'bg-amber-500/15 border-amber-500/30' : 'bg-amber-50 border-amber-200',
          text: isDark ? 'text-amber-300' : 'text-amber-700',
        };
      case 'low':
      default:
        return {
          bg: isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200',
          text: isDark ? 'text-slate-400' : 'text-slate-600',
        };
    }
  };

  const getDueDateLabel = (dueDate?: string) => {
    if (!dueDate) return null;
    const day = dueDate.slice(0, 10);
    const parsed = new Date(`${day}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dueDate;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (parsed.getTime() === today.getTime()) return t('tasks.today');
    if (parsed.getTime() === tomorrow.getTime()) return t('tasks.tomorrow');

    return parsed.toLocaleDateString(i18n.language.startsWith('es') ? 'es-ES' : 'en-US', {
      day: '2-digit',
      month: 'short',
    });
  };

  const priorityStyle = getPriorityStyle(task.priority);
  const dueDateLabel = getDueDateLabel(task.dueDate);

  const renderRightActions = useCallback(() => {
    return (
      <Pressable
        onPress={handleDelete}
        className="mb-3 ml-2 w-16 items-center justify-center rounded-3xl border border-danger/30 bg-danger/15 dark:bg-danger-dark/20">
        <Ionicons
          name="trash-outline"
          size={22}
          color={isDark ? palette.dark.danger : palette.light.danger}
        />
      </Pressable>
    );
  }, [handleDelete, isDark]);

  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      renderRightActions={renderRightActions}
      onSwipeableOpen={(direction) => {
        if (direction === 'right') {
          handleDelete();
        }
      }}>
      <Animated.View
        entering={FadeInUp.delay(40).duration(240).springify().damping(22)}
        exiting={FadeOutRight.duration(180)}
        layout={LinearTransition}
        className="mb-3 flex-row items-center justify-between rounded-3xl border border-border bg-card p-4 shadow-sm dark:border-dark-border dark:bg-dark-card">
        {/* Checkbox button */}
        <Pressable
          onPress={handleToggle}
          disabled={isToggling}
          hitSlop={8}
          className="mr-3.5 h-10 w-10 items-center justify-center">
          {({ pressed }) => (
            <View
              className={`h-9 w-9 items-center justify-center rounded-2xl border-2 transition-all ${
                isCompleted
                  ? 'border-emerald-500 bg-emerald-500 dark:border-emerald-400 dark:bg-emerald-500'
                  : 'border-border bg-surface-soft dark:border-dark-border dark:bg-dark-surface'
              } ${pressed || isToggling ? 'opacity-60 scale-95' : ''}`}>
              <Ionicons
                name="checkmark"
                size={18}
                color={
                  isCompleted
                    ? '#ffffff'
                    : isDark
                    ? palette.dark.muted
                    : palette.light.muted
                }
              />
            </View>
          )}
        </Pressable>

        {/* Task info */}
        <View className="flex-1 pr-2">
          <Text
            className={`text-base font-bold ${
              isCompleted
                ? 'line-through text-muted dark:text-dark-muted'
                : 'text-ink dark:text-dark-ink'
            }`}
            numberOfLines={2}>
            {task.title}
          </Text>

          {task.description ? (
            <Text
              className="mt-0.5 text-xs text-muted dark:text-dark-muted"
              numberOfLines={1}>
              {task.description}
            </Text>
          ) : null}

          {dueDateLabel ? (
            <View className="mt-1.5 flex-row items-center gap-1">
              <Ionicons
                name="calendar-outline"
                size={12}
                color={isDark ? palette.dark.brand400 : palette.light.brand600}
              />
              <Text className="text-xs font-medium text-brand-600 dark:text-brand-400">
                {dueDateLabel}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Priority badge & actions */}
        <View className="flex-row items-center gap-2">
          <View className={`rounded-full border px-2.5 py-1 ${priorityStyle.bg}`}>
            <Text
              className={`text-[10px] font-extrabold uppercase tracking-wider ${priorityStyle.text}`}>
              {getPriorityLabel(task.priority)}
            </Text>
          </View>

          {/* Action icons */}
          <Pressable
            onPress={handleEdit}
            hitSlop={6}
            className="h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface-soft dark:border-dark-border dark:bg-dark-surface">
            {({ pressed }) => (
              <Ionicons
                name="pencil-outline"
                size={16}
                color={pressed ? palette.light.brand600 : isDark ? palette.dark.muted : palette.light.muted}
              />
            )}
          </Pressable>

          <Pressable
            onPress={handleDelete}
            hitSlop={6}
            className="h-9 w-9 items-center justify-center rounded-xl border border-danger/20 bg-danger/10 dark:border-danger-dark/20 dark:bg-danger-dark/15">
            {({ pressed }) => (
              <Ionicons
                name="trash-outline"
                size={16}
                color={isDark ? palette.dark.danger : palette.light.danger}
              />
            )}
          </Pressable>
        </View>
      </Animated.View>
    </ReanimatedSwipeable>
  );
});