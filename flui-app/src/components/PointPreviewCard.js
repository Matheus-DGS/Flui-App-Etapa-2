import React from "react";
import { View, Text, StyleSheet, Pressable, useWindowDimensions } from "react-native";
import Animated, {
  SlideInDown,
  SlideOutDown,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget, shadow } from "../theme/spacing";
import { spring } from "../theme/motion";
import { STATUS } from "../data/mockData";
import {
  formatDistance,
  formatMinutes,
  formatPricePerKwh,
  isPointCompatible,
  maxPower,
  totalAvailable,
  totalConnectors,
} from "../utils/charging";
import { useMotion } from "../utils/accessibility";
import StatusBadge from "./StatusBadge";
import PrimaryButton from "./PrimaryButton";
import FavoriteButton from "./FavoriteButton";
import { StarRatingDisplay } from "./StarRating";
import ScoreRing from "./ScoreRing";

// Prévia do ponto sobre o mapa: tudo que o motorista precisa para decidir
// "vou ou não vou" sem sair do mapa — status, vagas livres, potência,
// preço, nota da comunidade, FluiScore e o tempo estimado para o carro
// dele. Arrastar para baixo fecha (além do botão ✕).
export default function PointPreviewCard({
  point,
  summary,
  estimate,
  vehicle,
  onClose,
  onViewDetails,
  onDirections,
  bottomOffset = 0,
}) {
  const { width } = useWindowDimensions();
  const { reduceMotion, anim } = useMotion();
  const translateY = useSharedValue(0);

  const pan = Gesture.Pan()
    .activeOffsetY(10)
    .onUpdate((e) => {
      translateY.value = Math.max(0, e.translationY);
    })
    .onEnd((e) => {
      if (e.translationY > 80 || e.velocityY > 800) {
        runOnJS(onClose)();
      } else {
        translateY.value = withSpring(0, spring.snappy);
      }
    });

  const dragStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

  if (!point) return null;

  const compatible = isPointCompatible(vehicle, point);
  const isWide = width >= 768;

  return (
    <Animated.View
      entering={anim(SlideInDown.springify().damping(18).mass(0.9))}
      exiting={anim(SlideOutDown.duration(200))}
      style={[styles.wrap, { bottom: bottomOffset + spacing.md }, isWide && styles.wrapWide]}
    >
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.card, reduceMotion ? null : dragStyle]} accessibilityViewIsModal={false}>
          <View style={styles.handle} importantForAccessibility="no" />

          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text
                style={[typography.h3, { color: colors.textPrimary }]}
                numberOfLines={2}
                allowFontScaling
                accessibilityRole="header"
              >
                {point.name}
              </Text>
              <Text
                style={[typography.body, { color: colors.textSecondary, marginTop: 2 }]}
                numberOfLines={1}
                allowFontScaling
              >
                {formatDistance(point.distanceKm)} · {point.address.split("—")[0].trim()}
              </Text>
            </View>
            <FavoriteButton point={point} />
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [styles.closeBtn, pressed && { backgroundColor: colors.backgroundAlt }]}
              accessibilityRole="button"
              accessibilityLabel="Fechar prévia do ponto"
            >
              <MaterialCommunityIcons name="close" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.statsRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.metaRow}>
                <StatusBadge status={point.status} label={STATUS[point.status]?.label} size="sm" />
                <Meta icon="ev-station" text={`${totalAvailable(point)}/${totalConnectors(point)} livres`} />
                <Meta icon="lightning-bolt-outline" text={`até ${maxPower(point)} kW`} />
                <Meta icon="cash" text={formatPricePerKwh(point.pricePerKwh)} />
              </View>
              <View style={{ marginTop: spacing.sm }}>
                <StarRatingDisplay value={summary?.average || 0} count={summary?.count || 0} size={14} />
              </View>
            </View>
            {summary?.count > 0 && <ScoreRing score={summary.score} size={54} stroke={5} />}
          </View>

          {vehicle && (
            <View style={[styles.estimate, !compatible && styles.estimateBad]} accessible>
              <MaterialCommunityIcons
                name={compatible ? "car-electric" : "power-plug-off-outline"}
                size={18}
                color={compatible ? colors.primaryDark : colors.danger}
              />
              <Text
                style={[
                  typography.bodyStrong,
                  { color: compatible ? colors.primaryDark : colors.danger, marginLeft: spacing.sm, flex: 1 },
                ]}
                allowFontScaling
              >
                {compatible && estimate
                  ? `≈ ${formatMinutes(estimate.minutes)} · R$ ${estimate.cost.toFixed(2).replace(".", ",")} para seu ${vehicle.model}`
                  : `Nenhum conector compatível com seu ${vehicle.model}`}
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            <PrimaryButton
              label="Rota"
              variant="outline"
              icon={(c) => <MaterialCommunityIcons name="navigation-variant-outline" size={18} color={c} />}
              onPress={() => onDirections(point)}
              style={{ flex: 1, marginRight: spacing.sm, paddingHorizontal: spacing.md }}
              accessibilityLabel={`Traçar rota até ${point.name}`}
              accessibilityHint="Abre o app de mapas do celular com a rota"
            />
            <PrimaryButton
              label="Ver ficha completa"
              onPress={() => onViewDetails(point.id)}
              style={{ flex: 1.6, paddingHorizontal: spacing.md }}
              accessibilityHint="Abre a ficha com conectores, movimento do dia e avaliações"
            />
          </View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

function Meta({ icon, text }) {
  return (
    <View style={styles.meta}>
      <MaterialCommunityIcons name={icon} size={14} color={colors.textSecondary} />
      <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 3 }]} allowFontScaling>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: spacing.md, right: spacing.md },
  wrapWide: { left: undefined, right: spacing.lg, width: 420 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    paddingTop: spacing.sm,
    ...shadow.lg,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.borderStrong,
    alignSelf: "center",
    marginBottom: spacing.sm,
  },
  headerRow: { flexDirection: "row", alignItems: "flex-start" },
  closeBtn: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: minTouchTarget / 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -spacing.sm,
  },
  statsRow: { flexDirection: "row", alignItems: "center", marginTop: spacing.sm },
  metaRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.md },
  meta: { flexDirection: "row", alignItems: "center" },
  estimate: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.md,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  estimateBad: { backgroundColor: colors.dangerLight },
  actions: { flexDirection: "row", marginTop: spacing.md },
});
