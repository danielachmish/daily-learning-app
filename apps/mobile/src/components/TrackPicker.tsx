import type { GenderTrack, Language } from '@daily-learning/shared';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { t } from '../i18n/strings';
import { colors, shadow } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { Icon } from './Icon';
import { Txt } from './ui';

interface Props {
  language: Language;
  /** Null when nothing has really been chosen yet. */
  current: GenderTrack | null;
  /** The track being saved right now, if any. */
  saving: GenderTrack | null;
  onChoose: (track: GenderTrack) => void;
}

export function TrackPicker({ language, current, saving, onChoose }: Props) {
  const s = t(language).chooseTrack;
  const options = [
    { track: 'men' as const, label: s.men, note: s.menNote, tint: colors.inkSoft, color: colors.ink },
    { track: 'women' as const, label: s.women, note: s.womenNote, tint: colors.tealSoft, color: colors.tealDark },
  ];

  return (
    <View role="radiogroup" style={styles.list}>
      {options.map(({ track, label, note, tint, color }) => {
        const selected = current === track;
        return (
          <Pressable
            key={track}
            role="radio"
            aria-checked={selected}
            aria-label={label}
            style={[styles.option, selected && styles.optionSelected]}
            onPress={() => onChoose(track)}
            disabled={saving !== null}
          >
            <View style={[styles.icon, { backgroundColor: tint }]}>
              <Icon name="book" color={color} />
            </View>
            <View style={styles.text}>
              <Txt style={styles.label}>{label}</Txt>
              <Txt variant="small">{selected ? s.current : note}</Txt>
            </View>
            {saving === track ? (
              <ActivityIndicator color={colors.tealDark} />
            ) : (
              <View style={[styles.check, selected && styles.checkSelected]}>
                {selected && <Icon name="check" size={18} />}
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 14 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.white,
    boxShadow: shadow,
  },
  optionSelected: { borderColor: colors.teal, backgroundColor: colors.tealFaint },
  icon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  label: { fontFamily: fonts.heading, fontSize: 21, lineHeight: 29 },
  check: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkSelected: { backgroundColor: colors.teal, borderColor: colors.teal },
});
