import {
    Button,
    ConfirmDialog,
    FocusAlert,
    HeroGlow,
    ScreenContainer,
    SoundPlayer,
} from '@/core/components';
import { registerScreenRefresher } from '@/core/state/screenRefresh';
import { palette } from '@/core/theme/palette';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';
import { haptics } from '@/core/utils/haptics';
import {
    DailySummary,
    FocusCard,
    FocusModeModal,
    GreetingHeader,
    InsightsPanel,
    QuickActions,
    TodayAgenda
} from '@/modules/dashboard/presentation/components';
import type { DashboardAgendaItem } from '@/modules/dashboard/domain/entities';
import { useDashboardSummary } from '@/modules/dashboard/presentation/hooks/useDashboardSummary';
import { useFocusSession } from '@/modules/dashboard/presentation/hooks/useFocusSession';
import { CreateExpenseModal, EditExpenseModal } from '@/modules/finance/presentation/components';
import { useExpenseActions } from '@/modules/finance/presentation/hooks';
import { CreateHabitModal, EditHabitModal } from '@/modules/habits/presentation/components';
import { useHabitActions } from '@/modules/habits/presentation/hooks/useHabitActions';
import { CreateTaskModal, EditTaskModal } from '@/modules/tasks/presentation/components';
import { useTaskActions } from '@/modules/tasks/presentation/hooks/useTaskActions';
import { useAudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Text, View } from 'react-native';

export function DashboardScreen() {
  const { t } = useTranslation();
  const [isCreateTaskModalVisible, setIsCreateTaskModalVisible] = useState(false);
  const [isEditTaskModalVisible, setIsEditTaskModalVisible] = useState(false);
  const [taskToEditId, setTaskToEditId] = useState<string | null>(null);
  const [isDeleteDialogVisible, setIsDeleteDialogVisible] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [isCreateHabitModalVisible, setIsCreateHabitModalVisible] = useState(false);
  const [isEditHabitModalVisible, setIsEditHabitModalVisible] = useState(false);
  const [habitToEditId, setHabitToEditId] = useState<string | null>(null);
  const [isDeleteHabitDialogVisible, setIsDeleteHabitDialogVisible] = useState(false);
  const [habitToDelete, setHabitToDelete] = useState<string | null>(null);
  const [isCreateExpenseModalVisible, setIsCreateExpenseModalVisible] = useState(false);
  const [isEditExpenseModalVisible, setIsEditExpenseModalVisible] = useState(false);
  const [expenseToEditId, setExpenseToEditId] = useState<string | null>(null);
  const [isDeleteExpenseDialogVisible, setIsDeleteExpenseDialogVisible] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null);
  const [isFocusModeVisible, setIsFocusModeVisible] = useState(false);
  const [playSound, setPlaySound] = useState(false);
  const audioPlayer = useAudioPlayer(require('@/assets/sounds/complete.mp3'));
  const pauseAudioPlayer = useAudioPlayer(require('@/assets/sounds/pause.mp3'));
  const isDark = useResolvedColorScheme() === 'dark';
  const { error, isError, isLoading, refresh, summary } = useDashboardSummary();
  const [insightsVersion, setInsightsVersion] = useState(0);

  // Refresca el resumen y las lecturas derivadas tras mutar datos en Inicio.
  const refreshAll = useCallback(() => {
    refresh();
    setInsightsVersion((version) => version + 1);
  }, [refresh]);

  // The assistant calls this after saving a task/expense, just like the
  // onSuccess prop of the create modals below.
  useEffect(() => registerScreenRefresher(refreshAll), [refreshAll]);

  // Highest-priority pending task becomes today's focus (same order as the web hero).
  const focusTask = useMemo(() => {
    if (!summary) return undefined;
    const priorityWeight: Record<NonNullable<DashboardAgendaItem['priority']>, number> = {
      high: 3,
      medium: 2,
      low: 1,
    };
    let best: DashboardAgendaItem | undefined;
    let bestWeight = -1;
    for (const item of summary.agenda) {
      if (item.type !== 'task') continue;
      const weight = item.priority ? priorityWeight[item.priority] : 0;
      if (weight > bestWeight) {
        best = item;
        bestWeight = weight;
      }
    }
    return best;
  }, [summary]);
  const { completeTask, deleteTask } = useTaskActions();
  const { completeHabit, deleteHabit } = useHabitActions();
  const { deleteExpense } = useExpenseActions();
  const {
    session,
    elapsedTime,
    remainingTime,
    startSession,
    pauseSession,
    resumeSession,
    completeSession,
    showCompletionAlert,
    closeCompletionAlert,
  } = useFocusSession();

  const handleCompleteTask = async (id: string): Promise<boolean> => {
    try {
      await completeTask(id);
      void haptics.success();
      refreshAll();
      return true;
    } catch (error) {
      console.error('Error completing task:', error);
      return false;
    }
  };

  const handleDeleteTask = async (id: string) => {
    setTaskToDelete(id);
    setIsDeleteDialogVisible(true);
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    
    try {
      await deleteTask(taskToDelete);
      refreshAll();
      setIsDeleteDialogVisible(false);
      setTaskToDelete(null);
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const cancelDeleteTask = () => {
    setIsDeleteDialogVisible(false);
    setTaskToDelete(null);
  };

  const handleEditTask = (id: string) => {
    setTaskToEditId(id);
    setIsEditTaskModalVisible(true);
  };

  const closeEditModal = () => {
    setIsEditTaskModalVisible(false);
    setTaskToEditId(null);
  };

  const handleCompleteHabit = async (id: string): Promise<boolean> => {
    try {
      await completeHabit(id);
      void haptics.success();
      refreshAll();
      return true;
    } catch (error) {
      console.error('Error completing habit:', error);
      return false;
    }
  };

  const handleDeleteHabit = async (id: string) => {
    setHabitToDelete(id);
    setIsDeleteHabitDialogVisible(true);
  };

  const confirmDeleteHabit = async () => {
    if (!habitToDelete) return;
    
    try {
      await deleteHabit(habitToDelete);
      refreshAll();
      setIsDeleteHabitDialogVisible(false);
      setHabitToDelete(null);
    } catch (error) {
      console.error('Error deleting habit:', error);
    }
  };

  const cancelDeleteHabit = () => {
    setIsDeleteHabitDialogVisible(false);
    setHabitToDelete(null);
  };

  const handleEditHabit = (id: string) => {
    setHabitToEditId(id);
    setIsEditHabitModalVisible(true);
  };

  const closeEditHabitModal = () => {
    setIsEditHabitModalVisible(false);
    setHabitToEditId(null);
  };

  const handleDeleteExpense = async (id: string) => {
    setExpenseToDelete(id);
    setIsDeleteExpenseDialogVisible(true);
  };

  const confirmDeleteExpense = async () => {
    if (!expenseToDelete) return;

    try {
      await deleteExpense(expenseToDelete);
      refreshAll();
      setIsDeleteExpenseDialogVisible(false);
      setExpenseToDelete(null);
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  const cancelDeleteExpense = () => {
    setIsDeleteExpenseDialogVisible(false);
    setExpenseToDelete(null);
  };

  const handleEditExpense = (id: string) => {
    setExpenseToEditId(id);
    setIsEditExpenseModalVisible(true);
  };

  const closeEditExpenseModal = () => {
    setIsEditExpenseModalVisible(false);
    setExpenseToEditId(null);
  };

  const handleStartFocus = async () => {
    if (!summary?.focus) return;
    
    try {
      // If there's already an active session, just open the modal
      if (session) {
        setIsFocusModeVisible(true);
        return;
      }
      
      await startSession(summary.focus.id, summary.focus.title, summary.focus.duration);
      setIsFocusModeVisible(true);
    } catch (error) {
      console.error('Error starting focus session:', error);
    }
  };

  const handlePauseFocus = async () => {
    try {
      await pauseSession();
    } catch (error) {
      console.error('Error pausing focus session:', error);
    }
  };

  const handleResumeFocus = async () => {
    try {
      await resumeSession();
    } catch (error) {
      console.error('Error resuming focus session:', error);
    }
  };

  const handleCompleteFocus = async () => {
    try {
      await completeSession();
      // La celebración (Roboto + dial completado) vive dentro del Modo
      // Enfoque; el diálogo de FocusAlert duplicaría el mensaje.
      closeCompletionAlert();
      // Play sound
      triggerSound();
      // Close modal after the celebration animation. El feedback háptico
      // marca el aviso un poco más tarde; lo descartamos para no mostrar el
      // diálogo duplicado al volver a Inicio.
      setTimeout(() => {
        closeCompletionAlert();
        setIsFocusModeVisible(false);
        refreshAll();
      }, 1900);
    } catch (error) {
      console.error('Error completing focus session:', error);
    }
  };

  const handleCloseFocusMode = () => {
    setIsFocusModeVisible(false);
  };

  const triggerSound = () => {
    console.log('🔊 Triggering sound...');
    setPlaySound(true);
    setTimeout(() => setPlaySound(false), 100);
  };

  if (isLoading && !summary) {
    return (
      <View className="flex-1 bg-surface dark:bg-dark-surface">
        <HeroGlow />
        <ScreenContainer transparent contentClassName="items-center justify-center gap-3">
          <ActivityIndicator size="large" color={isDark ? palette.dark.brand700 : palette.light.brand600} />
          <Text className="text-base font-semibold text-ink dark:text-dark-ink">{t('common.loading')}</Text>
          <Text className="max-w-[80%] text-center text-sm leading-6 text-muted dark:text-dark-muted">
            {t('dashboard.preparing')}
          </Text>
        </ScreenContainer>
      </View>
    );
  }

  if (isError && !summary) {
    return (
      <View className="flex-1 bg-surface dark:bg-dark-surface">
        <HeroGlow />
        <ScreenContainer transparent contentClassName="items-center justify-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-danger/10 dark:bg-danger-dark/15">
            <Text className="text-lg font-bold text-danger dark:text-danger-dark">!</Text>
          </View>
          <Text className="text-base font-semibold text-ink dark:text-dark-ink">{t('common.error')}</Text>
          <Text className="max-w-[80%] text-center text-sm leading-6 text-muted dark:text-dark-muted">
            {error ?? t('common.retry')}
          </Text>
          <Button label={t('common.retry')} onPress={refresh} variant="primary" />
        </ScreenContainer>
      </View>
    );
  }

  return (
    <>
      <View className="flex-1 bg-surface dark:bg-dark-surface">
        {/* Halo azul sutil del hero de la web detrás del header (solo en oscuro). */}
        <HeroGlow />
        <ScreenContainer transparent scrollable contentClassName="gap-5 pb-36">
          <GreetingHeader userName={summary?.userName} />
          {summary ? (
            <FocusCard
              focus={summary.focus}
              taskTitle={session?.focusTitle ?? focusTask?.title}
              sessionActive={Boolean(session)}
              sessionPaused={session?.status === 'paused'}
              remainingMs={session ? remainingTime : summary.focus.duration}
              onPress={handleStartFocus}
            />
          ) : null}
          {summary ? <DailySummary metrics={summary.metrics} /> : null}
          {summary ? (
            <TodayAgenda
              items={summary.agenda}
              onCompleteTask={handleCompleteTask}
              onDeleteTask={handleDeleteTask}
              onEditTask={handleEditTask}
              onCompleteHabit={handleCompleteHabit}
              onDeleteHabit={handleDeleteHabit}
              onEditHabit={handleEditHabit}
              onCreateTask={() => setIsCreateTaskModalVisible(true)}
              onCreateHabit={() => setIsCreateHabitModalVisible(true)}
            />
          ) : null}
          <QuickActions
            onCreateTask={() => setIsCreateTaskModalVisible(true)}
            onCreateHabit={() => setIsCreateHabitModalVisible(true)}
            onCreateExpense={() => setIsCreateExpenseModalVisible(true)}
          />
          <InsightsPanel refreshKey={insightsVersion} />
        </ScreenContainer>
      </View>
        <CreateTaskModal
          visible={isCreateTaskModalVisible}
          onClose={() => setIsCreateTaskModalVisible(false)}
          onSuccess={refreshAll}
        />
        <ConfirmDialog
          visible={isDeleteDialogVisible}
          title={t('tasks.deleteTitle')}
          message={t('tasks.deleteMessage')}
          confirmText={t('common.delete')}
          cancelText={t('common.cancel')}
          onConfirm={confirmDeleteTask}
          onCancel={cancelDeleteTask}
          destructive
        />
        <EditTaskModal
          visible={isEditTaskModalVisible}
          taskId={taskToEditId}
          onClose={closeEditModal}
          onSuccess={refreshAll}
        />
        <CreateHabitModal
          visible={isCreateHabitModalVisible}
          onClose={() => setIsCreateHabitModalVisible(false)}
          onSuccess={refreshAll}
        />
        <EditHabitModal
          visible={isEditHabitModalVisible}
          habitId={habitToEditId}
          onClose={closeEditHabitModal}
          onSuccess={refreshAll}
        />
        <ConfirmDialog
          visible={isDeleteHabitDialogVisible}
          title={t('habits.deleteTitle')}
          message={t('habits.deleteMessage')}
          confirmText={t('common.delete')}
          cancelText={t('common.cancel')}
          onConfirm={confirmDeleteHabit}
          onCancel={cancelDeleteHabit}
          destructive
        />
        <CreateExpenseModal
          visible={isCreateExpenseModalVisible}
          onClose={() => setIsCreateExpenseModalVisible(false)}
          onSuccess={refreshAll}
        />
        <EditExpenseModal
          visible={isEditExpenseModalVisible}
          expenseId={expenseToEditId}
          onClose={closeEditExpenseModal}
          onSuccess={refreshAll}
        />
        <ConfirmDialog
          visible={isDeleteExpenseDialogVisible}
          title={t('finance.deleteTitle')}
          message={t('finance.deleteMessage')}
          confirmText={t('common.delete')}
          cancelText={t('common.cancel')}
          onConfirm={confirmDeleteExpense}
          onCancel={cancelDeleteExpense}
          destructive
        />
      <FocusModeModal
        visible={isFocusModeVisible}
        session={session}
        elapsedTime={elapsedTime}
        remainingTime={remainingTime}
        onPause={handlePauseFocus}
        onResume={handleResumeFocus}
        onComplete={handleCompleteFocus}
        onClose={handleCloseFocusMode}
        audioPlayer={audioPlayer}
        pauseAudioPlayer={pauseAudioPlayer}
      />
      <FocusAlert
        visible={showCompletionAlert && !isFocusModeVisible}
        title={t('dashboard.focus.completedTitle')}
        message={t('dashboard.focus.completedMessage')}
        onConfirm={closeCompletionAlert}
      />
      {playSound && (
        <SoundPlayer
          soundFile="complete.mp3"
          onPlayComplete={() => setPlaySound(false)}
        />
      )}
    </>
  );
}
