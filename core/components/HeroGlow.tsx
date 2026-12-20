import { useId } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { palette } from '@/core/theme/palette';
import { useResolvedColorScheme } from '@/core/theme/useThemeSync';

/**
 * Halo azul radial del hero de la web (`.hero-glow`): un resplandor muy suave
 * en la esquina superior derecha. Solo se pinta en modo oscuro, donde es lo que
 * da el degradado azul de la web; en claro el fondo ya es luminoso.
 * Equivalente a: radial-gradient(65% 50% at 78% 12%, #162950 0%, transparent 65%)
 */
export function HeroGlow() {
  const scheme = useResolvedColorScheme();
  const { width, height } = useWindowDimensions();
  const rawId = useId();
  const gradientId = `hero-glow-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  if (scheme !== 'dark' || width === 0 || height === 0) return null;

  // Elipse centrada en (78%, 12%) con radios (65% ancho, 50% alto):
  // un gradiente circular de radio rx aplastado en vertical por ry / rx.
  const cx = width * 0.78;
  const cy = height * 0.12;
  const rx = width * 0.65;
  const ry = height * 0.5;
  const squash = ry / rx;

  return (
    <View className="absolute inset-0 overflow-hidden" pointerEvents="none">
      <Svg width={width} height={height}>
        <Defs>
          <RadialGradient
            id={gradientId}
            gradientUnits="userSpaceOnUse"
            cx={cx}
            cy={cy}
            r={rx}
            gradientTransform={`translate(${cx} ${cy}) scale(1 ${squash}) translate(${-cx} ${-cy})`}>
            <Stop offset="0" stopColor={palette.dark.brand100} stopOpacity={1} />
            <Stop offset="0.65" stopColor={palette.dark.brand100} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill={`url(#${gradientId})`} />
      </Svg>
    </View>
  );
}
