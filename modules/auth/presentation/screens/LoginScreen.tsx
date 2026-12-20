import { Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { Button } from '@/core/components/Button';
import { Input } from '@/core/components/Input';
import type { AuthStackParamList } from '@/core/navigation/types';
import { AuthNotice } from '@/modules/auth/presentation/components/AuthNotice';
import { AuthScaffold } from '@/modules/auth/presentation/components/AuthScaffold';
import { useLogin } from '@/modules/auth/presentation/hooks/useLogin';

export function LoginScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const {
    authLoading,
    email,
    error,
    fieldErrors,
    password,
    setEmail,
    setPassword,
    setShowPassword,
    showPassword,
    submit,
    successMessage,
  } = useLogin();

  return (
    <AuthScaffold
      pose="wave"
      footer={(runTransition) => (
        <>
          <View className="gap-2">
            <Button
              label={t('auth.signInButton')}
              loading={authLoading}
              onPress={submit}
            />

            <Pressable
              accessibilityRole="button"
              className="items-center py-2.5 active:opacity-70"
              onPress={() => runTransition(() => navigation.navigate('Register'))}>
              <Text className="text-sm font-medium text-muted dark:text-dark-muted">
                {t('auth.dontHaveAccount')}{' '}
                <Text className="font-bold text-brand-700 dark:text-brand-300">
                  {t('auth.createAccountLink')}
                </Text>
              </Text>
            </Pressable>
          </View>

          <View className="rounded-2xl border border-border bg-card px-4 py-3.5 dark:border-dark-border dark:bg-dark-card">
            <View className="flex-row items-center justify-between gap-3">
              <View className="flex-row items-center gap-2">
                <View className="h-2 w-2 rounded-full bg-success dark:bg-success-dark" />
                <Text className="text-[11px] font-bold uppercase tracking-[1.4px] text-muted dark:text-dark-muted">
                  {t('auth.demoAccess')}
                </Text>
              </View>
              <View className="rounded-full bg-brand-50 px-2.5 py-1 dark:bg-brand-500/15">
                <Text className="text-[11px] font-semibold text-brand-700 dark:text-brand-300">
                  {t('auth.demoReady')}
                </Text>
              </View>
            </View>
            <Text className="mt-2 text-xs leading-5 text-muted dark:text-dark-muted">
              {t('auth.demoCredentials')}
            </Text>
          </View>
        </>
      )}>
      <View className="gap-4">
        <Input
          label={t('auth.email')}
          onChangeText={setEmail}
          placeholder={t('auth.emailPlaceholder')}
          testID="login-email-input"
          value={email}
          error={fieldErrors.email}
          keyboardType="email-address"
        />
        <Input
          label={t('auth.password')}
          onChangeText={setPassword}
          onRightActionPress={() => setShowPassword((current) => !current)}
          placeholder={t('auth.passwordPlaceholder')}
          rightActionLabel={showPassword ? t('common.hide') : t('common.show')}
          secureTextEntry={!showPassword}
          testID="login-password-input"
          value={password}
          error={fieldErrors.password}
        />
      </View>

      {error ? <AuthNotice message={error} tone="error" /> : null}
      {successMessage ? <AuthNotice message={successMessage} tone="success" /> : null}
    </AuthScaffold>
  );
}
