import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

/**
 * Feedback háptico seguro: no-op en web y nunca lanza si el dispositivo
 * no soporta hápticos (emuladores, permisos, etc.).
 */
export const haptics = {
  async success(): Promise<void> {
    if (isWeb) return;
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // Sin soporte háptico: ignorar.
    }
  },
  async impact(style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light): Promise<void> {
    if (isWeb) return;
    try {
      await Haptics.impactAsync(style);
    } catch {
      // Sin soporte háptico: ignorar.
    }
  },
};
