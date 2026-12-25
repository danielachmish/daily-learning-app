import { Heebo_400Regular } from '@expo-google-fonts/heebo/400Regular';
import { Heebo_500Medium } from '@expo-google-fonts/heebo/500Medium';
import { Heebo_700Bold } from '@expo-google-fonts/heebo/700Bold';
import { Rubik_700Bold } from '@expo-google-fonts/rubik/700Bold';
import { Rubik_800ExtraBold } from '@expo-google-fonts/rubik/800ExtraBold';
import { Platform } from 'react-native';

/** Passed to useFonts() once, in app/_layout.tsx. */
export const fontAssets = {
  Heebo_400Regular,
  Heebo_500Medium,
  Heebo_700Bold,
  Rubik_700Bold,
  Rubik_800ExtraBold,
};

// Each weight is its own family, so styles pick a font from here instead of
// setting fontWeight. The web fallbacks keep text sans-serif while loading.
const family = (name: keyof typeof fontAssets) =>
  Platform.OS === 'web' ? `${name}, system-ui, sans-serif` : name;

export const fonts = {
  regular: family('Heebo_400Regular'),
  medium: family('Heebo_500Medium'),
  bold: family('Heebo_700Bold'),
  heading: family('Rubik_700Bold'),
  title: family('Rubik_800ExtraBold'),
};
