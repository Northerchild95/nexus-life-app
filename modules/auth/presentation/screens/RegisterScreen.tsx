import { Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { Button } from '@/core/components/Button';
import { Input } from '@/core/components/Input';
import type { AuthStackParamList } from '@/core/navigation/types';
import { AuthNotice } from '@/modules/auth/presentation/components/AuthNotice';
import { AuthScaffold } from '@/modules/auth/presentation/components/AuthScaffold';
import { PasswordRules } from '@/modules/auth/presentation/components/PasswordRules';
import { useRegister } from '@/modules/auth/presentation/hooks/useRegister';

export function RegisterScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const {
    authLoading,
    confirmPassword,
    email,
    error,
    fieldErrors,
    name,
    password,
    setConfirmPassword,
    setEmail,
    setName,
    setPassword,
    setShowConfirmPassword,
    setShowPassword,
    showConfirmPassword,
    showPassword,
    submit,
    successMessage,
  } = useRegister();

  const passwordChecks = [
    { key: 'length', label: t('auth.ruleLength'), met: password.trim().length >= 8 },
    { key: 'uppercase', label: t('auth.ruleUppercase'), met: /[A-Z]/.test(password) },
    { key: 'number', label: t('auth.ruleNumber'), met: /[0-9]/.test(password) },
    {
      key: 'match',
      label: t('auth.ruleMatch'),
      met: confirmPassword.length > 0 && password === confirmPassword,
    },
  ];

  return (
    <AuthScaffold
      pose="celebrate"
      footer={(runTransition) => (
        <>
          <Button
            label={t('auth.createAccountSubmit')}
            loading={authLoading}
            onPress={submit}
          />

          <Pressable
            accessibilityRole="button"
            className="items-center py-2.5 active:opacity-70"
            onPress={() => runTransition(() => navigation.popTo('Login'))}>
            <Text className="text-sm font-medium text-muted dark:text-dark-muted">
              {t('auth.alreadyHaveAccount')}{' '}
              <Text className="font-bold text-brand-700 dark:text-brand-300">
                {t('auth.signInLink')}
              </Text>
            </Text>
          </Pressable>
        </>
      )}>
      <View className="gap-4">
        <Input
          label={t('auth.fullName')}
          error={fieldErrors.name}
          onChangeText={setName}
          placeholder={t('auth.fullNamePlaceholder')}
          value={name}
        />
        <Input
          label={t('auth.email')}
          error={fieldErrors.email}
          onChangeText={setEmail}
          placeholder={t('auth.emailPlaceholder')}
          value={email}
          keyboardType="email-address"
        />
        <Input
          label={t('auth.password')}
          error={fieldErrors.password}
          onChangeText={setPassword}
          onRightActionPress={() => setShowPassword((current) => !current)}
          placeholder={t('auth.passwordPlaceholderRegister')}
          rightActionLabel={showPassword ? t('common.hide') : t('common.show')}
          secureTextEntry={!showPassword}
          value={password}
        />
        <PasswordRules rules={passwordChecks} />
        <Input
          label={t('auth.confirmPassword')}
          error={fieldErrors.confirmPassword}
          onChangeText={setConfirmPassword}
          onRightActionPress={() => setShowConfirmPassword((current) => !current)}
          placeholder={t('auth.confirmPasswordPlaceholder')}
          rightActionLabel={showConfirmPassword ? t('common.hide') : t('common.show')}
          secureTextEntry={!showConfirmPassword}
          value={confirmPassword}
        />
      </View>

      {error ? <AuthNotice message={error} tone="error" /> : null}
      {successMessage ? <AuthNotice message={successMessage} tone="success" /> : null}
    </AuthScaffold>
  );
}
