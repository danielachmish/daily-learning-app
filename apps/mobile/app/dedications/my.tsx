import { ScreenSkeleton } from '../../src/components/ui';
import { useAuth } from '../../src/hooks/useAuth';
import { MyDedicationsScreen } from '../../src/screens/MyDedicationsScreen';

export default function MyDedicationsRoute() {
  const { profile, loading } = useAuth();

  if (loading || !profile) {
    return <ScreenSkeleton top={false} />;
  }

  return <MyDedicationsScreen profile={profile} />;
}
