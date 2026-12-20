import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';
import type { DashboardFocus } from '@/modules/dashboard/domain/entities';

type Props = {
  focus: DashboardFocus;
  /** Tarea de mayor prioridad; si falta (y no hay sesión) se muestra el estado sereno. */
  taskTitle?: string;
  sessionActive?: boolean;
  sessionPaused?: boolean;
  /** Tiempo restante en ms (en reposo coincide con la duración del foco). */
  remainingMs?: number;
  onPress: () => void;
};

const RING_SIZE = 76;
const RING_STROKE = 4;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const formatTime = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export function FocusCard({
  focus,
  taskTitle,
  sessionActive = false,
  sessionPaused = false,
  remainingMs,
  onPress,
}: Props) {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();
  const isHero = Boolean(taskTitle) || sessionActive;

  if (!isHero) {
    return (
      <View className="overflow-hidden rounded-4xl border border-brand-100 bg-brand-50 p-4 dark:border-brand-500/20 dark:bg-brand-500/10">
        <View className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-card shadow-card dark:bg-dark-card dark:shadow-dark-card">
            <Ionicons
              name="sunny-outline"
              size={22}
              color={isDark ? palette.dark.brand300 : palette.light.brand600}
            />
          </View>
          <View className="flex-1">
            <Text className="text-[11px] font-bold uppercase tracking-[1.8px] text-brand-700 dark:text-brand-300">
              {t('dashboard.focusOfTheDay')}
            </Text>
            <Text className="mt-0.5 text-base font-semibold text-ink dark:text-dark-ink">
              {t('dashboard.focus.calmTitle')}
            </Text>
            <Text className="mt-0.5 text-sm leading-5 text-muted dark:text-dark-muted">
              {t('dashboard.focus.calmSubtitle')}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const duration = focus.duration > 0 ? focus.duration : 25 * 60 * 1000;
  const remaining = remainingMs ?? duration;
  const ringProgress = Math.min(1, Math.max(0, remaining / duration));
  const timeLabel = formatTime(remaining);
  const ritualLabel = `${focus.ritualTitle} · ${focus.ritualDescription}`;
  const actionLabel = sessionActive
    ? sessionPaused
      ? t('dashboard.focus.paused')
      : t('dashboard.focus.active')
    : t('dashboard.startFocus');

  return (
    <View className="overflow-hidden rounded-4xl bg-brand-600 p-5 shadow-lift">
      <View
        pointerEvents="none"
        className="absolute -right-10 -top-14 h-40 w-40 rounded-full bg-white/10"
      />
      <View
        pointerEvents="none"
        className="absolute -bottom-16 left-14 h-36 w-36 rounded-full bg-brand-400/30"
      />

      <View className="gap-3">
        <View className="flex-row items-center gap-2">
          <Ionicons name="flash" size={14} color={palette.light.card} />
          <Text className="text-[11px] font-bold uppercase tracking-[1.8px] text-white">
            {t('dashboard.focusOfTheDay')}
          </Text>
          {sessionActive ? (
            <View className="ml-auto flex-row items-center gap-1.5 rounded-full bg-white/15 px-2 py-0.5">
              <View className="h-1.5 w-1.5 rounded-full bg-white" />
              <Text className="text-[10px] font-semibold text-white">
                {sessionPaused ? t('dashboard.focus.pausedShort') : t('dashboard.focus.activeShort')}
              </Text>
            </View>
          ) : null}
        </View>

        <Text className="text-lg font-bold leading-6 text-white" numberOfLines={1}>
          {taskTitle || t('dashboard.focus.sessionTitle')}
        </Text>

        <View className="flex-row items-center justify-between gap-4">
          <View className="flex-1">
            <Text
              className="text-[36px] font-bold leading-[40px] text-white"
              style={{ fontVariant: ['tabular-nums'] }}>
              {timeLabel}
            </Text>
            {!sessionActive ? (
              <Text className="mt-0.5 text-sm text-white/95" numberOfLines={1}>
                {focus.description}
              </Text>
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            onPress={onPress}
            hitSlop={4}
            className="h-[76px] w-[76px] items-center justify-center">
            {({ pressed }) => (
              <View
                className={cn('h-[76px] w-[76px] items-center justify-center', pressed && 'opacity-80')}>
                <Svg
                  width={RING_SIZE}
                  height={RING_SIZE}
                  style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
                  <Circle
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    stroke="rgba(255,255,255,0.25)"
                    strokeWidth={RING_STROKE}
                    fill="none"
                  />
                  <Circle
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    stroke={palette.light.card}
                    strokeWidth={RING_STROKE}
                    strokeLinecap="round"
                    strokeDasharray={`${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
                    strokeDashoffset={RING_CIRCUMFERENCE * (1 - ringProgress)}
                    fill="none"
                  />
                </Svg>
                <View
                  className="h-[52px] w-[52px] items-center justify-center rounded-full bg-card"
                  style={{ shadowColor: palette.light.ink, shadowOpacity: 0.16, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}>
                  <Ionicons
                    name={sessionActive ? 'pause' : 'play'}
                    size={22}
                    color={palette.light.brand600}
                    style={sessionActive ? undefined : { marginLeft: 3 }}
                  />
                </View>
              </View>
            )}
          </Pressable>
        </View>

        <View className="flex-row items-center gap-2 rounded-2xl bg-white/10 px-3 py-2">
          <Ionicons name="leaf-outline" size={14} color={palette.light.card} />
          <Text className="flex-1 text-xs font-medium text-white" numberOfLines={1}>
            {ritualLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}
