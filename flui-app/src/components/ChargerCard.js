import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius } from "../theme/spacing";
import StatusBadge from "./StatusBadge";
import { STATUS, CONNECTOR_TYPES } from "../data/mockData";

export default function ChargerCard({ point, onPress, index = 0 }) {
  const maxPower = Math.max(...point.connectors.map((c) => c.powerKw));
  const connectorLabels = point.connectors
    .map((c) => CONNECTOR_TYPES.find((t) => t.id === c.type)?.label)
    .filter(Boolean)
    .join(" · ");

  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 45).duration(320)}>
      <Pressable
        onPress={() => onPress(point.id)}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        accessibilityRole="button"
        accessibilityLabel={`${point.name}, ${STATUS[point.status]?.label}, a ${point.distanceKm} quilômetros`}
        accessibilityHint="Toque para ver a ficha completa deste ponto de recarga"
      >
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons name="ev-station" size={24} color={colors.primaryDark} />
        </View>

        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <View style={styles.topRow}>
            <Text style={[typography.bodyStrong, { color: colors.textPrimary, flex: 1 }]} numberOfLines={1} allowFontScaling>
              {point.name}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: spacing.sm }]} allowFontScaling>
              {point.distanceKm} km
            </Text>
          </View>

          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]} numberOfLines={1} allowFontScaling>
            {connectorLabels} · até {maxPower} kW
          </Text>

          <View style={styles.bottomRow}>
            <StatusBadge status={point.status} label={STATUS[point.status]?.label} size="sm" />
            <Text style={[typography.caption, { color: colors.textMuted }]} allowFontScaling>
              R$ {point.pricePerKwh.toFixed(2)}/kWh
            </Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPressed: {
    backgroundColor: colors.backgroundAlt,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.sm,
  },
});
