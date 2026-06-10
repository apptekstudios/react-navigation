import * as React from 'react';
import {
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SafeAreaView } from 'react-native-screens/experimental';

// Tolerance for sub-pixel rounding differences in layout measurements
const TOLERANCE = 1;

/**
 * `react-native-screens` doesn't expose the tab bar frame,
 * So we measure the bottom inset applied inside the native tab screen:
 *
 * - The outer view fills the screen, the `SafeAreaView` from
 *   `react-native-screens` applies the screen's bottom inset
 *   as native padding, so `outer - inner = inset`.
 * - On iOS, the inset is the full safe area bottom, which includes
 *   the tab bar only when it's at the bottom, and tracks minimize
 *   behavior & placement changes via `safeAreaInsetsDidChange`.
 * - On Android, `insetType="interface"` resolves to the height of
 *   the bottom navigation view (0 when hidden), the prop is ignored on iOS.
 */
export function NativeTabBarHeightMeasurer({
  onHeightChange,
}: {
  onHeightChange: (height: number) => void;
}) {
  // Comes from the root safe area provider above the tab navigator,
  // So it's the window inset, unaffected by the native tab bar
  const windowBottomInset = useSafeAreaInsets().bottom;

  const outerHeightRef = React.useRef<number | null>(null);
  const innerHeightRef = React.useRef<number | null>(null);

  const measure = React.useCallback(
    (windowBottomInset: number) => {
      const outerHeight = outerHeightRef.current;
      const innerHeight = innerHeightRef.current;

      if (outerHeight == null || innerHeight == null) {
        return;
      }

      onHeightChange(
        getNativeTabBarHeight({
          bottomInset: Math.max(0, outerHeight - innerHeight),
          windowBottomInset,
        })
      );
    },
    [onHeightChange]
  );

  const onOuterLayout = (e: LayoutChangeEvent) => {
    outerHeightRef.current = e.nativeEvent.layout.height;
    measure(windowBottomInset);
  };

  const onInnerLayout = (e: LayoutChangeEvent) => {
    innerHeightRef.current = e.nativeEvent.layout.height;
    measure(windowBottomInset);
  };

  React.useEffect(() => {
    // Re-evaluate when the window inset changes (e.g. on rotation)
    measure(windowBottomInset);
  }, [measure, windowBottomInset]);

  return (
    <View
      collapsable={false}
      pointerEvents="none"
      style={styles.container}
      onLayout={onOuterLayout}
    >
      <SafeAreaView
        edges={{ bottom: true }}
        insetType="interface"
        style={styles.fill}
      >
        <View style={styles.fill} onLayout={onInnerLayout} />
      </SafeAreaView>
    </View>
  );
}

// Exported separately so the logic can be unit tested
export function getNativeTabBarHeight({
  bottomInset,
  windowBottomInset,
}: {
  bottomInset: number;
  windowBottomInset: number;
}) {
  if (Platform.OS === 'ios') {
    // The inset includes the home indicator even without a bottom tab bar,
    // e.g. for iPad top placement or sidebar - so treat that as no tab bar
    return bottomInset > windowBottomInset + TOLERANCE ? bottomInset : 0;
  }

  return bottomInset;
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0,
  },
  fill: {
    flex: 1,
  },
});
