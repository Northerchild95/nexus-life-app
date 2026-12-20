import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { cn } from '@/core/utils/cn';

type Props = PropsWithChildren<{
  className?: string;
  variant?: 'filled' | 'elevated' | 'outlined' | 'tinted' | 'ink';
}>;

const variants = {
  filled: 'bg-card dark:bg-dark-card shadow-card dark:shadow-dark-card',
  elevated: 'bg-card dark:bg-dark-card shadow-lift dark:shadow-dark-card',
  outlined: 'border border-border bg-surface-soft dark:border-dark-border dark:bg-dark-card',
  tinted: 'border border-brand-100 bg-brand-50 dark:border-brand-500/25 dark:bg-brand-500/15',
  // Always-dark card. Do not add a `bg-white` base here: Tailwind emits
  // `bg-white` after `bg-ink`, so a conflicting base background would win and
  // leave the light-colored text invisible in light mode.
  ink: 'bg-ink dark:bg-dark-card shadow-lift dark:shadow-dark-card',
} as const;

export function Card({ children, className, variant = 'filled' }: Props) {
  return (
    <View className={cn('rounded-4xl p-5', variants[variant], className)}>
      {children}
    </View>
  );
}
