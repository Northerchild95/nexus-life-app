import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { Button } from '@/core/components/Button';
import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
};

export function FocusAlert({ visible, title, message, onConfirm }: Props) {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();

  if (!visible) return null;

  const successColor = isDark ? palette.dark.success : palette.light.success;

  return (
    <View className="absolute inset-0 z-[99999] items-center justify-center bg-ink/40 p-6 dark:bg-dark-surface/80">
      <View className="w-full max-w-[340px] items-center gap-4 rounded-3xl border border-border bg-card p-6 shadow-lift dark:border-dark-border dark:bg-dark-card dark:shadow-dark-card">
        <View className="h-14 w-14 items-center justify-center rounded-2xl bg-success/10 dark:bg-success-dark/15">
          <Ionicons name="checkmark-circle" size={30} color={successColor} />
        </View>
        <Text className="text-center text-xl font-bold text-ink dark:text-dark-ink">
          {title}
        </Text>
        <Text className="text-center text-base leading-6 text-muted dark:text-dark-muted">
          {message}
        </Text>
        <Button className="w-full" label={t('common.ok')} onPress={onConfirm} variant="primary" />
      </View>
    </View>
  );
}
