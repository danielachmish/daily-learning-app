import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { LogoLockup } from '../src/components/LogoLockup';
import { Button, Chip, Screen, Skeleton, Txt } from '../src/components/ui';
import { useAuth } from '../src/hooks/useAuth';
import { t } from '../src/i18n/strings';
import { startCheckout } from '../src/services/payments';
import { fetchFreeTrialOffer } from '../src/services/subscriptions';
import { supabase } from '../src/services/supabase';
import { notify } from '../src/utils/alerts';

export default function PaywallScreen() {
  const { session, profile, signOut } = useAuth();
  const [monthlyPrice, setMonthlyPrice] = useState<string | null>(null);
  const [yearlyPrice, setYearlyPrice] = useState<string | null>(null);
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [checkingOutPlan, setCheckingOutPlan] = useState<'monthly' | 'yearly' | null>(null);
  // Free-trial length when this user would get one at checkout (null = no trial).
  const [trialDays, setTrialDays] = useState<number | null>(null);

  const language = profile?.language ?? 'he';
  const s = t(language);

  useEffect(() => {
    let isMounted = true;

    supabase
      .from('settings')
      .select('key, value')
      .in('key', ['monthly_price', 'yearly_price'])
      .then(({ data, error }) => {
        if (!isMounted) return;

        if (error) {
          setPriceError(error.message);
          setLoadingPrices(false);
          return;
        }

        for (const row of data) {
          if (row.key === 'monthly_price') setMonthlyPrice(row.value);
          if (row.key === 'yearly_price') setYearlyPrice(row.value);
        }
        setLoadingPrices(false);
      });

    fetchFreeTrialOffer().then(({ days }) => {
      if (isMounted) setTrialDays(days);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubscribe(plan: 'monthly' | 'yearly') {
    setCheckingOutPlan(plan);
    const { error } = await startCheckout({ type: 'subscription', planType: plan });
    setCheckingOutPlan(null);

    if (error) {
      notify(s.paywall.checkoutErrorTitle, error, language);
    }
    // On success startCheckout has already opened the payment screen, which
    // shows its own confirming/success states — no popup here (it used to
    // appear over the empty card form, before anything was paid).
  }

  // Placed after all hooks above, never before — signOut() really does
  // clear the session (this screen otherwise has no way to know to leave,
  // since Expo Router doesn't re-route away from whatever screen happens
  // to be mounted just because auth state changed elsewhere), but an early
  // return before a hook call is a Rules-of-Hooks violation: React would
  // call fewer hooks on this render than the last one and throw.
  if (!session) {
    return <Redirect href="/login" />;
  }

  return (
    <Screen bottom centered>
      <LogoLockup width={210} />
      {/* Generic wording on purpose — this screen is reached two ways now:
          redirected here with no access at all, or navigated here directly
          from the renewal-reminder banner while a yearly plan still has a
          few days left. "You have no active subscription" would be simply
          false in the second case. */}
      <View>
        <Txt variant="title" center>
          {s.paywall.title}
        </Txt>
        <Txt variant="muted" center>
          {s.paywall.subtitle}
        </Txt>
      </View>
      {trialDays && (
        <View style={styles.trialBadge}>
          <Chip tone="sun" label={s.paywall.trialBadge(trialDays)} />
        </View>
      )}

      {loadingPrices ? (
        <View style={styles.plans}>
          <Skeleton height={76} />
          <Skeleton height={76} />
        </View>
      ) : priceError ? (
        <Txt variant="error" center>
          {s.paywall.pricesLoadError(priceError)}
        </Txt>
      ) : (
        <View style={styles.plans}>
          <Button
            label={s.paywall.monthlyPlanTitle}
            note={
              monthlyPrice &&
              (trialDays
                ? s.paywall.monthlyTrialPrice(trialDays, monthlyPrice)
                : s.paywall.monthlyPlanPrice(monthlyPrice))
            }
            onPress={() => handleSubscribe('monthly')}
            loading={checkingOutPlan === 'monthly'}
            disabled={checkingOutPlan !== null}
          />
          <Button
            label={s.paywall.yearlyPlanTitle}
            note={
              yearlyPrice &&
              (trialDays
                ? s.paywall.yearlyTrialPrice(trialDays, yearlyPrice)
                : s.paywall.yearlyPlanPrice(yearlyPrice))
            }
            onPress={() => handleSubscribe('yearly')}
            loading={checkingOutPlan === 'yearly'}
            disabled={checkingOutPlan !== null}
          />
        </View>
      )}

      {trialDays && (
        <Txt variant="small" center>
          {s.paywall.trialNote}
        </Txt>
      )}

      <Pressable role="button" style={styles.signOut} onPress={signOut}>
        <Txt variant="muted" center>
          {s.paywall.signOut}
        </Txt>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  plans: { gap: 12 },
  trialBadge: { alignItems: 'center' },
  signOut: { minHeight: 44, justifyContent: 'center' },
});
