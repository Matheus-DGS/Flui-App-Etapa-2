import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing } from "../theme/spacing";

export default function SectionTitle({ icon, children }) {
  return (
    <View style={styles.row} accessibilityRole="header">
      {icon && <MaterialCommunityIcons name={icon} size={18} color={colors.primaryDark} style={{ marginRight: 8 }} />}
      <Text style={[typography.h3, { color: colors.textPrimary }]} allowFontScaling>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
});
