import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppAlertHost } from '../src/components/AppAlertHost';
import { BottomNav } from '../src/components/BottomNav';
import { DomainMovedNotice } from '../src/components/DomainMovedNotice';
import { Icon } from '../src/components/Icon';
import { InstallPrompt } from '../src/components/InstallPrompt';
import { AuthProvider, useAuth } from '../src/hooks/useAuth';
import { t } from '../src/i18n/strings';
import { colors } from '../src/theme/colors';
import { fontAssets } from '../src/theme/fonts';
import { syncAppDirection } from '../src/utils/appDirection';
import { getDeviceLanguage, isDeviceRTL, isRTL } from '../src/utils/rtl';

/**
 * Keeps React Native's native layout direction in sync with the user's
 * language. Before login it falls back to the device's own locale, since no
 * profile exists yet.
 */
function DirectionSync({ children }: { children: ReactNode }) {
  const { profile, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    const shouldBeRTL = profile ? isRTL(profile.language) : isDeviceRTL();
    syncAppDirection(shouldBeRTL);
  }, [loading, profile?.language]);

  return <>{children}</>;
}

/**
 * Our own back arrow in the stack header: react-navigation's rendered
 * invisible on web, whatever tint color it was given.
 */
function BackButton() {
  const { profile } = useAuth();
  const language = profile?.language ?? getDeviceLanguage();
  return (
    <Pressable
      role="button"
      aria-label={t(language).nav.back}
      onPress={() => router.back()}
      style={styles.backButton}
    >
      <Icon name={isRTL(language) ? 'right' : 'left'} />
    </Pressable>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts(fontAssets);
  // The web shows fallback fonts meanwhile; native can't use a font before it's loaded.
  if (Platform.OS !== 'web' && !fontsLoaded && !fontsError) return null;

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <DirectionSync>
          {/* On web, every screen was built full-bleed with no width cap —
              fine on a phone, but on a wide desktop browser the content
              just hugs one side with a huge empty gap on the other. This
              frame caps the app at phone width and centers it, same
              pattern most mobile-first web apps use for desktop. Native
              is untouched (maxWidth: undefined there, so it's a no-op). */}
          <View style={styles.outer}>
            <View style={styles.frame}>
              {/* Every screen used to hide the header entirely and build its
                  own top row from scratch — fine on Android (the hardware/
                  gesture back button always works), but left iOS and web
                  users with no way back off a screen like calendar,
                  notification settings, or "about" except closing the app.
                  A shared native header gives every pushed screen a back
                  arrow for free (React Navigation only shows one when
                  there's actually a previous screen to return to, and
                  already flips its side/direction under RTL — see
                  syncAppDirection above). Title text is deliberately empty:
                  screens already show their own heading inline below it. */}
              <Stack
                screenOptions={{
                  headerShown: true,
                  headerTitle: '',
                  headerBackTitle: '',
                  headerBackButtonDisplayMode: 'minimal',
                  headerStyle: { backgroundColor: colors.cream },
                  headerShadowVisible: false,
                  headerLeft: ({ canGoBack }) => (canGoBack ? <BackButton /> : null),
                  contentStyle: { backgroundColor: colors.cream },
                }}
              >
                {/* These are the app's entry/gate screens — reached via
                    router.replace (not pushed), so there's never actually a
                    previous screen to go back to, but without this they'd
                    still show an empty, pointless header bar above their
                    own centered content. The bottom nav's four screens are
                    also without a header: the nav itself is the way out. */}
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="login" options={{ headerShown: false }} />
                <Stack.Screen name="register" options={{ headerShown: false }} />
                <Stack.Screen name="paywall" options={{ headerShown: false }} />
                <Stack.Screen name="blocked" options={{ headerShown: false }} />
                <Stack.Screen name="calendar" options={{ headerShown: false }} />
                <Stack.Screen name="dedications/today" options={{ headerShown: false }} />
                <Stack.Screen name="account" options={{ headerShown: false }} />
              </Stack>
              <BottomNav />
            </View>
          </View>
          {/* Mounted once here so notify()/confirmAsync() (src/utils/alerts.ts)
              work from any screen or service, on-brand instead of the
              browser's/OS's own generic alert chrome. */}
          <AppAlertHost />
          {/* Web only: "add to home screen" sheet, once logged in. */}
          <InstallPrompt />
          {/* Web only: full-screen "we moved" notice on the old domain. */}
          <DomainMovedNotice />
        </DirectionSync>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? colors.cream2 : colors.cream,
    alignItems: 'center',
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 480 : undefined,
    backgroundColor: colors.cream,
    boxShadow: Platform.OS === 'web' ? '0px 0px 40px rgba(19, 33, 71, 0.10)' : undefined,
  },
  backButton: {
    width: 44,
    height: 44,
    marginHorizontal: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
