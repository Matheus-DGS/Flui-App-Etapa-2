import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Pressable, Share } from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  interpolate,
  Extrapolation,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget, shadow, MAX_CONTENT_WIDTH } from "../theme/spacing";
import { getPointById, STATUS, CONNECTOR_TYPES, PAYMENT_METHODS } from "../data/mockData";
import { useSettings } from "../context/SettingsContext";
import { useReviews } from "../context/ReviewsContext";
import { useHistory } from "../context/HistoryContext";
import { useToast } from "../context/ToastContext";
import {
  effectivePower,
  formatDistance,
  formatPricePerKwh,
  isConnectorCompatible,
  maxPower,
  totalAvailable,
  totalConnectors,
} from "../utils/charging";
import { openStatusLabel } from "../utils/hours";
import { openDirections } from "../utils/directions";
import { useMotion } from "../utils/accessibility";
import haptics from "../utils/haptics";

import { PointDetailSkeleton } from "../components/LoadingSkeleton";
import StatusBadge from "../components/StatusBadge";
import AmenityChip from "../components/AmenityChip";
import SectionTitle from "../components/SectionTitle";
import PrimaryButton from "../components/PrimaryButton";
import FavoriteButton from "../components/FavoriteButton";
import ChargeEstimateCard from "../components/ChargeEstimateCard";
import OccupancyChart from "../components/OccupancyChart";
import RatingSummary from "../components/RatingSummary";
import ReviewCard from "../components/ReviewCard";
import { StarRatingDisplay } from "../components/StarRating";
import ScoreRing from "../components/ScoreRing";

const HERO_HEIGHT = 150;

// Ficha do ponto — organizada pela ordem das perguntas do motorista:
// 1. "Posso ir?"          status, aberto agora, vagas, distância, preço, nota
// 2. "Serve pro meu carro?" estimativa de tempo/custo + conectores compatíveis
// 3. "Vai ter fila?"       movimento ao longo do dia
// 4. "Como chego e pago?"  onde fica a vaga, acesso, estacionamento, pagamento
// 5. "Vale esperar aqui?"  comodidades
// 6. "Quem já foi, recomenda?" FluiScore e avaliações
// Ações principais ("Como chegar" e "Avaliar") ficam fixas no rodapé, ao
// alcance do polegar. Motion: o título grande do topo sobe com parallax e
// reaparece compacto na barra superior conforme a rolagem.
export default function PointDetailScreen({ route, navigation }) {
  const { pointId } = route.params;
  const point = getPointById(pointId);
  const insets = useSafeAreaInsets();
  const { anim, reduceMotion } = useMotion();

  const { vehicle, batteryPct, targetPct } = useSettings();
  const { summaries, getReviews, getMyReview, toggleHelpful } = useReviews();
  const { logEvent } = useHistory();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const logged = useRef(false);
  const scrollY = useSharedValue(0);

  // Simula a latência de uma chamada de API real e mostra o skeleton.
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), reduceMotion ? 250 : 550);
    return () => clearTimeout(t);
  }, [pointId]);

  useEffect(() => {
    if (point && !logged.current) {
      logged.current = true;
      logEvent("view", point.id);
    }
  }, [point]);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const heroStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, HERO_HEIGHT * 0.7], [1, 0], Extrapolation.CLAMP),
    transform: [
      {
        translateY: reduceMotion
          ? 0
          : interpolate(scrollY.value, [0, HERO_HEIGHT], [0, -HERO_HEIGHT * 0.35], Extrapolation.CLAMP),
      },
    ],
  }));
  const headerTitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [HERO_HEIGHT * 0.5, HERO_HEIGHT * 0.9], [0, 1], Extrapolation.CLAMP),
  }));

  if (!point) {
    return (
      <View style={styles.centered}>
        <Text style={typography.body}>Ponto de recarga não encontrado.</Text>
      </View>
    );
  }

  const summary = summaries[point.id];
  const reviews = getReviews(point.id);
  const myReview = getMyReview(point.id);
  const open = openStatusLabel(point.operatingHours);

  const handleDirections = () => {
    haptics.medium();
    logEvent("route", point.id);
    openDirections(point);
  };

  const handleShare = async () => {
    haptics.light();
    try {
      await Share.share({
        message: `${point.name} — ${point.address}. Até ${maxPower(point)} kW, ${formatPricePerKwh(point.pricePerKwh)}. Encontrei no Flui ⚡ https://www.google.com/maps/search/?api=1&query=${point.lat},${point.lng}`,
      });
    } catch {
      showToast({ message: "Não foi possível compartilhar agora", icon: "alert-circle-outline" });
    }
  };

  const goReview = () => navigation.navigate("WriteReview", { pointId: point.id });
  const goProfile = () => navigation.navigate("Tabs", { screen: "ProfileTab" });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="light" />

      {/* Barra superior fixa */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.xs }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.6 }]}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.white} />
        </Pressable>
        <Animated.Text
          style={[typography.h3, styles.headerTitle, headerTitleStyle]}
          numberOfLines={1}
          allowFontScaling
          importantForAccessibility="no"
          accessibilityElementsHidden
        >
          {point.name}
        </Animated.Text>
        <Pressable
          onPress={handleShare}
          style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.6 }]}
          accessibilityRole="button"
          accessibilityLabel="Compartilhar ponto de recarga"
        >
          <MaterialCommunityIcons name="share-variant-outline" size={22} color={colors.white} />
        </Pressable>
        <FavoriteButton point={point} variant="dark" size={24} />
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <View style={[styles.heroBg, { height: 90 }]} />
          <PointDetailSkeleton />
        </View>
      ) : (
        <Animated.View entering={anim(FadeIn.duration(280))} style={{ flex: 1 }}>
          <Animated.ScrollView
            onScroll={onScroll}
            scrollEventThrottle={16}
            contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
          >
            {/* Hero escuro com parallax */}
            <View style={styles.heroBg}>
              <Animated.View style={[styles.heroContent, heroStyle]}>
                <Text style={[typography.h1, { color: colors.textOnDark }]} accessibilityRole="header" allowFontScaling>
                  {point.name}
                </Text>
                <Text
                  style={[typography.body, { color: colors.textOnDarkMuted, marginTop: spacing.xs }]}
                  allowFontScaling
                >
                  {point.address}
                </Text>
                <View style={styles.heroTags}>
                  <HeroTag icon="office-building-outline" label={point.operator} />
                  {point.renewable && <HeroTag icon="leaf" label="100% renovável" highlight />}
                  <HeroTag icon={open.open ? "door-open" : "door-closed"} label={open.label} highlight={open.open} />
                </View>
              </Animated.View>
            </View>

            <View style={styles.content}>
              {/* 1. Posso ir? */}
              <Animated.View entering={anim(FadeInDown.delay(60).duration(320))} style={styles.summaryCard}>
                <View style={styles.summaryTop}>
                  <View style={{ flex: 1 }}>
                    <StatusBadge status={point.status} label={STATUS[point.status]?.label} />
                    <View style={{ marginTop: spacing.sm }}>
                      <StarRatingDisplay value={summary?.average || 0} count={summary?.count || 0} size={16} />
                    </View>
                  </View>
                  <Pressable
                    onPress={() => navigation.navigate("Reviews", { pointId: point.id })}
                    accessibilityRole="button"
                    accessibilityLabel="Ver avaliações e FluiScore"
                    style={{ alignItems: "center" }}
                  >
                    <ScoreRing score={summary?.score ?? null} size={60} stroke={6} />
                    <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]} allowFontScaling>
                      FluiScore
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.statsRow}>
                  <Stat icon="map-marker-distance" value={formatDistance(point.distanceKm)} label="distância" />
                  <Stat
                    icon="ev-station"
                    value={`${totalAvailable(point)}/${totalConnectors(point)}`}
                    label="vagas livres"
                  />
                  <Stat icon="lightning-bolt" value={`${maxPower(point)} kW`} label="potência máx." />
                  <Stat
                    icon="cash"
                    value={formatPricePerKwh(point.pricePerKwh).replace("/kWh", "")}
                    label={point.pricePerKwh ? "por kWh" : "recarga"}
                  />
                </View>
              </Animated.View>

              {/* 2. Serve pro meu carro? */}
              <Animated.View entering={anim(FadeInDown.delay(120).duration(320))}>
                <ChargeEstimateCard
                  point={point}
                  vehicle={vehicle}
                  batteryPct={batteryPct}
                  targetPct={targetPct}
                  onConfigure={goProfile}
                />
              </Animated.View>

              <SectionTitle icon="ev-plug-ccs2">Carregadores e conectores</SectionTitle>
              {point.connectors.map((connector, idx) => (
                <ConnectorRow key={idx} connector={connector} vehicle={vehicle} />
              ))}

              {/* 3. Vai ter fila? */}
              <SectionTitle icon="chart-bar">Movimento ao longo do dia</SectionTitle>
              <View style={styles.card}>
                <OccupancyChart occupancy={point.occupancy} lowTraffic={point.lowTraffic} />
              </View>

              {/* 4. Como chego e pago? */}
              <SectionTitle icon="map-marker-path">Como encontrar e pagar</SectionTitle>
              <View style={styles.card}>
                <InfoRow icon="sign-direction" label="Onde fica a vaga" value={point.findTip} />
                <InfoRow
                  icon="clock-time-four-outline"
                  label="Funcionamento"
                  value={`${point.operatingHours} · ${open.label}`}
                />
                <InfoRow icon="account-group-outline" label="Acesso" value={point.access} />
                <InfoRow icon="parking" label="Estacionamento" value={point.parking} />
                <InfoRow icon="timer-sand" label="Taxa de ociosidade" value={point.idleFee} />
                <View style={styles.infoRow}>
                  <MaterialCommunityIcons
                    name="wallet-outline"
                    size={20}
                    color={colors.primaryDark}
                    style={{ marginTop: 2 }}
                  />
                  <View style={{ marginLeft: spacing.md, flex: 1 }}>
                    <Text style={[typography.label, { color: colors.textMuted }]} allowFontScaling>
                      Formas de pagamento
                    </Text>
                    <View style={styles.paymentWrap}>
                      {point.payment.map((id) => (
                        <View
                          key={id}
                          style={styles.paymentChip}
                          accessible
                          accessibilityLabel={PAYMENT_METHODS[id].label}
                        >
                          <MaterialCommunityIcons name={PAYMENT_METHODS[id].icon} size={14} color={colors.secondary} />
                          <Text style={[typography.label, { color: colors.secondary, marginLeft: 4 }]} allowFontScaling>
                            {PAYMENT_METHODS[id].label}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              </View>

              {/* 5. Vale esperar aqui? */}
              <SectionTitle icon="coffee-outline">Comodidades próximas</SectionTitle>
              <View style={styles.amenitiesWrap}>
                {point.amenities.map((id) => (
                  <AmenityChip key={id} id={id} />
                ))}
              </View>

              {/* 6. Quem já foi recomenda? */}
              <SectionTitle
                icon="star-outline"
                actionLabel={reviews.length ? `Ver todas (${reviews.length})` : undefined}
                onAction={() => navigation.navigate("Reviews", { pointId: point.id })}
                actionAccessibilityLabel={`Ver todas as ${reviews.length} avaliações`}
              >
                Avaliações
              </SectionTitle>
              <RatingSummary summary={summary} />

              <View style={{ marginTop: spacing.md }}>
                {reviews.slice(0, 2).map((r) => (
                  <ReviewCard key={r.id} review={r} onToggleHelpful={toggleHelpful} onEdit={goReview} />
                ))}
              </View>

              <PrimaryButton
                label={myReview ? "Editar minha avaliação" : "Avaliar este ponto"}
                variant="soft"
                icon={(c) => (
                  <MaterialCommunityIcons
                    name={myReview ? "pencil-outline" : "star-plus-outline"}
                    size={18}
                    color={c}
                  />
                )}
                onPress={goReview}
                style={{ marginTop: spacing.xs }}
                accessibilityHint="Conte se conseguiu carregar, quanto esperou e dê notas por aspecto"
              />
            </View>
          </Animated.ScrollView>

          {/* Ações fixas no rodapé */}
          <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.md }]}>
            <View style={styles.bottomBarInner}>
              <PrimaryButton
                label={myReview ? "Editar" : "Avaliar"}
                variant="outline"
                icon={(c) => <MaterialCommunityIcons name="star-outline" size={18} color={c} />}
                onPress={goReview}
                size="lg"
                style={{ flex: 1, marginRight: spacing.sm, paddingHorizontal: spacing.md }}
                accessibilityLabel={myReview ? "Editar minha avaliação deste ponto" : "Avaliar este ponto"}
              />
              <PrimaryButton
                label="Como chegar"
                icon={(c) => <MaterialCommunityIcons name="navigation-variant" size={18} color={c} />}
                onPress={handleDirections}
                size="lg"
                style={{ flex: 1.6 }}
                accessibilityHint="Abre o app de mapas do celular com a rota até este ponto"
              />
            </View>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

function HeroTag({ icon, label, highlight }) {
  return (
    <View style={[styles.heroTag, highlight && styles.heroTagHighlight]}>
      <MaterialCommunityIcons name={icon} size={14} color={highlight ? colors.primary : colors.textOnDarkMuted} />
      <Text
        style={[typography.label, { color: highlight ? colors.textOnDark : colors.textOnDarkMuted, marginLeft: 4 }]}
        allowFontScaling
      >
        {label}
      </Text>
    </View>
  );
}

function Stat({ icon, value, label }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <MaterialCommunityIcons name={icon} size={16} color={colors.primaryDark} />
      <Text
        style={[typography.statNumber, { color: colors.textPrimary, marginTop: 4, fontSize: 17 }]}
        allowFontScaling
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
      <Text style={[typography.caption, { color: colors.textMuted }]} allowFontScaling>
        {label}
      </Text>
    </View>
  );
}

function ConnectorRow({ connector, vehicle }) {
  const meta = CONNECTOR_TYPES.find((t) => t.id === connector.type);
  const compatible = isConnectorCompatible(vehicle, connector);
  const power = effectivePower(vehicle, connector);
  const ratio = connector.available / connector.total;

  const spoken = `${meta?.label}, ${connector.powerKw} quilowatts, ${connector.available} de ${connector.total} disponíveis${
    vehicle
      ? compatible
        ? `, compatível com seu carro${power < connector.powerKw ? `, que carrega a até ${power} quilowatts aqui` : ""}`
        : ", incompatível com seu carro"
      : ""
  }`;

  return (
    <View
      style={[styles.connectorRow, vehicle && !compatible && { opacity: 0.6 }]}
      accessible
      accessibilityLabel={spoken}
    >
      <View style={styles.connectorIconWrap}>
        <MaterialCommunityIcons name={meta?.icon || "ev-plug-type2"} size={22} color={colors.primaryDark} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} allowFontScaling>
          {meta?.label || connector.type} · {connector.powerKw} kW {meta?.current}
        </Text>
        <View style={styles.availTrack}>
          <View
            style={[
              styles.availFill,
              { width: `${ratio * 100}%`, backgroundColor: connector.available > 0 ? colors.available : colors.busy },
            ]}
          />
        </View>
        <Text style={[typography.caption, { color: colors.textSecondary }]} allowFontScaling>
          {connector.available} de {connector.total} disponíveis agora
        </Text>
      </View>
      {vehicle && (
        <View style={[styles.compatTag, !compatible && styles.compatTagBad]}>
          <MaterialCommunityIcons
            name={compatible ? "check" : "close"}
            size={12}
            color={compatible ? colors.primaryDark : colors.danger}
          />
          <Text
            style={[
              typography.label,
              { color: compatible ? colors.primaryDark : colors.danger, marginLeft: 2, fontSize: 11 },
            ]}
            allowFontScaling
          >
            {compatible ? (power < connector.powerKw ? `seu carro: ${power} kW` : "compatível") : "incompatível"}
          </Text>
        </View>
      )}
    </View>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow} accessible accessibilityLabel={`${label}: ${value}`}>
      <MaterialCommunityIcons name={icon} size={20} color={colors.primaryDark} style={{ marginTop: 2 }} />
      <View style={{ marginLeft: spacing.md, flex: 1 }}>
        <Text style={[typography.label, { color: colors.textMuted }]} allowFontScaling>
          {label}
        </Text>
        <Text style={[typography.bodyLg, { color: colors.textPrimary, marginTop: 2 }]} allowFontScaling>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    backgroundColor: colors.surfaceDark,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xs,
    zIndex: 2,
  },
  headerBtn: { width: minTouchTarget, height: minTouchTarget, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: colors.white, flex: 1, marginHorizontal: spacing.xs },
  loadingWrap: { flex: 1 },
  heroBg: { backgroundColor: colors.surfaceDark, minHeight: HERO_HEIGHT, paddingBottom: 56 },
  heroContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
  },
  heroTags: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.md },
  heroTag: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.borderOnDark,
  },
  heroTagHighlight: { backgroundColor: colors.surfaceDarkAlt, borderColor: "rgba(0,200,150,0.4)" },
  content: {
    paddingHorizontal: spacing.lg,
    marginTop: -44,
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
  },
  summaryCard: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    ...shadow.md,
  },
  summaryTop: { flexDirection: "row", alignItems: "center" },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stat: { alignItems: "center", flex: 1, paddingHorizontal: 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  connectorRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  connectorIconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  availTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.backgroundAlt,
    marginVertical: 6,
    overflow: "hidden",
  },
  availFill: { height: "100%", borderRadius: 3 },
  compatTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 3,
    marginLeft: spacing.sm,
  },
  compatTagBad: { backgroundColor: colors.dangerLight },
  infoRow: { flexDirection: "row", marginBottom: spacing.md },
  paymentWrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.xs },
  paymentChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.secondaryLight,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  amenitiesWrap: { flexDirection: "row", flexWrap: "wrap", marginTop: spacing.xs },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    ...shadow.lg,
  },
  bottomBarInner: { flexDirection: "row", width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" },
});
