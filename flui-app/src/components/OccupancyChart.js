import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming, Easing } from "react-native-reanimated";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius } from "../theme/spacing";
import { useReduceMotion } from "../utils/accessibility";
import haptics from "../utils/haptics";

const CHART_HEIGHT = 96;
const HOURS_SHOWN = [6, 9, 12, 15, 18, 21];

function levelLabel(value) {
  if (value < 30) return "pouco movimento";
  if (value < 60) return "movimento moderado";
  return "muito movimento";
}

function barColor(value, isNow, isSelected) {
  if (isSelected) return colors.secondary;
  if (isNow) return colors.primaryDark;
  if (value < 30) return colors.primary;
  if (value < 60) return "#7FD8BE";
  return colors.busy;
}

// Gráfico "Movimento ao longo do dia" — evolução do "período de menor
// movimento" da Etapa 2: em vez de uma frase, o motorista vê a curva do dia
// inteiro, com a hora atual destacada, e pode tocar numa barra para ler o
// nível daquele horário. Barras crescem em sequência ao aparecer.
// Acessibilidade: resumo textual completo (melhor horário e agora) e cada
// barra tocável tem rótulo próprio.
export default function OccupancyChart({ occupancy, lowTraffic }) {
  const nowHour = new Date().getHours();
  const [selected, setSelected] = useState(null);

  const best = useMemo(() => {
    // melhor janela entre 6h e 23h (horários em que alguém costuma sair para carregar)
    let bestHour = 6;
    for (let h = 6; h <= 23; h++) {
      if (occupancy[h] > 0 && occupancy[h] < occupancy[bestHour]) bestHour = h;
      if (occupancy[bestHour] === 0) bestHour = h;
    }
    return bestHour;
  }, [occupancy]);

  const focusHour = selected ?? nowHour;
  const focusValue = occupancy[focusHour];

  const summary = `Agora, às ${nowHour} horas: ${levelLabel(occupancy[nowHour])}. Melhor horário do dia: por volta das ${best} horas.`;

  return (
    <View>
      <View style={styles.callout} accessible accessibilityLabel={summary} accessibilityLiveRegion="polite">
        <View style={{ flex: 1 }}>
          <Text style={[typography.label, { color: colors.textMuted }]} allowFontScaling>
            {selected == null ? `Agora · ${nowHour}h` : `Às ${selected}h`}
          </Text>
          <Text style={[typography.bodyStrong, { color: colors.textPrimary, marginTop: 2 }]} allowFontScaling>
            {focusValue === 0 ? "Fechado neste horário" : levelLabel(focusValue).replace(/^./, (c) => c.toUpperCase())}
          </Text>
        </View>
        <View style={styles.bestPill}>
          <Text style={[typography.label, { color: colors.primaryDark }]} allowFontScaling>
            Melhor horário: {best}h
          </Text>
        </View>
      </View>

      <View style={styles.chart}>
        {occupancy.map((value, hour) => (
          <Bar
            key={hour}
            hour={hour}
            value={value}
            isNow={hour === nowHour}
            isSelected={hour === selected}
            onPress={() => {
              haptics.selection();
              setSelected(hour === selected ? null : hour);
            }}
          />
        ))}
      </View>

      <View style={styles.axis} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {HOURS_SHOWN.map((h) => (
          <Text key={h} style={[typography.caption, styles.axisLabel, { left: `${(h / 24) * 100}%` }]} allowFontScaling>
            {h}h
          </Text>
        ))}
      </View>

      {!!lowTraffic && (
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.lg }]} allowFontScaling>
          Tendência semanal da comunidade: {lowTraffic.charAt(0).toLowerCase() + lowTraffic.slice(1)}.
        </Text>
      )}
    </View>
  );
}

function Bar({ hour, value, isNow, isSelected, onPress }) {
  const reduceMotion = useReduceMotion();
  const height = useSharedValue(reduceMotion ? value : 0);

  useEffect(() => {
    height.value = reduceMotion
      ? value
      : withDelay(hour * 18, withTiming(value, { duration: 420, easing: Easing.out(Easing.cubic) }));
  }, [value, reduceMotion]);

  const style = useAnimatedStyle(() => ({ height: `${Math.max(4, height.value)}%` }));

  return (
    <Pressable
      onPress={onPress}
      style={styles.barHit}
      accessibilityRole="button"
      accessibilityLabel={`${hour} horas: ${value === 0 ? "fechado" : levelLabel(value)}`}
      accessibilityState={{ selected: isSelected }}
    >
      <Animated.View
        style={[
          styles.bar,
          { backgroundColor: value === 0 ? colors.border : barColor(value, isNow, isSelected) },
          style,
        ]}
      />
      {isNow && <View style={styles.nowDot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  callout: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  bestPill: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    marginLeft: spacing.sm,
  },
  chart: {
    height: CHART_HEIGHT + 10,
    flexDirection: "row",
    alignItems: "flex-end",
  },
  barHit: {
    flex: 1,
    height: "100%",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 1.5,
    paddingBottom: 10,
  },
  bar: { width: "100%", borderRadius: 3, maxHeight: CHART_HEIGHT },
  nowDot: {
    position: "absolute",
    bottom: 0,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.primaryDark,
  },
  axis: { height: 18, marginTop: 2 },
  axisLabel: { position: "absolute", color: colors.textMuted, marginLeft: -8 },
});
