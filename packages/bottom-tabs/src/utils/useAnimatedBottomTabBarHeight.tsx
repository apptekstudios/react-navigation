import * as React from 'react';
import type { Animated } from 'react-native';

export const AnimatedBottomTabBarHeightContext = React.createContext<
  Animated.AnimatedInterpolation<number> | undefined
>(undefined);

/**
 * Returns an `Animated` value for the height of the bottom tab bar.
 *
 * The value matches `useBottomTabBarHeight`: the full height of the
 * tab bar when it's at the bottom, and `0` when the tab bar is hidden
 * or not at the bottom (e.g. top placement or sidebar on iPad).
 *
 * The value is updated whenever the natively measured height changes,
 * e.g. due to the minimize behavior of the tab bar on iOS 26+.
 */
export function useAnimatedBottomTabBarHeight() {
  const animatedValue = React.use(AnimatedBottomTabBarHeightContext);

  if (animatedValue === undefined) {
    throw new Error(
      "Couldn't find the bottom tab bar height. Are you inside a screen in a bottom tab navigator?"
    );
  }

  return animatedValue;
}
