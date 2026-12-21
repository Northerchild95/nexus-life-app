import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { palette } from '@/core/theme/palette';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'tonal' | 'text' | 'destructive' | 'success';
  /** Clases opcionales para el contenedor (p. ej. `flex-1` en una fila). */
  className?: string;
};

export function Button({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  className,
}: Props) {
  const isDark = useResolvedColorScheme() === 'dark';
  const isPrimary = variant === 'primary';
  const isText = variant === 'text';
  const isTonal = variant === 'tonal';
  const isDestructive = variant === 'destructive';
  const isSuccess = variant === 'success';
  const spinnerColor =
    isPrimary || isDestructive
      ? palette.light.card
      : isSuccess
        ? isDark
          ? palette.dark.ink
          : palette.light.card
        : isText
          ? isDark
            ? palette.dark.brand700
            : palette.light.brand700
          : isDark
            ? palette.dark.ink
            : palette.light.ink;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      className={className}
      disabled={disabled || loading}
      onPress={onPress}>
      {({ pressed }) => (
        <View
          className={cn(
            'min-h-12 items-center justify-center rounded-xl px-4',
            isPrimary && 'bg-brand-600 shadow-lift',
            variant === 'secondary' &&
              'border border-border bg-card dark:border-dark-border dark:bg-dark-card',
            isTonal && 'bg-brand-50 dark:bg-brand-500/15',
            isText && 'bg-transparent',
            isDestructive && 'bg-danger shadow-lift',
            isSuccess && 'bg-success shadow-lift dark:bg-success-dark',
            pressed && !disabled && 'opacity-90',
            disabled && 'opacity-60',
          )}>
          {loading ? (
            <ActivityIndicator color={spinnerColor} />
          ) : (
            <Text
              className={cn(
                'text-base font-semibold',
                isPrimary && 'text-white',
                variant === 'secondary' && 'text-ink dark:text-dark-ink',
                isTonal && 'text-brand-700 dark:text-brand-300',
                isText && 'text-brand-700 dark:text-brand-300',
                isDestructive && 'text-white',
                isSuccess && 'text-white dark:text-ink',
              )}>
              {label}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
}
