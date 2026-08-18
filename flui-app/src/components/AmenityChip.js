import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius } from "../theme/spacing";
import { AMENITIES } from "../data/mockData";

export default function AmenityChip({ id }) {
  const amenity = AMENITIES.find((a) => a.id === id);
  if (!amenity) return null;

  return (
    <View
      style={styles.chip}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Comodidade: ${amenity.label}`}
    >
      <MaterialCommunityIcons name={amenity.icon} size={16} color={colors.primaryDark} />
      <Text style={[typography.label, styles.text]} allowFontScaling>
        {amenity.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.backgroundAlt,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  text: {
    color: colors.textPrimary,
    marginLeft: 6,
  },
});
