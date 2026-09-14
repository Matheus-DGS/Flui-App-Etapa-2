import React, { useCallback } from "react";
import { StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming, Easing } from "react-native-reanimated";
import { colors } from "../theme/colors";
import { useReduceMotion } from "../utils/accessibility";

// Transição entre abas: a tela que ganha foco surge com fade + leve subida.
// (As telas empilhadas — ficha, busca, avaliação — usam as transições
// nativas do stack: slide lateral e modal de baixo para cima.)
export default function TabScreenTransition({ children, style }) {
  const reduceMotion = useReduceMotion();
  const progress = useSharedValue(1);

  useFocusEffect(
    useCallback(() => {
      if (reduceMotion) return;
      progress.value = 0;
      progress.value = withTiming(1, { duration: 260, easing: Easing.bezier(0.2, 0, 0, 1) });
    }, [reduceMotion]),
  );

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 0.4 + progress.value * 0.6,
    transform: [{ translateY: (1 - progress.value) * 10 }],
  }));

  return <Animated.View style={[styles.container, animatedStyle, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});
