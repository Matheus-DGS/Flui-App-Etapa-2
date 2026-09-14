import React, { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming, interpolateColor } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import { duration } from "../theme/motion";
import haptics from "../utils/haptics";
import { useReduceMotion } from "../utils/accessibility";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Chip de filtro com transição de cor animada. O estado "selecionado"
// também é comunicado por um ícone de check (não só pela cor) e por
// accessibilityState, para leitores de tela.
export default function FilterChip({ label, icon, selected, onToggle, accessibilityHint, variant = "light", style }) {
  const progress = useSharedValue(selected ? 1 : 0);
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    progress.value = reduceMotion ? (selected ? 1 : 0) : withTiming(selected ? 1 : 0, { duration: duration.quick });
  }, [selected, reduceMotion]);

  const containerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [colors.surface, colors.primaryDark]),
    borderColor: interpolateColor(progress.value, [0, 1], [colors.borderStrong, colors.primaryDark]),
  }));

  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(progress.value, [0, 1], [colors.textPrimary, colors.white]),
  }));

  const handlePress = () => {
    haptics.selection();
    onToggle();
  };

  const iconName = selected ? "check" : icon;

  return (
    <AnimatedPressable
      onPress={handlePress}
      style={[styles.chip, variant === "floating" && styles.floating, containerStyle, style]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      accessibilityHint={
        accessibilityHint || (selected ? "Toque para remover este filtro" : "Toque para aplicar este filtro")
      }
      hitSlop={4}
    >
      {iconName && (
        <MaterialCommunityIcons
          name={iconName}
          size={16}
          color={selected ? colors.white : colors.primaryDark}
          style={{ marginRight: 6 }}
        />
      )}
      <Animated.Text style={[typography.bodyStrong, textStyle]} allowFontScaling>
        {label}
      </Animated.Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: minTouchTarget - 4,
    flexDirection: "row",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  floating: {
    marginBottom: 0,
    shadowColor: "#0B211E",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});
