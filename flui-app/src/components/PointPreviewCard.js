import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import StatusBadge from "./StatusBadge";
import PrimaryButton from "./PrimaryButton";
import { STATUS } from "../data/mockData";

export default function PointPreviewCard({ point, onClose, onViewDetails }) {
  if (!point) return null;

  const maxPower = Math.max(...point.connectors.map((c) => c.powerKw));
  const availableCount = point.connectors.reduce((sum, c) => sum + c.available, 0);
  const totalCount = point.connectors.reduce((sum, c) => sum + c.total, 0);

  return (
    <Animated.View
      entering={SlideInDown.springify().damping(18).mass(0.9)}
      exiting={SlideOutDown.duration(180)}
      style={styles.card}
    >
      <View style={styles.handle} />

      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[typography.h3, { color: colors.textPrimary }]} numberOfLines={1} allowFontScaling>
            {point.name}
          </Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: 2 }]} numberOfLines={1} allowFontScaling>
            {point.address}
          </Text>
        </View>

        <Pressable
          onPress={onClose}
          hitSlop={10}
          style={styles.closeBtn}
          accessibilityRole="button"
          accessibilityLabel="Fechar prévia do ponto"
        >
          <MaterialCommunityIcons name="close" size={20} color={colors.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.metaRow}>
        <StatusBadge status={point.status} label={STATUS[point.status]?.label} size="sm" />
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="lightning-bolt-outline" size={14} color={colors.textSecondary} />
          <Text style={[typography.caption, styles.metaText]} allowFontScaling>
            até {maxPower} kW
          </Text>
        </View>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="ev-station" size={14} color={colors.textSecondary} />
          <Text style={[typography.caption, styles.metaText]} allowFontScaling>
            {availableCount}/{totalCount} livres
          </Text>
        </View>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="map-marker-distance" size={14} color={colors.textSecondary} />
          <Text style={[typography.caption, styles.metaText]} allowFontScaling>
            {point.distanceKm} km
          </Text>
        </View>
      </View>

      <PrimaryButton
        label="Ver detalhes completos"
        onPress={() => onViewDetails(point.id)}
        style={{ marginTop: spacing.md }}
        accessibilityHint="Abre a ficha completa deste ponto de recarga"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    shadowColor: colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: "center",
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  closeBtn: {
    width: minTouchTarget - 12,
    height: minTouchTarget - 12,
    alignItems: "center",
    justifyContent: "center",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: spacing.md,
  },
  metaText: {
    color: colors.textSecondary,
    marginLeft: 4,
  },
});
