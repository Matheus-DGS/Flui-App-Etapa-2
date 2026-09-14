import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import { estimateCharge, formatCurrency, formatMinutes, formatMinutesSpoken } from "../utils/charging";
import { useMotion } from "../utils/accessibility";

// "Para o seu carro" — responde, antes de o motorista sair de casa:
// o carregador serve? quanto tempo? quanto custa? quantos km eu ganho?
// Sem carro cadastrado, vira um convite para configurar o perfil.
export default function ChargeEstimateCard({ point, vehicle, batteryPct, targetPct, onConfigure }) {
  const { anim } = useMotion();

  if (!vehicle) {
    return (
      <Pressable
        onPress={onConfigure}
        style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
        accessibilityRole="button"
        accessibilityLabel="Informe seu carro para ver tempo e custo estimados de recarga neste ponto"
      >
        <View style={styles.ctaIcon}>
          <MaterialCommunityIcons name="car-electric-outline" size={24} color={colors.primary} />
        </View>
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <Text style={[typography.bodyStrong, { color: colors.textOnDark }]} allowFontScaling>
            Quanto tempo leva para o seu carro?
          </Text>
          <Text style={[typography.caption, { color: colors.textOnDarkMuted, marginTop: 2 }]} allowFontScaling>
            Informe seu modelo e veja tempo, custo e autonomia estimados.
          </Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textOnDarkMuted} />
      </Pressable>
    );
  }

  const estimate = estimateCharge(point, vehicle, batteryPct, targetPct);

  if (!estimate.compatible) {
    return (
      <View style={[styles.card, styles.incompatible]} accessible accessibilityRole="alert">
        <MaterialCommunityIcons name="power-plug-off-outline" size={22} color={colors.danger} />
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <Text style={[typography.bodyStrong, { color: colors.danger }]} allowFontScaling>
            Incompatível com seu {vehicle.model}
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]} allowFontScaling>
            Nenhum conector deste ponto atende ao seu carro. Procure um ponto com{" "}
            {vehicle.connectors.map((c) => c.toUpperCase().replace("TIPO2", "Tipo 2")).join(" ou ")}.
          </Text>
        </View>
      </View>
    );
  }

  const spoken = `Para o seu ${vehicle.model}, de ${batteryPct} a ${targetPct} por cento: cerca de ${formatMinutesSpoken(
    estimate.minutes,
  )}, custo estimado ${estimate.cost === 0 ? "gratuito" : `${estimate.cost.toFixed(2).replace(".", ",")} reais`}, mais ${
    estimate.addedRangeKm
  } quilômetros de autonomia, usando conector ${estimate.connectorLabel} a ${estimate.powerKw} quilowatts.`;

  return (
    <Animated.View entering={anim(FadeIn.duration(300))} style={styles.card}>
      <View style={styles.headerRow}>
        <MaterialCommunityIcons name="car-electric" size={18} color={colors.primaryDark} />
        <Text style={[typography.label, { color: colors.primaryDark, marginLeft: 6, flex: 1 }]} allowFontScaling>
          PARA O SEU {vehicle.model.toUpperCase()} · {batteryPct}% → {targetPct}%
        </Text>
        {onConfigure && (
          <Pressable
            onPress={onConfigure}
            style={styles.tuneBtn}
            accessibilityRole="button"
            accessibilityLabel="Ajustar bateria e carro"
          >
            <MaterialCommunityIcons name="tune-variant" size={18} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>

      <View accessible accessibilityLabel={spoken}>
        <View style={styles.metrics}>
          <Metric icon="timer-outline" value={formatMinutes(estimate.minutes)} label="tempo estimado" highlight />
          <Metric icon="cash" value={formatCurrency(estimate.cost)} label="custo estimado" />
          <Metric icon="road-variant" value={`+${estimate.addedRangeKm} km`} label="de autonomia" />
        </View>

        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.md }]} allowFontScaling>
          Usando {estimate.connectorLabel} a {estimate.powerKw} kW
          {estimate.limitedByCar ? ` (limite do seu carro; o carregador entrega ${estimate.connector.powerKw} kW)` : ""}
          {estimate.hasFreeSpot ? " · vaga livre agora" : " · sem vaga livre neste conector agora"}.
        </Text>
      </View>
    </Animated.View>
  );
}

function Metric({ icon, value, label, highlight }) {
  return (
    <View style={styles.metric}>
      <MaterialCommunityIcons name={icon} size={16} color={highlight ? colors.primaryDark : colors.textSecondary} />
      <Text
        style={[
          typography.statNumber,
          { color: highlight ? colors.primaryDark : colors.textPrimary, marginTop: 2, fontSize: 18 },
        ]}
        allowFontScaling
      >
        {value}
      </Text>
      <Text style={[typography.caption, { color: colors.textSecondary }]} allowFontScaling>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  incompatible: { backgroundColor: colors.dangerLight, flexDirection: "row", alignItems: "flex-start" },
  headerRow: { flexDirection: "row", alignItems: "center", minHeight: 24 },
  tuneBtn: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: -spacing.md,
    marginRight: -spacing.md,
  },
  metrics: { flexDirection: "row", flexWrap: "wrap", marginTop: spacing.md, gap: spacing.md },
  metric: { flexGrow: 1, flexBasis: 90 },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceDark,
    borderRadius: radius.lg,
    padding: spacing.lg,
    minHeight: minTouchTarget + 20,
  },
  ctaIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceDarkAlt,
    alignItems: "center",
    justifyContent: "center",
  },
});
