import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type { AuthStackParamList } from '@/core/navigation/types';
import { LoginScreen } from '@/modules/auth/presentation/screens/LoginScreen';
import { RegisterScreen } from '@/modules/auth/presentation/screens/RegisterScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        // Transición suave también en nativo; en web la hace AuthScaffold al ganar foco.
        animation: 'fade',
        animationDuration: 280,
      }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}
