import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
} from "react-native-reanimated";
import { colors } from "../theme/colors";
import { radius } from "../theme/spacing";
import { useReduceMotion } from "../utils/accessibility";

// Bloco individual de skeleton, com "respiração" de opacidade em loop.
// Quando o sistema pede para reduzir movimento, o pulso é desligado e
// fica só o bloco estático — o loading continua comunicado pela cor neutra.
function SkeletonBlock({ width = "100%", height = 16, style }) {
  const reduceMotion = useReduceMotion();
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    if (reduceMotion) return;
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 650 }),
        withTiming(0.5, { duration: 650 })
      ),
      -1,
      true
    );
  }, [reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 0.7 : opacity.value,
  }));

  return (
    <Animated.View
      style={[{ width, height, borderRadius: radius.sm, backgroundColor: colors.border }, animatedStyle, style]}
      accessible={false}
      importantForAccessibility="no"
    />
  );
}

export function PointDetailSkeleton() {
  return (
    <View style={styles.container} accessibilityLabel="Carregando informações do ponto de recarga" accessible>
      <SkeletonBlock height={22} width="70%" style={{ marginBottom: 10 }} />
      <SkeletonBlock height={14} width="45%" style={{ marginBottom: 24 }} />
      <SkeletonBlock height={90} width="100%" style={{ marginBottom: 16 }} />
      <SkeletonBlock height={16} width="40%" style={{ marginBottom: 12 }} />
      <SkeletonBlock height={60} width="100%" style={{ marginBottom: 16 }} />
      <SkeletonBlock height={16} width="55%" style={{ marginBottom: 12 }} />
      <SkeletonBlock height={44} width="100%" />
    </View>
  );
}

export function CardSkeleton() {
  return (
    <View style={styles.card}>
      <SkeletonBlock height={16} width="60%" style={{ marginBottom: 8 }} />
      <SkeletonBlock height={12} width="80%" style={{ marginBottom: 8 }} />
      <SkeletonBlock height={12} width="40%" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

export default SkeletonBlock;
