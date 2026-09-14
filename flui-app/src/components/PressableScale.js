import React, { useState } from "react";
import { Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming, withSpring } from "react-native-reanimated";
import { duration, spring } from "../theme/motion";
import { useReduceMotion } from "../utils/accessibility";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Pressable com micro-interação de escala: afunda levemente ao tocar e
// volta com mola. É o feedback de toque padrão de cards e botões do app.
// Aceita `style` como objeto ou como função ({ pressed }) => estilo — o
// componente animado não resolve funções, então o estado é mantido aqui.
export default function PressableScale({ scaleTo = 0.97, style, onPressIn, onPressOut, children, ...rest }) {
  const scale = useSharedValue(1);
  const reduceMotion = useReduceMotion();
  const [pressed, setPressed] = useState(false);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const resolvedStyle = typeof style === "function" ? style({ pressed }) : style;

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e) => {
        setPressed(true);
        if (!reduceMotion) scale.value = withTiming(scaleTo, { duration: duration.micro });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        if (!reduceMotion) scale.value = withSpring(1, spring.snappy);
        onPressOut?.(e);
      }}
      style={[resolvedStyle, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
