import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { impactAsync, ImpactFeedbackStyle } from 'expo-haptics';
import { useState } from 'react';

import { Button } from '@/core/components/Button';
import { Card } from '@/core/components/Card';
import { Header } from '@/core/components/Header';
import { ScreenContainer } from '@/core/components/ScreenContainer';
import { useAppStore, type ThemeMode } from '@/core/store/appStore';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import { palette } from '@/core/theme/palette';

const InteractiveRow = ({ children, onPress, className }: { children: React.ReactNode; onPress?: () => void; className?: string }) => {
  const [isPressed, setIsPressed] = useState(false);
  return (
    <Pressable
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      onPress={async () => {
        await impactAsync(ImpactFeedbackStyle.Light);
        onPress?.();
      }}
      hitSlop={8}>
      <View className={className} style={{ opacity: isPressed ? 0.6 : 1 }}>{children}</View>
    </Pressable>
  );
};

export function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const clearSession = useAppStore((state) => state.clearSession);
  const user = useAppStore((state) => state.session.user);
  const setTheme = useAppStore((state) => state.setTheme);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const themeMode = useAppStore((state) => state.ui.theme);
  const isDark = useIsDarkMode();

  const themeOptions = [
    { value: 'light' as const, label: t('profile.lightMode'), icon: 'sunny-outline' as const },
    { value: 'dark' as const, label: t('profile.darkMode'), icon: 'moon-outline' as const },
    { value: 'system' as const, label: t('profile.systemMode'), icon: 'phone-portrait-outline' as const },
  ];

  const handleLanguageToggle = () => {
    setLanguage(i18n.language === 'es' ? 'en' : 'es');
  };

  const handleSelectTheme = async (mode: ThemeMode) => {
    setTheme(mode);
    await impactAsync(ImpactFeedbackStyle.Medium);
  };

  return (
    <ScreenContainer scrollable contentClassName="gap-4">
      <Header eyebrow="Configuración" title={t('profile.title')} subtitle={t('profile.subtitle')} />

      <Card className="gap-4">
        <View className="flex-row items-center gap-4">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-900/30">
            <Text className="text-3xl font-bold text-brand-700 dark:text-brand-400">
              {(user?.name ?? 'G').charAt(0).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-xl font-bold tracking-tight text-ink dark:text-dark-ink">
              {user?.name ?? t('profile.guestUser')}
            </Text>
            <Text className="mt-1 text-sm text-muted dark:text-dark-muted">
              {user?.email ?? t('profile.guestEmail')}
            </Text>
          </View>
          <InteractiveRow className="p-2">
            <View className="flex-row items-center gap-2 rounded-xl border border-brand-200 dark:border-brand-800/50 bg-brand-50 dark:bg-brand-900/30 px-3 py-1.5">
              <Ionicons name="create-outline" size={16} color={isDark ? palette.dark.brand400 : palette.light.brand600} />
              <Text className="text-sm font-medium text-ink dark:text-dark-ink">
                {t('common.edit')}
              </Text>
            </View>
          </InteractiveRow>
        </View>
      </Card>

      <Card className="gap-2">
        <Text className="text-lg font-semibold text-ink dark:text-dark-ink">{t('profile.personalRhythm')}</Text>
        {themeOptions.map((option) => (
          <InteractiveRow
            key={option.value}
            className="flex-row items-center justify-between px-4 py-3 rounded-xl border border-transparent dark:border-transparent"
            onPress={() => handleSelectTheme(option.value)}>
            <View className="flex-row items-center gap-3">
              <Ionicons name={option.icon} size={18} color={themeMode === option.value ? (isDark ? palette.dark.brand400 : palette.light.brand600) : (isDark ? palette.dark.muted : palette.light.muted)} />
              <Text className="text-sm font-medium text-ink dark:text-dark-ink">{option.label}</Text>
            </View>
            {themeMode === option.value && <Ionicons name="checkmark-circle" size={18} color={isDark ? palette.dark.brand400 : palette.light.brand600} />}
          </InteractiveRow>
        ))}
        <InteractiveRow
          className="flex-row items-center justify-between px-4 py-3 rounded-xl border border-transparent dark:border-transparent border-t border-border dark:border-dark-border"
          onPress={handleLanguageToggle}>
          <View className="flex-row items-center gap-3">
            <Ionicons name="globe-outline" size={18} color={isDark ? palette.dark.muted : palette.light.muted} />
            <Text className="text-sm font-medium text-ink dark:text-dark-ink">{t('profile.language')}</Text>
          </View>
          <View className="flex-row items-center gap-2 rounded-xl border border-border dark:border-dark-border px-2 py-1">
            <Text className="text-xs font-semibold text-ink dark:text-dark-ink">
              {i18n.language === 'es' ? t('profile.spanish') : t('profile.english')}
            </Text>
            <Ionicons name="chevron-forward" size={14} color={isDark ? palette.dark.muted : palette.light.muted} />
          </View>
        </InteractiveRow>
      </Card>

      <Card className="gap-3">
        <Text className="text-lg font-semibold text-ink dark:text-dark-ink">{t('profile.preferences')}</Text>
        {[
          { label: t('profile.notifications'), desc: t('profile.notificationsDesc'), icon: 'notifications-outline' as const },
          { label: t('profile.focusMode'), desc: t('profile.focusModeDesc'), icon: 'bulb-outline' as const },
          { label: t('profile.security'), desc: t('profile.securityDesc'), icon: 'lock-closed-outline' as const },
        ].map((item) => (
          <InteractiveRow
            key={item.label}
            className="flex-row items-center justify-between px-4 py-3 rounded-xl border border-border dark:border-dark-border">
            <View className="flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-lg bg-brand-100 dark:bg-brand-900/30">
                <Ionicons name={item.icon} size={18} color={isDark ? palette.dark.brand400 : palette.light.brand600} />
              </View>
              <View>
                <Text className="text-sm font-medium text-ink dark:text-dark-ink">{item.label}</Text>
                <Text className="mt-0.5 text-xs text-muted dark:text-dark-muted">{item.desc}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={14} color={isDark ? palette.dark.muted : palette.light.muted} />
          </InteractiveRow>
        ))}
      </Card>

      <Card className="gap-4 mb-10">
        <View className="flex-row items-center gap-3">
          <View className="h-8 w-8 items-center justify-center rounded-full bg-muted/10 dark:bg-muted/20">
            <Ionicons name="person-circle-outline" size={18} color={isDark ? palette.dark.muted : palette.light.muted} />
          </View>
          <View className="flex-1 min-w-0">
            <Text className="text-base text-ink dark:text-dark-ink" numberOfLines={1} ellipsizeMode="middle">
              {t('profile.loggedInAs')} {user?.name ?? t('profile.guestUser')}
            </Text>
          </View>
        </View>
        <Button label={t('profile.signOut')} onPress={clearSession} variant="secondary" />
      </Card>
    </ScreenContainer>
  );
}
