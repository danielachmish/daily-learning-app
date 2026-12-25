import type { Language } from '@daily-learning/shared';
import { useEffect, useState } from 'react';
import { Share } from 'react-native';

import { t } from '../i18n/strings';
import { fetchShareMessageTemplate } from '../services/appSettings';

const APP_SHARE_LINK = 'https://app.limudyomi.co.il';

/** Opens the device's share sheet with the "invite a friend" text. */
export function useShareApp(language: Language): () => Promise<void> {
  // Fetched ahead of time, not when sharing: on web, navigator.share
  // only works straight from the tap, and an await before it loses that.
  const [template, setTemplate] = useState<string | null>(null);
  useEffect(() => {
    fetchShareMessageTemplate().then(setTemplate);
  }, []);

  return async () => {
    // The admin-edited text is Hebrew, so English users keep the built-in one.
    const message =
      template && language === 'he'
        ? template.split('{לינק}').join(APP_SHARE_LINK)
        : t(language).dailyLesson.shareMessage(APP_SHARE_LINK);
    await Share.share({ message });
  };
}
