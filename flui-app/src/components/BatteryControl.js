import React, { useEffect } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming, interpolateColor } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import haptics from "../utils/haptics";
import { useReduceMotion } from "../utils/accessibility";

const STEP = 5;
const PRESETS = [10, 20, 40, 60];
const TARGETS = [80, 90, 100];

// Nível atual da bateria + meta de carga.
// Controle "ajustável" para leitores de tela (deslizar cima/baixo muda 5%)
// e botões grandes de − / + e atalhos, em vez de um slider fino — mais
// fácil de usar com o carro parado, com pressa ou com baixa destreza.
// A barra de bateria anima largura e cor (vermelho → âmbar → verde).
export default function BatteryControl({ batteryPct, targetPct, onChange }) {
  const reduceMotion = useReduceMotion();
  const level = useSharedValue(batteryPct);

  useEffect(() => {
    level.value = reduceMotion ? batteryPct : withTiming(batteryPct, { duration: 260 });
  }, [batteryPct, reduceMotion]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${level.value}%`,
    backgroundColor: interpolateColor(
      level.value,
      [0, 20, 45, 100],
      ["#E5484D", "#E5484D", colors.spark, colors.primary],
    ),
  }));

  const setBattery = (v) => {
    const next = Math.max(5, Math.min(95, v));
    if (next === batteryPct) return;
    haptics.selection();
    onChange({ batteryPct: next, targetPct: Math.max(targetPct, next + 5) });
  };

  return (
    <View>
      <View
        style={styles.levelRow}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Nível atual da bateria"
        accessibilityValue={{ min: 5, max: 95, now: batteryPct, text: `${batteryPct} por cento` }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) =>
          setBattery(batteryPct + (e.nativeEvent.actionName === "increment" ? STEP : -STEP))
        }
      >
        <StepButton icon="minus" onPress={() => setBattery(batteryPct - STEP)} />
        <View style={{ flex: 1, marginHorizontal: spacing.md }}>
          <View style={styles.battery}>
            <Animated.View style={[styles.fill, fillStyle]} />
            <View style={StyleSheet.absoluteFill}>
              <View style={styles.center}>
                <Text style={[typography.statNumber, { color: colors.textPrimary }]} allowFontScaling>
                  {batteryPct}%
                </Text>
              </View>
            </View>
          </View>
        </View>
        <StepButton icon="plus" onPress={() => setBattery(batteryPct + STEP)} />
      </View>

      <View style={styles.presets}>
        {PRESETS.map((p) => (
          <Option
            key={p}
            label={`${p}%`}
            selected={p === batteryPct}
            onPress={() => setBattery(p)}
            a11yLabel={`Bateria em ${p} por cento`}
          />
        ))}
      </View>

      <Text style={[typography.bodyStrong, { color: colors.textPrimary, marginTop: spacing.lg }]} allowFontScaling>
        Carregar até
      </Text>
      <View style={[styles.presets, { marginTop: spacing.sm }]} accessibilityRole="radiogroup">
        {TARGETS.map((t) => (
          <Option
            key={t}
            label={t === 80 ? "80% (recomendado)" : `${t}%`}
            selected={t === targetPct}
            radio
            onPress={() => {
              haptics.selection();
              onChange({ targetPct: t, batteryPct: Math.min(batteryPct, t - 5) });
            }}
            a11yLabel={`Meta de carga ${t} por cento${t === 80 ? ", recomendado para preservar a bateria e evitar a parte lenta da recarga" : ""}`}
          />
        ))}
      </View>
    </View>
  );
}

function StepButton({ icon, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.stepBtn, pressed && { backgroundColor: colors.primaryLight }]}
      importantForAccessibility="no"
      accessibilityElementsHidden
    >
      <MaterialCommunityIcons name={icon} size={22} color={colors.primaryDark} />
    </Pressable>
  );
}

function Option({ label, selected, onPress, a11yLabel, radio }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.option, selected && styles.optionSelected, pressed && { opacity: 0.8 }]}
      accessibilityRole={radio ? "radio" : "button"}
      accessibilityState={radio ? { checked: selected } : { selected }}
      accessibilityLabel={a11yLabel}
    >
      <Text style={[typography.bodyStrong, { color: selected ? colors.white : colors.textPrimary }]} allowFontScaling>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  levelRow: { flexDirection: "row", alignItems: "center" },
  battery: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    backgroundColor: colors.backgroundAlt,
    overflow: "hidden",
  },
  fill: { position: "absolute", left: 0, top: 0, bottom: 0, opacity: 0.55 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  stepBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: colors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  presets: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.md },
  option: {
    minHeight: minTouchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  optionSelected: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
});
