import { afterEach, expect, jest, test } from '@jest/globals';
import { NavigationContainer } from '@react-navigation/native';
import { render, screen } from '@testing-library/react-native';
import { Animated, Platform, Text } from 'react-native';

import { createBottomTabNavigator, useAnimatedBottomTabBarHeight } from '..';
import { getNativeTabBarHeight } from '../views/NativeTabBarHeightMeasurer';

type BottomTabParamList = {
  A: undefined;
};

jest.useFakeTimers();

afterEach(() => {
  jest.restoreAllMocks();
});

test('getNativeTabBarHeight returns the bottom inset when tab bar is at the bottom on iOS', () => {
  jest.replaceProperty(Platform, 'OS', 'ios');

  expect(
    getNativeTabBarHeight({ bottomInset: 83, windowBottomInset: 34 })
  ).toBe(83);

  expect(getNativeTabBarHeight({ bottomInset: 49, windowBottomInset: 0 })).toBe(
    49
  );
});

test('getNativeTabBarHeight returns 0 when tab bar is not at the bottom on iOS', () => {
  jest.replaceProperty(Platform, 'OS', 'ios');

  // Top placement or sidebar on iPad: inset is only the home indicator
  expect(
    getNativeTabBarHeight({ bottomInset: 34, windowBottomInset: 34 })
  ).toBe(0);

  // Sub-pixel rounding differences are within the tolerance
  expect(
    getNativeTabBarHeight({ bottomInset: 34.5, windowBottomInset: 34 })
  ).toBe(0);

  expect(getNativeTabBarHeight({ bottomInset: 0, windowBottomInset: 0 })).toBe(
    0
  );
});

test('getNativeTabBarHeight returns the interface inset as-is on Android', () => {
  jest.replaceProperty(Platform, 'OS', 'android');

  expect(
    getNativeTabBarHeight({ bottomInset: 80, windowBottomInset: 24 })
  ).toBe(80);

  expect(getNativeTabBarHeight({ bottomInset: 0, windowBottomInset: 24 })).toBe(
    0
  );
});

test('useAnimatedBottomTabBarHeight returns an animated value inside a tab navigator', async () => {
  let animatedValue;

  const Test = () => {
    animatedValue = useAnimatedBottomTabBarHeight();

    return <Text>Screen A</Text>;
  };

  const Tab = createBottomTabNavigator<BottomTabParamList>();

  await render(
    <NavigationContainer>
      <Tab.Navigator implementation="custom">
        <Tab.Screen name="A" component={Test} />
      </Tab.Navigator>
    </NavigationContainer>
  );

  expect(screen.getByText('Screen A')).not.toBeNull();
  expect(animatedValue).toBeInstanceOf(Animated.Value);
});

test('useAnimatedBottomTabBarHeight throws when not inside a tab navigator', async () => {
  const Test = () => {
    useAnimatedBottomTabBarHeight();

    return null;
  };

  await expect(render(<Test />)).rejects.toThrow(
    "Couldn't find the bottom tab bar height. Are you inside a screen in a bottom tab navigator?"
  );
});
