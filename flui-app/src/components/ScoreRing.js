import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Animated, { useAnimatedProps, useSharedValue, withTiming, Easing } from "react-native-reanimated";
import { colors } from "../theme/colors";
import { fonts } from "../theme/typography";
import { useReduceMotion } from "../utils/accessibility";
import { scoreLabel } from "../utils/ratings";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function scoreColor(score) {
  if (score == null) return colors.maintenance;
  if (score >= 7) return colors.primary;
  if (score >= 5) return colors.spark;
  return "#E5484D";
}

// Anel do FluiScore (0–10). O arco "carrega" como uma bateria ao aparecer,
// reforçando a metáfora de energia. O número e o rótulo textual ("Muito
// bom") garantem que a informação não dependa só da cor do anel.
export default function ScoreRing({ score, size = 72, stroke = 7, onDark = false }) {
  const reduceMotion = useReduceMotion();
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const target = score == null ? 0 : score / 10;
  const progress = useSharedValue(reduceMotion ? target : 0);

  useEffect(() => {
    progress.value = reduceMotion ? target : withTiming(target, { duration: 900, easing: Easing.bezier(0.2, 0, 0, 1) });
  }, [target, reduceMotion]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  const label = scoreLabel(score);
  const textColor = onDark ? colors.textOnDark : colors.textPrimary;

  return (
    <View
      style={{ width: size, alignItems: "center" }}
      accessible
      accessibilityRole="text"
      accessibilityLabel={
        score == null
          ? "FluiScore: sem avaliações ainda"
          : `FluiScore ${String(score).replace(".", ",")} de 10, ${label}`
      }
    >
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={onDark ? colors.borderOnDark : colors.border}
            strokeWidth={stroke}
            fill="none"
          />
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={scoreColor(score)}
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            animatedProps={animatedProps}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <Text style={[styles.value, { color: textColor, fontSize: size * 0.3 }]} maxFontSizeMultiplier={1.2}>
            {score == null ? "—" : String(score.toFixed(1)).replace(".", ",")}
          </Text>
        </View>
      </View>
    </View>
  );
}

export { scoreColor };

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  value: { fontFamily: fonts.displayBold },
});
