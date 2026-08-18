import React, { useRef, useState, useCallback } from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import Animated, { FadeIn } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import { useFilters } from "../context/FiltersContext";
import { announceForAccessibility } from "../utils/accessibility";

import MarkerPin from "../components/MarkerPin";
import PointPreviewCard from "../components/PointPreviewCard";
import FilterSheet from "../components/FilterSheet";

const INITIAL_REGION = {
  latitude: -23.5695,
  longitude: -46.6725,
  latitudeDelta: 0.09,
  longitudeDelta: 0.09,
};

// Estilo de mapa discreto, em harmonia com a paleta Flui (menos poluição
// visual de POIs de terceiros, deixando os marcadores dos pontos de
// recarga como o elemento visual dominante da tela).
const MAP_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#EAF3F0" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#5B6E6A" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#F6FAF9" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#FFFFFF" }] },
  { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#F0F5F3" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#CDEAE1" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
];

export default function MapScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  const { filters, setFilters, clearFilters, filteredPoints, activeFilterCount } = useFilters();

  const [selectedPoint, setSelectedPoint] = useState(null);
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);

  const handleSelectMarker = useCallback((point) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedPoint(point);
  }, []);

  const handleRecenter = useCallback(() => {
    mapRef.current?.animateToRegion(INITIAL_REGION, 450);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const handleCloseFilters = () => {
    setFilterSheetVisible(false);
    announceForAccessibility(`${filteredPoints.length} pontos de recarga encontrados`);
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        provider={PROVIDER_GOOGLE}
        initialRegion={INITIAL_REGION}
        customMapStyle={MAP_STYLE}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass={false}
        onPress={() => setSelectedPoint(null)}
        accessibilityLabel="Mapa com os pontos de recarga próximos"
      >
        {filteredPoints.map((point) => (
          <Marker
            key={point.id}
            coordinate={{ latitude: point.lat, longitude: point.lng }}
            onPress={() => handleSelectMarker(point)}
            tracksViewChanges={false}
            accessibilityLabel={`${point.name}, ${point.status === "available" ? "disponível" : point.status === "busy" ? "ocupado" : "em manutenção"}`}
            accessibilityHint="Toque duas vezes para ver uma prévia deste ponto"
          >
            <MarkerPin
              status={point.status}
              isFastCharge={point.connectors.some((c) => c.powerKw >= 50)}
              selected={selectedPoint?.id === point.id}
            />
          </Marker>
        ))}
      </MapView>

      <Animated.View entering={FadeIn.duration(320)} style={[styles.topOverlay, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.brandRow}>
          <View style={styles.logoDot}>
            <MaterialCommunityIcons name="lightning-bolt" size={14} color={colors.white} />
          </View>
          <Text style={[typography.h3, { color: colors.textPrimary, marginLeft: 8 }]} allowFontScaling>
            Flui
          </Text>
        </View>

        <View style={styles.searchRow}>
          <Pressable
            onPress={() => navigation.navigate("Search")}
            style={styles.fakeSearchBar}
            accessibilityRole="button"
            accessibilityLabel="Buscar pontos de recarga"
            accessibilityHint="Abre a tela de busca por nome ou endereço"
          >
            <MaterialCommunityIcons name="magnify" size={20} color={colors.textSecondary} />
            <Text style={[typography.bodyLg, { color: colors.textMuted, marginLeft: spacing.sm }]} allowFontScaling numberOfLines={1}>
              Buscar ponto de recarga…
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setFilterSheetVisible(true)}
            style={styles.filterBtn}
            accessibilityRole="button"
            accessibilityLabel={activeFilterCount > 0 ? `Filtros, ${activeFilterCount} ativos` : "Filtros"}
            accessibilityHint="Abre as opções de filtro de busca direto no mapa"
          >
            <MaterialCommunityIcons name="tune-variant" size={20} color={colors.white} />
            {activeFilterCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText} allowFontScaling>
                  {activeFilterCount}
                </Text>
              </View>
            )}
          </Pressable>
        </View>
      </Animated.View>

      <Pressable
        onPress={handleRecenter}
        style={[styles.recenterBtn, { bottom: (selectedPoint ? 190 : spacing.xl) + insets.bottom }]}
        accessibilityRole="button"
        accessibilityLabel="Centralizar mapa na região inicial"
      >
        <MaterialCommunityIcons name="crosshairs-gps" size={22} color={colors.primaryDark} />
      </Pressable>

      {selectedPoint && (
        <PointPreviewCard
          point={selectedPoint}
          onClose={() => setSelectedPoint(null)}
          onViewDetails={(id) => navigation.navigate("PointDetail", { pointId: id })}
        />
      )}

      <FilterSheet
        visible={filterSheetVisible}
        filters={filters}
        onChange={setFilters}
        onClear={clearFilters}
        onClose={handleCloseFilters}
        resultCount={filteredPoints.length}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  topOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    paddingHorizontal: spacing.lg,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  logoDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  fakeSearchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: minTouchTarget,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  filterBtn: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing.sm,
  },
  filterBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.spark,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 2,
    borderColor: colors.background,
  },
  filterBadgeText: {
    color: colors.surfaceDark,
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  recenterBtn: {
    position: "absolute",
    right: spacing.lg,
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
});
