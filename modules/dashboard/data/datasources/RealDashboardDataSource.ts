import i18n from '@/core/i18n/i18n';
import { createHabitsRepository } from '@/modules/habits/data/repositories';
import { createTasksRepository } from '@/modules/tasks/data/repositories';
import type { DashboardSummary, DashboardDueStatus } from '../../domain/entities';
import type { GetDashboardSummaryParams } from '../../domain/repositories';

const pad = (value: number) => `${value}`.padStart(2, '0');

const toDayKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const isSameDay = (value: string | undefined, reference: Date): boolean => {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  );
};

const formatTaskDue = (
  dueDate: string | undefined,
  now: Date,
): { dueLabel: string; dueStatus: DashboardDueStatus } => {
  if (!dueDate) {
    return { dueLabel: '', dueStatus: 'none' };
  }

  const dayKey = dueDate.slice(0, 10);
  const parsed = new Date(`${dayKey}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { dueLabel: dueDate, dueStatus: 'upcoming' };
  }

  const todayKey = toDayKey(now);
  if (dayKey === todayKey) {
    return { dueLabel: i18n.t('dashboard.today'), dueStatus: 'today' };
  }

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (dayKey === toDayKey(tomorrow)) {
    return { dueLabel: i18n.t('dashboard.tomorrow'), dueStatus: 'tomorrow' };
  }

  if (dayKey < todayKey) {
    return { dueLabel: i18n.t('dashboard.overdue'), dueStatus: 'overdue' };
  }

  const locale = i18n.language.startsWith('es') ? 'es-ES' : 'en-US';
  const dueLabel = parsed.toLocaleDateString(locale, { day: 'numeric', month: 'short' }).replace('.', '');
  return { dueLabel, dueStatus: 'upcoming' };
};

export class RealDashboardDataSource {
  async getSummary(params: GetDashboardSummaryParams): Promise<DashboardSummary> {
    const tasksRepository = createTasksRepository();
    const habitsRepository = createHabitsRepository();

    const now = new Date();
    const tasks = await tasksRepository.getAll();
    // Read every habit once: getAll() resets yesterday's counters, and "Tu día"
    // needs both active habits and the ones already completed today.
    const allHabits = await habitsRepository.getAll();

    const activeTasks = tasks.filter((t) => t.status === 'pending');
    const completedTasks = tasks.filter((t) => t.status === 'completed');
    const activeHabits = allHabits.filter((h) => h.status === 'active');
    const trackedHabits = allHabits.filter((h) => h.status !== 'paused');
    const completedHabitsToday = trackedHabits.filter(
      (h) => h.currentCount >= h.targetCount && isSameDay(h.lastCompletedDate, now),
    ).length;

    const agendaItems = [
      ...activeTasks.map((task) => {
        const due = formatTaskDue(task.dueDate, now);
        return {
          id: task.id,
          title: task.title,
          meta: task.description || '',
          type: 'task' as const,
          priority: task.priority,
          ...due,
        };
      }),
      ...activeHabits.map((habit) => {
        const dueLabel =
          habit.frequency === 'daily'
            ? i18n.t('dashboard.today')
            : habit.frequency === 'weekly'
              ? i18n.t('dashboard.thisWeek')
              : i18n.t('dashboard.thisMonth');
        return {
          id: habit.id,
          title: habit.title,
          meta: habit.description || '',
          type: 'habit' as const,
          dueLabel,
          progress: {
            current: Math.min(habit.currentCount, habit.targetCount),
            total: habit.targetCount,
          },
          completed:
            habit.currentCount >= habit.targetCount && isSameDay(habit.lastCompletedDate, now),
        };
      }),
    ];

    return {
      userName: params.userName || i18n.t('dashboard.defaultUser'),
      date: params.date,
      focus: {
        id: 'daily_focus',
        title: i18n.t('dashboard.focus.defaultTitle'),
        durationLabel:
          activeTasks.length > 0
            ? i18n.t('dashboard.focus.tasksCount', { count: activeTasks.length })
            : i18n.t('dashboard.focus.noTasks'),
        duration: 25 * 60 * 1000, // 25 minutes in milliseconds
        description:
          activeTasks.length > 0
            ? i18n.t('dashboard.focus.pendingTasks', { count: activeTasks.length })
            : i18n.t('dashboard.focus.noPendingTasks'),
        ritualTitle: i18n.t('dashboard.focus.ritualTitle'),
        ritualDescription: i18n.t('dashboard.focus.ritualDescription'),
      },
      metrics: [
        {
          type: 'tasks',
          label: i18n.t('dashboard.metrics.tasks'),
          value: `${completedTasks.length}/${tasks.length}`,
          caption: i18n.t('dashboard.metrics.completed'),
          progress: {
            current: completedTasks.length,
            total: tasks.length,
          },
        },
        {
          type: 'habits',
          label: i18n.t('dashboard.metrics.habits'),
          value: `${completedHabitsToday}/${trackedHabits.length}`,
          caption: i18n.t('dashboard.metrics.completedToday'),
          progress: {
            current: completedHabitsToday,
            total: trackedHabits.length,
          },
        },
      ],
      agenda: agendaItems,
      insights: [
        {
          id: '1',
          message:
            activeTasks.length > 0
              ? i18n.t('dashboard.focus.goodJob')
              : i18n.t('dashboard.focus.allDone'),
        },
      ],
    };
  }
}
