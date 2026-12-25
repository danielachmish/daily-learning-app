import { Redirect, useLocalSearchParams } from 'expo-router';
import { Button, Screen, ScreenSkeleton, Txt } from '../src/components/ui';
import { useAccess } from '../src/hooks/useAccess';
import { useAuth } from '../src/hooks/useAuth';
import { t } from '../src/i18n/strings';
import { DailyLessonScreen } from '../src/screens/DailyLessonScreen';
import { getDeviceLanguage } from '../src/utils/rtl';

export default function HomeScreen() {
  const { session, profile, loading, signOut } = useAuth();
  const accessStatus = useAccess(profile);
  const { date } = useLocalSearchParams<{ date?: string }>();

  if (loading) {
    return <ScreenSkeleton />;
  }

  if (!session) {
    return <Redirect href="/login" />;
  }

  if (!profile) {
    // No profile loaded yet at this point — fall back to the device's own
    // locale, same as login.tsx.
    const s = t(getDeviceLanguage());
    return (
      <Screen bottom centered>
        <Txt variant="error" center>
          {s.home.profileLoadError}
        </Txt>
        <Button label={s.blocked.signOut} onPress={signOut} />
      </Screen>
    );
  }

  if (accessStatus === 'loading') {
    return <ScreenSkeleton />;
  }

  if (accessStatus === 'blocked') {
    return <Redirect href="/blocked" />;
  }

  if (accessStatus === 'no_access') {
    return <Redirect href="/paywall" />;
  }

  // Bulk-imported subscribers have only a placeholder track until they
  // choose one themselves — see app/choose-track.tsx.
  if (!profile.track_confirmed) {
    return <Redirect href="/choose-track" />;
  }

  return <DailyLessonScreen profile={profile} initialDate={date} />;
}
