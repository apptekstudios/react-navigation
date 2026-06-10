import * as React from 'react';

import { BottomTabBarHeightContext } from './BottomTabBarHeightContext';

/**
 * Returns the height of the bottom tab bar.
 *
 * Returns `0` when the tab bar is hidden or not at the bottom,
 * e.g. with top placement or sidebar on iPad.
 *
 * With the native implementation, the height is measured natively,
 * so it's `0` on the first render and updates after the first layout.
 * It also tracks dynamic changes such as the minimize behavior
 * of the tab bar on iOS 26+.
 */
export function useBottomTabBarHeight() {
  const height = React.use(BottomTabBarHeightContext);

  if (height === undefined) {
    throw new Error(
      "Couldn't find the bottom tab bar height. Are you inside a screen in Bottom Tab Navigator?"
    );
  }

  return height;
}
