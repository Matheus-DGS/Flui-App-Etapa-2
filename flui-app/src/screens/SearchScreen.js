import React, { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget, MAX_CONTENT_WIDTH } from "../theme/spacing";
import { useFilters } from "../context/FiltersContext";
import { useReviews } from "../context/ReviewsContext";
import { useSettings } from "../context/SettingsContext";
import { useHistory } from "../context/HistoryContext";
import { announceForAccessibility, pluralize, useMotion } from "../utils/accessibility";
import { useResponsive } from "../utils/responsive";
import haptics from "../utils/haptics";
import {
  AMENITIES,
  CONNECTOR_TYPES,
  POWER_BANDS,
  HOURS_FILTERS,
  SORT_OPTIONS,
  MAX_PRICE_OPTIONS,
  QUICK_MODES,
} from "../data/mockData";

import SearchBar from "../components/SearchBar";
import FilterSheet from "../components/FilterSheet";
import ChargerCard from "../components/ChargerCard";
import QuickModes from "../components/QuickModes";
import EmptyState from "../components/EmptyState";

// Chips removíveis para cada filtro ativo (os modos rápidos aparecem
// "desmontados" aqui, para a pessoa entender e ajustar o que foi aplicado).
function activeFilterChips(filters, vehicle) {
  const chips = [];
  const push = (key, label, patch) => chips.push({ key, label, patch });

  filters.connectorTypes.forEach((id) => {
    const item = CONNECTOR_TYPES.find((c) => c.id === id);
    if (item) push(`c-${id}`, item.short, { connectorTypes: filters.connectorTypes.filter((v) => v !== id) });
  });
  filters.powerBands.forEach((id) => {
    const item = POWER_BANDS.find((c) => c.id === id);
    if (item) push(`p-${id}`, item.label, { powerBands: filters.powerBands.filter((v) => v !== id) });
  });
  filters.amenities.forEach((id) => {
    const item = AMENITIES.find((c) => c.id === id);
    if (item) push(`a-${id}`, item.label, { amenities: filters.amenities.filter((v) => v !== id) });
  });
  if (filters.hours !== "any") {
    const item = HOURS_FILTERS.find((h) => h.id === filters.hours);
    if (item) push("h", item.label, { hours: "any" });
  }
  if (filters.onlyAvailable) push("avail", "Disponível agora", { onlyAvailable: false });
  if (filters.compatibleOnly)
    push("compat", `Compatível com ${vehicle?.model || "meu carro"}`, { compatibleOnly: false });
  if (filters.minRating) push("rating", `Nota ${String(filters.minRating).replace(".", ",")}+`, { minRating: 0 });
  if (filters.maxPrice != null) {
    const item = MAX_PRICE_OPTIONS.find((o) => o.id === filters.maxPrice);
    push("price", item?.label || "Preço", { maxPrice: null });
  }
  return chips;
}

export default function SearchScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { anim } = useMotion();
  const { columns, horizontalPadding } = useResponsive();
  const { filters, setFilters, clearFilters, applyQuickMode, filteredPoints, activeFilterCount, estimates } =
    useFilters();
  const { summaries } = useReviews();
  const { vehicle } = useSettings();
  const { recentSearches, addRecentSearch, clearRecentSearches } = useHistory();
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const t = setTimeout(() => {
      announceForAccessibility(pluralize(filteredPoints.length, "ponto encontrado", "pontos encontrados"));
    }, 450);
    return () => clearTimeout(t);
  }, [filteredPoints.length]);

  const chips = activeFilterChips(filters, vehicle);
  const sortLabel = SORT_OPTIONS.find((o) => o.id === filters.sortBy)?.label || "";
  const showRecent = !filters.query && recentSearches.length > 0;

  const openPoint = (id) => {
    if (filters.query) addRecentSearch(filters.query);
    navigation.navigate("PointDetail", { pointId: id });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
      <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
        <SearchBar
          value={filters.query}
          onChangeText={(query) => setFilters({ ...filters, query })}
          onSubmitEditing={() => addRecentSearch(filters.query)}
          onPressFilter={() => setFilterSheetVisible(true)}
          onBack={() => navigation.goBack()}
          activeFilterCount={activeFilterCount}
          autoFocus
        />

        <View style={{ marginTop: spacing.md, marginHorizontal: -horizontalPadding }}>
          <QuickModes
            filters={filters}
            onToggle={applyQuickMode}
            contentStyle={{ paddingHorizontal: horizontalPadding }}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPadding, paddingBottom: insets.bottom + spacing.xxl },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {showRecent && (
          <Animated.View entering={anim(FadeIn)} exiting={anim(FadeOut)} style={styles.block}>
            <View style={styles.blockHeader}>
              <Text
                style={[typography.label, { color: colors.textSecondary }]}
                accessibilityRole="header"
                allowFontScaling
              >
                BUSCAS RECENTES
              </Text>
              <Pressable
                onPress={clearRecentSearches}
                style={styles.linkBtn}
                accessibilityRole="button"
                accessibilityLabel="Limpar buscas recentes"
              >
                <Text style={[typography.label, { color: colors.secondary }]} allowFontScaling>
                  Limpar
                </Text>
              </Pressable>
            </View>
            <View style={styles.chipsWrap}>
              {recentSearches.map((q) => (
                <Pressable
                  key={q}
                  onPress={() => {
                    haptics.selection();
                    setFilters({ ...filters, query: q });
                  }}
                  style={({ pressed }) => [styles.recentChip, pressed && { backgroundColor: colors.backgroundAlt }]}
                  accessibilityRole="button"
                  accessibilityLabel={`Buscar novamente por ${q}`}
                >
                  <MaterialCommunityIcons name="history" size={15} color={colors.textSecondary} />
                  <Text style={[typography.label, { color: colors.textPrimary, marginLeft: 6 }]} allowFontScaling>
                    {q}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Animated.View>
        )}

        {chips.length > 0 && (
          <Animated.View layout={anim(LinearTransition)} style={styles.chipsWrap}>
            {chips.map((chip) => (
              <Pressable
                key={chip.key}
                onPress={() => {
                  haptics.selection();
                  setFilters({ ...filters, ...chip.patch });
                }}
                style={({ pressed }) => [styles.removableChip, pressed && { opacity: 0.7 }]}
                accessibilityRole="button"
                accessibilityLabel={`Remover filtro ${chip.label}`}
              >
                <Text style={[typography.label, { color: colors.primaryDark }]} allowFontScaling>
                  {chip.label}
                </Text>
                <MaterialCommunityIcons name="close" size={14} color={colors.primaryDark} style={{ marginLeft: 4 }} />
              </Pressable>
            ))}
            <Pressable
              onPress={clearFilters}
              accessibilityRole="button"
              accessibilityLabel="Limpar todos os filtros"
              style={styles.linkBtn}
            >
              <Text style={[typography.label, { color: colors.secondary }]} allowFontScaling>
                Limpar tudo
              </Text>
            </Pressable>
          </Animated.View>
        )}

        <View style={styles.resultsHeader}>
          <Text
            style={[typography.bodyStrong, { color: colors.textPrimary }]}
            accessibilityLiveRegion="polite"
            allowFontScaling
          >
            {pluralize(filteredPoints.length, "ponto encontrado", "pontos encontrados")}
          </Text>
          <Pressable
            onPress={() => setFilterSheetVisible(true)}
            style={styles.sortBtn}
            accessibilityRole="button"
            accessibilityLabel={`Ordenado por ${sortLabel}. Toque para mudar`}
          >
            <MaterialCommunityIcons name="sort" size={16} color={colors.secondary} />
            <Text style={[typography.label, { color: colors.secondary, marginLeft: 4 }]} allowFontScaling>
              {sortLabel}
            </Text>
          </Pressable>
        </View>

        {filteredPoints.length === 0 ? (
          <EmptyState
            icon="map-search-outline"
            title="Nenhum ponto encontrado"
            description={
              activeFilterCount > 0
                ? "Seus filtros estão restritivos demais. Tente remover algum deles."
                : "Tente buscar por outro nome, bairro ou operador."
            }
            actionLabel={activeFilterCount > 0 ? "Limpar filtros" : undefined}
            actionIcon="filter-remove-outline"
            onAction={clearFilters}
          />
        ) : (
          <View style={styles.grid}>
            {filteredPoints.map((item, index) => (
              <ChargerCard
                key={item.id}
                point={item}
                index={index}
                summary={summaries[item.id]}
                estimate={estimates[item.id]}
                vehicle={vehicle}
                onPress={openPoint}
                style={[styles.gridItem, columns > 1 && styles.gridItemHalf]}
              />
            ))}
          </View>
        )}

        {filters.query === "" && activeFilterCount === 0 && filteredPoints.length > 0 && (
          <Text style={[typography.caption, styles.tip]} allowFontScaling>
            Dica: experimente os modos rápidos — por exemplo "{QUICK_MODES[0].label}" mostra primeiro onde seu carro
            carrega mais rápido.
          </Text>
        )}
      </ScrollView>

      <FilterSheet
        visible={filterSheetVisible}
        filters={filters}
        onChange={setFilters}
        onClear={clearFilters}
        onClose={() => setFilterSheetVisible(false)}
        resultCount={filteredPoints.length}
        vehicle={vehicle}
        onConfigureVehicle={() => {
          setFilterSheetVisible(false);
          navigation.navigate("Tabs", { screen: "ProfileTab" });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingBottom: spacing.xs, width: "100%", maxWidth: MAX_CONTENT_WIDTH + 200, alignSelf: "center" },
  scrollContent: { width: "100%", maxWidth: MAX_CONTENT_WIDTH + 200, alignSelf: "center" },
  block: { marginTop: spacing.sm },
  blockHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginTop: spacing.sm },
  recentChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    minHeight: minTouchTarget - 4,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  removableChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    minHeight: minTouchTarget - 4,
  },
  linkBtn: { minHeight: minTouchTarget, justifyContent: "center", paddingHorizontal: spacing.sm },
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  sortBtn: { flexDirection: "row", alignItems: "center", minHeight: minTouchTarget, paddingLeft: spacing.md },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  gridItem: { width: "100%", marginBottom: spacing.md },
  gridItemHalf: { width: "49%" },
  tip: { color: colors.textSecondary, textAlign: "center", marginTop: spacing.md, paddingHorizontal: spacing.lg },
});
