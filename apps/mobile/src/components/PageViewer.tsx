import type { Language } from '@daily-learning/shared';
import { useState } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '../i18n/strings';
import { colors } from '../theme/colors';
import { RemoteImage } from './RemoteImage';
import { IconButton } from './ui';

const ZOOM_STEPS = [1, 1.5, 2, 3];

interface Props {
  /** Image URLs of the booklet's pages; the viewer is open while mounted. */
  pages: string[];
  language: Language;
  onClose: () => void;
}

/** The booklet's pages on the full screen, with zoom. */
export function PageViewer({ pages, language, onClose }: Props) {
  const s = t(language).dailyLesson;
  const { width } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const contentWidth = Math.min(width, 900) * ZOOM_STEPS[step];

  const content = (
    <View style={[styles.pages, { width: contentWidth }]}>
      {pages.map((uri) => (
        <RemoteImage key={uri} uri={uri} />
      ))}
    </View>
  );

  return (
    <Modal visible animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.toolbar}>
          <IconButton icon="close" label={s.closeViewer} onPress={onClose} />
          <View style={styles.zoom}>
            <IconButton icon="zoomOut" label={s.zoomOut} onPress={() => setStep((n) => Math.max(n - 1, 0))} />
            <IconButton
              icon="zoomIn"
              label={s.zoomIn}
              onPress={() => setStep((n) => Math.min(n + 1, ZOOM_STEPS.length - 1))}
            />
          </View>
        </View>
        {Platform.OS === 'web' ? (
          // One element that scrolls both ways, so a page can be dragged diagonally.
          <View style={styles.webScroller}>{content}</View>
        ) : (
          <ScrollView maximumZoomScale={3} contentContainerStyle={styles.nativeContent}>
            <ScrollView horizontal>{content}</ScrollView>
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream2 },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  zoom: { flexDirection: 'row', gap: 10 },
  webScroller: { flex: 1, overflow: 'scroll' },
  nativeContent: { alignItems: 'center' },
  // Auto margins center a page narrower than the screen without cutting off a wider one.
  pages: { marginHorizontal: 'auto', gap: 10 },
});
