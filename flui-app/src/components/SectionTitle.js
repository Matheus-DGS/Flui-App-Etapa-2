import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, minTouchTarget } from "../theme/spacing";

// Título de seção com papel "header" — leitores de tela permitem pular
// de seção em seção (rotor do VoiceOver / navegação por títulos no TalkBack).
export default function SectionTitle({ icon, children, actionLabel, onAction, actionAccessibilityLabel, style }) {
  return (
    <View style={[styles.row, style]}>
      <View style={styles.titleWrap} accessibilityRole="header" accessible>
        {icon && <MaterialCommunityIcons name={icon} size={18} color={colors.primaryDark} style={{ marginRight: 8 }} />}
        <Text style={[typography.h3, { color: colors.textPrimary, flexShrink: 1 }]} allowFontScaling>
          {children}
        </Text>
      </View>
      {actionLabel && (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.6 }]}
          accessibilityRole="button"
          accessibilityLabel={actionAccessibilityLabel || actionLabel}
          hitSlop={4}
        >
          <Text style={[typography.bodyStrong, { color: colors.secondary }]} allowFontScaling>
            {actionLabel}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  titleWrap: { flexDirection: "row", alignItems: "center", flex: 1 },
  action: { minHeight: minTouchTarget, justifyContent: "center", paddingLeft: spacing.md },
});
