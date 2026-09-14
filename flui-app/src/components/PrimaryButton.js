import React from "react";
import { Text, StyleSheet, ActivityIndicator } from "react-native";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import haptics from "../utils/haptics";
import PressableScale from "./PressableScale";

const VARIANTS = {
  primary: { container: { backgroundColor: colors.primaryDark }, text: colors.white },
  outline: {
    container: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.primaryDark },
    text: colors.primaryDark,
  },
  ghost: { container: { backgroundColor: "transparent" }, text: colors.textPrimary },
  ghostOnDark: { container: { backgroundColor: "transparent" }, text: colors.textOnDark },
  soft: { container: { backgroundColor: colors.primaryLight }, text: colors.primaryDark },
  dark: { container: { backgroundColor: colors.surfaceDark }, text: colors.textOnDark },
  danger: { container: { backgroundColor: colors.dangerLight }, text: colors.danger },
};

export default function PrimaryButton({
  label,
  onPress,
  variant = "primary", // "primary" | "outline" | "ghost" | "soft" | "dark" | "danger"
  icon,
  loading = false,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  size = "md",
  style,
}) {
  const v = VARIANTS[variant] || VARIANTS.primary;

  const handlePress = () => {
    if (disabled || loading) return;
    haptics.light();
    onPress?.();
  };

  const renderIcon = typeof icon === "function" ? icon(v.text) : icon;

  return (
    <PressableScale
      onPress={handlePress}
      disabled={disabled || loading}
      style={[styles.base, size === "lg" && styles.lg, v.container, disabled && styles.disabled, style]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={v.text} />
      ) : (
        <>
          {renderIcon}
          {!!label && (
            <Text
              style={[
                typography.bodyStrong,
                { color: v.text, marginLeft: renderIcon ? 8 : 0, textAlign: "center", flexShrink: 1 },
              ]}
              allowFontScaling
            >
              {label}
            </Text>
          )}
        </>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  lg: { minHeight: 52 },
  disabled: { opacity: 0.45 },
});
