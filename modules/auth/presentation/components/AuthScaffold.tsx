import { useCallback, useEffect, useRef, useState } from 'react';
import type { PropsWithChildren, ReactNode } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

import { ScreenContainer } from '@/core/components/ScreenContainer';
import type { MascotPose } from '@/core/components/Mascot';

import { AuthBackdrop } from './AuthBackdrop';
import { AuthHero } from './AuthHero';

/** Lanza una navegación precedida por la animación de salida (solo en web). */
export type AuthTransitionRunner = (action: () => void) => void;

type Props = PropsWithChildren<{
  /** Nodo fijo o función que recibe el lanzador de transición para animar la salida antes de navegar. */
  footer: ReactNode | ((runTransition: AuthTransitionRunner) => ReactNode);
  pose?: MascotPose;
}>;

// La transición nunca baja a opacidad 0: así nunca se ve un hueco en blanco
// entre la pantalla que sale y la que entra (React tarda unos frames en montarla).
const DIP_OPACITY = 0.32;
const EXIT_MS = 140;
const ENTER_MS = 300;

export function AuthScaffold({ children, footer, pose = 'wave' }: Props) {
  const isFocused = useIsFocused();
  const isWeb = Platform.OS === 'web';
  // En web el stack de React Navigation cambia de pantalla de golpe (sin animar).
  // Hacemos un fundido de salida antes de navegar y otro de entrada al ganar foco.
  // El fondo sólido exterior garantiza que siempre se vea el color de superficie.
  const transition = useRef(new Animated.Value(isWeb ? DIP_OPACITY : 1)).current;
  const leaving = useRef(false);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    if (isFocused) setReplayKey((key) => key + 1);
  }, [isFocused]);

  useEffect(() => {
    if (!isWeb || !isFocused) return;

    leaving.current = false;
    transition.setValue(DIP_OPACITY);
    const animation = Animated.timing(transition, {
      toValue: 1,
      duration: ENTER_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();

    return () => animation.stop();
  }, [isFocused, isWeb, transition]);

  const runTransition = useCallback<AuthTransitionRunner>(
    (action) => {
      // En nativo la transición la hace el stack (animation: 'fade').
      if (!isWeb) {
        action();
        return;
      }
      if (leaving.current) return;
      leaving.current = true;
      Animated.timing(transition, {
        toValue: DIP_OPACITY,
        duration: EXIT_MS,
        easing: Easing.in(Easing.quad),
        useNativeDriver: false,
      }).start(({ finished }) => {
        if (finished) {
          action();
        } else {
          leaving.current = false;
        }
      });
    },
    [isWeb, transition],
  );

  const footerContent = typeof footer === 'function' ? footer(runTransition) : footer;

  return (
    <View className="flex-1 overflow-hidden bg-surface dark:bg-dark-surface">
      {/* En oscuro, el degradado azul del hero de la web queda fijo detrás del contenido. */}
      <AuthBackdrop />
      <Animated.View
        style={{
          flex: 1,
          opacity: transition,
          transform: [
            { translateY: transition.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
          ],
        }}>
        <ScreenContainer
          scrollable
          padded={false}
          transparent
          scrollProps={{ contentContainerStyle: { paddingBottom: 0 } }}>
          <View className="mx-auto w-full max-w-[420px] flex-1 px-6 pb-8 pt-1">
            <AuthHero pose={pose} replayKey={replayKey} />

            <View className="mt-7 gap-5">{children}</View>

            <View className="gap-4 pt-9">{footerContent}</View>
          </View>
        </ScreenContainer>
      </Animated.View>
    </View>
  );
}
