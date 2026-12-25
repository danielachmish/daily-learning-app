import { Linking, Pressable, StyleSheet } from 'react-native';

import { Icon } from '../src/components/Icon';
import { Card, Screen, ScreenTitle, Txt } from '../src/components/ui';
import { useAuth } from '../src/hooks/useAuth';
import { ACCESSIBILITY_STATEMENT_URL, PRIVACY_POLICY_URL, TERMS_URL } from '../src/constants/legalUrls';
import { t } from '../src/i18n/strings';
import { colors } from '../src/theme/colors';
import { fonts } from '../src/theme/fonts';
import { isRTL } from '../src/utils/rtl';

/**
 * The only place besides the (one-time) registration screen where these
 * legal documents are reachable — without this, a user who's already
 * signed up would have no way back to them. Also required in practice:
 * Israeli accessibility regulations expect the accessibility statement to
 * stay reachable from within the service itself, not just at sign-up.
 *
 * No manual back link here — the shared native header (app/_layout.tsx)
 * already puts one above every pushed screen.
 */
export default function AboutScreen() {
  const { profile } = useAuth();
  const language = profile?.language ?? 'he';
  const rtl = isRTL(language);
  const s = t(language);

  const links = [
    { label: s.about.privacyPolicy, url: PRIVACY_POLICY_URL },
    { label: s.about.termsOfUse, url: TERMS_URL },
    { label: s.about.accessibilityStatement, url: ACCESSIBILITY_STATEMENT_URL },
  ];

  return (
    <Screen top={false}>
      <ScreenTitle title={s.about.title} />

      <Card style={styles.menu}>
        {links.map(({ label, url }, index) => (
          <Pressable
            key={url}
            role="link"
            style={[styles.row, index > 0 && styles.rowBorder]}
            onPress={() => Linking.openURL(url)}
          >
            <Txt style={styles.rowText}>{label}</Txt>
            <Icon name={rtl ? 'left' : 'right'} color={colors.muted} />
          </Pressable>
        ))}
      </Card>

      <Pressable style={styles.credit} onPress={() => Linking.openURL('https://danielachmish.com')}>
        <Txt variant="small" center style={styles.creditText}>
          {s.about.credit}
        </Txt>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  menu: { padding: 0 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 57, paddingHorizontal: 18 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.line },
  rowText: { flex: 1, fontFamily: fonts.medium },
  credit: { minHeight: 44, justifyContent: 'center', marginTop: 'auto' },
  creditText: { textDecorationLine: 'underline' },
});
