import type { UserProfile } from '@daily-learning/shared';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { Icon } from '../components/Icon';
import { Card, IconButton, Screen, ScreenTitle, Skeleton, Txt } from '../components/ui';
import { t } from '../i18n/strings';
import { fetchCompletedDatesForMonth, fetchCurrentStreak, fetchLessonDatesForMonth } from '../services/lessons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { getMonthMatrix, getMonthRange, toDateOnlyString } from '../utils/date';
import { formatHebrewMonthSpan } from '../utils/hebrewDate';
import { isRTL } from '../utils/rtl';

interface Props {
  profile: UserProfile;
}

type DayStatus = 'completed' | 'missed' | 'no_lesson' | 'pending';

export function CalendarScreen({ profile }: Props) {
  const router = useRouter();
  const todayStr = toDateOnlyString(new Date());

  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [lessonDates, setLessonDates] = useState<Set<string>>(new Set());
  const [completedDates, setCompletedDates] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [streak, setStreak] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchCurrentStreak(profile.id).then((value) => {
      if (isMounted) setStreak(value);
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

      const [lessonsResult, progressResult] = await Promise.all([
        fetchLessonDatesForMonth(cursor.year, cursor.month, profile.gender_track, profile.language),
        fetchCompletedDatesForMonth(cursor.year, cursor.month, profile.id),
      ]);
      if (!isMounted) return;

      if (lessonsResult.error || progressResult.error) {
        setError(lessonsResult.error ?? progressResult.error);
        setLoading(false);
        return;
      }

      setLessonDates(lessonsResult.dates);
      setCompletedDates(progressResult.dates);
      setLoading(false);
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [cursor, profile.gender_track, profile.language, profile.id]);

  function getStatus(dateStr: string): DayStatus {
    if (completedDates.has(dateStr)) return 'completed';
    if (!lessonDates.has(dateStr)) return 'no_lesson';
    return dateStr < todayStr ? 'missed' : 'pending';
  }

  function goToMonth(delta: number) {
    setCursor((prev) => {
      const date = new Date(prev.year, prev.month + delta, 1);
      return { year: date.getFullYear(), month: date.getMonth() };
    });
  }

  const s = t(profile.language);
  const weekdayLabels = s.calendar.weekdayLabels;
  const monthLabel = s.calendar.monthLabels[cursor.month];
  const cells = getMonthMatrix(cursor.year, cursor.month);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const rtl = isRTL(profile.language);
  const { start, end } = getMonthRange(cursor.year, cursor.month);
  const isCurrentMonth = todayStr >= start && todayStr <= end;

  return (
    <Screen>
      <ScreenTitle title={s.calendar.title} subtitle={s.calendar.subtitle} />

      <View style={styles.stats}>
        <Stat
          tinted
          value={loading ? null : error ? '–' : completedDates.size}
          label={isCurrentMonth ? s.calendar.daysThisMonth : s.calendar.daysOtherMonth}
        />
        <Stat value={streak} label={s.calendar.streakLabel} />
      </View>

      <Card style={styles.calendar}>
        <View style={styles.monthRow}>
          <IconButton icon={rtl ? 'right' : 'left'} label={s.calendar.prevMonth} onPress={() => goToMonth(-1)} />
          <View>
            <Txt center style={styles.monthLabel}>
              {monthLabel} {cursor.year}
            </Txt>
            <Txt center style={styles.hebrewMonths}>
              {formatHebrewMonthSpan(start, end, profile.language)}
            </Txt>
          </View>
          <IconButton icon={rtl ? 'left' : 'right'} label={s.calendar.nextMonth} onPress={() => goToMonth(1)} />
        </View>

        {loading ? (
          <Skeleton height={weeks.length * 50} />
        ) : error ? (
          <Txt variant="error" center>
            {error}
          </Txt>
        ) : (
          <>
            <View style={styles.weekRow}>
              {weekdayLabels.map((label) => (
                <View key={label} style={styles.dayCell}>
                  <Txt center style={styles.weekdayLabel}>
                    {label}
                  </Txt>
                </View>
              ))}
            </View>

            {weeks.map((week, weekIndex) => (
              <View key={weekIndex} style={styles.weekRow}>
                {week.map((dateStr, dayIndex) => {
                  if (!dateStr) return <View key={dayIndex} style={styles.dayCell} />;

                  const status = getStatus(dateStr);
                  const isToday = dateStr === todayStr;

                  return (
                    <Pressable
                      key={dateStr}
                      role="link"
                      style={styles.dayCell}
                      onPress={() => router.push({ pathname: '/', params: { date: dateStr } })}
                    >
                      <View
                        style={[
                          styles.day,
                          status === 'completed' && styles.dayCompleted,
                          status === 'missed' && styles.dayMissed,
                          isToday && styles.dayToday,
                        ]}
                      >
                        <Txt
                          center
                          style={[
                            styles.dayNumber,
                            status === 'missed' && styles.dayNumberMissed,
                            (status === 'completed' || isToday) && styles.dayNumberStrong,
                          ]}
                        >
                          {Number(dateStr.slice(-2))}
                        </Txt>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ))}

            <View style={styles.legend}>
              <LegendItem mark={styles.dayCompleted} label={s.calendar.legendCompleted} />
              <LegendItem mark={styles.dayMissed} label={s.calendar.legendMissed} />
              <LegendItem mark={styles.dayToday} label={s.calendar.legendToday} />
            </View>
          </>
        )}
      </Card>

      <View style={styles.note}>
        <Icon name="info" color={colors.tealDark} />
        <Txt variant="small" style={styles.flex}>
          {s.calendar.catchUpNote}
        </Txt>
      </View>
    </Screen>
  );
}

/** One number card; null while it's still loading. */
function Stat({ value, label, tinted }: { value: number | string | null; label: string; tinted?: boolean }) {
  return (
    <Card style={[styles.stat, tinted && styles.statTinted]}>
      {value === null ? (
        <Skeleton height={36} style={styles.statSkeleton} />
      ) : (
        <Txt style={[styles.statValue, tinted && styles.statValueTinted]}>{value}</Txt>
      )}
      <Txt variant="small">{label}</Txt>
    </Card>
  );
}

function LegendItem({ mark, label }: { mark: ViewStyle; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, mark]} />
      <Txt style={styles.legendText}>{label}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, padding: 16, borderRadius: 22 },
  statTinted: { backgroundColor: colors.tealSoft },
  statValue: { fontFamily: fonts.title, fontSize: 32, lineHeight: 36 },
  statValueTinted: { color: colors.tealDark },
  statSkeleton: { width: 48, borderRadius: 10 },
  calendar: { paddingHorizontal: 14 },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingBottom: 12,
  },
  monthLabel: { fontFamily: fonts.heading, fontSize: 19, lineHeight: 26 },
  hebrewMonths: { fontSize: 14, lineHeight: 21, color: colors.muted },
  weekRow: { flexDirection: 'row' },
  weekdayLabel: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 22, color: colors.muted },
  dayCell: { flex: 1, padding: 3, alignItems: 'center' },
  day: {
    width: '100%',
    maxWidth: 46,
    aspectRatio: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCompleted: { backgroundColor: colors.teal },
  dayMissed: { backgroundColor: colors.white, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.dashed },
  dayToday: { borderWidth: 2.5, borderStyle: 'solid', borderColor: colors.sun2 },
  dayNumber: { fontFamily: fonts.medium, color: colors.faint },
  dayNumberMissed: { color: colors.muted },
  dayNumberStrong: { fontFamily: fonts.bold, color: colors.ink },
  legend: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 16, marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 14, height: 14, borderRadius: 7 },
  legendText: { fontSize: 14, lineHeight: 21, color: colors.muted },
  note: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
});
