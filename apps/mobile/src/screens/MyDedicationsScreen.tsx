import type { Dedication, UserProfile } from '@daily-learning/shared';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Chip, Screen, ScreenTitle, Skeleton, Txt } from '../components/ui';
import { t } from '../i18n/strings';
import { deleteDedication, fetchMyDedications } from '../services/dedications';
import { startCheckout } from '../services/payments';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import {
  getApprovalStatusLabels,
  getDedicationTone,
  getDedicationTypeLabels,
  getPaymentStatusLabels,
} from '../utils/dedicationLabels';
import { confirmAsync, notify } from '../utils/alerts';
import { formatCivilDate } from '../utils/hebrewDate';

interface Props {
  profile: UserProfile;
}

export function MyDedicationsScreen({ profile }: Props) {
  const router = useRouter();
  const s = t(profile.language);
  const dedicationTypeLabels = getDedicationTypeLabels(profile.language);
  const paymentStatusLabels = getPaymentStatusLabels(profile.language);
  const approvalStatusLabels = getApprovalStatusLabels(profile.language);
  const [dedications, setDedications] = useState<Dedication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchMyDedications(profile.id).then((result) => {
      if (!isMounted) return;
      if (result.error) setError(result.error);
      setDedications(result.dedications);
      setLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, [profile.id]);

  async function handlePay(dedicationId: string) {
    setBusyId(dedicationId);
    const { error: payError } = await startCheckout({ type: 'dedication', dedicationId });
    setBusyId(null);
    if (payError) {
      notify(s.common.error, payError, profile.language);
    }
  }

  async function handleDelete(dedication: Dedication) {
    const confirmed = await confirmAsync(
      s.myDedications.deleteConfirmTitle,
      s.myDedications.deleteConfirmMessage,
      {
        confirmLabel: s.myDedications.deleteConfirmButton,
        destructive: true,
      },
      profile.language
    );
    if (!confirmed) return;

    setBusyId(dedication.id);
    const { error: deleteError } = await deleteDedication(dedication.id);
    setBusyId(null);
    if (deleteError) {
      notify(s.common.error, deleteError, profile.language);
      return;
    }
    setDedications((prev) => prev.filter((d) => d.id !== dedication.id));
  }

  return (
    <Screen top={false}>
      <ScreenTitle title={s.myDedications.title} />

      {loading ? (
        <>
          <Skeleton height={150} />
          <Skeleton height={150} />
        </>
      ) : error ? (
        <Card>
          <Txt variant="error" center>
            {error}
          </Txt>
        </Card>
      ) : dedications.length === 0 ? (
        <Card style={styles.empty}>
          <Txt variant="muted" center>
            {s.myDedications.emptyText}
          </Txt>
        </Card>
      ) : (
        dedications.map((dedication) => {
          const published = dedication.payment_status === 'paid' && dedication.approval_status === 'approved';
          const pendingPayment = dedication.payment_status === 'pending';
          const busy = busyId === dedication.id;
          return (
            <Card key={dedication.id} style={styles.card}>
              <View style={styles.cardHead}>
                <Chip label={dedicationTypeLabels[dedication.type]} tone={getDedicationTone(dedication.type)} />
                <Txt style={styles.secondary}>
                  {dedication.dedication_date === dedication.end_date
                    ? formatCivilDate(dedication.dedication_date)
                    : `${formatCivilDate(dedication.dedication_date)} – ${formatCivilDate(dedication.end_date)}`}
                </Txt>
              </View>
              <Txt style={styles.cardText}>{dedication.dedication_text}</Txt>
              <Txt style={[styles.secondary, published && styles.published]}>
                {[
                  paymentStatusLabels[dedication.payment_status],
                  approvalStatusLabels[dedication.approval_status],
                  ...(published ? [s.myDedications.published] : []),
                ].join(' · ')}
              </Txt>

              {pendingPayment && (
                <View style={styles.cardActions}>
                  <Button
                    compact
                    style={styles.payButton}
                    label={s.myDedications.payNowButton}
                    onPress={() => handlePay(dedication.id)}
                    loading={busy}
                  />
                  <Button
                    compact
                    variant="danger"
                    label={s.myDedications.deleteButton}
                    onPress={() => handleDelete(dedication)}
                    disabled={busy}
                  />
                </View>
              )}
            </Card>
          );
        })
      )}

      <Button
        icon="plus"
        label={s.myDedications.newDedicationLink}
        onPress={() => router.push('/dedications/new')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { paddingVertical: 40 },
  card: { gap: 6 },
  cardHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardText: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 26 },
  secondary: { fontSize: 14, lineHeight: 22, color: colors.muted },
  published: { fontFamily: fonts.bold, color: colors.tealDark },
  cardActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  payButton: { flex: 1 },
});
