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

// Ícone do miolo muda por status — o marcador não depende só de cor:
// raio = disponível · relógio = ocupado · chave = manutenção.
const PIN_ICON = {
  [STATUS.available.id]: "lightning-bolt",
  [STATUS.busy.id]: "clock-outline",
  [STATUS.maintenance.id]: "wrench",
};

// Marcador diferenciado por:
// - cor + ícone do miolo = status (disponível / ocupado / manutenção)
// - anel externo âmbar = ponto tem carga rápida (≥ 50kW)
// - selo com coração = ponto favorito do motorista (novo na Etapa 3)
// - selo escuro com "✕" = incompatível com o carro do perfil (novo)
// - selecionado = escala maior + anel mais grosso
export default function MarkerPin({ status, isFastCharge, selected, favorite, incompatible }) {
  const color = PIN_COLOR[status] || colors.maintenance;

  return (
    <View style={[styles.wrapper, selected && styles.wrapperSelected]}>
      <View
        style={[
          styles.ring,
          isFastCharge && { borderColor: colors.spark },
          selected && styles.ringSelected,
          incompatible && styles.faded,
        ]}
      >
        <View style={[styles.core, { backgroundColor: color }]}>
          <MaterialCommunityIcons name={PIN_ICON[status] || "lightning-bolt"} size={16} color={colors.white} />
        </View>
      </View>
      <View style={[styles.tail, { borderTopColor: color }]} />
      {favorite && (
        <View style={[styles.badge, { backgroundColor: "#E5484D" }]}>
          <MaterialCommunityIcons name="heart" size={9} color={colors.white} />
        </View>
      )}
      {incompatible && !favorite && (
        <View style={[styles.badge, { backgroundColor: colors.surfaceDark }]}>
          <MaterialCommunityIcons name="close" size={9} color={colors.white} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: "center", padding: 4 },
  wrapperSelected: { transform: [{ scale: 1.18 }] },
  ring: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    shadowColor: "#0B211E",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  ringSelected: { borderWidth: 4, borderColor: colors.surfaceDark },
  faded: { opacity: 0.55 },
  core: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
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
  badge: {
    position: "absolute",
    top: 1,
    right: 0,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.white,
  },
});
