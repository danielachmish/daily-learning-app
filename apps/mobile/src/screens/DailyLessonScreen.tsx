import type { Lesson, LessonImage, UserProfile } from '@daily-learning/shared';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '../components/Icon';
import { LogoLockup } from '../components/LogoLockup';
import { PageViewer } from '../components/PageViewer';
import { RemoteImage } from '../components/RemoteImage';
import { RenewalReminderBanner } from '../components/RenewalReminderBanner';
import { TrialBanner } from '../components/TrialBanner';
import { Button, Card, Chip, IconButton, Screen, Skeleton, Txt } from '../components/ui';
import { useShareApp } from '../hooks/useShareApp';
import { t } from '../i18n/strings';
import {
  completeLesson,
  fetchCompletionStatus,
  fetchCurrentStreak,
  fetchLessonForDate,
  fetchLessonImages,
} from '../services/lessons';
import { fetchDedicationsCountForDate } from '../services/dedications';
import { fetchActiveSubscription } from '../services/subscriptions';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { addDays, toDateOnlyString } from '../utils/date';
import { downloadPages } from '../utils/downloadPages';
import { formatCivilDate, formatHebrewDay, getWeeklyPortion } from '../utils/hebrewDate';
import { isRTL } from '../utils/rtl';
import { onTodayRequested } from '../utils/todayRequest';

interface Props {
  profile: UserProfile;
  /** Date to open initially, e.g. when arriving from the calendar screen. Defaults to today. */
  initialDate?: string;
}

export function DailyLessonScreen({ profile, initialDate }: Props) {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(() => initialDate ?? toDateOnlyString(new Date()));

  useEffect(() => {
    if (initialDate) setSelectedDate(initialDate);
  }, [initialDate]);

  useEffect(() => onTodayRequested(() => setSelectedDate(toDateOnlyString(new Date()))), []);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [images, setImages] = useState<LessonImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [completed, setCompleted] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [encouragement, setEncouragement] = useState<string | null>(null);

  const [dedicationsCount, setDedicationsCount] = useState(0);
  const [renewalDaysLeft, setRenewalDaysLeft] = useState<number | null>(null);
  const [trial, setTrial] = useState<{ endDate: string; canceled: boolean } | null>(null);

  const rtl = isRTL(profile.language);
  const s = t(profile.language);

  const isToday = selectedDate === toDateOnlyString(new Date());
  const portion = useMemo(() => getWeeklyPortion(selectedDate, profile.language), [selectedDate, profile.language]);
  const handleShare = useShareApp(profile.language);

  const [streak, setStreak] = useState<number | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Loaded again after a lesson is completed, since that's what changes it.
  useEffect(() => {
    let isMounted = true;
    fetchCurrentStreak(profile.id).then((value) => {
      if (isMounted) setStreak(value);
    });
    return () => {
      isMounted = false;
    };
  }, [profile.id, completed]);

  useEffect(() => {
    let isMounted = true;
    fetchDedicationsCountForDate(selectedDate).then(({ count }) => {
      if (isMounted) setDedicationsCount(count);
    });
    return () => {
      isMounted = false;
    };
  }, [selectedDate]);

  useEffect(() => {
    let isMounted = true;
    // Only yearly plans need this — monthly renews itself automatically via
    // Nedarim's standing order (see create-nedarim-payment's own comment).
    fetchActiveSubscription(profile.id).then(({ subscription }) => {
      if (!isMounted || !subscription) return;
      // Still in the free trial (not charged yet) — the trial banner shows instead.
      if (subscription.trialEndsAt && subscription.endDate === subscription.trialEndsAt) {
        setTrial({ endDate: subscription.endDate, canceled: !!subscription.canceledAt });
        return;
      }
      if (subscription.planType !== 'yearly') return;
      const daysLeft = Math.ceil(
        (new Date(subscription.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );
      if (daysLeft <= 14) setRenewalDaysLeft(Math.max(daysLeft, 0));
    });
    return () => {
      isMounted = false;
    };
  }, [profile.id]);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setLoading(true);
      setError(null);
      setLesson(null);
      setImages([]);
      setCompleted(false);
      setEncouragement(null);

      const lessonResult = await fetchLessonForDate(selectedDate, profile.gender_track, profile.language);
      if (!isMounted) return;

      if (lessonResult.error) {
        setError(lessonResult.error);
        setLoading(false);
        return;
      }

      if (!lessonResult.lesson) {
        setLoading(false);
        return;
      }

      setLesson(lessonResult.lesson);

      const [imagesResult, completionResult] = await Promise.all([
        fetchLessonImages(lessonResult.lesson.id),
        fetchCompletionStatus(lessonResult.lesson.id, profile.id),
      ]);
      if (!isMounted) return;

      if (imagesResult.error) {
        setError(imagesResult.error);
        setLoading(false);
        return;
      }

      setImages(imagesResult.images);
      setCompleted(completionResult.completed);
      setLoading(false);
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [selectedDate, profile.gender_track, profile.language, profile.id]);

  async function handleDownload() {
    setDownloading(true);
    await downloadPages(images.map((image) => image.image_url), `limud-yomi-${selectedDate}`);
    setDownloading(false);
  }

  async function handleComplete() {
    if (!lesson || completed || completing) return;

    setCompleting(true);
    const { result, error: completeError } = await completeLesson(lesson.id);
    setCompleting(false);

    if (completeError) {
      setError(completeError);
      return;
    }

    setCompleted(true);

    if (result?.status === 'completed') {
      const messages = s.dailyLesson.encouragementMessages(result.currentStreak);
      setEncouragement(messages[Math.floor(Math.random() * messages.length)]);
    }
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <LogoLockup width={69} />
        <IconButton icon="share" label={s.dailyLesson.shareLink} onPress={handleShare} />
      </View>

      <View style={styles.dateBar}>
        <IconButton
          tinted
          icon={rtl ? 'right' : 'left'}
          label={s.dailyLesson.prevDay}
          onPress={() => setSelectedDate((d) => addDays(d, -1))}
        />
        <View style={styles.dateText}>
          <Txt variant="heading" center>
            {formatHebrewDay(selectedDate, profile.language)}
          </Txt>
          <Txt center style={styles.civilDate}>
            {[formatCivilDate(selectedDate), portion].filter(Boolean).join(' · ')}
          </Txt>
        </View>
        <IconButton
          tinted
          icon={rtl ? 'left' : 'right'}
          label={s.dailyLesson.nextDay}
          onPress={() => setSelectedDate((d) => addDays(d, 1))}
        />
      </View>

      {trial && (
        <TrialBanner
          endDate={trial.endDate}
          canceled={trial.canceled}
          onCanceled={() => setTrial({ ...trial, canceled: true })}
          language={profile.language}
        />
      )}

      {renewalDaysLeft !== null && (
        <RenewalReminderBanner daysLeft={renewalDaysLeft} language={profile.language} />
      )}

      {!!streak && (
        <View style={styles.streak}>
          <LinearGradient colors={[colors.sun1, colors.sun2]} style={styles.streakSun}>
            <Icon name="sun" />
          </LinearGradient>
          <View style={styles.flex}>
            <Txt style={styles.streakTitle}>{s.dailyLesson.streakTitle(streak)}</Txt>
            <Txt style={styles.streakNote}>
              {isToday && completed ? s.dailyLesson.streakDoneNote : s.dailyLesson.streakNote}
            </Txt>
          </View>
        </View>
      )}

      {loading ? (
        <>
          <Skeleton height={460} />
          <Skeleton height={52} />
        </>
      ) : error ? (
        <Card>
          <Txt variant="error" center>
            {error}
          </Txt>
        </Card>
      ) : !lesson ? (
        <Card style={styles.empty}>
          <Icon name="book" color={colors.muted} />
          <Txt variant="muted" center>
            {s.dailyLesson.noLessonForDate}
          </Txt>
        </Card>
      ) : (
        <>
          <Card style={styles.lessonCard}>
            <View style={styles.lessonHead}>
              <Txt variant="heading">{isToday ? s.dailyLesson.todayTitle : s.dailyLesson.otherDayTitle}</Txt>
              <Chip label={s.dailyLesson.trackChip[profile.gender_track]} />
            </View>
            {!!lesson.title && (
              <Txt variant="small" style={styles.lessonTitle}>
                {lesson.title}
              </Txt>
            )}

            <View style={styles.pages}>
              {images.map((image) => (
                <RemoteImage key={image.id} uri={image.image_url} style={styles.lessonImage} />
              ))}
            </View>

            {images.length > 0 && (
              <View style={styles.lessonActions}>
                <Button
                  compact
                  variant="ghost"
                  icon="zoomIn"
                  label={s.dailyLesson.zoomButton}
                  onPress={() => setViewerOpen(true)}
                  style={styles.flex}
                />
                <Button
                  compact
                  variant="ghost"
                  icon="download"
                  label={s.dailyLesson.downloadButton}
                  loading={downloading}
                  onPress={handleDownload}
                  style={styles.flex}
                />
              </View>
            )}
          </Card>

          {encouragement && (
            <Txt variant="strong" center style={styles.encouragement}>
              {encouragement}
            </Txt>
          )}
          <Button
            variant="teal"
            icon="check"
            label={
              completed
                ? s.dailyLesson.completedButton
                : isToday
                  ? s.dailyLesson.completeButton
                  : s.dailyLesson.completeOtherDayButton
            }
            onPress={handleComplete}
            disabled={completed}
            loading={completing}
          />
        </>
      )}

      <Pressable
        role="link"
        style={styles.dedication}
        onPress={() => router.push({ pathname: '/dedications/today', params: { date: selectedDate } })}
      >
        <View style={styles.dedicationIcon}>
          <Icon name="candle" color={colors.sun2} />
        </View>
        <View style={styles.flex}>
          <Txt style={styles.dedicationTitle}>{s.dailyLesson.dedicateTitle[profile.gender_track]}</Txt>
          <Txt variant="small">
            {dedicationsCount > 0
              ? s.dailyLesson.dedicationsLinkWithCount(dedicationsCount)
              : s.dailyLesson.dedicateNote}
          </Txt>
        </View>
        <Icon name={rtl ? 'left' : 'right'} />
      </Pressable>

      <Pressable style={styles.credit} onPress={() => Linking.openURL('https://danielachmish.com')}>
        <Txt center style={styles.creditText}>
          {s.dailyLesson.credit}
        </Txt>
      </Pressable>

      {viewerOpen && (
        <PageViewer
          pages={images.map((image) => image.image_url)}
          language={profile.language}
          onClose={() => setViewerOpen(false)}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
    marginTop: -6,
    backgroundColor: colors.white,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
  },
  dateText: { flex: 1 },
  civilDate: { fontSize: 14, lineHeight: 20, color: colors.muted },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: colors.ink,
  },
  streakSun: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  streakTitle: { fontFamily: fonts.heading, fontSize: 19, lineHeight: 27, color: colors.white },
  streakNote: { fontSize: 15, lineHeight: 23, color: colors.white, opacity: 0.8 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 48 },
  lessonCard: { padding: 12 },
  lessonHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingTop: 2,
  },
  lessonTitle: { paddingHorizontal: 6 },
  pages: { gap: 12, marginTop: 10 },
  lessonImage: { borderRadius: 16, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  lessonActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  encouragement: { color: colors.tealDark },
  dedication: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 24,
    backgroundColor: colors.sunSoft,
  },
  dedicationIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dedicationTitle: { fontFamily: fonts.heading, fontSize: 17, lineHeight: 25 },
  credit: { minHeight: 44, justifyContent: 'center' },
  creditText: { fontSize: 14, color: colors.muted, textDecorationLine: 'underline' },
});
