import type { UserProfile } from '@daily-learning/shared';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Switch, View } from 'react-native';

import { TimeInput } from '../components/TimeInput';
import { Button, Card, Screen, ScreenSkeleton, ScreenTitle, Txt } from '../components/ui';
import { t } from '../i18n/strings';
import { cancelReminderNotification, scheduleReminderNotification } from '../services/localNotifications';
import { fetchNotificationSettings, saveNotificationSettings } from '../services/notifications';
import { subscribeToWebPush, unsubscribeFromWebPush } from '../services/webPush';
import { colors } from '../theme/colors';

interface Props {
  profile: UserProfile;
}

function parseTimeString(time: string | null): Date {
  const date = new Date();
  if (time) {
    const [hours, minutes] = time.split(':').map(Number);
    date.setHours(hours, minutes, 0, 0);
  } else {
    date.setHours(8, 0, 0, 0);
  }
  return date;
}

function formatTimeString(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}:00`;
}

export function NotificationSettingsScreen({ profile }: Props) {
  const s = t(profile.language);

  const [enabled, setEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState<Date>(() => parseTimeString(null));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let isMounted = true;
    fetchNotificationSettings(profile.id).then((result) => {
      if (!isMounted) return;
      if (result.error) setError(result.error);
      if (result.settings) {
        setEnabled(result.settings.enabled);
        setReminderTime(parseTimeString(result.settings.reminderTime));
      }
      setLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, [profile.id]);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setNotice(null);
    setSaved(false);

    // Wrapped defensively: this touches a native module (expo-notifications)
    // whose behavior varies by platform, so an unexpected throw here must
    // never leave the button spinning forever with no feedback.
    try {
      const reminderTimeString = formatTimeString(reminderTime);
      const { error: saveError } = await saveNotificationSettings(profile.id, {
        enabled,
        reminderTime: enabled ? reminderTimeString : null,
      });

      if (saveError) {
        setError(saveError);
        return;
      }

      // The preference itself is saved at this point regardless of whether
      // the platform can actually schedule a notification — surface that as
      // an informational notice rather than an error. Web has no local
      // scheduling API at all (see localNotifications.ts), so it goes
      // through a real Web Push subscription instead; native platforms keep
      // using expo-notifications' local scheduler as before.
      if (enabled) {
        if (Platform.OS === 'web') {
          const { error: pushError } = await subscribeToWebPush(profile.id);
          if (pushError) setNotice(pushError);
        } else {
          const { error: scheduleError } = await scheduleReminderNotification(
            reminderTime.getHours(),
            reminderTime.getMinutes(),
            profile.language
          );
          if (scheduleError) setNotice(scheduleError);
        }
      } else if (Platform.OS === 'web') {
        await unsubscribeFromWebPush();
      } else {
        await cancelReminderNotification();
      }

      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : s.notificationSettings.genericSaveError);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <ScreenSkeleton top={false} />;

  return (
    <Screen top={false}>
      <ScreenTitle title={s.notificationSettings.title} />

      <Card style={styles.card}>
        <View style={styles.row}>
          <Txt>{s.notificationSettings.enableLabel}</Txt>
          <Switch
            value={enabled}
            trackColor={{ true: colors.teal, false: colors.line }}
            thumbColor={colors.white}
            onValueChange={(value) => {
              setEnabled(value);
              setSaved(false);
            }}
          />
        </View>

        {enabled && (
          <View style={styles.row}>
            <Txt>{s.notificationSettings.timeLabel}</Txt>
            <TimeInput
              value={reminderTime}
              onChange={(date) => {
                setReminderTime(date);
                setSaved(false);
              }}
            />
          </View>
        )}
      </Card>

      {error && <Txt variant="error">{error}</Txt>}
      {saved && <Txt style={styles.saved}>{s.notificationSettings.savedText}</Txt>}
      {notice && <Txt variant="muted">{notice}</Txt>}

      <Button label={s.notificationSettings.saveButton} onPress={handleSave} loading={saving} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  saved: { color: colors.tealDark },
});
