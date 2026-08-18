import React, { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, FlatList, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import { useFilters } from "../context/FiltersContext";
import { announceForAccessibility } from "../utils/accessibility";
import { AMENITIES, CONNECTOR_TYPES, POWER_BANDS, HOURS_FILTERS } from "../data/mockData";

import SearchBar from "../components/SearchBar";
import FilterSheet from "../components/FilterSheet";
import ChargerCard from "../components/ChargerCard";
import PrimaryButton from "../components/PrimaryButton";

function activeFilterChips(filters) {
  const chips = [];
  filters.connectorTypes.forEach((id) => {
    const item = CONNECTOR_TYPES.find((c) => c.id === id);
    if (item) chips.push({ key: `c-${id}`, label: item.label, remove: () => ({ connectorTypes: filters.connectorTypes.filter((v) => v !== id) }) });
  });
  filters.powerBands.forEach((id) => {
    const item = POWER_BANDS.find((c) => c.id === id);
    if (item) chips.push({ key: `p-${id}`, label: item.label, remove: () => ({ powerBands: filters.powerBands.filter((v) => v !== id) }) });
  });
  filters.amenities.forEach((id) => {
    const item = AMENITIES.find((c) => c.id === id);
    if (item) chips.push({ key: `a-${id}`, label: item.label, remove: () => ({ amenities: filters.amenities.filter((v) => v !== id) }) });
  });
  if (filters.hours !== "any") {
    const item = HOURS_FILTERS.find((h) => h.id === filters.hours);
    if (item) chips.push({ key: "h", label: item.label, remove: () => ({ hours: "any" }) });
  }
  return chips;
}

export default function SearchScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { filters, setFilters, clearFilters, filteredPoints, activeFilterCount } = useFilters();
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const t = setTimeout(() => {
      announceForAccessibility(
        `${filteredPoints.length} ${filteredPoints.length === 1 ? "ponto encontrado" : "pontos encontrados"}`
      );
    }, 350);
    return () => clearTimeout(t);
  }, [filteredPoints.length]);

  const chips = activeFilterChips(filters);

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.header}>
        <SearchBar
          value={filters.query}
          onChangeText={(query) => setFilters({ ...filters, query })}
          onPressFilter={() => setFilterSheetVisible(true)}
          activeFilterCount={activeFilterCount}
          autoFocus
        />

        {chips.length > 0 && (
          <View style={styles.chipsWrap}>
            {chips.map((chip) => (
              <Pressable
                key={chip.key}
                onPress={() => setFilters({ ...filters, ...chip.remove() })}
                style={styles.removableChip}
                accessibilityRole="button"
                accessibilityLabel={`Remover filtro ${chip.label}`}
              >
                <Text style={[typography.label, { color: colors.primaryDark }]} allowFontScaling>
                  {chip.label}
                </Text>
                <MaterialCommunityIcons name="close" size={13} color={colors.primaryDark} style={{ marginLeft: 4 }} />
              </Pressable>
            ))}
            <Pressable onPress={clearFilters} accessibilityRole="button" accessibilityLabel="Limpar todos os filtros" style={styles.clearAll}>
              <Text style={[typography.label, { color: colors.textSecondary }]} allowFontScaling>
                Limpar tudo
              </Text>
            </Pressable>
          </View>
        )}

        <Text
          style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}
          accessibilityLiveRegion="polite"
          allowFontScaling
        >
          {filteredPoints.length} {filteredPoints.length === 1 ? "ponto encontrado" : "pontos encontrados"}
        </Text>
      </View>

      <FlatList
        data={filteredPoints}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ChargerCard point={item} index={index} onPress={(id) => navigation.navigate("PointDetail", { pointId: id })} />
        )}
        contentContainerStyle={{ paddingTop: spacing.sm, paddingBottom: spacing.xxl }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="map-search-outline" size={48} color={colors.textMuted} />
            <Text style={[typography.h3, { color: colors.textPrimary, marginTop: spacing.md, textAlign: "center" }]} allowFontScaling>
              Nenhum ponto encontrado
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary, textAlign: "center", marginTop: 4, marginBottom: spacing.lg }]} allowFontScaling>
              Tente ajustar os filtros ou buscar por outro nome ou endereço.
            </Text>
            {activeFilterCount > 0 && <PrimaryButton label="Limpar filtros" variant="outline" onPress={clearFilters} />}
          </View>
        }
        keyboardShouldPersistTaps="handled"
      />

      <FilterSheet
        visible={filterSheetVisible}
        filters={filters}
        onChange={setFilters}
        onClear={clearFilters}
        onClose={() => setFilterSheetVisible(false)}
        resultCount={filteredPoints.length}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginTop: spacing.md,
  },
  removableChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    minHeight: minTouchTarget - 12,
  },
  clearAll: {
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.sm,
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxxl,
  },
});
