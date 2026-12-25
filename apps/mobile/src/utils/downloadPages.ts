import { Linking } from 'react-native';

/** Native: hands each page to the system browser, which can save it. */
export async function downloadPages(urls: string[], _baseName: string): Promise<void> {
  for (const url of urls) await Linking.openURL(url);
}
