import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '../hooks/useAuth';
import { colors, shadow } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { getDeviceLanguage, isRTL } from '../utils/rtl';
import { Icon, type IconName } from './Icon';

/** Layout direction of the current user's language (the device's, before login). */
export function useRTL(): boolean {
  const { profile } = useAuth();
  return isRTL(profile?.language ?? getDeviceLanguage());
}

/**
 * Text aligned to the start side of the given direction. Native already flips
 * its default alignment with the app's layout direction; on web, react-native-web
 * guesses per string (so a lone number would hug the wrong side), so it's set.
 */
function directionStyle(rtl: boolean): TextStyle {
  if (Platform.OS !== 'web') return { writingDirection: rtl ? 'rtl' : 'ltr' };
  return { writingDirection: rtl ? 'rtl' : 'ltr', textAlign: rtl ? 'right' : 'left' };
}

const TEXT_VARIANTS = StyleSheet.create({
  title: { fontFamily: fonts.title, fontSize: 28, lineHeight: 36, letterSpacing: -0.3, color: colors.ink },
  heading: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 25, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.ink },
  strong: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 25, color: colors.ink },
  muted: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.muted },
  small: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.muted },
  error: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: colors.rust },
});

interface TxtProps extends TextProps {
  variant?: keyof typeof TEXT_VARIANTS;
  center?: boolean;
  /** Overrides the user's own direction — only the registration form needs this. */
  rtl?: boolean;
}

export function Txt({ variant = 'body', center, rtl, style, ...props }: TxtProps) {
  const userRTL = useRTL();
  return (
    <Text
      role={variant === 'title' ? 'heading' : undefined}
      {...props}
      style={[directionStyle(rtl ?? userRTL), TEXT_VARIANTS[variant], center && styles.center, style]}
    />
  );
}

/** A whole screen that scrolls as one piece. */
export function Screen({
  children,
  top = true,
  bottom = false,
  centered = false,
  padded = true,
  style,
}: {
  children: ReactNode;
  /** Keep clear of the status bar — off for screens under the stack header. */
  top?: boolean;
  /** Keep clear of the home indicator — only for screens without the bottom nav. */
  bottom?: boolean;
  centered?: boolean;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView
      style={styles.screen}
      edges={[...(top ? (['top'] as const) : []), ...(bottom ? (['bottom'] as const) : [])]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.screenContent,
          padded && styles.screenPadded,
          centered && styles.screenCentered,
          style,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function ScreenTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.screenTitle}>
      <Txt variant="title">{title}</Txt>
      {subtitle && <Txt variant="muted">{subtitle}</Txt>}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const BUTTON_COLORS = {
  ink: { background: colors.ink, text: colors.white },
  teal: { background: colors.teal, text: colors.ink },
  ghost: { background: colors.white, text: colors.ink },
  danger: { background: colors.white, text: colors.rust },
};

export function Button({
  label,
  note,
  icon,
  variant = 'ink',
  compact = false,
  loading = false,
  disabled = false,
  dimmed = disabled,
  onPress,
  style,
}: {
  label: string;
  /** Second, smaller line — e.g. a price. */
  note?: string | null;
  icon?: IconName;
  variant?: keyof typeof BUTTON_COLORS;
  compact?: boolean;
  loading?: boolean;
  disabled?: boolean;
  dimmed?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { background, text } = BUTTON_COLORS[variant];
  const outlined = variant === 'ghost' || variant === 'danger';
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        compact && styles.buttonCompact,
        !!note && styles.buttonTall,
        { backgroundColor: background },
        outlined && styles.buttonOutlined,
        dimmed && styles.dimmed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={text} />
      ) : (
        <>
          {icon && <Icon name={icon} color={text} />}
          <View>
            <Txt center style={[styles.buttonText, compact && styles.buttonTextCompact, { color: text }]}>
              {label}
            </Txt>
            {note && <Txt center style={[styles.buttonNote, { color: text }]}>{note}</Txt>}
          </View>
        </>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  tinted = false,
}: {
  icon: IconName;
  /** Read out by screen readers. */
  label: string;
  onPress: () => void;
  tinted?: boolean;
}) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={[styles.iconButton, tinted && styles.iconButtonTinted]}
    >
      <Icon name={icon} />
    </Pressable>
  );
}

const CHIP_COLORS = {
  ink: { backgroundColor: colors.inkSoft, color: colors.ink },
  teal: { backgroundColor: colors.tealSoft, color: colors.tealDark },
  sun: { backgroundColor: colors.sunSoft, color: colors.rust },
};
export type ChipTone = keyof typeof CHIP_COLORS;

export function Chip({ label, tone = 'teal' }: { label: string; tone?: ChipTone }) {
  const { backgroundColor, color } = CHIP_COLORS[tone];
  return (
    <View style={[styles.chip, { backgroundColor }]}>
      <Txt style={[styles.chipText, { color }]}>{label}</Txt>
    </View>
  );
}

/** Text input with an optional leading icon and trailing control. */
export function Field({
  icon,
  trailing,
  rtl,
  multiline,
  ...props
}: TextInputProps & { icon?: IconName; trailing?: ReactNode; rtl?: boolean }) {
  const userRTL = useRTL();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, focused && styles.fieldFocused, multiline && styles.fieldMultiline]}>
      {icon && <Icon name={icon} color={colors.muted} />}
      <TextInput
        aria-label={props.placeholder}
        placeholderTextColor={colors.muted}
        multiline={multiline}
        {...props}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, directionStyle(rtl ?? userRTL), multiline && styles.inputMultiline]}
      />
      {trailing}
    </View>
  );
}

/** A selectable pill/row, used for the choices in forms. */
export function Choice({
  label,
  selected,
  onPress,
  disabled,
  style,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      role="radio"
      aria-checked={selected}
      onPress={onPress}
      disabled={disabled}
      style={[styles.choice, selected && styles.choiceSelected, style]}
    >
      <Txt center style={selected && styles.choiceTextSelected}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Cream-grey placeholder block shown in the shape of content still loading. */
export function Skeleton({ height, style }: { height: number; style?: StyleProp<ViewStyle> }) {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);
  return <Animated.View style={[styles.skeleton, { height, opacity }, style]} />;
}

/** Whole-screen loading state: a title and a few cards. */
export function ScreenSkeleton({ top = true }: { top?: boolean }) {
  return (
    <Screen top={top}>
      <Skeleton height={36} style={styles.skeletonTitle} />
      <Skeleton height={92} />
      <Skeleton height={340} />
      <Skeleton height={92} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  screen: { flex: 1, backgroundColor: colors.cream },
  screenContent: { flexGrow: 1 },
  screenPadded: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 24, gap: 16 },
  screenCentered: { justifyContent: 'center' },
  screenTitle: { paddingHorizontal: 4, paddingTop: 8 },
  card: { backgroundColor: colors.white, borderRadius: 24, padding: 18, boxShadow: shadow },
  button: {
    minHeight: 52,
    borderRadius: 999,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonCompact: { minHeight: 48, paddingHorizontal: 16 },
  buttonTall: { paddingVertical: 14, borderRadius: 24 },
  buttonOutlined: { borderWidth: 1.5, borderColor: colors.line },
  buttonText: { fontFamily: fonts.bold, fontSize: 17 },
  buttonTextCompact: { fontSize: 16 },
  buttonNote: { fontSize: 15, lineHeight: 22 },
  dimmed: { opacity: 0.6 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonTinted: { backgroundColor: colors.cream2, borderWidth: 0 },
  chip: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 3 },
  chipText: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 21 },
  field: {
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  fieldFocused: { borderColor: colors.teal },
  fieldMultiline: { alignItems: 'stretch' },
  input: { flex: 1, minWidth: 0, minHeight: 50, fontFamily: fonts.regular, fontSize: 16, color: colors.ink, outlineWidth: 0 },
  inputMultiline: { minHeight: 110, paddingVertical: 12, textAlignVertical: 'top' },
  choice: {
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceSelected: { borderColor: colors.teal, backgroundColor: colors.tealSoft },
  choiceTextSelected: { fontFamily: fonts.bold },
  skeleton: { borderRadius: 24, backgroundColor: '#EFE8DB' },
  skeletonTitle: { width: '60%', borderRadius: 12, marginTop: 8 },
});
