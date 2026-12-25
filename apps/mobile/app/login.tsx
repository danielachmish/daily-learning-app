import { Link, Redirect } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthHero } from '../src/components/AuthHero';
import { Icon } from '../src/components/Icon';
import { LogoLockup } from '../src/components/LogoLockup';
import { Button, Field, Screen, Txt } from '../src/components/ui';
import { useAuth } from '../src/hooks/useAuth';
import { t } from '../src/i18n/strings';
import { colors } from '../src/theme/colors';
import { fonts } from '../src/theme/fonts';
import { getDeviceLanguage } from '../src/utils/rtl';

export default function LoginScreen() {
  const { session, loading: authLoading, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authLoading && session) {
    return <Redirect href="/" />;
  }

  // No profile exists yet at this screen — fall back to the device's own
  // locale (both direction and text content) instead of hardcoding
  // Hebrew/RTL.
  const language = getDeviceLanguage();
  const s = t(language);

  async function handleSubmit() {
    setError(null);

    if (!email || !password) {
      setError(s.login.missingFields);
      return;
    }

    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
    }
  }

  return (
    <Screen top={false} bottom padded={false}>
      <AuthHero />
      <View style={styles.logo}>
        <LogoLockup width={210} />
      </View>

      <View style={styles.form}>
        <Field
          icon="mail"
          placeholder={s.login.emailPlaceholder}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          editable={!submitting}
        />
        <Field
          icon="lock"
          placeholder={s.login.passwordPlaceholder}
          value={password}
          onChangeText={setPassword}
          autoComplete="current-password"
          secureTextEntry={!showPassword}
          editable={!submitting}
          trailing={
            <Pressable
              role="button"
              aria-label={showPassword ? s.login.hidePassword : s.login.showPassword}
              style={styles.eye}
              onPress={() => setShowPassword((prev) => !prev)}
            >
              <Icon name={showPassword ? 'eyeOff' : 'eye'} color={colors.muted} />
            </Pressable>
          }
        />

        {error && <Txt variant="error">{error}</Txt>}

        <Button label={s.login.submit} onPress={handleSubmit} loading={submitting} />

        <Link href="/register" style={styles.link}>
          <Txt variant="muted" center>
            {s.login.noAccount} <Text style={styles.linkStrong}>{s.login.registerLink}</Text>
          </Txt>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { marginTop: 24, marginBottom: 14 },
  form: { paddingHorizontal: 24, paddingBottom: 24, gap: 12 },
  eye: { width: 44, height: 44, marginEnd: -11, alignItems: 'center', justifyContent: 'center' },
  link: { textAlign: 'center', paddingVertical: 10 },
  linkStrong: { fontFamily: fonts.bold, color: colors.tealDark },
});
