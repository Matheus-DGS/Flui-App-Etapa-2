import React from "react";
import { View, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { STATUS } from "../data/mockData";

const PIN_COLOR = {
  [STATUS.available.id]: colors.available,
  [STATUS.busy.id]: colors.busy,
  [STATUS.maintenance.id]: colors.maintenance,
};

// Marcador diferenciado por:
// - cor do miolo = status (disponível / ocupado / manutenção)
// - anel externo âmbar = ponto tem carga rápida (≥ 50kW)
// - selecionado = escala maior + sombra, para feedback visual claro
export default function MarkerPin({ status, isFastCharge, selected }) {
  const color = PIN_COLOR[status] || colors.maintenance;

  return (
    <View style={[styles.wrapper, selected && styles.wrapperSelected]}>
      <View
        style={[
          styles.ring,
          isFastCharge && { borderColor: colors.spark },
          selected && styles.ringSelected,
        ]}
      >
        <View style={[styles.core, { backgroundColor: color }]}>
          <MaterialCommunityIcons name="lightning-bolt" size={16} color={colors.white} />
        </View>
      </View>
      <View style={[styles.tail, { borderTopColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
  },
  wrapperSelected: {
    transform: [{ scale: 1.12 }],
  },
  ring: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    shadowColor: colors.shadow,
    shadowOpacity: 0.4,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  ringSelected: {
    borderWidth: 3,
  },
  core: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  tail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    marginTop: -2,
  },
});
