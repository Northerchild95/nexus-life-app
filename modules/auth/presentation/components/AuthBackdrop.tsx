import { HeroGlow } from '@/core/components/HeroGlow';

/**
 * Fondo del hero de la web (`.hero-glow`) para las pantallas de autenticación.
 * Comparte implementación con el resto de pantallas que usan el halo.
 */
export function AuthBackdrop() {
  return <HeroGlow />;
}
