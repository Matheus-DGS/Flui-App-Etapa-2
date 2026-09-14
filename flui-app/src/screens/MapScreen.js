import React, { useRef, useState, useCallback, useMemo } from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import Animated, { FadeIn, FadeInDown, FadeOutUp } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget, shadow } from "../theme/spacing";
import { useFilters } from "../context/FiltersContext";
import { useFavorites } from "../context/FavoritesContext";
import { useReviews } from "../context/ReviewsContext";
import { useSettings } from "../context/SettingsContext";
import { useHistory } from "../context/HistoryContext";
import { useToast } from "../context/ToastContext";
import { announceForAccessibility, pluralize, useMotion } from "../utils/accessibility";
import { isPointCompatible } from "../utils/charging";
import { openDirections } from "../utils/directions";
import haptics from "../utils/haptics";
import { useResponsive } from "../utils/responsive";
import { getPointById } from "../data/mockData";

import ChargerMap from "../components/map/ChargerMap";
import PointPreviewCard from "../components/PointPreviewCard";
import FilterSheet from "../components/FilterSheet";
import MapLegendSheet from "../components/MapLegendSheet";
import BatterySheet from "../components/BatterySheet";
import QuickModes from "../components/QuickModes";
import { FilterCountBadge } from "../components/SearchBar";

export default function MapScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  const { anim } = useMotion();
  const { isWide } = useResponsive();

  const {
    filters,
    setFilters,
    clearFilters,
    applyQuickMode,
    filteredPoints,
    activeFilterCount,
    estimates,
    totalPoints,
  } = useFilters();
  const { isFavorite } = useFavorites();
  const { summaries } = useReviews();
  const { vehicle, batteryPct, targetPct, updateSettings, reduceMotion } = useSettings();
  const { logEvent } = useHistory();
  const { showToast } = useToast();

  const [selectedId, setSelectedId] = useState(null);
  const [sheet, setSheet] = useState(null); // "filters" | "legend" | "battery" | null
  const [headerHeight, setHeaderHeight] = useState(170);

  const selectedPoint = selectedId ? getPointById(selectedId) : null;

  const handleSelectMarker = useCallback((point) => {
    haptics.selection();
    setSelectedId(point.id);
    mapRef.current?.focusPoint(point);
  }, []);

  const handleRecenter = useCallback(() => {
    haptics.light();
    mapRef.current?.recenter();
    announceForAccessibility("Mapa centralizado na sua região");
  }, []);

  const handleCloseFilters = () => {
    setSheet(null);
    announceForAccessibility(
      `${pluralize(filteredPoints.length, "ponto de recarga encontrado", "pontos de recarga encontrados")}`,
    );
  };

  const handleDirections = (point) => {
    haptics.medium();
    logEvent("route", point.id);
    openDirections(point);
    showToast({ message: `Abrindo rota até ${point.name}`, icon: "navigation-variant" });
  };

  const isIncompatible = useCallback((point) => !!vehicle && !isPointCompatible(vehicle, point), [vehicle]);

  const hasActiveFilters = activeFilterCount > 0;
  const statusLine = useMemo(() => {
    const available = filteredPoints.filter((p) => p.status === "available").length;
    return `${pluralize(filteredPoints.length, "ponto", "pontos")} · ${available} ${available === 1 ? "disponível" : "disponíveis"}`;
  }, [filteredPoints]);

  return (
    <View style={styles.container}>
      <ChargerMap
        ref={mapRef}
        points={filteredPoints}
        selectedId={selectedId}
        isFavorite={isFavorite}
        isIncompatible={isIncompatible}
        onSelect={handleSelectMarker}
        onPressMap={() => setSelectedId(null)}
        topInset={headerHeight}
        bottomInset={selectedPoint ? 220 : 0}
        reduceMotion={reduceMotion}
      />

      {/* Cabeçalho flutuante: marca, carro/bateria, busca, filtros e modos rápidos */}
      <Animated.View
        entering={anim(FadeInDown.duration(380))}
        style={[styles.topOverlay, { paddingTop: insets.top + spacing.sm }, isWide && styles.topOverlayWide]}
        onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)}
        pointerEvents="box-none"
      >
        <View style={styles.brandRow} pointerEvents="box-none">
          <View style={styles.brand} accessible accessibilityRole="header" accessibilityLabel="Flui, mapa de recarga">
            <View style={styles.logoDot}>
              <MaterialCommunityIcons name="lightning-bolt" size={15} color={colors.white} />
            </View>
            <Text style={[typography.h3, { color: colors.textPrimary, marginLeft: 8 }]} allowFontScaling>
              Flui
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Pressable
              onPress={() => (vehicle ? setSheet("battery") : navigation.navigate("ProfileTab"))}
              style={({ pressed }) => [styles.vehiclePill, pressed && { opacity: 0.85 }]}
              accessibilityRole="button"
              accessibilityLabel={
                vehicle ? `${vehicle.model}, bateria em ${batteryPct} por cento` : "Informar meu carro"
              }
              accessibilityHint={
                vehicle
                  ? "Ajusta o nível da bateria para recalcular os tempos de recarga"
                  : "Abre o perfil para escolher seu carro"
              }
            >
              <MaterialCommunityIcons
                name={
                  vehicle
                    ? batteryPct <= 20
                      ? "battery-low"
                      : batteryPct <= 50
                        ? "battery-50"
                        : "battery-80"
                    : "car-electric-outline"
                }
                size={18}
                color={vehicle && batteryPct <= 20 ? colors.danger : colors.primaryDark}
              />
              <Text
                style={[typography.label, { color: colors.textPrimary, marginLeft: 6 }]}
                numberOfLines={1}
                allowFontScaling
              >
                {vehicle ? `${vehicle.model} · ${batteryPct}%` : "Meu carro"}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSheet("legend")}
              style={({ pressed }) => [styles.roundBtn, pressed && { opacity: 0.8 }]}
              accessibilityRole="button"
              accessibilityLabel="Legenda do mapa"
            >
              <MaterialCommunityIcons name="information-outline" size={20} color={colors.textPrimary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.searchRow}>
          <Pressable
            onPress={() => navigation.navigate("Search")}
            style={({ pressed }) => [styles.fakeSearchBar, pressed && { backgroundColor: colors.backgroundAlt }]}
            accessibilityRole="search"
            accessibilityLabel="Buscar pontos de recarga"
            accessibilityHint="Abre a busca em lista, por nome, endereço ou operador"
          >
            <MaterialCommunityIcons name="magnify" size={20} color={colors.textSecondary} />
            <Text
              style={[typography.bodyLg, { color: colors.textMuted, marginLeft: spacing.sm, flex: 1 }]}
              allowFontScaling
              numberOfLines={1}
            >
              Buscar ponto de recarga…
            </Text>
            <MaterialCommunityIcons name="format-list-bulleted" size={20} color={colors.textSecondary} />
          </Pressable>

          <Pressable
            onPress={() => {
              haptics.light();
              setSheet("filters");
            }}
            style={({ pressed }) => [styles.filterBtn, pressed && { opacity: 0.85 }]}
            accessibilityRole="button"
            accessibilityLabel={hasActiveFilters ? `Filtros, ${activeFilterCount} ativos` : "Filtros"}
            accessibilityHint="Abre filtros e ordenação direto no mapa"
          >
            <MaterialCommunityIcons name="tune-variant" size={20} color={colors.white} />
            <FilterCountBadge count={activeFilterCount} />
          </Pressable>
        </View>

        <View style={{ marginTop: spacing.sm, marginHorizontal: -spacing.lg }}>
          <QuickModes
            filters={filters}
            onToggle={(id) => {
              applyQuickMode(id);
              setSelectedId(null);
            }}
            variant="floating"
            contentStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.sm }}
          />
        </View>

        {hasActiveFilters && (
          <Animated.View
            entering={anim(FadeIn.duration(200))}
            exiting={anim(FadeOutUp.duration(160))}
            style={styles.resultPill}
          >
            <Text
              style={[typography.label, { color: colors.textOnDark }]}
              accessibilityLiveRegion="polite"
              allowFontScaling
            >
              {filteredPoints.length === 0 ? `Nenhum de ${totalPoints} pontos` : statusLine}
            </Text>
            <Pressable
              onPress={() => {
                haptics.light();
                clearFilters();
                announceForAccessibility("Filtros limpos");
              }}
              style={styles.clearBtn}
              accessibilityRole="button"
              accessibilityLabel="Limpar filtros"
            >
              <Text style={[typography.bodyStrong, { color: colors.primary }]} allowFontScaling>
                Limpar
              </Text>
            </Pressable>
          </Animated.View>
        )}
      </Animated.View>

      {/* Controles do mapa (escondidos enquanto a prévia ocupa a parte de baixo) */}
      {!selectedPoint && (
        <View style={[styles.fabColumn, { bottom: spacing.lg }]} pointerEvents="box-none">
          <Pressable
            onPress={handleRecenter}
            style={({ pressed }) => [styles.fab, pressed && { backgroundColor: colors.backgroundAlt }]}
            accessibilityRole="button"
            accessibilityLabel="Centralizar mapa na sua região"
          >
            <MaterialCommunityIcons name="crosshairs-gps" size={22} color={colors.primaryDark} />
          </Pressable>
        </View>
      )}

      {selectedPoint && (
        <PointPreviewCard
          key={selectedPoint.id}
          point={selectedPoint}
          summary={summaries[selectedPoint.id]}
          estimate={estimates[selectedPoint.id]}
          vehicle={vehicle}
          onClose={() => setSelectedId(null)}
          onViewDetails={(id) => navigation.navigate("PointDetail", { pointId: id })}
          onDirections={handleDirections}
        />
      )}

      <FilterSheet
        visible={sheet === "filters"}
        filters={filters}
        onChange={setFilters}
        onClear={clearFilters}
        onClose={handleCloseFilters}
        resultCount={filteredPoints.length}
        vehicle={vehicle}
        onConfigureVehicle={() => {
          setSheet(null);
          navigation.navigate("ProfileTab");
        }}
      />
      <MapLegendSheet visible={sheet === "legend"} onClose={() => setSheet(null)} />
      <BatterySheet
        visible={sheet === "battery"}
        onClose={() => setSheet(null)}
        vehicle={vehicle}
        batteryPct={batteryPct}
        targetPct={targetPct}
        onChange={updateSettings}
        onChangeVehicle={() => {
          setSheet(null);
          navigation.navigate("ProfileTab");
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  topOverlay: { position: "absolute", left: 0, right: 0, top: 0, paddingHorizontal: spacing.lg },
  topOverlayWide: { right: undefined, width: 460 },
  brandRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.sm },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: radius.pill,
    paddingLeft: 6,
    paddingRight: spacing.md,
    height: 38,
    ...shadow.sm,
  },
  logoDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
  },
  vehiclePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    minHeight: minTouchTarget,
    maxWidth: 190,
    ...shadow.sm,
  },
  roundBtn: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: minTouchTarget / 2,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing.sm,
    ...shadow.sm,
  },
  searchRow: { flexDirection: "row", alignItems: "center" },
  fakeSearchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: minTouchTarget + 4,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.md,
  },
  filterBtn: {
    width: minTouchTarget + 4,
    height: minTouchTarget + 4,
    borderRadius: radius.md,
    backgroundColor: colors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing.sm,
    ...shadow.md,
  },
  resultPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceDark,
    borderRadius: radius.pill,
    paddingLeft: spacing.md,
    marginTop: spacing.xs,
    ...shadow.sm,
  },
  clearBtn: { minHeight: minTouchTarget, justifyContent: "center", paddingHorizontal: spacing.md },
  fabColumn: { position: "absolute", right: spacing.lg, alignItems: "flex-end" },
  fab: {
    width: minTouchTarget + 4,
    height: minTouchTarget + 4,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    ...shadow.md,
  },
});
