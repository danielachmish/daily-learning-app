import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '../src/components/Icon';
import { Button, Screen, Skeleton, Txt } from '../src/components/ui';
import { useAuth } from '../src/hooks/useAuth';
import { t } from '../src/i18n/strings';
import { supabase } from '../src/services/supabase';
import { colors } from '../src/theme/colors';

type Phase = 'loading' | 'ready' | 'paying' | 'confirming' | 'success' | 'failed' | 'timeout';

const POLL_INTERVAL_MS = 2000;
const MAX_POLLS = 45; // ~90 seconds

const iframeStyle: React.CSSProperties = { width: '100%', border: 'none' };

/**
 * Embeds Nedarim Plus's secure payment iframe. Confirmed against their
 * official API docs (obtained directly from Nedarim) — the "server-side
 * transaction creation" flow: create-nedarim-payment already opened the
 * transaction with Nedarim (real, server-validated amount) and handed this
 * screen only an opaque transaction ID.
 *
 * IMPORTANT, per their docs verbatim: "מה שבתוך האייפרם: שדות הכרטיס
 * בלבד; כל השאר - שדות הפרטים, הסכום וכפתור 'ביצוע תשלום' - יושבים בדף
 * שלכם" (the iframe holds ONLY the card fields — the pay button lives on
 * OUR page). So `{ Name: 'FinishTransaction', Value: <id> }` must be sent
 * only when OUR OWN button below the iframe is pressed, once the donor has
 * actually typed their card details into it — never automatically on load.
 * Sending it early submits empty/incomplete card fields and immediately
 * comes back as an "invalid card" error, which is exactly the bug this
 * screen used to have.
 *
 * The TransactionResponse the iframe posts back is real but is still only
 * used for UX here — the database is only ever updated by nedarim-callback
 * (server-to-server, IP-checked: a spoofed postMessage can't fake that).
 */
export default function PaymentScreenWeb() {
  const { profile } = useAuth();
  const s = t(profile?.language ?? 'he');
  const { paymentId, iframeUrl, nedarimTransactionId, trialDays } = useLocalSearchParams<{
    paymentId: string;
    iframeUrl: string;
    nedarimTransactionId: string;
    trialDays?: string;
  }>();
  // Free trial: the card is only authorized now; first charge in trialDays.
  const trialChargeDate = trialDays
    ? new Date(Date.now() + Number(trialDays) * 86_400_000).toLocaleDateString('he-IL')
    : null;

  const [phase, setPhase] = useState<Phase>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // A generous floor, not just their reported Height: the iframe's first
  // Height event can fire before its full form (payments-count selector,
  // captcha, etc.) has finished laying out, which was rendering as a
  // cramped sliver until a later, larger Height event arrived — if it ever
  // did. Better to start roomy and only shrink once we're sure.
  const MIN_IFRAME_HEIGHT = 620;
  const [iframeHeight, setIframeHeight] = useState(MIN_IFRAME_HEIGHT);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const pollCountRef = useRef(0);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function postToIframe(data: unknown) {
    iframeRef.current?.contentWindow?.postMessage(data, '*');
  }

  function handlePayPress() {
    if (!nedarimTransactionId) return;
    setErrorMessage(null);
    // Locked immediately (phase moves to 'paying') to prevent a double
    // click sending the transaction twice, per their own recommendation.
    setPhase('paying');
    postToIframe({ Name: 'FinishTransaction', Value: nedarimTransactionId });
  }

  function startPolling() {
    if (pollTimerRef.current) return;
    setPhase('confirming');
    pollTimerRef.current = setInterval(async () => {
      pollCountRef.current += 1;

      const { data } = await supabase.from('payments').select('status').eq('id', paymentId).single();

      if (data?.status === 'paid') {
        clearPolling();
        setPhase('success');
      } else if (data?.status === 'failed') {
        clearPolling();
        setPhase('failed');
      } else if (pollCountRef.current >= MAX_POLLS) {
        clearPolling();
        setPhase('timeout');
      }
    }, POLL_INTERVAL_MS);
  }

  function clearPolling() {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      const name = event.data?.Name;
      if (name === 'Height') {
        const px = parseInt(event.data.Value, 10);
        // Only grow, never shrink below the floor — an early, smaller
        // report shouldn't clip a later, larger form.
        if (!Number.isNaN(px)) setIframeHeight((prev) => Math.max(prev, px + 15));
        // The iframe reporting its height is also our "the card form
        // finished rendering" signal — only now is there anything for the
        // donor to actually fill in.
        setPhase((prev) => (prev === 'loading' ? 'ready' : prev));
      } else if (name === 'TransactionResponse') {
        const result = event.data.Value ?? {};
        if (result.Status === 'Error') {
          setErrorMessage(result.Message ?? s.payment.paymentNotCompleted);
          setPhase('ready'); // unlock the button so the donor can fix the card and retry
        } else if (result.Status === 'OK') {
          startPolling();
        }
      }
    }
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      clearPolling();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === 'success') {
      const timeout = setTimeout(() => router.replace('/'), 2500);
      return () => clearTimeout(timeout);
    }
  }, [phase]);

  function handleIframeLoad() {
    // Per their sample integration: request the height immediately after
    // the iframe itself (not just our page) finishes loading. Also
    // re-request a few times over the next couple seconds — their form can
    // keep growing after the first report (e.g. a payments-count selector
    // expanding) without necessarily pushing a new Height event on its own.
    postToIframe({ Name: 'GetHeight' });
    [300, 800, 1500, 3000].forEach((delay) => {
      setTimeout(() => postToIframe({ Name: 'GetHeight' }), delay);
    });
  }

  if (!iframeUrl || !nedarimTransactionId || !paymentId) {
    return (
      <Screen top={false} bottom centered>
        <Txt center>{s.payment.missingDetails}</Txt>
      </Screen>
    );
  }

  const paying = phase === 'loading' || phase === 'ready' || phase === 'paying';

  return (
    <Screen top={false} bottom centered={!paying}>
      {paying && (
        <>
          <View style={styles.header}>
            <Txt variant="title">{s.payment.headerTitle}</Txt>
            <Pressable role="button" style={styles.cancel} onPress={() => router.back()}>
              <Txt variant="muted">{s.payment.cancel}</Txt>
            </Pressable>
          </View>

          {trialChargeDate && (
            <Txt variant="strong" style={styles.trialText}>
              {s.payment.trialToday(trialChargeDate)}
            </Txt>
          )}

          <View>
            {phase === 'loading' && <Skeleton height={420} />}
            {/* Raw <iframe> — valid on web via react-native-web's JSX passthrough.
                Holds only the card number/expiry/CVV fields, per Nedarim's design. */}
            <iframe
              ref={iframeRef}
              src={iframeUrl}
              style={{ ...iframeStyle, height: iframeHeight, display: phase === 'loading' ? 'none' : 'block' }}
              onLoad={handleIframeLoad}
            />
          </View>

          {errorMessage && (
            <Txt variant="error" center>
              {errorMessage}
            </Txt>
          )}
          {phase !== 'loading' && (
            <Button
              label={trialChargeDate ? s.payment.trialButton : s.payment.payButton}
              onPress={handlePayPress}
              loading={phase === 'paying'}
            />
          )}
        </>
      )}

      {phase === 'confirming' && (
        <>
          <ActivityIndicator size="large" color={colors.tealDark} />
          <Txt center>{s.payment.confirming}</Txt>
        </>
      )}

      {phase === 'success' && (
        <>
          <View style={styles.successIcon}>
            <Icon name="check" size={32} />
          </View>
          <Txt variant="title" center>
            {s.payment.success}
          </Txt>
        </>
      )}

      {phase === 'timeout' && (
        <>
          <Txt center>{s.payment.timeoutMessage}</Txt>
          <Button label={s.payment.backToHome} onPress={() => router.replace('/')} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cancel: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  trialText: { color: colors.tealDark },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.teal,
  },
});
