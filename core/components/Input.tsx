import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { palette } from '@/core/theme/palette';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'decimal-pad';
  error?: string;
  helperText?: string;
  testID?: string;
  rightActionLabel?: string;
  onRightActionPress?: () => void;
};

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  error,
  helperText,
  testID,
  rightActionLabel,
  onRightActionPress,
}: Props) {
  const [isFocused, setIsFocused] = useState(false);
  const isDark = useResolvedColorScheme() === 'dark';

  return (
    <View className="gap-2">
      <Text
        className={
          isFocused
            ? 'text-[13px] font-semibold text-brand-700 dark:text-brand-300'
            : 'text-[13px] font-semibold text-muted dark:text-dark-muted'
        }>
        {label}
      </Text>

      <View
        className={[
          'min-h-[52px] flex-row items-center rounded-xl border px-4',
          error
            ? 'border-danger bg-card dark:border-danger-dark dark:bg-dark-card'
            : isFocused
              ? 'border-brand-500 bg-card dark:border-brand-400 dark:bg-dark-card'
              : 'border-border bg-card dark:border-dark-border dark:bg-dark-card',
        ].join(' ')}>
        <TextInput
          className="flex-1 text-base text-ink dark:text-dark-ink"
          onChangeText={onChangeText}
          onBlur={() => setIsFocused(false)}
          onFocus={() => setIsFocused(true)}
          placeholder={placeholder}
          placeholderTextColor={isDark ? palette.dark.muted : '#94a3b8'}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          testID={testID}
          value={value}
        />

        {rightActionLabel && onRightActionPress ? (
          <Pressable
            accessibilityRole="button"
            className="rounded-lg px-2 py-1.5 active:opacity-70"
            onPress={onRightActionPress}
            hitSlop={8}>
            <Text className="text-[13px] font-semibold text-brand-700 dark:text-brand-300">
              {rightActionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text className="text-[13px] font-medium text-danger dark:text-danger-dark">{error}</Text>
      ) : null}
      {!error && helperText ? (
        <Text className="text-[13px] font-normal text-muted dark:text-dark-muted">{helperText}</Text>
      ) : null}
    </View>
  );
}
