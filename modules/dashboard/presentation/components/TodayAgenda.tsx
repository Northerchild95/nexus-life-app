import { Ionicons } from '@expo/vector-icons';
import type { NavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Modal, Platform, Pressable, Text, View } from 'react-native';

import { Button } from '@/core/components/Button';
import { useReducedMotion } from '@/core/hooks/useReducedMotion';
import type { MainTabParamList } from '@/core/navigation/types';
import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';
import type { DashboardAgendaItem } from '@/modules/dashboard/domain/entities';

type CompleteHandler = (id: string) => Promise<boolean | void> | boolean | void;

type Props = {
  items: DashboardAgendaItem[];
  onCompleteTask?: CompleteHandler;
  onDeleteTask?: (id: string) => void;
  onEditTask?: (id: string) => void;
  onCompleteHabit?: CompleteHandler;
  onDeleteHabit?: (id: string) => void;
  onEditHabit?: (id: string) => void;
  onCreateTask?: () => void;
  onCreateHabit?: () => void;
};

type MenuProps = {
  item: DashboardAgendaItem | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

function AgendaActionMenu({ item, onClose, onEdit, onDelete }: MenuProps) {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();
  const brandColor = isDark ? palette.dark.brand300 : palette.light.brand700;
  const dangerColor = isDark ? palette.dark.danger : palette.light.danger;

  return (
    <Modal visible={Boolean(item)} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.cancel')}
          onPress={onClose}
          className="absolute inset-0 bg-ink/40 dark:bg-dark-surface/80"
        />
        <View className="rounded-t-[28px] bg-card px-4 pb-7 pt-2.5 shadow-lift dark:bg-dark-card">
          <View className="mb-3 h-1 w-10 self-center rounded-full bg-border dark:bg-dark-border" />
          {item ? (
            <>
              <Text
                className="mb-2 px-2 text-xs font-semibold uppercase tracking-[1.4px] text-muted dark:text-dark-muted"
                numberOfLines={1}>
                {item.title}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={onEdit}
                className="min-h-[52px] flex-row items-center gap-3 rounded-2xl px-2 active:bg-surface-strong dark:active:bg-dark-surface-strong">
                {({ pressed }) => (
                  <View
                    className={cn(
                      'min-h-[52px] flex-row items-center gap-3 rounded-2xl px-2',
                      pressed && 'opacity-70',
                    )}>
                    <View className="h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/15">
                      <Ionicons name="create-outline" size={20} color={brandColor} />
                    </View>
                    <Text className="text-base font-semibold text-ink dark:text-dark-ink">
                      {t('common.edit')}
                    </Text>
                  </View>
                )}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={onDelete}
                className="mt-1 min-h-[52px] flex-row items-center gap-3 rounded-2xl px-2 active:bg-surface-strong dark:active:bg-dark-surface-strong">
                {({ pressed }) => (
                  <View
                    className={cn(
                      'min-h-[52px] flex-row items-center gap-3 rounded-2xl px-2',
                      pressed && 'opacity-70',
                    )}>
                    <View className="h-10 w-10 items-center justify-center rounded-2xl bg-danger/10 dark:bg-danger-dark/15">
                      <Ionicons name="trash-outline" size={20} color={dangerColor} />
                    </View>
                    <Text className="text-base font-semibold text-danger dark:text-danger-dark">
                      {t('common.delete')}
                    </Text>
                  </View>
                )}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={onClose}
                className="mt-3 min-h-[48px] items-center justify-center rounded-2xl bg-surface-strong active:bg-border dark:bg-dark-surface-strong dark:active:bg-dark-border">
                <Text className="text-base font-semibold text-ink dark:text-dark-ink">
                  {t('common.cancel')}
                </Text>
              </Pressable>
            </>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const getTaskDueStyle = (item: DashboardAgendaItem) => {
  switch (item.dueStatus) {
    case 'overdue':
      return {
        chip: 'bg-danger/10 dark:bg-danger-dark/15',
        text: 'text-danger dark:text-danger-dark',
      };
    case 'today':
      return {
        chip: 'bg-brand-50 dark:bg-brand-500/15',
        text: 'text-brand-700 dark:text-brand-300',
      };
    default:
      return {
        chip: 'bg-surface-strong dark:bg-dark-surface-strong',
        text: 'text-muted dark:text-dark-muted',
      };
  }
};

type CheckControlProps = {
  done: boolean;
  pending?: boolean;
  disabled?: boolean;
  onPress: () => void;
  accessibilityLabel: string;
  accessibilityRole?: 'checkbox' | 'button';
  doneCheckColor: string;
};

/** Círculo de completado con animación de check y pulso al marcar. */
function CheckControl({
  done,
  pending = false,
  disabled = false,
  onPress,
  accessibilityLabel,
  accessibilityRole = 'checkbox',
  doneCheckColor,
}: CheckControlProps) {
  const reduceMotion = useReducedMotion();
  const animation = useRef(new Animated.Value(done ? 1 : 0)).current;
  const previousDone = useRef(done);

  useEffect(() => {
    if (done === previousDone.current) return;
    previousDone.current = done;

    if (done && !reduceMotion) {
      animation.setValue(0);
      Animated.spring(animation, {
        toValue: 1,
        friction: 4,
        tension: 140,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
      return;
    }

    animation.setValue(done ? 1 : 0);
  }, [done, reduceMotion, animation]);

  const scale = animation.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [0.55, 1.15, 1],
  });

  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: done, disabled: disabled || pending, busy: pending }}
      disabled={disabled || pending}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center">
      {({ pressed }) => (
        <Animated.View style={{ transform: [{ scale: done ? scale : 1 }] }}>
          <View
            className={cn(
              'h-[26px] w-[26px] items-center justify-center rounded-full border-2',
              done
                ? 'border-success bg-success dark:border-success-dark dark:bg-success-dark'
                : 'border-border bg-card dark:border-dark-border dark:bg-dark-card',
              pressed && 'opacity-60',
            )}>
            {done ? (
              <Animated.View style={{ opacity: animation }}>
                <Ionicons name="checkmark" size={16} color={doneCheckColor} />
              </Animated.View>
            ) : null}
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
}

export function TodayAgenda({
  items,
  onCompleteTask,
  onDeleteTask,
  onEditTask,
  onCompleteHabit,
  onDeleteHabit,
  onEditHabit,
  onCreateTask,
  onCreateHabit,
}: Props) {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const isDark = useIsDarkMode();
  const [menuItem, setMenuItem] = useState<DashboardAgendaItem | null>(null);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const brandColor = isDark ? palette.dark.brand300 : palette.light.brand700;
  const mutedColor = isDark ? palette.dark.muted : palette.light.muted;
  const doneCheckColor = isDark ? palette.dark.surface : palette.light.card;

  const tasks = items.filter((item) => item.type === 'task');
  const habits = items.filter((item) => item.type === 'habit');

  const closeMenu = () => setMenuItem(null);

  /**
   * Check optimista: pinta el check al instante, espera la acción real y
   * revierte si falla (el handler devuelve `false` o lanza).
   */
  const runComplete = async (item: DashboardAgendaItem, handler?: CompleteHandler) => {
    if (!handler) return;
    if (pendingIds.includes(item.id) || completedIds.includes(item.id)) return;

    setPendingIds((prev) => [...prev, item.id]);
    setCompletedIds((prev) => [...prev, item.id]);

    try {
      const result = await handler(item.id);
      if (result === false) {
        setCompletedIds((prev) => prev.filter((id) => id !== item.id));
      }
    } catch {
      setCompletedIds((prev) => prev.filter((id) => id !== item.id));
    } finally {
      setPendingIds((prev) => prev.filter((id) => id !== item.id));
    }
  };

  const handleMenuEdit = () => {
    const item = menuItem;
    if (!item) return;
    setMenuItem(null);
    if (item.type === 'task') onEditTask?.(item.id);
    if (item.type === 'habit') onEditHabit?.(item.id);
  };

  const handleMenuDelete = () => {
    const item = menuItem;
    if (!item) return;
    setMenuItem(null);
    if (item.type === 'task') onDeleteTask?.(item.id);
    if (item.type === 'habit') onDeleteHabit?.(item.id);
  };

  const renderGroupHeader = ({
    title,
    count,
    onViewAll,
    viewAllLabel,
    onAdd,
    addLabel,
  }: {
    title: string;
    count: number;
    onViewAll: () => void;
    viewAllLabel: string;
    onAdd?: () => void;
    addLabel: string;
  }) => (
    <View className="flex-row items-center justify-between gap-2 px-4 pb-1 pt-4">
      <View className="flex-row items-center gap-2">
        <Text className="text-[15px] font-bold text-ink dark:text-dark-ink">{title}</Text>
        <View className="min-w-[22px] items-center rounded-full bg-surface-strong px-2 py-0.5 dark:bg-dark-surface-strong">
          <Text
            className="text-[11px] font-bold text-muted dark:text-dark-muted"
            style={{ fontVariant: ['tabular-nums'] }}>
            {count}
          </Text>
        </View>
      </View>

      {count > 0 ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={viewAllLabel}
          onPress={onViewAll}
          hitSlop={6}
          className="min-h-11 flex-row items-center justify-center px-1">
          {({ pressed }) => (
            <View className={cn('flex-row items-center gap-1', pressed && 'opacity-60')}>
              <Text className="text-sm font-semibold text-brand-700 dark:text-brand-300">
                {viewAllLabel}
              </Text>
              <Ionicons name="arrow-forward" size={14} color={brandColor} />
            </View>
          )}
        </Pressable>
      ) : onAdd ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={addLabel}
          onPress={onAdd}
          hitSlop={6}
          className="min-h-11 flex-row items-center justify-center px-1">
          {({ pressed }) => (
            <View className={cn('flex-row items-center gap-1', pressed && 'opacity-60')}>
              <Ionicons name="add" size={16} color={brandColor} />
              <Text className="text-sm font-semibold text-brand-700 dark:text-brand-300">
                {addLabel}
              </Text>
            </View>
          )}
        </Pressable>
      ) : null}
    </View>
  );

  const renderTaskRow = (item: DashboardAgendaItem, index: number, total: number) => {
    const due = getTaskDueStyle(item);
    return (
      <View key={`task-${item.id}`}>
        <View className="flex-row items-center px-2">
          <CheckControl
            done={completedIds.includes(item.id)}
            pending={pendingIds.includes(item.id)}
            onPress={() => void runComplete(item, onCompleteTask)}
            accessibilityLabel={t('dashboard.agenda.completeTask', { title: item.title })}
            doneCheckColor={doneCheckColor}
          />

          <View className="flex-1 py-2.5 pr-1">
            <Text
              className="text-[15px] font-semibold leading-5 text-ink dark:text-dark-ink"
              numberOfLines={1}>
              {item.title}
            </Text>
            {item.dueLabel || item.meta ? (
              <View className="mt-1 flex-row items-center gap-2">
                {item.dueLabel ? (
                  <View className={cn('rounded-full px-2 py-0.5', due.chip)}>
                    <Text className={cn('text-[11px] font-semibold', due.text)}>{item.dueLabel}</Text>
                  </View>
                ) : null}
                {item.meta ? (
                  <Text
                    className="flex-1 text-xs leading-4 text-muted dark:text-dark-muted"
                    numberOfLines={1}>
                    {item.meta}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('dashboard.agenda.moreOptions', { title: item.title })}
            onPress={() => setMenuItem(item)}
            className="h-11 w-11 items-center justify-center">
            {({ pressed }) => (
              <View
                className={cn(
                  'h-9 w-9 items-center justify-center rounded-full',
                  pressed && 'bg-surface-strong dark:bg-dark-surface-strong',
                )}>
                <Ionicons name="ellipsis-horizontal" size={19} color={mutedColor} />
              </View>
            )}
          </Pressable>
        </View>
        {index < total - 1 ? (
          <View className="ml-[60px] mr-4 h-px bg-border dark:bg-dark-border" />
        ) : null}
      </View>
    );
  };

  const renderHabitRow = (item: DashboardAgendaItem, index: number, total: number) => {
    const progress = item.progress;
    const percent =
      progress && progress.total > 0
        ? Math.min(100, Math.round((progress.current / progress.total) * 100))
        : 0;
    const isDone = Boolean(item.completed) || (progress ? progress.current >= progress.total : false);

    return (
      <View key={`habit-${item.id}`}>
        <View className="flex-row items-center px-2">
          <CheckControl
            done={
              isDone ||
              (completedIds.includes(item.id) &&
                Boolean(progress) &&
                (progress?.current ?? 0) + 1 >= (progress?.total ?? 0))
            }
            pending={pendingIds.includes(item.id)}
            disabled={isDone}
            onPress={() => void runComplete(item, onCompleteHabit)}
            accessibilityLabel={t('dashboard.agenda.completeHabit', { title: item.title })}
            accessibilityRole="button"
            doneCheckColor={doneCheckColor}
          />

          <View className="flex-1 py-2.5 pr-1">
            <Text
              className={cn(
                'text-[15px] font-semibold leading-5',
                isDone ? 'text-muted dark:text-dark-muted' : 'text-ink dark:text-dark-ink',
              )}
              numberOfLines={1}>
              {item.title}
            </Text>
            <View className="mt-1.5 flex-row items-center gap-2">
              <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-strong dark:bg-dark-surface-strong">
                <View
                  className={cn(
                    'h-full rounded-full',
                    isDone ? 'bg-success dark:bg-success-dark' : 'bg-brand-500 dark:bg-brand-400',
                  )}
                  style={{ width: `${percent}%` }}
                />
              </View>
              {progress ? (
                <Text
                  className="text-[11px] font-semibold text-muted dark:text-dark-muted"
                  style={{ fontVariant: ['tabular-nums'] }}>
                  {progress.current}/{progress.total}
                </Text>
              ) : null}
              {item.dueLabel ? (
                <View className="rounded-full bg-surface-strong px-2 py-0.5 dark:bg-dark-surface-strong">
                  <Text className="text-[10px] font-semibold text-muted dark:text-dark-muted">
                    {item.dueLabel}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('dashboard.agenda.moreOptions', { title: item.title })}
            onPress={() => setMenuItem(item)}
            className="h-11 w-11 items-center justify-center">
            {({ pressed }) => (
              <View
                className={cn(
                  'h-9 w-9 items-center justify-center rounded-full',
                  pressed && 'bg-surface-strong dark:bg-dark-surface-strong',
                )}>
                <Ionicons name="ellipsis-horizontal" size={19} color={mutedColor} />
              </View>
            )}
          </Pressable>
        </View>
        {index < total - 1 ? (
          <View className="ml-[60px] mr-4 h-px bg-border dark:bg-dark-border" />
        ) : null}
      </View>
    );
  };

  if (items.length === 0) {
    return (
      <View className="gap-3">
        <Text className="text-xl font-semibold text-ink dark:text-dark-ink">
          {t('dashboard.todayAgenda')}
        </Text>
        <View className="items-center gap-3 rounded-4xl bg-card px-5 py-6 shadow-card dark:bg-dark-card dark:shadow-dark-card">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/15">
            <Ionicons
              name="sunny-outline"
              size={26}
              color={isDark ? palette.dark.brand300 : palette.light.brand600}
            />
          </View>
          <View className="gap-1">
            <Text className="text-center text-lg font-semibold text-ink dark:text-dark-ink">
              {t('dashboard.agenda.emptyTitle')}
            </Text>
            <Text className="text-center text-sm leading-6 text-muted dark:text-dark-muted">
              {t('dashboard.agenda.emptyMessage')}
            </Text>
          </View>
          <View className="w-full flex-row gap-3 pt-1">
            {onCreateTask ? (
              <Button
                className="flex-1"
                label={t('dashboard.agenda.addTask')}
                onPress={onCreateTask}
                variant="primary"
              />
            ) : null}
            {onCreateHabit ? (
              <Button
                className="flex-1"
                label={t('dashboard.agenda.addHabit')}
                onPress={onCreateHabit}
                variant="tonal"
              />
            ) : null}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="gap-3">
      <Text className="text-xl font-semibold text-ink dark:text-dark-ink">
        {t('dashboard.todayAgenda')}
      </Text>

      <View className="overflow-hidden rounded-4xl bg-card shadow-card dark:bg-dark-card dark:shadow-dark-card">
        {renderGroupHeader({
          title: t('dashboard.agenda.tasks'),
          count: tasks.length,
          onViewAll: () => navigation.navigate('Tasks'),
          viewAllLabel: t('dashboard.agenda.viewAllTasks'),
          onAdd: onCreateTask,
          addLabel: t('dashboard.agenda.addTask'),
        })}
        {tasks.length > 0 ? (
          <View className="pb-1">{tasks.map((item, index) => renderTaskRow(item, index, tasks.length))}</View>
        ) : (
          <Text className="px-4 pb-4 pt-1 text-sm text-muted dark:text-dark-muted">
            {t('dashboard.agenda.noTasks')}
          </Text>
        )}

        <View className="h-2 bg-surface-strong dark:bg-dark-surface-strong" />

        {renderGroupHeader({
          title: t('dashboard.agenda.habits'),
          count: habits.length,
          onViewAll: () => navigation.navigate('Habits'),
          viewAllLabel: t('dashboard.agenda.viewAllHabits'),
          onAdd: onCreateHabit,
          addLabel: t('dashboard.agenda.addHabit'),
        })}
        {habits.length > 0 ? (
          <View className="pb-1">{habits.map((item, index) => renderHabitRow(item, index, habits.length))}</View>
        ) : (
          <Text className="px-4 pb-4 pt-1 text-sm text-muted dark:text-dark-muted">
            {t('dashboard.agenda.noHabits')}
          </Text>
        )}
      </View>

      <AgendaActionMenu
        item={menuItem}
        onClose={closeMenu}
        onEdit={handleMenuEdit}
        onDelete={handleMenuDelete}
      />
    </View>
  );
}
