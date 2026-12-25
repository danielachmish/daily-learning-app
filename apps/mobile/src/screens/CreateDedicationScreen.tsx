import type { DedicationDurationOption, DedicationType, UserProfile } from '@daily-learning/shared';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '../components/Icon';
import { Button, Choice, Field, IconButton, Screen, ScreenTitle, Txt } from '../components/ui';
import { t } from '../i18n/strings';
import { createDedication, fetchDurationOptions } from '../services/dedications';
import { startCheckout } from '../services/payments';
import { colors } from '../theme/colors';
import { addDays, toDateOnlyString } from '../utils/date';
import { getDedicationTypeLabels } from '../utils/dedicationLabels';
import { formatCivilDate, formatHebrewDay } from '../utils/hebrewDate';
import { isRTL } from '../utils/rtl';

interface Props {
  profile: UserProfile;
}

const DEDICATION_TYPES: DedicationType[] = ['memory', 'healing', 'success', 'marriage', 'thanks', 'other'];

export function CreateDedicationScreen({ profile }: Props) {
  const router = useRouter();
  const rtl = isRTL(profile.language);
  const s = t(profile.language);
  const dedicationTypeLabels = getDedicationTypeLabels(profile.language);

  const [dedicationDate, setDedicationDate] = useState(() => toDateOnlyString(new Date()));
  const [type, setType] = useState<DedicationType>('memory');
  const [dedicationText, setDedicationText] = useState('');
  const [donorName, setDonorName] = useState('');

  const [options, setOptions] = useState<DedicationDurationOption[]>([]);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdDedicationId, setCreatedDedicationId] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetchDurationOptions().then(({ options: fetchedOptions, error: optionsError }) => {
      if (!isMounted) return;
      if (optionsError) setError(optionsError);
      setOptions(fetchedOptions);
      setSelectedOptionId((prev) => prev ?? fetchedOptions[0]?.id ?? null);
      setOptionsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubmit() {
    setError(null);

    if (!dedicationText.trim()) {
      setError(s.createDedication.missingText);
      return;
    }
    if (!selectedOptionId) {
      setError(s.createDedication.missingDuration);
      return;
    }

    setSubmitting(true);
    const { dedication, error: createError } = await createDedication({
      dedicationDate,
      durationOptionId: selectedOptionId,
      type,
      dedicationText: dedicationText.trim(),
      donorName: donorName.trim(),
    });
    setSubmitting(false);

    if (createError || !dedication) {
      setError(createError);
      return;
    }

    setCreatedDedicationId(dedication.id);
  }

  async function handlePayNow() {
    if (!createdDedicationId) return;

    setCheckingOut(true);
    setCheckoutError(null);
    const { error: payError } = await startCheckout({ type: 'dedication', dedicationId: createdDedicationId });
    setCheckingOut(false);

    if (payError) {
      setCheckoutError(payError);
    }
  }

  if (createdDedicationId) {
    return (
      <Screen top={false} centered>
        <View style={styles.successIcon}>
          <Icon name="check" size={32} />
        </View>
        <Txt variant="heading" center>
          {s.createDedication.savedMessage}
        </Txt>
        {checkoutError && (
          <Txt variant="error" center>
            {checkoutError}
          </Txt>
        )}
        <Button label={s.createDedication.payNowButton} onPress={handlePayNow} loading={checkingOut} />
        <Button
          variant="ghost"
          label={s.createDedication.myDedicationsLink}
          onPress={() => router.push('/dedications/my')}
        />
      </Screen>
    );
  }

  return (
    <Screen top={false}>
      <ScreenTitle title={s.createDedication.title} />

      <View style={styles.section}>
        <Txt variant="strong">{s.createDedication.dateLabel}</Txt>
        <View style={styles.dateBar}>
          <IconButton
            tinted
            icon={rtl ? 'right' : 'left'}
            label={s.dailyLesson.prevDay}
            onPress={() => setDedicationDate((d) => addDays(d, -1))}
          />
          <View>
            <Txt variant="heading" center>
              {formatHebrewDay(dedicationDate, profile.language)}
            </Txt>
            <Txt center style={styles.civilDate}>
              {formatCivilDate(dedicationDate)}
            </Txt>
          </View>
          <IconButton
            tinted
            icon={rtl ? 'left' : 'right'}
            label={s.dailyLesson.nextDay}
            onPress={() => setDedicationDate((d) => addDays(d, 1))}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Txt variant="strong">{s.createDedication.durationLabel}</Txt>
        {optionsLoading ? (
          <Txt variant="muted">{s.createDedication.loadingOptions}</Txt>
        ) : options.length === 0 ? (
          <Txt variant="error">{s.createDedication.noOptionsAvailable}</Txt>
        ) : (
          <View role="radiogroup" style={styles.list}>
            {options.map((option) => (
              <Choice
                key={option.id}
                label={`${option.label} — ₪${option.price}`}
                selected={selectedOptionId === option.id}
                onPress={() => setSelectedOptionId(option.id)}
              />
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Txt variant="strong">{s.createDedication.typeLabel}</Txt>
        <View role="radiogroup" style={styles.types}>
          {DEDICATION_TYPES.map((dedicationType) => (
            <Choice
              key={dedicationType}
              style={styles.type}
              label={dedicationTypeLabels[dedicationType]}
              selected={type === dedicationType}
              onPress={() => setType(dedicationType)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Txt variant="strong">{s.createDedication.textLabel}</Txt>
        <Field
          aria-label={s.createDedication.textLabel}
          value={dedicationText}
          onChangeText={setDedicationText}
          multiline
          numberOfLines={4}
          editable={!submitting}
        />
      </View>

      <View style={styles.section}>
        <Txt variant="strong">{s.createDedication.donorLabel}</Txt>
        <Field
          aria-label={s.createDedication.donorLabel}
          value={donorName}
          onChangeText={setDonorName}
          editable={!submitting}
        />
      </View>

      {error && <Txt variant="error">{error}</Txt>}

      <Button
        label={s.createDedication.submitButton}
        onPress={handleSubmit}
        loading={submitting}
        disabled={optionsLoading || options.length === 0}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  dateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  civilDate: { fontSize: 14, lineHeight: 20, color: colors.muted },
  list: { gap: 8 },
  types: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  type: { flexGrow: 1, flexBasis: '30%' },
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
