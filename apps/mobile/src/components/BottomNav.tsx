import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../hooks/useAuth';
import { t } from '../i18n/strings';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { requestToday } from '../utils/todayRequest';
import { Icon, type IconName } from './Icon';
import { Txt } from './ui';

type Tab = 'today' | 'calendar' | 'dedications' | 'account';

const TABS: { tab: Tab; icon: IconName; href: '/' | '/calendar' | '/dedications/today' | '/account' }[] = [
  { tab: 'today', icon: 'book', href: '/' },
  { tab: 'calendar', icon: 'calendar', href: '/calendar' },
  { tab: 'dedications', icon: 'heart', href: '/dedications/today' },
  { tab: 'account', icon: 'user', href: '/account' },
];

/** Before login, or where leaving isn't possible / would interrupt paying. */
const HIDDEN_ON_PATHS = ['/login', '/register', '/blocked', '/paywall', '/payment'];

function activeTab(pathname: string): Tab {
  if (pathname === '/') return 'today';
  if (pathname.startsWith('/calendar')) return 'calendar';
  if (pathname.startsWith('/dedications')) return 'dedications';
  return 'account';
}

/** The fixed bottom menu, on every screen once logged in. */
export function BottomNav() {
  const { session, profile } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  if (!session || !profile || !profile.track_confirmed || HIDDEN_ON_PATHS.includes(pathname)) return null;

  const labels = t(profile.language).nav;
  const active = activeTab(pathname);

  function open(href: (typeof TABS)[number]['href']) {
    if (href === '/') {
      requestToday();
      if (pathname === '/') router.setParams({ date: undefined });
      else router.dismissTo('/');
      return;
    }
    if (pathname === href) return;
    // Tabs sit one level above the lesson screen instead of piling up on
    // each other, so "back" from any of them leads to the lesson.
    if (pathname === '/') router.push(href);
    else router.replace(href);
  }

  return (
    <View role="navigation" style={[styles.nav, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      {TABS.map(({ tab, icon, href }) => {
        const on = tab === active;
        return (
          <Pressable
            key={tab}
            role="link"
            aria-label={labels[tab]}
            aria-current={on ? 'page' : undefined}
            style={styles.item}
            onPress={() => open(href)}
          >
            <View style={[styles.pill, on && styles.pillOn]}>
              <Icon name={icon} color={on ? colors.tealDark : colors.muted} />
            </View>
            <Txt center style={[styles.label, on && styles.labelOn]}>
              {labels[tab]}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  item: { alignItems: 'center', gap: 3, minWidth: 64 },
  pill: { width: 52, height: 32, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  pillOn: { backgroundColor: colors.tealSoft },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 19, color: colors.muted },
  labelOn: { fontFamily: fonts.bold, color: colors.ink },
});
