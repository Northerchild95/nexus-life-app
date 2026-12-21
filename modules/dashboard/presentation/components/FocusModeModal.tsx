import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Line } from 'react-native-svg';

import { Button } from '@/core/components/Button';
import { Mascot, type MascotPose } from '@/core/components/Mascot';
import { useReducedMotion } from '@/core/hooks/useReducedMotion';
import { palette } from '@/core/theme/palette';
import { useIsDarkMode } from '@/core/theme/useThemeSync';
import { cn } from '@/core/utils/cn';
import { getElapsedTime, type FocusSession } from '../../domain/entities/FocusSession';

type Props = {
  visible: boolean;
  session: FocusSession | null;
  elapsedTime: number;
  remainingTime: number;
  onPause: () => void;
  onResume: () => void;
  onComplete: () => void;
  onClose: () => void;
  audioPlayer: any;
  pauseAudioPlayer: any;
};

type FocusViewStatus = 'active' | 'paused' | 'completed' | 'empty';

// Dial circular: arco de progreso + marcas de graduación alrededor.
const RING_SIZE = 264;
const RING_CENTER = RING_SIZE / 2;
const RING_RADIUS = 104;
const RING_STROKE = 10;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const TICK_COUNT = 60;
const TICK_OUTER = 122;
const TICK_INNER = 114;
const TICK_INNER_MAJOR = 110;

export function FocusModeModal({
  visible,
  session,
  remainingTime,
  onPause,
  onResume,
  onComplete,
  onClose,
  audioPlayer,
  pauseAudioPlayer,
}: Props) {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();

  // Al completar, el hook deja `session` en null; guardamos la última sesión
  // para mostrar el momento de celebración antes de que el modal se cierre.
  const [completedSnapshot, setCompletedSnapshot] = useState<{
    session: FocusSession;
    elapsed: number;
  } | null>(null);
  const previousSession = useRef<FocusSession | null>(null);

  useEffect(() => {
    if (!visible) {
      previousSession.current = null;
      setCompletedSnapshot(null);
      return;
    }

    const previous = previousSession.current;
    if (session) {
      setCompletedSnapshot(null);
    } else if (previous) {
      setCompletedSnapshot({
        session: previous,
        elapsed: Math.min(previous.duration, Math.max(0, getElapsedTime(previous))),
      });
    }
    previousSession.current = session;
  }, [session, visible]);

  if (!visible) return null;

  const activeSession = session ?? completedSnapshot?.session ?? null;
  const status: FocusViewStatus = !activeSession
    ? 'empty'
    : completedSnapshot
      ? 'completed'
      : activeSession.status === 'active'
        ? 'active'
        : 'paused';

  const totalDuration = activeSession?.duration ?? 0;
  const progressFraction =
    status === 'completed'
      ? 1
      : activeSession && totalDuration > 0
        ? Math.min(1, Math.max(0, (totalDuration - remainingTime) / totalDuration))
        : 0;
  const shownTime =
    status === 'completed'
      ? (completedSnapshot?.elapsed ?? 0)
      : activeSession
        ? remainingTime
        : 0;

  const formatTime = (ms: number) => {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const timeText = formatTime(shownTime);

  const mascotPose: MascotPose =
    status === 'completed'
      ? 'celebrate'
      : status === 'paused'
        ? 'rest'
        : status === 'active'
          ? 'focus'
          : 'idle';

  // Colores del dial según el estado: brand activo, warning en pausa, success al completar.
  const arcColor =
    status === 'paused'
      ? isDark
        ? palette.dark.warning
        : palette.light.warning
      : status === 'completed'
        ? isDark
          ? palette.dark.success
          : palette.light.success
        : isDark
          ? palette.dark.brand400
          : palette.light.brand600;
  const trackColor = isDark ? palette.dark.surfaceStrong : palette.light.border;
  const tickDimColor = isDark ? palette.dark.border : palette.light.border;
  const brandColor = isDark ? palette.dark.brand300 : palette.light.brand700;
  const mutedColor = isDark ? palette.dark.muted : palette.light.muted;

  const ticks = Array.from({ length: TICK_COUNT }, (_, index) => {
    const fraction = index / TICK_COUNT;
    const angle = fraction * Math.PI * 2 - Math.PI / 2;
    const isMajor = index % 5 === 0;
    const inner = isMajor ? TICK_INNER_MAJOR : TICK_INNER;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      key: index,
      x1: RING_CENTER + cos * inner,
      y1: RING_CENTER + sin * inner,
      x2: RING_CENTER + cos * TICK_OUTER,
      y2: RING_CENTER + sin * TICK_OUTER,
      lit: fraction < progressFraction,
      isMajor,
    };
  });

  const chipClass =
    status === 'paused'
      ? 'bg-warning/10 dark:bg-warning-dark/10'
      : 'bg-success/10 dark:bg-success-dark/10';
  const dotClass =
    status === 'paused'
      ? 'bg-warning dark:bg-warning-dark'
      : 'bg-success dark:bg-success-dark';

  return (
    <Modal
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent>
      <View className="flex-1 bg-surface dark:bg-dark-surface">
          <View
            className="flex-row items-center justify-between px-6 pb-2"
            style={{ paddingTop: Math.max(insets.top, 16) + 8 }}>
          <View className="flex-row items-center gap-2.5">
            <View className="h-9 w-9 items-center justify-center rounded-2xl bg-brand-50 dark:bg-brand-500/15">
              <Ionicons name="timer-outline" size={19} color={brandColor} />
            </View>
            <Text className="text-xl font-bold text-ink dark:text-dark-ink">
              {t('dashboard.focus.title')}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            onPress={onClose}
            hitSlop={8}
            className="h-11 w-11 items-center justify-center rounded-full bg-surface-strong active:opacity-70 dark:bg-dark-surface-strong">
            <Ionicons name="close" size={22} color={mutedColor} />
          </Pressable>
        </View>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: Math.max(insets.bottom, 16) + 16,
          }}>
          <View className="flex-1 justify-center gap-5 px-6 py-4">
            {activeSession ? (
              <View className="max-w-full flex-row items-center gap-2 self-center rounded-full border border-border bg-card px-4 py-2 dark:border-dark-border dark:bg-dark-card">
                <Ionicons name="flash" size={15} color={arcColor} />
                <Text
                  numberOfLines={1}
                  className="shrink text-sm font-semibold text-ink dark:text-dark-ink">
                  {activeSession.focusTitle}
                </Text>
              </View>
            ) : null}

            {/* Dial circular con Roboto y el tiempo restante dentro */}
            <View
              className="items-center justify-center self-center"
              style={{ width: RING_SIZE, height: RING_SIZE }}>
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: -10,
                  top: -10,
                  width: RING_SIZE + 20,
                  height: RING_SIZE + 20,
                  borderRadius: (RING_SIZE + 20) / 2,
                  backgroundColor: `${arcColor}1f`,
                }}
              />

              <Svg width={RING_SIZE} height={RING_SIZE} viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}>
                <Circle
                  cx={RING_CENTER}
                  cy={RING_CENTER}
                  r={RING_RADIUS}
                  stroke={trackColor}
                  strokeWidth={RING_STROKE}
                  fill="none"
                />

                {ticks.map((tick) => (
                  <Line
                    key={tick.key}
                    x1={tick.x1}
                    y1={tick.y1}
                    x2={tick.x2}
                    y2={tick.y2}
                    stroke={tick.lit ? arcColor : tickDimColor}
                    strokeWidth={tick.isMajor ? 2.6 : 1.8}
                    strokeLinecap="round"
                  />
                ))}

                {progressFraction > 0 ? (
                  <G transform={`rotate(-90 ${RING_CENTER} ${RING_CENTER})`}>
                    <Circle
                      cx={RING_CENTER}
                      cy={RING_CENTER}
                      r={RING_RADIUS}
                      stroke={arcColor}
                      strokeWidth={RING_STROKE}
                      strokeLinecap="round"
                      strokeDasharray={`${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
                      strokeDashoffset={RING_CIRCUMFERENCE * (1 - progressFraction)}
                      fill="none"
                    />
                  </G>
                ) : null}
              </Svg>

              <View className="absolute inset-0 items-center justify-center px-8">
                {status === 'empty' ? (
                  <Mascot
                    pose="idle"
                    size={96}
                    animated={!reduceMotion}
                    replayKey="focus-empty"
                  />
                ) : (
                  <>
                    <Mascot
                      pose={mascotPose}
                      size={status === 'completed' ? 76 : 72}
                      animated={!reduceMotion}
                      replayKey={`focus-${status}`}
                    />
                    <Text
                      numberOfLines={1}
                      className={cn(
                        'mt-1 font-bold text-ink dark:text-dark-ink',
                        timeText.length > 5
                          ? 'text-[40px] leading-[46px]'
                          : 'text-[50px] leading-[56px]',
                      )}
                      style={{ fontVariant: ['tabular-nums'] }}>
                      {timeText}
                    </Text>
                    <Text className="text-[13px] font-medium text-muted dark:text-dark-muted">
                      {t('dashboard.focus.of', { time: formatTime(totalDuration) })}
                    </Text>
                  </>
                )}
              </View>
            </View>

            {status === 'empty' ? (
              <View className="items-center gap-2 px-2">
                <Text className="text-center text-xl font-bold text-ink dark:text-dark-ink">
                  {t('dashboard.focus.emptyTitle')}
                </Text>
                <Text className="text-center text-base leading-6 text-muted dark:text-dark-muted">
                  {t('dashboard.focus.emptyMessage')}
                </Text>
              </View>
            ) : status === 'completed' ? (
              <View className="items-center gap-2 px-2">
                <Text className="text-center text-xl font-bold text-ink dark:text-dark-ink">
                  {t('dashboard.focus.completedTitle')}
                </Text>
                <Text className="text-center text-sm leading-5 text-muted dark:text-dark-muted">
                  {t('dashboard.focus.completedMessage')}
                </Text>
              </View>
            ) : (
              <View className="items-center gap-2 px-2">
                <View className={cn('flex-row items-center gap-2 rounded-full px-3.5 py-1.5', chipClass)}>
                  <View className={cn('h-2 w-2 rounded-full', dotClass)} />
                  <Text className="text-sm font-semibold text-ink dark:text-dark-ink">
                    {status === 'active'
                      ? t('dashboard.focus.active')
                      : t('dashboard.focus.paused')}
                  </Text>
                </View>
                <Text className="text-center text-sm leading-5 text-muted dark:text-dark-muted">
                  {status === 'active'
                    ? t('dashboard.focus.activeHint')
                    : t('dashboard.focus.pausedHint')}
                </Text>
                <View className="mt-1 flex-row items-center gap-1.5">
                  <Ionicons name="pause-circle-outline" size={14} color={mutedColor} />
                  <Text className="text-xs font-medium text-muted dark:text-dark-muted">
                    {t('dashboard.focus.interruptions')} · {activeSession?.interruptionsCount ?? 0}
                  </Text>
                </View>
              </View>
            )}

            {status === 'active' || status === 'paused' ? (
              <View className="gap-3 pt-1">
                {status === 'active' ? (
                  <Button
                    variant="primary"
                    label={t('dashboard.focus.pause')}
                    onPress={() => {
                      pauseAudioPlayer.seekTo(0);
                      pauseAudioPlayer.play();
                      onPause();
                    }}
                  />
                ) : (
                  <Button
                    variant="primary"
                    label={t('dashboard.focus.resume')}
                    onPress={() => {
                      pauseAudioPlayer.seekTo(0);
                      pauseAudioPlayer.play();
                      onResume();
                    }}
                  />
                )}
                <Button
                  variant="success"
                  label={t('dashboard.focus.complete')}
                  onPress={() => {
                    audioPlayer.seekTo(0);
                    audioPlayer.play();
                    onComplete();
                  }}
                />
              </View>
            ) : null}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
