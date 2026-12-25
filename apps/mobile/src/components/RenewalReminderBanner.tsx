import type { Language } from '@daily-learning/shared';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { t } from '../i18n/strings';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Txt } from './ui';

interface Props {
  daysLeft: number;
  language: Language;
}

/**
 * Shown on the daily lesson screen when the user's yearly subscription is
 * close to its end_date — yearly has no automatic renewal (see
 * create-nedarim-payment's comment on why), so this is the reliable
 * backstop for send-renewal-reminders' best-effort push notification:
 * this checks the same end_date live every time the app opens, regardless
 * of whether that push ever reached the user.
 */
export function RenewalReminderBanner({ daysLeft, language }: Props) {
  const router = useRouter();
  const s = t(language).renewalReminder;

  const message = daysLeft <= 1 ? s.endingTomorrow : s.endingInDays(daysLeft);

  return (
    <Pressable style={styles.banner} onPress={() => router.push('/paywall')}>
      <Txt style={styles.text}>
        {message} <Text style={styles.link}>{s.renewNow}</Text>
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.sunSoft,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  text: { color: colors.rust },
  link: { fontFamily: fonts.bold, textDecorationLine: 'underline' },
});
