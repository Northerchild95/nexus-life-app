import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard, Modal, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '@/core/components/Button';
import { Card } from '@/core/components/Card';
import { Input } from '@/core/components/Input';
import type { TaskPriority } from '@/modules/tasks/domain/entities';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';
import { useCreateTask } from '../hooks';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export function CreateTaskModal({ visible, onClose, onSuccess }: Props) {
  const { t } = useTranslation();
  const isDark = useResolvedColorScheme() === 'dark';
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [error, setError] = useState<string | null>(null);
  const { createTask, isLoading } = useCreateTask();

  const handleSubmit = async () => {
    if (!title.trim()) return;
    setError(null);
    Keyboard.dismiss();

    try {
      await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        status: 'pending',
        priority,
        dueDate: new Date().toISOString().slice(0, 10),
      });
      setTitle('');
      setDescription('');
      setPriority('medium');
      setError(null);
      onSuccess();
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : t('tasks.errorCreating');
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
                  <Ionicons name="checkbox-outline" size={20} color="#2563eb" />
                </View>
                <Text className="text-xl font-bold text-ink dark:text-dark-ink">{t('tasks.newTask')}</Text>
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
                    style={({ pressed }) => [
                      {
                        flex: 1,
                        borderRadius: 12,
                        paddingVertical: 10,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: priority === p ? (isDark ? '#1e293b' : '#ffffff') : 'transparent',
                        borderWidth: priority === p ? 1 : 0,
                        borderColor: isDark ? '#334155' : '#e2e8f0',
                      },
                    ]}
                    onPress={() => setPriority(p)}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: priority === p ? '#2563eb' : (isDark ? '#94a3b8' : '#64748b'),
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
                  label={t('tasks.createTaskButton')}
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
