import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius } from "../theme/spacing";
import { VEHICLES, CONNECTOR_TYPES } from "../data/mockData";
import haptics from "../utils/haptics";
import PressableScale from "./PressableScale";

// Lista de modelos para o perfil "Meu carro". Grade de 2 colunas em telas
// largas; seleção por rádio (role "radio" + estado "checked").
export default function VehicleSelector({ selectedId, onSelect, columns = 1 }) {
  return (
    <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Modelo do seu carro elétrico">
      {VEHICLES.map((v) => {
        const selected = v.id === selectedId;
        const connectors = v.connectors
          .map((id) => CONNECTOR_TYPES.find((c) => c.id === id)?.short)
          .filter(Boolean)
          .join(" · ");
        return (
          <PressableScale
            key={v.id}
            onPress={() => {
              haptics.selection();
              onSelect(selected ? null : v.id);
            }}
            style={[styles.item, columns > 1 && styles.itemHalf, selected && styles.itemSelected]}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={`${v.brand} ${v.model}. Conectores ${connectors}. Até ${v.maxDcKw} quilowatts em carga rápida.`}
            accessibilityHint={selected ? "Toque para remover o carro do perfil" : "Toque para selecionar este carro"}
          >
            <View style={[styles.icon, selected && { backgroundColor: colors.primaryDark }]}>
              <MaterialCommunityIcons
                name="car-electric"
                size={22}
                color={selected ? colors.white : colors.primaryDark}
              />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} allowFontScaling>
                {v.brand} {v.model}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]} allowFontScaling>
                {connectors} · DC até {v.maxDcKw} kW · {String(v.batteryKwh).replace(".", ",")} kWh
              </Text>
            </View>
            <MaterialCommunityIcons
              name={selected ? "radiobox-marked" : "radiobox-blank"}
              size={22}
              color={selected ? colors.primaryDark : colors.borderStrong}
            />
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  item: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
    minHeight: 64,
  },
  itemHalf: { width: "49%" },
  itemSelected: { borderColor: colors.primaryDark, backgroundColor: colors.primaryLight },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
});
