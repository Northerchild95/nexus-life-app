import type { PropsWithChildren } from 'react';
import type { ScrollViewProps } from 'react-native';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cn } from '@/core/utils/cn';

type Props = PropsWithChildren<{
  scrollable?: boolean;
  padded?: boolean;
  /** Sin fondo propio, para dejar ver el del contenedor padre (p. ej. AuthBackdrop). */
  transparent?: boolean;
  className?: string;
  contentClassName?: string;
  scrollProps?: ScrollViewProps;
}>;

export function ScreenContainer({
  children,
  scrollable = false,
  padded = true,
  transparent = false,
  className,
  contentClassName,
  scrollProps,
}: Props) {
  const { contentContainerStyle, ...restScrollProps } = scrollProps ?? {};
  const backgroundClassName = transparent ? null : 'bg-surface dark:bg-dark-surface';
  const content = (
    <View
      className={cn(
        'flex-1',
        backgroundClassName,
        padded && 'px-5 pt-6 pb-8',
        contentClassName,
      )}>
      {children}
    </View>
  );

  return (
    <SafeAreaView className={cn('flex-1', backgroundClassName, className)}>
      {scrollable ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={[{ flexGrow: 1, paddingBottom: 24 }, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          {...restScrollProps}>
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}
