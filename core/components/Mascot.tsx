import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { palette } from '@/core/theme/palette';

export type MascotPose = 'idle' | 'wave' | 'celebrate' | 'focus' | 'rest';

type Props = {
  size?: number;
  pose?: MascotPose;
  animated?: boolean;
  /** Al cambiar este valor se repite la animación de entrada (p. ej. al recuperar el foco). */
  replayKey?: string | number;
};

type Point = { cx: number; cy: number };

const ARMS: Record<MascotPose, { left: string; right: string; leftHand?: Point; rightHand?: Point }> = {
  idle: {
    left: 'M32 88q-10 2-12 12',
    right: 'M88 88q10 2 12 12',
  },
  // Saludo: mano derecha levantada.
  wave: {
    left: 'M32 88q-10 2-12 12',
    right: 'M88 84q18-6 24-26',
    rightHand: { cx: 112, cy: 56 },
  },
  // Celebración: ambos brazos arriba, como en la web.
  celebrate: {
    left: 'M32 86q-14-8-16-20',
    right: 'M88 86q14-8 16-20',
    leftHand: { cx: 16, cy: 62 },
    rightHand: { cx: 112, cy: 62 },
  },
  // Enfoque: manos juntas frente al cuerpo, concentrando una chispa.
  focus: {
    left: 'M32 88q6 12 20 14',
    right: 'M88 88q-6 12-20 14',
    leftHand: { cx: 52, cy: 102 },
    rightHand: { cx: 68, cy: 102 },
  },
  // Descanso: brazos caídos y relax.
  rest: {
    left: 'M32 88q-8 6-10 16',
    right: 'M88 88q8 6 10 16',
    leftHand: { cx: 22, cy: 104 },
    rightHand: { cx: 98, cy: 104 },
  },
};

// Hombro derecho dentro del viewBox 120x124: pivote del brazo que saluda.
const SHOULDER = { x: 88, y: 84 };

const VIEW_W = 120;
const VIEW_H = 124;

/**
 * Mascota de Nexus Life: el mismo robot de la web, dibujado en SVG.
 * - `wave` (Login): saluda meciendo el brazo derecho en ráfagas cortas.
 * - `celebrate` (Register / sesión completada): da dos saltitos alegres con destellos.
 * - `focus` (Modo Enfoque activo): postura zen, ojos cerrados con sonrisa calma, chispa entre las manos y ondas que se expanden.
 * - `rest` (Modo Enfoque en pausa): ojos cerrados, balanceo corto y "zzz".
 * En todos los casos la entrada es suave y el halo respira.
 */
export function Mascot({ size = 80, pose = 'wave', animated = true, replayKey }: Props) {
  const enter = useRef(new Animated.Value(animated ? 0 : 1)).current;
  const bob = useRef(new Animated.Value(0)).current;
  const halo = useRef(new Animated.Value(0)).current;
  const waveArm = useRef(new Animated.Value(0.42)).current;
  const sparkle = useRef(new Animated.Value(0)).current;
  // Ondas de concentración del Modo Enfoque.
  const rippleA = useRef(new Animated.Value(0)).current;
  const rippleB = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) {
      bob.setValue(0);
      halo.setValue(0);
      sparkle.setValue(0);
      rippleA.setValue(0);
      rippleB.setValue(0);
      return;
    }

    const useNativeDriver = Platform.OS !== 'web';
    enter.setValue(0);
    sparkle.setValue(0);
    rippleA.setValue(0);
    rippleB.setValue(0);

    const entrance = Animated.timing(enter, {
      toValue: 1,
      duration: 480,
      easing: Easing.out(Easing.cubic),
      useNativeDriver,
    });
    const loops: Animated.CompositeAnimation[] = [];

    if (pose === 'wave') {
      // Ráfaga de saludo y descanso; el pivote está en el hombro.
      waveArm.setValue(0.42);
      loops.push(
        Animated.loop(
          Animated.sequence([
            Animated.delay(350),
            Animated.timing(waveArm, {
              toValue: 1,
              duration: 220,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver,
            }),
            Animated.timing(waveArm, {
              toValue: 0.12,
              duration: 300,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver,
            }),
            Animated.timing(waveArm, {
              toValue: 0.9,
              duration: 240,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver,
            }),
            Animated.timing(waveArm, {
              toValue: 0.22,
              duration: 280,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver,
            }),
            Animated.timing(waveArm, {
              toValue: 0.42,
              duration: 220,
              easing: Easing.inOut(Easing.quad),
              useNativeDriver,
            }),
            Animated.delay(1700),
          ]),
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(bob, {
              toValue: 1,
              duration: 2200,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(bob, {
              toValue: 0,
              duration: 2200,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(halo, {
              toValue: 1,
              duration: 2400,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(halo, {
              toValue: 0,
              duration: 2400,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
      );
    } else if (pose === 'celebrate') {
      // Dos saltitos, pausa y destellos que titilan.
      bob.setValue(0);
      loops.push(
        Animated.loop(
          Animated.sequence([
            Animated.timing(bob, {
              toValue: 1,
              duration: 190,
              easing: Easing.out(Easing.quad),
              useNativeDriver,
            }),
            Animated.timing(bob, {
              toValue: 0,
              duration: 210,
              easing: Easing.in(Easing.quad),
              useNativeDriver,
            }),
            Animated.timing(bob, {
              toValue: 0.75,
              duration: 170,
              easing: Easing.out(Easing.quad),
              useNativeDriver,
            }),
            Animated.timing(bob, {
              toValue: 0,
              duration: 230,
              easing: Easing.in(Easing.quad),
              useNativeDriver,
            }),
            Animated.delay(1700),
          ]),
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(sparkle, {
              toValue: 1,
              duration: 900,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(sparkle, {
              toValue: 0,
              duration: 900,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(halo, {
              toValue: 1,
              duration: 1400,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(halo, {
              toValue: 0,
              duration: 1400,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
      );
    } else if (pose === 'focus') {
      // Enfoque: respiración lenta (4 s) con la chispa pulsando entre las manos.
      bob.setValue(0);
      halo.setValue(0);
      loops.push(
        Animated.loop(
          Animated.sequence([
            Animated.timing(bob, {
              toValue: 1,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(bob, {
              toValue: 0,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(halo, {
              toValue: 1,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(halo, {
              toValue: 0,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(sparkle, {
              toValue: 1,
              duration: 1100,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(sparkle, {
              toValue: 0,
              duration: 1100,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
        // Dos ondas que nacen de la chispa y se expanden por el cuerpo.
        Animated.loop(
          Animated.sequence([
            Animated.timing(rippleA, {
              toValue: 1,
              duration: 2400,
              easing: Easing.out(Easing.quad),
              useNativeDriver,
            }),
            Animated.timing(rippleA, {
              toValue: 0,
              duration: 0,
              useNativeDriver,
            }),
            Animated.delay(1200),
          ]),
        ),
        Animated.loop(
          Animated.sequence([
            Animated.delay(1700),
            Animated.timing(rippleB, {
              toValue: 1,
              duration: 2400,
              easing: Easing.out(Easing.quad),
              useNativeDriver,
            }),
            Animated.timing(rippleB, {
              toValue: 0,
              duration: 0,
              useNativeDriver,
            }),
          ]),
        ),
      );
    } else if (pose === 'rest') {
      // Pausa: balanceo corto con ojos cerrados y "zzz" flotando.
      bob.setValue(0);
      halo.setValue(0);
      loops.push(
        Animated.loop(
          Animated.sequence([
            Animated.timing(bob, {
              toValue: 1,
              duration: 2600,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(bob, {
              toValue: 0,
              duration: 2600,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(halo, {
              toValue: 1,
              duration: 2600,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(halo, {
              toValue: 0,
              duration: 2600,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(sparkle, {
              toValue: 1,
              duration: 1300,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(sparkle, {
              toValue: 0,
              duration: 1300,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
      );
    } else {
      loops.push(
        Animated.loop(
          Animated.sequence([
            Animated.timing(bob, {
              toValue: 1,
              duration: 2400,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(bob, {
              toValue: 0,
              duration: 2400,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(halo, {
              toValue: 1,
              duration: 2400,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
            Animated.timing(halo, {
              toValue: 0,
              duration: 2400,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver,
            }),
          ]),
        ),
      );
    }

    entrance.start();
    loops.forEach((loop) => loop.start());

    return () => {
      entrance.stop();
      loops.forEach((loop) => loop.stop());
    };
    // `replayKey` solo existe para relanzar la entrada cuando cambia.
  }, [animated, bob, enter, halo, pose, replayKey, rippleA, rippleB, sparkle, waveArm]);

  const height = Math.round(size * (VIEW_H / VIEW_W));
  const arms = ARMS[pose];
  const body = palette.light.brand600;
  const accent = palette.light.brand500;
  const spark = palette.light.brand400;
  const armOverlay = pose === 'wave' && animated;
  const sparkleOverlay = pose === 'celebrate' && animated;
  const haloOpacityRange =
    pose === 'celebrate'
      ? [0.08, 0.2]
      : pose === 'focus'
        ? [0.08, 0.22]
        : pose === 'rest'
          ? [0.04, 0.1]
          : [0.07, 0.16];
  const haloScaleRange =
    pose === 'celebrate'
      ? [0.84, 1.08]
      : pose === 'focus'
        ? [0.82, 1.06]
        : pose === 'rest'
          ? [0.88, 1.02]
          : [0.86, 1.04];
  const shoulderX = (SHOULDER.x / VIEW_W) * size;
  const shoulderY = (SHOULDER.y / VIEW_H) * height;
  // Las ondas nacen del pecho del robot (viewBox 60,76): un aura que se expande a su alrededor.
  const orbX = size * 0.5;
  const orbY = (76 / VIEW_H) * height;
  const rippleBox = Math.round(size * 1.12);

  return (
    <View style={{ width: size, height }} pointerEvents="none">
      {animated ? (
        <Animated.View
          style={{
            position: 'absolute',
            left: size * 0.06,
            right: size * 0.02,
            top: size * 0.14,
            bottom: size * 0.02,
            borderRadius: size,
            backgroundColor: accent,
            opacity: halo.interpolate({
              inputRange: [0, 1],
              outputRange: haloOpacityRange,
            }),
            transform: [
              {
                scale: halo.interpolate({
                  inputRange: [0, 1],
                  outputRange: haloScaleRange,
                }),
              },
            ],
          }}
        />
      ) : null}

      {/* Enfoque: ondas que se expanden desde la chispa (detrás del robot) */}
      {pose === 'focus'
        ? [rippleA, rippleB].map((ripple, index) => (
            <Animated.View
              key={index}
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: orbX - rippleBox / 2,
                top: orbY - rippleBox / 2,
                width: rippleBox,
                height: rippleBox,
                opacity: animated
                  ? ripple.interpolate({
                      inputRange: [0, 0.12, 1],
                      outputRange: [0, 0.65, 0],
                    })
                  : index === 0
                    ? 0.35
                    : 0,
                transform: [
                  {
                    scale: animated
                      ? ripple.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1.55] })
                      : 1,
                  },
                ],
              }}>
              <Svg width={rippleBox} height={rippleBox} viewBox="0 0 100 100" fill="none">
                <Circle cx="50" cy="50" r="30" stroke={spark} strokeWidth="3" />
              </Svg>
            </Animated.View>
          ))
        : null}

      <Animated.View
        style={{
          opacity: enter,
          transform: [
            { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
            { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
          ],
        }}>
        <Animated.View
          style={{
            transform:
              pose === 'celebrate'
                ? [
                    { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) },
                    {
                      rotate: bob.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: ['0deg', '3deg', '0deg'],
                      }),
                    },
                    { scale: bob.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) },
                  ]
                : pose === 'focus'
                  ? [
                      { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -3.2] }) },
                      { scale: bob.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1.045] }) },
                    ]
                  : pose === 'rest'
                    ? [
                        { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -1.5] }) },
                        {
                          rotate: bob.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['-1deg', '-4deg'],
                          }),
                        },
                      ]
                    : [
                        { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -3.5] }) },
                        { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ['-1.4deg', '1.4deg'] }) },
                      ],
          }}>
          <View style={{ width: size, height }}>
            <Svg width={size} height={height} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} fill="none">
              {/* Antena */}
              <Circle cx="60" cy="12" r="5" fill={accent} />
              <Path d="M60 17v11" stroke={accent} strokeWidth={4} strokeLinecap="round" />

              {/* Cabeza */}
              <Rect x="22" y="28" width="76" height="50" rx="20" fill={body} />
              <Rect x="34" y="40" width="52" height="26" rx="13" fill="#ffffff" fillOpacity={0.16} />
              {pose === 'rest' ? (
                <>
                  {/* Ojos cerrados y tranquilos */}
                  <Path d="M47.5 52q4 4 8 0" stroke="#ffffff" strokeWidth={3.2} strokeLinecap="round" />
                  <Path d="M64.5 52q4 4 8 0" stroke="#ffffff" strokeWidth={3.2} strokeLinecap="round" />
                </>
              ) : pose === 'focus' ? (
                <>
                  {/* Zen: ojos cerrados con calma, sin gesto de enfado */}
                  <Path d="M47.5 52q4 3.4 8 0" stroke="#ffffff" strokeWidth={3.2} strokeLinecap="round" />
                  <Path d="M64.5 52q4 3.4 8 0" stroke="#ffffff" strokeWidth={3.2} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <Rect x="48" y="47" width="7" height="11" rx="3.5" fill="#ffffff" />
                  <Rect x="65" y="47" width="7" height="11" rx="3.5" fill="#ffffff" />
                </>
              )}
              {pose === 'focus' ? (
                <Path
                  d="M54.5 63q5.5 3.6 11 0"
                  stroke="#ffffff"
                  strokeOpacity={0.85}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
              ) : (
                <Rect x="55" y="63" width="10" height="3" rx="1.5" fill="#ffffff" fillOpacity={0.7} />
              )}

              {/* Cuerpo */}
              <Rect x="32" y="82" width="56" height="26" rx="12" fill={body} />
              <Rect x="44" y="90" width="32" height="4" rx="2" fill="#ffffff" fillOpacity={0.3} />

              {/* Brazo izquierdo */}
              <Path d={arms.left} stroke={body} strokeWidth={6} strokeLinecap="round" />
              {arms.leftHand ? (
                <Circle cx={arms.leftHand.cx} cy={arms.leftHand.cy} r="5" fill={accent} />
              ) : null}

              {/* Brazo derecho: en `wave` animado vive en su propia capa para poder girar en el hombro */}
              {!armOverlay ? (
                <>
                  <Path d={arms.right} stroke={body} strokeWidth={6} strokeLinecap="round" />
                  {arms.rightHand ? (
                    <Circle cx={arms.rightHand.cx} cy={arms.rightHand.cy} r="5" fill={accent} />
                  ) : null}
                </>
              ) : null}

              {/* Pies */}
              <Rect x="46" y="108" width="8" height="8" rx="4" fill={body} />
              <Rect x="66" y="108" width="8" height="8" rx="4" fill={body} />

              {/* Destellos estáticos si no hay animación */}
              {pose === 'celebrate' && !animated ? (
                <>
                  <Path d="M104 34v6" stroke={spark} strokeWidth={3} strokeLinecap="round" />
                  <Path d="M112 38l-4 4" stroke={spark} strokeWidth={3} strokeLinecap="round" />
                  <Path d="M16 34v6" stroke={spark} strokeWidth={3} strokeLinecap="round" />
                  <Path d="M8 38l4 4" stroke={spark} strokeWidth={3} strokeLinecap="round" />
                </>
              ) : null}
            </Svg>

            {armOverlay ? (
              <Animated.View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  transform: [
                    { translateX: shoulderX },
                    { translateY: shoulderY },
                    {
                      // -12° levanta la mano; +4° la baja sin salir del viewBox.
                      rotate: waveArm.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['-12deg', '4deg'],
                      }),
                    },
                    { translateX: -shoulderX },
                    { translateY: -shoulderY },
                  ],
                }}>
                <Svg width={size} height={height} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} fill="none">
                  <Path d={arms.right} stroke={body} strokeWidth={6} strokeLinecap="round" />
                  {arms.rightHand ? (
                    <Circle cx={arms.rightHand.cx} cy={arms.rightHand.cy} r="5" fill={accent} />
                  ) : null}
                </Svg>
              </Animated.View>
            ) : null}

            {sparkleOverlay ? (
              <Animated.View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  opacity: sparkle.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] }),
                  transform: [
                    { scale: sparkle.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1.1] }) },
                    {
                      rotate: sparkle.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['-7deg', '7deg'],
                      }),
                    },
                  ],
                }}>
                <Svg width={size} height={height} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} fill="none">
                  <Path d="M104 34v6" stroke={spark} strokeWidth={3} strokeLinecap="round" />
                  <Path d="M112 38l-4 4" stroke={spark} strokeWidth={3} strokeLinecap="round" />
                  <Path d="M16 34v6" stroke={spark} strokeWidth={3} strokeLinecap="round" />
                  <Path d="M8 38l4 4" stroke={spark} strokeWidth={3} strokeLinecap="round" />
                </Svg>
              </Animated.View>
            ) : null}

            {/* Enfoque: chispa que pulsa entre las manos */}
            {pose === 'focus' ? (
              <Animated.View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  opacity: animated
                    ? sparkle.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] })
                    : 0.65,
                  transform: [
                    {
                      scale: animated
                        ? sparkle.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.12] })
                        : 1,
                    },
                  ],
                }}>
                <Svg width={size} height={height} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} fill="none">
                  <Circle cx="60" cy="102" r="9" fill={spark} fillOpacity={0.28} />
                  <Circle cx="60" cy="102" r="4.5" fill={spark} />
                </Svg>
              </Animated.View>
            ) : null}

            {/* Pausa: "zzz" flotando junto a la cabeza */}
            {pose === 'rest' ? (
              <Animated.View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: size * 0.72,
                  top: size * 0.02,
                  opacity: animated
                    ? sparkle.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] })
                    : 0.75,
                  transform: [
                    {
                      translateY: animated
                        ? sparkle.interpolate({ inputRange: [0, 1], outputRange: [3, -7] })
                        : 0,
                    },
                    {
                      scale: animated
                        ? sparkle.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1.08] })
                        : 1,
                    },
                  ],
                }}>
                <Text
                  style={{
                    fontSize: Math.max(10, Math.round(size * 0.2)),
                    fontWeight: '800',
                    letterSpacing: 1,
                    color: spark,
                  }}>
                  zzz
                </Text>
              </Animated.View>
            ) : null}
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}
