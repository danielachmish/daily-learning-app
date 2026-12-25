import type { Language } from '@daily-learning/shared';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { t } from '../i18n/strings';
import { cancelMySubscription } from '../services/subscriptions';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { confirmAsync, notify } from '../utils/alerts';
import { Txt } from './ui';

interface Props {
  /** Trial's last day = first charge date (yyyy-mm-dd). */
  endDate: string;
  canceled: boolean;
  onCanceled: () => void;
  language: Language;
}

/**
 * Shown on the daily lesson screen during the free trial: days left, the
 * first charge date, and a way to cancel before being charged (deletes the
 * standing order at Nedarim via cancel-my-subscription). After canceling,
 * access stays open until the trial's end.
 */
export function TrialBanner({ endDate, canceled, onCanceled, language }: Props) {
  const s = t(language).trialBanner;
  const [canceling, setCanceling] = useState(false);

  const displayDate = new Date(endDate).toLocaleDateString('he-IL');
  const daysLeft = Math.max(Math.ceil((new Date(endDate).getTime() - Date.now()) / 86_400_000), 0);

  async function handleCancel() {
    const confirmed = await confirmAsync(
      s.confirmTitle,
      s.confirmMessage(displayDate),
      { confirmLabel: s.confirmYes, cancelLabel: s.confirmNo, destructive: true },
      language
    );
    if (!confirmed) return;

    setCanceling(true);
    const { error } = await cancelMySubscription();
    setCanceling(false);
    if (error) {
      notify(s.cancelErrorTitle, error, language);
      return;
    }
    onCanceled();
  }

  if (canceled) {
    return (
      <View style={styles.banner}>
        <Txt style={styles.text}>{s.canceled(displayDate)}</Txt>
      </View>
    );
  }

  return (
    <View style={styles.banner}>
      <Txt style={styles.title}>{daysLeft <= 0 ? s.lastDay : s.daysLeft(daysLeft)}</Txt>
      <Txt style={styles.text}>
        {s.firstChargeOn(displayDate)} ·{' '}
        {canceling ? (
          <ActivityIndicator size="small" color={colors.rust} />
        ) : (
          <Text style={styles.link} onPress={handleCancel}>
            {s.cancel}
          </Text>
        )}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.sunSoft,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  title: { fontFamily: fonts.bold, color: colors.rust },
  text: { color: colors.rust },
  link: { fontFamily: fonts.bold, textDecorationLine: 'underline' },
});
