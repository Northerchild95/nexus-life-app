import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard, Modal, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/core/components/Button';
import { Card } from '@/core/components/Card';
import { Input } from '@/core/components/Input';
import { createTasksRepository } from '@/modules/tasks/data/repositories';
import type { Task, TaskPriority } from '@/modules/tasks/domain/entities';
import { GetTasksUseCase } from '@/modules/tasks/domain/useCases';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';
import { palette } from '@/core/theme/palette';
import { useTaskActions } from '../hooks';

type Props = {
  visible: boolean;
  taskId: string | null;
  onClose: () => void;
  onSuccess: () => void;
};

export function EditTaskModal({ visible, taskId, onClose, onSuccess }: Props) {
  const { t } = useTranslation();
  const isDark = useResolvedColorScheme() === 'dark';
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [error, setError] = useState<string | null>(null);
  const [task, setTask] = useState<Task | null>(null);
  const { updateTask, isLoading } = useTaskActions();

  useEffect(() => {
    const loadTask = async () => {
      if (taskId) {
        try {
          const repository = createTasksRepository();
          const getTasksUseCase = new GetTasksUseCase(repository);
          const tasks = await getTasksUseCase.execute();
          const foundTask = tasks.find((t) => t.id === taskId);
          if (foundTask) {
            setTask(foundTask);
            setTitle(foundTask.title);
            setDescription(foundTask.description || '');
            setPriority(foundTask.priority);
            setError(null);
          }
        } catch (error) {
          console.error('Error loading task:', error);
        }
      }
    };
    loadTask();
  }, [taskId]);

  const handleSubmit = async () => {
    if (!title.trim() || !task) return;
    setError(null);
    Keyboard.dismiss();

    try {
      await updateTask(task.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
      });
      setTitle('');
      setDescription('');
      setPriority('medium');
      setError(null);
      onSuccess();
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : t('tasks.errorUpdating');
      setError(message);
    }
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setPriority('medium');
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
          <View className="w-full max-w-md gap-4 p-6 rounded-[32px] border border-border bg-card dark:bg-dark-card dark:border-dark-border shadow-2xl">
            {/* Header with Title and Close button */}
            <View className="flex-row items-center justify-between pb-1">
              <View className="flex-row items-center gap-2.5">
                <View className="h-9 w-9 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/15">
                  <Ionicons name="pencil-outline" size={20} color="#2563eb" />
                </View>
                <Text className="text-xl font-bold text-ink dark:text-dark-ink">{t('tasks.editTaskTitle')}</Text>
              </View>
              <Pressable
                onPress={handleClose}
                className="h-8 w-8 items-center justify-center rounded-full bg-surface-soft dark:bg-dark-surface border border-border dark:border-dark-border">
                <Ionicons name="close" size={16} color="#5c6c86" />
              </Pressable>
            </View>

            <Input
              label={t('tasks.titleLabel')}
              value={title}
              onChangeText={setTitle}
              placeholder={t('tasks.titlePlaceholder')}
              error={error || undefined}
            />

            <Input
              label={t('tasks.descriptionOptional')}
              value={description}
              onChangeText={setDescription}
              placeholder={t('tasks.descriptionPlaceholder')}
            />

            {/* Segmented Control Priority */}
            <View className="gap-2">
              <Text className="text-xs font-bold uppercase tracking-[1.2px] text-muted dark:text-dark-muted">
                {t('tasks.priorityLabel')}
              </Text>
              <View className="flex-row rounded-2xl bg-surface-soft dark:bg-dark-surface p-1.5 border border-border dark:border-dark-border gap-1">
                {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => (
                  <Pressable
                    key={p}
                    style={{
                      flex: 1,
                      borderRadius: 14,
                      paddingVertical: 10,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: priority === p ? (isDark ? palette.dark.card : palette.light.card) : 'transparent',
                      borderWidth: priority === p ? 1 : 0,
                      borderColor: isDark ? palette.dark.border : palette.light.border,
                      ...(priority === p ? {
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.1,
                        shadowRadius: 2,
                        elevation: 2,
                      } : {}),
                    }}
                    onPress={() => setPriority(p)}>
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: '800',
                        textTransform: 'uppercase',
                        letterSpacing: 1.2,
                        color: priority === p
                          ? palette.light.brand600
                          : (isDark ? palette.dark.muted : palette.light.muted),
                      }}>
                      {p === 'low' ? t('tasks.low') : p === 'medium' ? t('tasks.medium') : t('tasks.high')}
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
                  label={t('tasks.saveChanges')}
                  onPress={handleSubmit}
                  loading={isLoading}
                  disabled={!title.trim() || isLoading}
                />
              </View>
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
