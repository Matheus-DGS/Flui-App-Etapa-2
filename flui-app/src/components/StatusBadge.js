import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { STATUS } from "../data/mockData";

// Indicador de status que NUNCA depende só de cor: sempre combina
// cor + ícone + texto, para atender pessoas com daltonismo ou baixa visão.
// Cores de texto revisadas na Etapa 3 para contraste AA (≥ 4.5:1).
const STATUS_STYLE = {
  [STATUS.available.id]: { bg: colors.primaryLight, fg: colors.primaryDark, icon: "check-circle" },
  [STATUS.busy.id]: { bg: colors.busyLight, fg: colors.busyText, icon: "clock-alert-outline" },
  [STATUS.maintenance.id]: { bg: colors.maintenanceLight, fg: colors.maintenanceText, icon: "wrench-outline" },
};

export default function StatusBadge({ status, label, size = "md" }) {
  const style = STATUS_STYLE[status] || STATUS_STYLE[STATUS.maintenance.id];
  const text = label || STATUS[status]?.label;
  const isSmall = size === "sm";

  return (
    <View
      style={[styles.badge, { backgroundColor: style.bg }, isSmall && styles.badgeSm]}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Status: ${text}`}
    >
      <MaterialCommunityIcons name={style.icon} size={isSmall ? 12 : 14} color={style.fg} />
      <Text
        style={[typography.label, { color: style.fg, marginLeft: 4 }, isSmall && { fontSize: 11 }]}
        allowFontScaling
      >
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  badgeSm: { paddingVertical: 3, paddingHorizontal: 6 },
});
