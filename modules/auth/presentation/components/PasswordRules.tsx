import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { palette } from '@/core/theme/palette';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';

export type PasswordRule = {
  key: string;
  label: string;
  met: boolean;
};

type Props = {
  rules: PasswordRule[];
};

export function PasswordRules({ rules }: Props) {
  const isDark = useResolvedColorScheme() === 'dark';
  const metColor = isDark ? palette.dark.success : palette.light.success;
  const pendingColor = isDark ? palette.dark.muted : palette.light.muted;

  return (
    <View className="rounded-xl border border-border bg-card px-3.5 py-3 dark:border-dark-border dark:bg-dark-card">
      <View className="flex-row flex-wrap gap-x-3 gap-y-2">
        {rules.map((rule) => (
          <View key={rule.key} className="w-[47%] flex-row items-center gap-1.5">
            <Ionicons
              color={rule.met ? metColor : pendingColor}
              name={rule.met ? 'checkmark-circle' : 'ellipse-outline'}
              size={14}
            />
            <Text
              className={cn(
                'flex-1 text-xs leading-4',
                rule.met
                  ? 'font-medium text-success dark:text-success-dark'
                  : 'text-muted dark:text-dark-muted',
              )}>
              {rule.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
