import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming, Easing } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius } from "../theme/spacing";
import { REVIEW_ASPECTS } from "../data/mockData";
import { useReduceMotion } from "../utils/accessibility";
import { formatRating, formatWait, scoreLabel } from "../utils/ratings";
import { StarRatingDisplay } from "./StarRating";
import ScoreRing from "./ScoreRing";

// Resumo das avaliações de um ponto:
// FluiScore + nota média + distribuição de estrelas + indicadores que
// só a Flui mede (taxa de sucesso de recarga e espera média relatada) +
// média por aspecto + o que a comunidade mais comenta (tags).
export default function RatingSummary({ summary }) {
  if (!summary || summary.count === 0) {
    return (
      <View style={styles.emptyBox}>
        <MaterialCommunityIcons name="star-plus-outline" size={28} color={colors.primaryDark} />
        <Text style={[typography.bodyStrong, { color: colors.textPrimary, marginTop: spacing.sm }]} allowFontScaling>
          Este ponto ainda não tem avaliações
        </Text>
        <Text
          style={[typography.body, { color: colors.textSecondary, textAlign: "center", marginTop: 2 }]}
          allowFontScaling
        >
          Seja o primeiro a contar como foi sua recarga aqui.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.scoreCol}>
          <ScoreRing score={summary.score} size={76} />
          <Text style={[typography.label, { color: colors.textPrimary, marginTop: spacing.xs }]} allowFontScaling>
            FluiScore
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]} allowFontScaling>
            {scoreLabel(summary.score)}
          </Text>
        </View>

        <View style={{ flex: 1, marginLeft: spacing.lg }}>
          <StarRatingDisplay value={summary.average} count={summary.count} size={16} />
          <View style={{ marginTop: spacing.sm }}>
            {[5, 4, 3, 2, 1].map((stars, i) => (
              <DistributionBar
                key={stars}
                stars={stars}
                count={summary.distribution[stars - 1]}
                total={summary.count}
                delay={i * 60}
              />
            ))}
          </View>
        </View>
      </View>

      <View style={styles.kpiRow}>
        <Kpi
          icon="battery-charging-high"
          value={`${Math.round(summary.successRate * 100)}%`}
          label="conseguiram carregar"
          tone={summary.successRate >= 0.8 ? "positive" : summary.successRate >= 0.5 ? "neutral" : "negative"}
        />
        <Kpi icon="account-clock-outline" value={formatWait(summary.avgWait)} label="espera relatada" tone="neutral" />
      </View>

      <View style={styles.aspects}>
        {REVIEW_ASPECTS.filter((a) => summary.aspects[a.id]).map((a) => (
          <AspectRow key={a.id} aspect={a} value={summary.aspects[a.id]} />
        ))}
      </View>

      {summary.topTags.length > 0 && (
        <View style={{ marginTop: spacing.md }}>
          <Text style={[typography.label, { color: colors.textMuted, marginBottom: spacing.sm }]} allowFontScaling>
            O que os motoristas mais relatam
          </Text>
          <View style={styles.tagsWrap}>
            {summary.topTags.slice(0, 4).map((tag) => (
              <View
                key={tag.id}
                style={[styles.tag, tag.tone === "negative" ? styles.tagNegative : styles.tagPositive]}
                accessible
                accessibilityLabel={`${tag.label}, relatado ${tag.count} ${tag.count === 1 ? "vez" : "vezes"}`}
              >
                <MaterialCommunityIcons
                  name={tag.icon}
                  size={14}
                  color={tag.tone === "negative" ? colors.danger : colors.primaryDark}
                />
                <Text
                  style={[
                    typography.label,
                    {
                      color: tag.tone === "negative" ? colors.danger : colors.primaryDark,
                      marginLeft: 4,
                      flexShrink: 1,
                    },
                  ]}
                  allowFontScaling
                >
                  {tag.label} · {tag.count}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

function DistributionBar({ stars, count, total, delay }) {
  const reduceMotion = useReduceMotion();
  const ratio = total ? count / total : 0;
  const width = useSharedValue(reduceMotion ? ratio : 0);

  useEffect(() => {
    width.value = reduceMotion
      ? ratio
      : withDelay(delay, withTiming(ratio, { duration: 600, easing: Easing.out(Easing.cubic) }));
  }, [ratio, reduceMotion]);

  const style = useAnimatedStyle(() => ({ width: `${width.value * 100}%` }));

  return (
    <View
      style={styles.distRow}
      accessible
      accessibilityLabel={`${stars} estrelas: ${count} ${count === 1 ? "avaliação" : "avaliações"}`}
    >
      <Text style={[typography.caption, styles.distLabel]} allowFontScaling>
        {stars}
      </Text>
      <View style={styles.distTrack}>
        <Animated.View style={[styles.distFill, style]} />
      </View>
    </View>
  );
}

function Kpi({ icon, value, label, tone }) {
  const color = tone === "positive" ? colors.primaryDark : tone === "negative" ? colors.danger : colors.secondary;
  return (
    <View style={styles.kpi} accessible accessibilityLabel={`${value} ${label}`}>
      <MaterialCommunityIcons name={icon} size={20} color={color} />
      <View style={{ marginLeft: spacing.sm, flex: 1 }}>
        <Text style={[typography.statNumber, { color: colors.textPrimary, fontSize: 18 }]} allowFontScaling>
          {value}
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]} allowFontScaling>
          {label}
        </Text>
      </View>
    </View>
  );
}

function AspectRow({ aspect, value }) {
  return (
    <View style={styles.aspectRow} accessible accessibilityLabel={`${aspect.label}: ${formatRating(value)} de 5`}>
      <MaterialCommunityIcons name={aspect.icon} size={16} color={colors.textSecondary} />
      <Text style={[typography.body, { color: colors.textPrimary, flex: 1, marginLeft: spacing.sm }]} allowFontScaling>
        {aspect.label}
      </Text>
      <View style={styles.aspectTrack}>
        <View style={[styles.aspectFill, { width: `${(value / 5) * 100}%` }]} />
      </View>
      <Text style={[typography.bodyStrong, styles.aspectValue]} allowFontScaling>
        {formatRating(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  emptyBox: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.borderStrong,
    padding: spacing.xl,
  },
  topRow: { flexDirection: "row", alignItems: "center" },
  scoreCol: { alignItems: "center" },
  distRow: { flexDirection: "row", alignItems: "center", marginTop: 3 },
  distLabel: { width: 12, color: colors.textSecondary },
  distTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.backgroundAlt,
    overflow: "hidden",
    marginLeft: 6,
  },
  distFill: { height: "100%", borderRadius: 3, backgroundColor: "#F5A300" },
  kpiRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  kpi: { flexDirection: "row", alignItems: "center", flexGrow: 1, flexBasis: 140 },
  aspects: { marginTop: spacing.lg },
  aspectRow: { flexDirection: "row", alignItems: "center", marginBottom: spacing.sm },
  aspectTrack: {
    width: 64,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.backgroundAlt,
    overflow: "hidden",
    marginLeft: spacing.sm,
  },
  aspectFill: { height: "100%", backgroundColor: colors.primary, borderRadius: 3 },
  aspectValue: { width: 32, textAlign: "right", color: colors.textPrimary },
  tagsWrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    maxWidth: "100%",
  },
  tagPositive: { backgroundColor: colors.primaryLight },
  tagNegative: { backgroundColor: colors.dangerLight },
});
