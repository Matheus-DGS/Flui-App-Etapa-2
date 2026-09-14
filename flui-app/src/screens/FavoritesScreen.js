import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, MAX_CONTENT_WIDTH } from "../theme/spacing";
import { getPointById } from "../data/mockData";
import { useFavorites } from "../context/FavoritesContext";
import { useReviews } from "../context/ReviewsContext";
import { useSettings } from "../context/SettingsContext";
import { useFilters } from "../context/FiltersContext";
import { pluralize, useMotion } from "../utils/accessibility";
import { useResponsive } from "../utils/responsive";

import ScreenHeader from "../components/ScreenHeader";
import ChargerCard from "../components/ChargerCard";
import EmptyState from "../components/EmptyState";
import FilterChip from "../components/FilterChip";
import TabScreenTransition from "../components/TabScreenTransition";

const SORTS = [
  { id: "recent", label: "Adicionados recentemente", icon: "clock-outline" },
  { id: "distance", label: "Mais perto", icon: "map-marker-distance" },
  { id: "available", label: "Disponíveis primeiro", icon: "check-circle-outline" },
  { id: "score", label: "FluiScore", icon: "star-outline" },
];

// Favoritos: os pontos "de sempre" do motorista (casa, trabalho, rota
// frequente), com um painel que responde de relance "algum dos meus
// pontos está livre agora?". Remover um favorito oferece "Desfazer".
export default function FavoritesScreen({ navigation }) {
  const { favorites } = useFavorites();
  const { summaries } = useReviews();
  const { vehicle } = useSettings();
  const { estimates } = useFilters();
  const { columns, horizontalPadding } = useResponsive();
  const { anim } = useMotion();
  const [sort, setSort] = useState("recent");

  const points = useMemo(() => {
    const list = favorites.map((f) => ({ ...f, point: getPointById(f.pointId) })).filter((f) => f.point);
    const sorters = {
      recent: (a, b) => new Date(b.addedAt) - new Date(a.addedAt),
      distance: (a, b) => a.point.distanceKm - b.point.distanceKm,
      available: (a, b) =>
        (a.point.status === "available" ? 0 : 1) - (b.point.status === "available" ? 0 : 1) ||
        a.point.distanceKm - b.point.distanceKm,
      score: (a, b) => (summaries[b.pointId]?.score || 0) - (summaries[a.pointId]?.score || 0),
    };
    return list.sort(sorters[sort]).map((f) => f.point);
  }, [favorites, sort, summaries]);

  const availableNow = points.filter((p) => p.status === "available").length;
  const busy = points.filter((p) => p.status === "busy").length;
  const maintenance = points.filter((p) => p.status === "maintenance").length;

  return (
    <TabScreenTransition>
      <ScreenHeader
        title="Favoritos"
        subtitle={points.length ? pluralize(points.length, "ponto salvo", "pontos salvos") : "Seus pontos de confiança"}
      />

      {points.length === 0 ? (
        <EmptyState
          icon="heart-plus-outline"
          title="Nenhum favorito ainda"
          description="Toque no coração de um ponto de recarga para guardá-lo aqui e acompanhar a disponibilidade de relance."
          actionLabel="Explorar o mapa"
          actionIcon="map-marker-radius-outline"
          onAction={() => navigation.navigate("MapTab")}
        />
      ) : (
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}>
          <Animated.View
            entering={anim(FadeIn.duration(300))}
            style={styles.pulse}
            accessible
            accessibilityLabel={`Agora: ${availableNow} disponíveis, ${busy} ocupados, ${maintenance} em manutenção`}
          >
            <Text style={[typography.label, { color: colors.textOnDarkMuted }]} allowFontScaling>
              STATUS AGORA DOS SEUS FAVORITOS
            </Text>
            <View style={styles.pulseRow}>
              <PulseItem icon="check-circle" color={colors.primary} value={availableNow} label="disponíveis" />
              <PulseItem icon="clock-alert-outline" color={colors.busy} value={busy} label="ocupados" />
              <PulseItem icon="wrench-outline" color={colors.textOnDarkMuted} value={maintenance} label="manutenção" />
            </View>
          </Animated.View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -horizontalPadding, marginTop: spacing.lg }}
            contentContainerStyle={{ paddingHorizontal: horizontalPadding }}
          >
            {SORTS.map((s) => (
              <FilterChip
                key={s.id}
                label={s.label}
                icon={s.icon}
                selected={sort === s.id}
                onToggle={() => setSort(s.id)}
                accessibilityHint="Toque para ordenar a lista assim"
              />
            ))}
          </ScrollView>

          <View style={styles.grid}>
            {points.map((point, index) => (
              <ChargerCard
                key={point.id}
                point={point}
                index={index}
                summary={summaries[point.id]}
                estimate={estimates[point.id]}
                vehicle={vehicle}
                onPress={(id) => navigation.navigate("PointDetail", { pointId: id })}
                style={[styles.gridItem, columns > 1 && styles.gridItemHalf]}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </TabScreenTransition>
  );
}

function PulseItem({ icon, color, value, label }) {
  return (
    <View style={styles.pulseItem}>
      <MaterialCommunityIcons name={icon} size={18} color={color} />
      <Text style={[typography.statNumber, { color: colors.textOnDark, marginLeft: 6 }]} allowFontScaling>
        {value}
      </Text>
      <Text style={[typography.caption, { color: colors.textOnDarkMuted, marginLeft: 4 }]} allowFontScaling>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl, width: "100%", maxWidth: MAX_CONTENT_WIDTH + 200, alignSelf: "center" },
  pulse: { backgroundColor: colors.surfaceDark, borderRadius: radius.lg, padding: spacing.lg },
  pulseRow: { flexDirection: "row", flexWrap: "wrap", marginTop: spacing.sm, gap: spacing.lg },
  pulseItem: { flexDirection: "row", alignItems: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: spacing.sm },
  gridItem: { width: "100%", marginBottom: spacing.md },
  gridItemHalf: { width: "49%" },
});
