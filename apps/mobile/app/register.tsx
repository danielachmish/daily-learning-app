import type { GenderTrack, Language } from '@daily-learning/shared';
import { Link, Redirect } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { AuthHero } from '../src/components/AuthHero';
import { LogoLockup } from '../src/components/LogoLockup';
import { Button, Choice, Field, Screen, Txt } from '../src/components/ui';
import { useAuth } from '../src/hooks/useAuth';
import { t } from '../src/i18n/strings';
import { colors } from '../src/theme/colors';
import { fonts } from '../src/theme/fonts';
import { PRIVACY_POLICY_URL, TERMS_URL } from '../src/constants/legalUrls';
import { isRTL } from '../src/utils/rtl';

export default function RegisterScreen() {
  const { session, loading: authLoading, signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [genderTrack, setGenderTrack] = useState<GenderTrack>('men');
  const [language, setLanguage] = useState<Language>('he');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authLoading && session) {
    return <Redirect href="/" />;
  }

  const rtl = isRTL(language);
  // Live-updates as the user toggles the language segment below, so the
  // form itself switches language the moment they pick it — not just
  // screens reached after signing up.
  const s = t(language);

  async function handleSubmit() {
    setError(null);

    if (!fullName || !phone || !email || !password) {
      setError(s.register.missingFields);
      return;
    }

    setSubmitting(true);
    const result = await signUp({ fullName, phone, email, password, genderTrack, language });
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
    }
  }

  return (
    <Screen top={false} bottom padded={false}>
      <AuthHero height={210} />
      <View style={styles.logo}>
        <LogoLockup width={150} />
      </View>

      <View style={styles.form}>
        <Txt rtl={rtl} variant="title">
          {s.register.title}
        </Txt>
        <Field
          rtl={rtl}
          icon="user"
          placeholder={s.register.fullNamePlaceholder}
          value={fullName}
          onChangeText={setFullName}
          editable={!submitting}
        />
        <Field
          rtl={rtl}
          icon="phone"
          placeholder={s.register.phonePlaceholder}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          editable={!submitting}
        />
        <Field
          rtl={rtl}
          icon="mail"
          placeholder={s.register.emailPlaceholder}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!submitting}
        />
        <Field
          rtl={rtl}
          icon="lock"
          placeholder={s.register.passwordPlaceholder}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!submitting}
        />

        <Txt rtl={rtl} variant="muted">
          {s.register.trackLabel}
        </Txt>
        <View role="radiogroup" style={styles.choices}>
          <Choice
            style={styles.choice}
            label={s.register.trackMen}
            selected={genderTrack === 'men'}
            onPress={() => setGenderTrack('men')}
            disabled={submitting}
          />
          <Choice
            style={styles.choice}
            label={s.register.trackWomen}
            selected={genderTrack === 'women'}
            onPress={() => setGenderTrack('women')}
            disabled={submitting}
          />
        </View>

        <Txt rtl={rtl} variant="muted">
          {s.register.languageLabel}
        </Txt>
        <View role="radiogroup" style={styles.choices}>
          <Choice
            style={styles.choice}
            label={s.register.languageHebrew}
            selected={language === 'he'}
            onPress={() => setLanguage('he')}
            disabled={submitting}
          />
          <Choice
            style={styles.choice}
            label={s.register.languageEnglish}
            selected={language === 'en'}
            onPress={() => setLanguage('en')}
            disabled={submitting}
          />
        </View>

        {error && (
          <Txt rtl={rtl} variant="error">
            {error}
          </Txt>
        )}

        <Button style={styles.submit} label={s.register.submit} onPress={handleSubmit} loading={submitting} />

        <Link href="/login" style={styles.link}>
          <Txt rtl={rtl} variant="muted" center>
            {s.register.haveAccount} <Text style={styles.linkStrong}>{s.register.loginLink}</Text>
          </Txt>
        </Link>

        <Txt rtl={rtl} variant="small" center>
          {s.register.legalPrefix}
          <Text style={styles.linkStrong} onPress={() => Linking.openURL(TERMS_URL)}>
            {s.register.termsOfUse}
          </Text>
          {s.register.legalAnd}
          <Text style={styles.linkStrong} onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}>
            {s.register.privacyPolicy}
          </Text>
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { marginTop: 20 },
  form: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 24, gap: 12 },
  choices: { flexDirection: 'row', gap: 10 },
  choice: { flex: 1 },
  submit: { marginTop: 8 },
  link: { textAlign: 'center', paddingVertical: 10 },
  linkStrong: { fontFamily: fonts.bold, color: colors.tealDark },
});
