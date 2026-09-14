import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing } from "../theme/spacing";
import { useMotion } from "../utils/accessibility";
import PrimaryButton from "./PrimaryButton";

// Estado vazio que orienta o próximo passo, em vez de uma tela em branco.
// O ícone "flutua" suavemente (desligado quando o movimento está reduzido).
export default function EmptyState({ icon, title, description, actionLabel, onAction, actionIcon, style }) {
  const { reduceMotion, anim } = useMotion();
  const float = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      float.value = 0;
      return;
    }
    float.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [reduceMotion]);

  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));

  return (
    <Animated.View entering={anim(FadeInDown.duration(360))} style={[styles.container, style]}>
      <Animated.View style={[styles.iconCircle, floatStyle]} importantForAccessibility="no">
        <MaterialCommunityIcons name={icon} size={40} color={colors.primaryDark} />
      </Animated.View>
      <Text style={[typography.h3, styles.title]} accessibilityRole="header" allowFontScaling>
        {title}
      </Text>
      {!!description && (
        <Text style={[typography.body, styles.description]} allowFontScaling>
          {description}
        </Text>
      )}
      {actionLabel && (
        <PrimaryButton
          label={actionLabel}
          onPress={onAction}
          variant="outline"
          icon={actionIcon ? (c) => <MaterialCommunityIcons name={actionIcon} size={18} color={c} /> : undefined}
          style={{ marginTop: spacing.lg }}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", paddingHorizontal: spacing.xxl, paddingVertical: spacing.xxxl },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { color: colors.textPrimary, marginTop: spacing.lg, textAlign: "center" },
  description: { color: colors.textSecondary, textAlign: "center", marginTop: spacing.xs, maxWidth: 360 },
});
