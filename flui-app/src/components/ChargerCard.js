import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, { FadeInDown, FadeOutLeft, LinearTransition } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius } from "../theme/spacing";
import { staggerDelay } from "../theme/motion";
import { STATUS, CONNECTOR_TYPES } from "../data/mockData";
import { formatDistance, formatMinutes, formatPricePerKwh, isPointCompatible, maxPower } from "../utils/charging";
import { formatRating } from "../utils/ratings";
import { statusSpoken, useMotion } from "../utils/accessibility";
import { useFavorites } from "../context/FavoritesContext";
import StatusBadge from "./StatusBadge";
import FavoriteButton from "./FavoriteButton";
import PressableScale from "./PressableScale";

// Card de ponto usado em Busca e Favoritos.
// Mostra o essencial para decidir sem abrir a ficha: status, distância,
// conectores, nota + FluiScore e — se houver carro no perfil — o tempo
// estimado de recarga ou o aviso de incompatibilidade.
export default function ChargerCard({ point, onPress, index = 0, summary, estimate, vehicle, style, footer }) {
  const { anim } = useMotion();
  const { isFavorite } = useFavorites();
  const favorite = isFavorite(point.id);
  const compatible = isPointCompatible(vehicle, point);
  const connectorLabels = point.connectors
    .map((c) => CONNECTOR_TYPES.find((t) => t.id === c.type)?.short)
    .filter(Boolean)
    .join(" · ");

  const ratingSpoken = summary?.count
    ? `, nota ${formatRating(summary.average)}, FluiScore ${formatRating(summary.score)}`
    : "";
  const estimateSpoken = vehicle
    ? compatible && estimate
      ? `, cerca de ${estimate.minutes} minutos de recarga para seu carro`
      : ", incompatível com seu carro"
    : "";

  return (
    <Animated.View
      entering={anim(FadeInDown.delay(staggerDelay(index)).duration(320))}
      exiting={anim(FadeOutLeft.duration(220))}
      layout={anim(LinearTransition.springify().damping(20))}
      style={style}
    >
      <PressableScale
        onPress={() => onPress(point.id)}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        accessibilityRole="button"
        accessibilityLabel={`${favorite ? "Favorito, " : ""}${point.name}, ${statusSpoken(point.status)}, a ${point.distanceKm} quilômetros${ratingSpoken}${estimateSpoken}`}
        accessibilityHint="Toque para ver a ficha completa deste ponto de recarga"
      >
        <View style={styles.topRow}>
          <View style={styles.iconWrap}>
            <MaterialCommunityIcons name="ev-station" size={24} color={colors.primaryDark} />
          </View>

          <View style={{ flex: 1, marginLeft: spacing.md, marginRight: 36 }}>
            <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} numberOfLines={2} allowFontScaling>
              {point.name}
            </Text>
            <Text
              style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}
              numberOfLines={1}
              allowFontScaling
            >
              {formatDistance(point.distanceKm)} · {connectorLabels} · até {maxPower(point)} kW
            </Text>
          </View>
        </View>

        <View style={styles.metaRow}>
          <StatusBadge status={point.status} label={STATUS[point.status]?.label} size="sm" />
          {summary?.count > 0 && (
            <View style={styles.meta}>
              <MaterialCommunityIcons name="star" size={13} color="#F5A300" />
              <Text style={[typography.label, styles.metaText]} allowFontScaling>
                {formatRating(summary.average)} ({summary.count})
              </Text>
            </View>
          )}
          <Text style={[typography.label, styles.metaText]} allowFontScaling>
            {formatPricePerKwh(point.pricePerKwh)}
          </Text>
          {point.renewable && (
            <View style={styles.meta}>
              <MaterialCommunityIcons name="leaf" size={13} color={colors.primaryDark} />
              <Text style={[typography.label, { color: colors.primaryDark, marginLeft: 2 }]} allowFontScaling>
                Renovável
              </Text>
            </View>
          )}
        </View>

        {vehicle && (
          <View style={[styles.estimate, !compatible && styles.estimateBad]}>
            <MaterialCommunityIcons
              name={compatible ? "timer-outline" : "power-plug-off-outline"}
              size={15}
              color={compatible ? colors.primaryDark : colors.danger}
            />
            <Text
              style={[
                typography.label,
                { color: compatible ? colors.primaryDark : colors.danger, marginLeft: 6, flex: 1 },
              ]}
              allowFontScaling
            >
              {compatible && estimate
                ? `≈ ${formatMinutes(estimate.minutes)} para ${vehicle.model} chegar à meta`
                : `Incompatível com ${vehicle.model}`}
            </Text>
          </View>
        )}
        {footer}
      </PressableScale>

      {/* Fora do card clicável: dois botões não podem ficar um dentro do outro
          (leitores de tela e navegação por teclado não alcançariam o coração) */}
      <FavoriteButton point={point} size={20} style={styles.favorite} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  favorite: { position: "absolute", top: 2, right: 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPressed: { backgroundColor: colors.backgroundAlt },
  topRow: { flexDirection: "row", alignItems: "flex-start" },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  metaRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.md, marginTop: spacing.sm },
  meta: { flexDirection: "row", alignItems: "center" },
  metaText: { color: colors.textSecondary, marginLeft: 2 },
  estimate: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  estimateBad: { backgroundColor: colors.dangerLight },
});
