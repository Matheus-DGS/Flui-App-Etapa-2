import React, { useEffect } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing } from "../theme/spacing";
import { spring } from "../theme/motion";
import { RATING_LABELS } from "../data/mockData";
import haptics from "../utils/haptics";
import { useReduceMotion } from "../utils/accessibility";
import { formatRating } from "../utils/ratings";

const STAR_COLOR = "#F5A300";

// Exibição de nota (somente leitura). Estrelas são decorativas: o leitor de
// tela lê o texto "Nota 4,5 de 5, 12 avaliações".
export function StarRatingDisplay({ value, count, size = 14, showValue = true, textColor = colors.textPrimary }) {
  const stars = [1, 2, 3, 4, 5].map((i) => {
    if (value >= i - 0.25) return "star";
    if (value >= i - 0.75) return "star-half-full";
    return "star-outline";
  });

  const spoken =
    count === 0
      ? "Ainda sem avaliações"
      : `Nota ${formatRating(value)} de 5${count != null ? `, ${count} ${count === 1 ? "avaliação" : "avaliações"}` : ""}`;

  return (
    <View style={styles.row} accessible accessibilityRole="text" accessibilityLabel={spoken}>
      {count === 0 ? (
        <Text style={[typography.caption, { color: colors.textMuted }]} allowFontScaling>
          Sem avaliações
        </Text>
      ) : (
        <>
          {showValue && (
            <Text
              style={[typography.bodyStrong, { color: textColor, marginRight: 4, fontSize: size }]}
              allowFontScaling
            >
              {formatRating(value)}
            </Text>
          )}
          {stars.map((name, i) => (
            <MaterialCommunityIcons key={i} name={name} size={size} color={STAR_COLOR} />
          ))}
          {count != null && (
            <Text style={[typography.caption, { color: colors.textMuted, marginLeft: 4 }]} allowFontScaling>
              ({count})
            </Text>
          )}
        </>
      )}
    </View>
  );
}

// Entrada de nota (1–5) interativa.
// Motion: a estrela tocada "salta" e as anteriores acendem em sequência.
// Acessibilidade: o conjunto é um único controle "ajustável" — no
// VoiceOver/TalkBack basta deslizar para cima/baixo para mudar a nota,
// sem precisar achar cada estrela pequena na tela.
export function StarRatingInput({
  value,
  onChange,
  size = 40,
  label = "Nota geral",
  showLabel = true,
  compact = false,
}) {
  const setValue = (v) => {
    const next = Math.max(1, Math.min(5, v));
    if (next !== value) haptics.selection();
    onChange(next);
  };

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{
        min: 1,
        max: 5,
        now: value || 0,
        text: value ? `${value} de 5, ${RATING_LABELS[value]}` : "sem nota",
      }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === "increment") setValue((value || 0) + 1);
        if (e.nativeEvent.actionName === "decrement") setValue((value || 2) - 1);
      }}
      style={compact ? styles.compactWrap : styles.inputWrap}
    >
      <View style={styles.row}>
        {[1, 2, 3, 4, 5].map((i) => (
          <InputStar key={i} index={i} filled={value >= i} size={size} value={value} onPress={() => setValue(i)} />
        ))}
      </View>
      {showLabel && (
        <Text
          style={[typography.bodyStrong, styles.ratingLabel, { color: value ? colors.textPrimary : colors.textMuted }]}
          allowFontScaling
        >
          {value ? RATING_LABELS[value] : "Toque para dar uma nota"}
        </Text>
      )}
    </View>
  );
}

function InputStar({ index, filled, size, value, onPress }) {
  const scale = useSharedValue(1);
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    if (reduceMotion || !filled) return;
    scale.value = withDelay(
      (index - 1) * 40,
      withSequence(withTiming(index === value ? 1.35 : 1.15, { duration: 110 }), withSpring(1, spring.bouncy)),
    );
  }, [value]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={{ padding: size > 30 ? 4 : 2 }}
      importantForAccessibility="no"
      accessibilityElementsHidden
    >
      <Animated.View style={style}>
        <MaterialCommunityIcons
          name={filled ? "star" : "star-outline"}
          size={size}
          color={filled ? STAR_COLOR : colors.borderStrong}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  inputWrap: { alignItems: "center" },
  compactWrap: { alignItems: "flex-start" },
  ratingLabel: { marginTop: spacing.sm },
});

export default StarRatingDisplay;
