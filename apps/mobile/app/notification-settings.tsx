import { ScreenSkeleton } from '../src/components/ui';
import { useAuth } from '../src/hooks/useAuth';
import { NotificationSettingsScreen } from '../src/screens/NotificationSettingsScreen';

export default function NotificationSettingsRoute() {
  const { profile, loading } = useAuth();

  if (loading || !profile) {
    return <ScreenSkeleton top={false} />;
  }

  return <NotificationSettingsScreen profile={profile} />;
}
