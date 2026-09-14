import React from "react";
import { ScrollView, StyleSheet } from "react-native";
import { QUICK_MODES } from "../data/mockData";
import { isQuickModeActive } from "../utils/filterPoints";
import { announceForAccessibility } from "../utils/accessibility";
import { spacing } from "../theme/spacing";
import FilterChip from "./FilterChip";

// Faixa horizontal de "Modos rápidos": filtros por intenção.
// Um toque aplica uma combinação completa (ex.: "Tô com pressa" = carga
// rápida + disponível agora + ordenar por tempo de recarga).
export default function QuickModes({ filters, onToggle, variant = "light", contentStyle }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.content, contentStyle]}
      accessibilityLabel="Modos rápidos de busca"
    >
      {QUICK_MODES.map((mode) => {
        const active = isQuickModeActive(filters, mode);
        return (
          <FilterChip
            key={mode.id}
            label={mode.label}
            icon={mode.icon}
            selected={active}
            variant={variant}
            accessibilityHint={active ? "Toque para desligar este modo" : mode.description}
            onToggle={() => {
              onToggle(mode.id);
              announceForAccessibility(active ? `Modo ${mode.label} desligado` : `Modo ${mode.label} ligado`);
            }}
          />
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.xs, paddingRight: spacing.lg },
});
