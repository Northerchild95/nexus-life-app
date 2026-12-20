export type DashboardMetricType = 'habits' | 'tasks' | 'budget';

export type DashboardMetric = {
  type: DashboardMetricType;
  label: string;
  value: string;
  caption: string;
  /** Optional real progress behind the displayed value (e.g. 2 de 6 tareas). */
  progress?: {
    current: number;
    total: number;
  };
};

export type DashboardFocus = {
  id: string;
  title: string;
  durationLabel: string;
  duration: number; // in milliseconds
  description: string;
  ritualTitle: string;
  ritualDescription: string;
};

export type DashboardAgendaItemType = 'task' | 'habit' | 'finance';

export type DashboardDueStatus = 'today' | 'tomorrow' | 'overdue' | 'upcoming' | 'none';

export type DashboardAgendaItem = {
  id: string;
  type: DashboardAgendaItemType;
  title: string;
  meta: string;
  /** Human-readable due label: Hoy, Mañana, Vencida or a short date like 20 dic. */
  dueLabel: string;
  dueStatus?: DashboardDueStatus;
  priority?: 'low' | 'medium' | 'high';
  progress?: {
    current: number;
    total: number;
  };
  completed?: boolean;
};

export type DashboardInsight = {
  id: string;
  message: string;
};

export type DashboardSummary = {
  userName?: string;
  date: string;
  focus: DashboardFocus;
  metrics: DashboardMetric[];
  agenda: DashboardAgendaItem[];
  insights: DashboardInsight[];
};
