import { ScreenSkeleton } from '../src/components/ui';
import { useAuth } from '../src/hooks/useAuth';
import { CalendarScreen } from '../src/screens/CalendarScreen';

export default function CalendarRoute() {
  const { profile, loading } = useAuth();

  if (loading || !profile) {
    return <ScreenSkeleton />;
  }

  return <CalendarScreen profile={profile} />;
}
