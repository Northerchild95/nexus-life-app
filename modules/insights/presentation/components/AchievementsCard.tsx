import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { Card } from '@/core/components/Card';
import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';
import type { Achievement } from '../../domain/entities';

type Props = {
  achievements: Achievement[];
};

export function AchievementsCard({ achievements }: Props) {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();

  if (achievements.length === 0) {
    return null;
  }

  const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length;
  const unlockedColor = isDark ? palette.dark.warning : palette.light.warning;
  const lockedColor = isDark ? palette.dark.muted : palette.light.muted;

  return (
    <Card className="gap-4">
      <View className="flex-row items-center justify-between gap-3">
        <Text className="text-lg font-semibold text-ink dark:text-dark-ink">
          {t('insights.achievementsTitle')}
        </Text>
        <View className="rounded-full bg-warning/10 px-2.5 py-1 dark:bg-warning-dark/15">
          <Text className="text-xs font-semibold text-warning dark:text-warning-dark">
            {t('insights.unlockedOf', { unlocked: unlockedCount, total: achievements.length })}
          </Text>
        </View>
      </View>

      <View className="gap-2.5">
        {achievements.map((achievement) => {
          const progress = achievement.progress;
          const percent =
            progress && progress.total > 0
              ? Math.min(100, Math.round((progress.current / progress.total) * 100))
              : 0;

          return (
            <View
              key={achievement.id}
              className={cn(
                'flex-row items-start gap-3 rounded-2xl border p-3.5',
                achievement.unlocked
                  ? 'border-warning/30 bg-warning/10 dark:border-warning-dark/25 dark:bg-warning-dark/10'
                  : 'border-border bg-surface-soft dark:border-dark-border dark:bg-dark-card',
              )}>
              <View
                className={cn(
                  'h-11 w-11 items-center justify-center rounded-2xl',
                  achievement.unlocked
                    ? 'bg-warning/15 dark:bg-warning-dark/20'
                    : 'bg-surface-strong dark:bg-dark-surface-strong',
                )}>
                <Ionicons
                  name={achievement.icon as never}
                  size={22}
                  color={achievement.unlocked ? unlockedColor : lockedColor}
                />
              </View>

              <View className="flex-1 gap-1">
                <View className="flex-row items-center gap-1.5">
                  <Text className="flex-1 text-sm font-semibold text-ink dark:text-dark-ink">
                    {achievement.title}
                  </Text>
                  <Ionicons
                    name={achievement.unlocked ? 'checkmark-circle' : 'lock-closed'}
                    size={achievement.unlocked ? 17 : 14}
                    color={achievement.unlocked ? unlockedColor : lockedColor}
                  />
                </View>

                <Text className="text-xs leading-5 text-muted dark:text-dark-muted">
                  {achievement.description}
                </Text>

                {!achievement.unlocked && progress ? (
                  <View className="mt-1 flex-row items-center gap-2">
                    <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-strong dark:bg-dark-surface-strong">
                      <View
                        className="h-full rounded-full bg-brand-500 dark:bg-brand-400"
                        style={{ width: `${percent}%` }}
                      />
                    </View>
                    <Text
                      className="text-[11px] font-semibold text-muted dark:text-dark-muted"
                      style={{ fontVariant: ['tabular-nums'] }}>
                      {t('insights.progressOf', {
                        current: progress.current,
                        total: progress.total,
                      })}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
    </Card>
  );
}
