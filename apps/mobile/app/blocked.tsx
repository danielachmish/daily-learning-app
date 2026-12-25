import { Redirect } from 'expo-router';
import { LogoLockup } from '../src/components/LogoLockup';
import { Button, Screen, Txt } from '../src/components/ui';
import { useAuth } from '../src/hooks/useAuth';
import { t } from '../src/i18n/strings';

export default function BlockedScreen() {
  const { session, profile, signOut } = useAuth();
  const language = profile?.language ?? 'he';
  const s = t(language);

  // Same fix as paywall.tsx: signOut() really does clear the session, but
  // this screen otherwise has no way to know to leave — it would just sit
  // there unchanged, looking like the button did nothing.
  if (!session) {
    return <Redirect href="/login" />;
  }

  return (
    <Screen bottom centered>
      <LogoLockup width={210} />
      <Txt variant="title" center>
        {s.blocked.title}
      </Txt>
      <Txt variant="muted" center>
        {s.blocked.subtitle}
      </Txt>
      <Button label={s.blocked.signOut} onPress={signOut} />
    </Screen>
  );
}
