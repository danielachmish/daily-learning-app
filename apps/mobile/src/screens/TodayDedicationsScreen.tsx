import type { Dedication, UserProfile } from '@daily-learning/shared';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Button, Card, Chip, Screen, ScreenTitle, Skeleton, Txt } from '../components/ui';
import { t } from '../i18n/strings';
import { fetchDedicationsForDate } from '../services/dedications';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { toDateOnlyString } from '../utils/date';
import { getDedicationTone, getDedicationTypeLabels } from '../utils/dedicationLabels';
import { formatCivilDate, formatHebrewDay } from '../utils/hebrewDate';

interface Props {
  profile: UserProfile;
  /** "YYYY-MM-DD" — the date the lesson screen was showing when this was opened. */
  date: string;
}

export function TodayDedicationsScreen({ profile, date }: Props) {
  const router = useRouter();
  const s = t(profile.language);
  const dedicationTypeLabels = getDedicationTypeLabels(profile.language);
  const [dedications, setDedications] = useState<Dedication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    fetchDedicationsForDate(date).then((result) => {
      if (!isMounted) return;
      if (result.error) setError(result.error);
      setDedications(result.dedications);
      setLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, [date]);

  const isToday = date === toDateOnlyString(new Date());

  return (
    <Screen>
      <ScreenTitle
        title={isToday ? s.recentDedications.title : s.recentDedications.otherDayTitle}
        subtitle={`${formatHebrewDay(date, profile.language)} · ${formatCivilDate(date)}`}
      />

      {loading ? (
        <>
          <Skeleton height={116} />
          <Skeleton height={116} />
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
            {s.recentDedications.emptyText}
          </Txt>
        </Card>
      ) : (
        dedications.map((dedication) => (
          <Card key={dedication.id} style={styles.card}>
            <Chip label={dedicationTypeLabels[dedication.type]} tone={getDedicationTone(dedication.type)} />
            <Txt style={styles.cardText}>{dedication.dedication_text}</Txt>
            <Txt style={styles.donor}>
              {dedication.donor_name ? s.recentDedications.donorPrefix(dedication.donor_name) : s.common.anonymous}
            </Txt>
          </Card>
        ))
      )}

      <Button
        icon="plus"
        label={s.recentDedications.newDedicationLink}
        onPress={() => router.push('/dedications/new')}
      />
      <Pressable role="link" style={styles.myLink} onPress={() => router.push('/dedications/my')}>
        <Txt variant="strong" center style={styles.myLinkText}>
          {s.myDedications.title}
        </Txt>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { paddingVertical: 40 },
  card: { gap: 6 },
  cardText: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 26 },
  donor: { fontSize: 14, lineHeight: 22, color: colors.muted },
  myLink: { minHeight: 44, justifyContent: 'center' },
  myLinkText: { color: colors.tealDark },
});
