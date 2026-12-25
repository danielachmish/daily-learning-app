import { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';
import { registerDialogHandler, type DialogRequest } from '../utils/alerts';
import { Button, Txt } from './ui';

interface PendingDialog extends DialogRequest {
  resolve: (value: boolean) => void;
}

/**
 * Renders notify()/confirmAsync() calls (see src/utils/alerts.ts) as a
 * dialog styled to match the app instead of the browser's or the OS's own
 * generic alert chrome. Mount exactly once, at the app root (app/_layout.tsx).
 */
export function AppAlertHost() {
  const [dialog, setDialog] = useState<PendingDialog | null>(null);

  useEffect(() => {
    registerDialogHandler((request) => new Promise<boolean>((resolve) => setDialog({ ...request, resolve })));
    return () => registerDialogHandler(null);
  }, []);

  function respond(result: boolean) {
    dialog?.resolve(result);
    setDialog(null);
  }

  return (
    <Modal transparent visible={dialog !== null} animationType="fade" onRequestClose={() => respond(false)}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Txt variant="heading" center>
            {dialog?.title}
          </Txt>
          {dialog?.message && (
            <Txt variant="muted" center>
              {dialog.message}
            </Txt>
          )}
          <View style={styles.buttonRow}>
            {dialog?.cancelLabel && (
              <Button
                compact
                variant="ghost"
                style={styles.button}
                label={dialog.cancelLabel}
                onPress={() => respond(false)}
              />
            )}
            <Button
              compact
              variant={dialog?.destructive ? 'danger' : 'ink'}
              style={styles.button}
              label={dialog?.confirmLabel ?? ''}
              onPress={() => respond(true)}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.backdrop,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 20,
    gap: 8,
  },
  // Plain 'row' — the app's global RTL sync already mirrors it.
  buttonRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  button: { flex: 1 },
});
