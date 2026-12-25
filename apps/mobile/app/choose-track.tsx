import type { GenderTrack } from '@daily-learning/shared';
import { Redirect, router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LogoLockup } from '../src/components/LogoLockup';
import { TrackPicker } from '../src/components/TrackPicker';
import { Screen, ScreenSkeleton, Txt } from '../src/components/ui';
import { useAuth } from '../src/hooks/useAuth';
import { t } from '../src/i18n/strings';

/**
 * Gender-track picker, in two modes:
 *
 * - First entry (profile.track_confirmed = false): subscribers bulk-imported
 *   from the org's XLSX have no gender info, so they're created with a
 *   placeholder track and index.tsx redirects here before the first lesson
 *   is ever shown. No header/back — a choice is required to continue.
 * - Change (already confirmed): anyone can switch tracks at any time. The
 *   account screen has the same picker built in; this route still works.
 *
 * Either way the pick is written to the user's own profile (gender_track +
 * track_confirmed, both in the user's column grant), and every lesson
 * lookup/RLS check follows profile.gender_track from then on.
 */
export default function ChooseTrackScreen() {
  const { session, profile, loading, updateTrack } = useAuth();
  const [saving, setSaving] = useState<GenderTrack | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (loading) {
    return <ScreenSkeleton />;
  }

  if (!session || !profile) {
    return <Redirect href="/" />;
  }

  const s = t(profile.language).chooseTrack;
  const firstTime = !profile.track_confirmed;

  async function handleChoose(track: GenderTrack) {
    if (saving) return;
    setError(null);
    setSaving(track);
    const result = await updateTrack(track);
    setSaving(null);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (!firstTime && router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  return (
    <Screen top={firstTime} bottom={firstTime} centered={firstTime}>
      <Stack.Screen options={{ headerShown: !firstTime }} />

      {firstTime && <LogoLockup width={210} />}
      <View style={styles.heading}>
        <Txt variant="title" center={firstTime}>
          {firstTime ? s.firstTimeTitle : s.changeTitle}
        </Txt>
        <Txt variant="muted" center={firstTime}>
          {firstTime ? s.firstTimeSubtitle : s.changeSubtitle}
        </Txt>
      </View>

      {/* Only mark the current track once it's actually been chosen — for an
          imported subscriber it's just the import's placeholder. */}
      <TrackPicker
        language={profile.language}
        current={firstTime ? null : profile.gender_track}
        saving={saving}
        onChoose={handleChoose}
      />

      {error && (
        <Txt variant="error" center>
          {error}
        </Txt>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: 4, marginBottom: 4 },
});
