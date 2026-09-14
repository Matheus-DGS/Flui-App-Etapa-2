import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import Animated, { FadeInDown, LinearTransition } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, MAX_CONTENT_WIDTH, shadow } from "../theme/spacing";
import { staggerDelay } from "../theme/motion";
import { getPointById } from "../data/mockData";
import { useReviews } from "../context/ReviewsContext";
import { useSettings } from "../context/SettingsContext";
import { pluralize, useMotion, announceForAccessibility } from "../utils/accessibility";

import ScreenHeader from "../components/ScreenHeader";
import RatingSummary from "../components/RatingSummary";
import ReviewCard from "../components/ReviewCard";
import FilterChip from "../components/FilterChip";
import PrimaryButton from "../components/PrimaryButton";
import EmptyState from "../components/EmptyState";

const SORTS = [
  { id: "recent", label: "Mais recentes" },
  { id: "helpful", label: "Mais úteis" },
  { id: "high", label: "Maior nota" },
  { id: "low", label: "Menor nota" },
];

// Todas as avaliações de um ponto, com filtros que respondem dúvidas reais:
// "alguém com o MEU carro conseguiu carregar?", "quem teve problema?".
export default function ReviewsScreen({ route, navigation }) {
  const { pointId } = route.params;
  const point = getPointById(pointId);
  const insets = useSafeAreaInsets();
  const { anim } = useMotion();
  const { summaries, getReviews, getMyReview, toggleHelpful } = useReviews();
  const { vehicle } = useSettings();

  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("recent");

  const all = getReviews(pointId);
  const myReview = getMyReview(pointId);

  const FILTERS = [
    { id: "all", label: "Todas", icon: undefined, test: () => true },
    { id: "charged", label: "Carregaram", icon: "battery-charging", test: (r) => r.charged },
    {
      id: "problem",
      label: "Tiveram problema",
      icon: "alert-outline",
      test: (r) => !r.charged || r.tags.some((t) => ["broken-plug", "slow-power", "ice-blocked", "queue"].includes(t)),
    },
    ...(vehicle
      ? [{ id: "mycar", label: `Com ${vehicle.model}`, icon: "car-electric", test: (r) => r.vehicleId === vehicle.id }]
      : []),
    { id: "text", label: "Com comentário", icon: "text", test: (r) => !!r.text },
  ];

  const list = useMemo(() => {
    const f = FILTERS.find((x) => x.id === filter) || FILTERS[0];
    const sorted = all.filter(f.test);
    const sorters = {
      recent: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      helpful: (a, b) => b.helpful - a.helpful,
      high: (a, b) => b.overall - a.overall,
      low: (a, b) => a.overall - b.overall,
    };
    return sorted.sort(sorters[sort]);
  }, [all, filter, sort, vehicle]);

  if (!point) return null;

  const goReview = () => navigation.navigate("WriteReview", { pointId });

  return (
    <View style={styles.container}>
      <ScreenHeader title="Avaliações" subtitle={point.name} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 110 }]}>
        <RatingSummary summary={summaries[pointId]} />

        <Text style={[typography.label, styles.groupLabel]} accessibilityRole="header" allowFontScaling>
          FILTRAR
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: spacing.lg }}
        >
          {FILTERS.map((f) => (
            <FilterChip
              key={f.id}
              label={f.label}
              icon={f.icon}
              selected={filter === f.id}
              onToggle={() => {
                setFilter(f.id);
                const count = all.filter(f.test).length;
                announceForAccessibility(pluralize(count, "avaliação", "avaliações"));
              }}
            />
          ))}
        </ScrollView>
        <Text
          style={[typography.label, styles.groupLabel, { marginTop: spacing.sm }]}
          accessibilityRole="header"
          allowFontScaling
        >
          ORDENAR
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: spacing.lg }}
        >
          {SORTS.map((s) => (
            <FilterChip key={s.id} label={s.label} selected={sort === s.id} onToggle={() => setSort(s.id)} />
          ))}
        </ScrollView>

        <Text
          style={[typography.bodyStrong, { color: colors.textPrimary, marginVertical: spacing.md }]}
          accessibilityLiveRegion="polite"
          allowFontScaling
        >
          {pluralize(list.length, "avaliação", "avaliações")}
        </Text>

        {list.length === 0 ? (
          <EmptyState
            icon="comment-search-outline"
            title="Nenhuma avaliação com esse filtro"
            description="Tente outro filtro ou seja o primeiro a contar como foi."
          />
        ) : (
          list.map((r, i) => (
            <Animated.View
              key={r.id}
              entering={anim(FadeInDown.delay(staggerDelay(i, 40)).duration(280))}
              layout={anim(LinearTransition)}
            >
              <ReviewCard review={r} onToggleHelpful={toggleHelpful} onEdit={goReview} />
            </Animated.View>
          ))
        )}
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.md }]}>
        <PrimaryButton
          label={myReview ? "Editar minha avaliação" : "Avaliar este ponto"}
          icon={(c) => (
            <MaterialCommunityIcons name={myReview ? "pencil-outline" : "star-plus-outline"} size={18} color={c} />
          )}
          onPress={goReview}
          size="lg"
          style={styles.bottomBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" },
  groupLabel: { color: colors.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...shadow.lg,
  },
  bottomBtn: { width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" },
});
