import React, { ReactNode } from 'react';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';

type Props = {
  children: ReactNode;
  delay?: number;
  from?: 'down' | 'right';
};

export function FadeInView({ children, delay = 0, from = 'down' }: Props) {
  const entering = from === 'right' ? FadeInRight.delay(delay) : FadeInDown.delay(delay);
  return <Animated.View entering={entering.duration(420)}>{children}</Animated.View>;
}
