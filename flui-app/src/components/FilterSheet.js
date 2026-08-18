import React from "react";
import { View, Text, StyleSheet, Modal, Pressable, ScrollView } from "react-native";
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import FilterChip from "./FilterChip";
import PrimaryButton from "./PrimaryButton";
import {
  CONNECTOR_TYPES,
  POWER_BANDS,
  AMENITIES,
  HOURS_FILTERS,
} from "../data/mockData";

function toggleInArray(array, id) {
  return array.includes(id) ? array.filter((v) => v !== id) : [...array, id];
}

export default function FilterSheet({ visible, filters, onChange, onClose, onClear, resultCount }) {
  if (!visible) return null;

  const update = (patch) => onChange({ ...filters, ...patch });

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(160)} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fechar filtros" accessibilityRole="button" />
      </Animated.View>

      <Animated.View
        entering={SlideInDown.springify().damping(20).mass(0.9)}
        exiting={SlideOutDown.duration(180)}
        style={styles.sheet}
      >
        <View style={styles.handle} />
        <View style={styles.headerRow}>
          <Text style={[typography.h2, { color: colors.textPrimary }]} allowFontScaling>
            Filtrar busca
          </Text>
          <Pressable
            onPress={onClose}
            hitSlop={10}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Fechar filtros"
          >
            <MaterialCommunityIcons name="close" size={22} color={colors.textSecondary} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
          <Text style={[typography.bodyStrong, styles.sectionTitle]} allowFontScaling>
            Tipo de conector
          </Text>
          <View style={styles.chipsRow}>
            {CONNECTOR_TYPES.map((c) => (
              <FilterChip
                key={c.id}
                label={c.label}
                selected={filters.connectorTypes.includes(c.id)}
                onToggle={() => update({ connectorTypes: toggleInArray(filters.connectorTypes, c.id) })}
              />
            ))}
          </View>

          <Text style={[typography.bodyStrong, styles.sectionTitle]} allowFontScaling>
            Potência
          </Text>
          <View style={styles.chipsRow}>
            {POWER_BANDS.map((b) => (
              <FilterChip
                key={b.id}
                label={b.label}
                selected={filters.powerBands.includes(b.id)}
                onToggle={() => update({ powerBands: toggleInArray(filters.powerBands, b.id) })}
              />
            ))}
          </View>

          <Text style={[typography.bodyStrong, styles.sectionTitle]} allowFontScaling>
            Horário de funcionamento
          </Text>
          <View style={styles.chipsRow}>
            {HOURS_FILTERS.map((h) => (
              <FilterChip
                key={h.id}
                label={h.label}
                selected={filters.hours === h.id}
                onToggle={() => update({ hours: h.id })}
              />
            ))}
          </View>

          <Text style={[typography.bodyStrong, styles.sectionTitle]} allowFontScaling>
            Comodidades próximas
          </Text>
          <View style={[styles.chipsRow, { marginBottom: spacing.lg }]}>
            {AMENITIES.map((a) => (
              <FilterChip
                key={a.id}
                label={a.label}
                selected={filters.amenities.includes(a.id)}
                onToggle={() => update({ amenities: toggleInArray(filters.amenities, a.id) })}
              />
            ))}
          </View>
        </ScrollView>

        <View style={styles.footerRow}>
          <PrimaryButton label="Limpar filtros" variant="ghost" onPress={onClear} style={{ flex: 1, marginRight: spacing.sm }} />
          <PrimaryButton
            label={`Ver ${resultCount} ${resultCount === 1 ? "ponto" : "pontos"}`}
            onPress={onClose}
            style={{ flex: 1.4 }}
            accessibilityHint="Fecha os filtros e mostra os resultados"
          />
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    maxHeight: "86%",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: "center",
    marginVertical: spacing.sm,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  closeBtn: {
    width: minTouchTarget - 12,
    height: minTouchTarget - 12,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  footerRow: {
    flexDirection: "row",
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
