import { router } from 'expo-router';
import { Button, Screen, Txt } from '../src/components/ui';
import { useAuth } from '../src/hooks/useAuth';
import { t } from '../src/i18n/strings';

/**
 * Native fallback — the real payment flow (app/payment.web.tsx) embeds
 * Nedarim Plus's secure iframe directly, which is a web-only mechanism.
 * A native build would need react-native-webview plus a different
 * message-passing bridge; out of scope while the app is distributed as a
 * web/PWA build (see localNotifications.ts / webPush.ts for the same
 * web-vs-native split pattern elsewhere in payments/notifications).
 */
export default function PaymentScreenNativeFallback() {
  const { profile } = useAuth();
  const s = t(profile?.language ?? 'he');

  return (
    <Screen top={false} bottom centered>
      <Txt variant="title" center>
        {s.paymentNativeFallback.title}
      </Txt>
      <Txt variant="muted" center>
        {s.paymentNativeFallback.body}
      </Txt>
      <Button label={s.paymentNativeFallback.back} onPress={() => router.back()} />
    </Screen>
  );
}
