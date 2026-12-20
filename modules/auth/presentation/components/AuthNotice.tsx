import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { palette } from '@/core/theme/palette';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';

type Props = {
  tone: 'error' | 'success';
  message: string;
};

export function AuthNotice({ tone, message }: Props) {
  const isDark = useResolvedColorScheme() === 'dark';
  const isError = tone === 'error';
  const iconColor = isError
    ? isDark
      ? palette.dark.danger
      : palette.light.danger
    : isDark
      ? palette.dark.success
      : palette.light.success;

  return (
    <View
      accessibilityRole="alert"
      className={cn(
        'flex-row items-start gap-2.5 rounded-xl border px-3.5 py-3',
        isError
          ? 'border-danger/25 bg-danger/10 dark:border-danger-dark/25 dark:bg-danger-dark/10'
          : 'border-success/25 bg-success/10 dark:border-success-dark/25 dark:bg-success-dark/10',
      )}>
      <Ionicons
        color={iconColor}
        name={isError ? 'alert-circle' : 'checkmark-circle'}
        size={18}
        style={{ marginTop: 1 }}
      />
      <Text
        className={cn(
          'flex-1 text-sm font-medium leading-5',
          isError ? 'text-danger dark:text-danger-dark' : 'text-success dark:text-success-dark',
        )}>
        {message}
      </Text>
    </View>
  );
}
