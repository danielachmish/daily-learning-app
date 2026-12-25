import type { GenderTrack } from '@daily-learning/shared';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Icon, type IconName } from '../src/components/Icon';
import { TrackPicker } from '../src/components/TrackPicker';
import { Card, Screen, ScreenSkeleton, ScreenTitle, Txt } from '../src/components/ui';
import { useAuth } from '../src/hooks/useAuth';
import { useShareApp } from '../src/hooks/useShareApp';
import { t } from '../src/i18n/strings';
import { colors } from '../src/theme/colors';
import { fonts } from '../src/theme/fonts';
import { isRTL } from '../src/utils/rtl';

/** Everything about the user in one place: learning track, own dedications, sharing, legal, sign-out. */
export default function AccountScreen() {
  const { session, profile, loading, updateTrack, signOut } = useAuth();
  const router = useRouter();
  const [saving, setSaving] = useState<GenderTrack | null>(null);
  const [error, setError] = useState<string | null>(null);
  const language = profile?.language ?? 'he';
  const handleShare = useShareApp(language);

  if (!loading && !session) return <Redirect href="/login" />;
  if (!profile) return <ScreenSkeleton />;
  // An imported subscriber's track is only a placeholder until chosen — see choose-track.tsx.
  if (!profile.track_confirmed) return <Redirect href="/choose-track" />;

  const s = t(language).account;

  async function handleChoose(track: GenderTrack) {
    if (saving || track === profile?.gender_track) return;
    setError(null);
    setSaving(track);
    const result = await updateTrack(track);
    setSaving(null);
    if (result.error) setError(result.error);
  }

  const links: { icon: IconName; label: string; onPress: () => void }[] = [
    { icon: 'heart', label: s.myDedications, onPress: () => router.push('/dedications/my') },
    { icon: 'share', label: s.share, onPress: handleShare },
    { icon: 'info', label: s.about, onPress: () => router.push('/about') },
  ];

  return (
    <Screen>
      <ScreenTitle title={s.title} subtitle={s.trackQuestion} />
      <TrackPicker language={language} current={profile.gender_track} saving={saving} onChoose={handleChoose} />
      {error && <Txt variant="error">{error}</Txt>}

      <Card style={styles.menu}>
        {links.map(({ icon, label, onPress }) => (
          <Pressable key={label} role="link" style={[styles.row, styles.rowBorder]} onPress={onPress}>
            <Icon name={icon} />
            <Txt style={styles.rowText}>{label}</Txt>
            <Icon name={isRTL(language) ? 'left' : 'right'} color={colors.muted} />
          </Pressable>
        ))}
        <Pressable role="button" style={styles.row} onPress={signOut}>
          <Icon name="signOut" color={colors.rust} />
          <Txt style={[styles.rowText, styles.signOut]}>{s.signOut}</Txt>
        </Pressable>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  menu: { padding: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 57, paddingHorizontal: 18 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.line },
  rowText: { flex: 1, fontFamily: fonts.medium },
  signOut: { color: colors.rust },
});
