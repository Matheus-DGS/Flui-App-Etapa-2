import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Linking, Platform } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import { getPointById, STATUS, CONNECTOR_TYPES } from "../data/mockData";
import { PointDetailSkeleton } from "../components/LoadingSkeleton";
import StatusBadge from "../components/StatusBadge";
import AmenityChip from "../components/AmenityChip";
import SectionTitle from "../components/SectionTitle";
import PrimaryButton from "../components/PrimaryButton";

export default function PointDetailScreen({ route, navigation }) {
  const { pointId } = route.params;
  const point = getPointById(pointId);
  const insets = useSafeAreaInsets();

  // Simula a latência de uma chamada de API real e mostra o skeleton —
  // demonstra o estado de carregamento pedido nos critérios de motion design.
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 550);
    return () => clearTimeout(t);
  }, [pointId]);

  if (!point) {
    return (
      <View style={styles.centered}>
        <Text style={typography.body}>Ponto de recarga não encontrado.</Text>
      </View>
    );
  }

  const handleOpenDirections = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const label = encodeURIComponent(point.name);
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${point.lat},${point.lng}`,
      android: `geo:0,0?q=${point.lat},${point.lng}(${label})`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${point.lat},${point.lng}`,
    });
    Linking.openURL(url).catch(() =>
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${point.lat},${point.lng}`)
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <MaterialCommunityIcons name="arrow-left" size={22} color={colors.white} />
        </Pressable>
        <Text style={[typography.h3, { color: colors.white, flex: 1, marginLeft: spacing.sm }]} numberOfLines={1} allowFontScaling>
          {point.name}
        </Text>
      </View>

      {loading ? (
        <PointDetailSkeleton />
      ) : (
        <Animated.View entering={FadeIn.duration(280)} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxxl }}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryTop}>
                <StatusBadge status={point.status} label={STATUS[point.status]?.label} />
                <Text style={[typography.label, { color: colors.textMuted }]} allowFontScaling>
                  {point.operator}
                </Text>
              </View>
              <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]} allowFontScaling>
                {point.address}
              </Text>

              <View style={styles.statsRow}>
                <Stat icon="map-marker-distance" value={`${point.distanceKm} km`} label="distância" />
                <Stat icon="currency-usd" value={`R$ ${point.pricePerKwh.toFixed(2)}`} label="por kWh" />
                <Stat
                  icon="lightning-bolt"
                  value={`${Math.max(...point.connectors.map((c) => c.powerKw))} kW`}
                  label="potência máx."
                />
              </View>

              <PrimaryButton
                label="Como chegar"
                icon={<MaterialCommunityIcons name="navigation-variant-outline" size={18} color={colors.white} />}
                onPress={handleOpenDirections}
                style={{ marginTop: spacing.lg }}
                accessibilityHint="Abre o Google Maps com a rota até este ponto de recarga"
              />
            </View>

            <View style={styles.body}>
              <SectionTitle icon="ev-plug-ccs2">Carregadores e conectores</SectionTitle>
              {point.connectors.map((connector, idx) => {
                const meta = CONNECTOR_TYPES.find((t) => t.id === connector.type);
                return (
                  <View key={idx} style={styles.connectorRow}>
                    <View style={styles.connectorIconWrap}>
                      <MaterialCommunityIcons name={meta?.icon || "ev-plug-type2"} size={20} color={colors.primaryDark} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} allowFontScaling>
                        {meta?.label || connector.type} · {connector.powerKw} kW
                      </Text>
                      <Text style={[typography.caption, { color: colors.textSecondary }]} allowFontScaling>
                        {connector.available} de {connector.total} disponíveis agora
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.availabilityDot,
                        { backgroundColor: connector.available > 0 ? colors.available : colors.busy },
                      ]}
                    />
                  </View>
                );
              })}

              <SectionTitle icon="clock-outline">Horário e movimento</SectionTitle>
              <InfoRow icon="clock-time-four-outline" label="Funcionamento" value={point.operatingHours} />
              <InfoRow icon="chart-line-variant" label="Período de menor movimento" value={point.lowTraffic} />

              <SectionTitle icon="silverware-fork-knife">Comodidades próximas</SectionTitle>
              <View style={styles.amenitiesWrap}>
                {point.amenities.map((id) => (
                  <AmenityChip key={id} id={id} />
                ))}
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      )}
    </View>
  );
}

function Stat({ icon, value, label }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <MaterialCommunityIcons name={icon} size={16} color={colors.primaryDark} />
      <Text style={[typography.statNumber, { color: colors.textPrimary, marginTop: 4 }]} allowFontScaling>
        {value}
      </Text>
      <Text style={[typography.caption, { color: colors.textMuted }]} allowFontScaling>
        {label}
      </Text>
    </View>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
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
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  backBtn: {
    width: minTouchTarget - 8,
    height: minTouchTarget - 8,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -spacing.sm,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    margin: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stat: { alignItems: "center", flex: 1 },
  body: { paddingHorizontal: spacing.lg },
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
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  availabilityDot: { width: 10, height: 10, borderRadius: 5, marginLeft: spacing.sm },
  infoRow: {
    flexDirection: "row",
    marginBottom: spacing.md,
  },
  amenitiesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: spacing.xs,
  },
});
