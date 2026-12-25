import { ScreenSkeleton } from '../../src/components/ui';
import { useAuth } from '../../src/hooks/useAuth';
import { CreateDedicationScreen } from '../../src/screens/CreateDedicationScreen';

export default function NewDedicationRoute() {
  const { profile, loading } = useAuth();

  if (loading || !profile) {
    return <ScreenSkeleton top={false} />;
  }

  return <CreateDedicationScreen profile={profile} />;
}
