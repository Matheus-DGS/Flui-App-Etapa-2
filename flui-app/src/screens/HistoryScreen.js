import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, SectionList, Pressable } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget, MAX_CONTENT_WIDTH } from "../theme/spacing";
import { staggerDelay } from "../theme/motion";
import { getPointById, RATING_LABELS } from "../data/mockData";
import { useHistory, HISTORY_TYPES } from "../context/HistoryContext";
import { useToast } from "../context/ToastContext";
import { pluralize, useMotion } from "../utils/accessibility";
import haptics from "../utils/haptics";

import ScreenHeader from "../components/ScreenHeader";
import EmptyState from "../components/EmptyState";
import FilterChip from "../components/FilterChip";
import TabScreenTransition from "../components/TabScreenTransition";

const SEGMENTS = [
  { id: "all", label: "Tudo" },
  { id: "view", label: "Visualizados" },
  { id: "route", label: "Rotas" },
  { id: "review", label: "Avaliações" },
];

const TYPE_STYLE = {
  view: { bg: colors.secondaryLight, fg: colors.secondary },
  route: { bg: colors.primaryLight, fg: colors.primaryDark },
  review: { bg: colors.sparkLight, fg: colors.sparkText },
};

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function dayLabel(date, now = new Date()) {
  const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((start(now) - start(date)) / 86400000);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Ontem";
  return `${date.getDate()} de ${MONTHS[date.getMonth()]}`;
}

const timeLabel = (date) => `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;

// Histórico: linha do tempo do que o motorista fez no app, agrupada por dia.
// Serve para reencontrar "aquele ponto que eu vi ontem" e para ver quais
// avaliações já publicou. Tudo fica só no aparelho; limpar tem "Desfazer".
export default function HistoryScreen({ navigation }) {
  const { events, clearHistory, restoreEvents } = useHistory();
  const { showToast } = useToast();
  const { anim } = useMotion();
  const [segment, setSegment] = useState("all");

  const counts = useMemo(
    () => ({
      view: events.filter((e) => e.type === "view").length,
      route: events.filter((e) => e.type === "route").length,
      review: events.filter((e) => e.type === "review").length,
    }),
    [events],
  );

  const sections = useMemo(() => {
    const filtered = events.filter((e) => (segment === "all" || e.type === segment) && getPointById(e.pointId));
    const groups = [];
    filtered.forEach((e) => {
      const title = dayLabel(new Date(e.at));
      const last = groups[groups.length - 1];
      if (last && last.title === title) last.data.push(e);
      else groups.push({ title, data: [e] });
    });
    return groups;
  }, [events, segment]);

  const handleClear = () => {
    const backup = events;
    haptics.warning();
    clearHistory();
    showToast({
      message: "Histórico limpo",
      icon: "delete-sweep-outline",
      actionLabel: "Desfazer",
      onAction: () => restoreEvents(backup),
    });
  };

  const right =
    events.length > 0 ? (
      <Pressable
        onPress={handleClear}
        style={({ pressed }) => [styles.clearBtn, pressed && { opacity: 0.6 }]}
        accessibilityRole="button"
        accessibilityLabel="Limpar histórico"
      >
        <MaterialCommunityIcons name="delete-sweep-outline" size={20} color={colors.secondary} />
        <Text style={[typography.bodyStrong, { color: colors.secondary, marginLeft: 4 }]} allowFontScaling>
          Limpar
        </Text>
      </Pressable>
    ) : null;

  let rowIndex = 0;

  return (
    <TabScreenTransition>
      <ScreenHeader title="Histórico" subtitle="Pontos que você viu, rotas e avaliações" right={right} />

      {events.length === 0 ? (
        <EmptyState
          icon="history"
          title="Seu histórico está vazio"
          description="Os pontos que você abrir, as rotas que traçar e as avaliações que publicar aparecem aqui."
          actionLabel="Explorar o mapa"
          actionIcon="map-marker-radius-outline"
          onAction={() => navigation.navigate("MapTab")}
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.content}
          ListHeaderComponent={
            <View>
              <View style={styles.statsRow}>
                <StatCard
                  icon={HISTORY_TYPES.view.icon}
                  value={counts.view}
                  label={counts.view === 1 ? "ponto visto" : "pontos vistos"}
                  tone="view"
                />
                <StatCard
                  icon={HISTORY_TYPES.route.icon}
                  value={counts.route}
                  label={counts.route === 1 ? "rota" : "rotas"}
                  tone="route"
                />
                <StatCard
                  icon={HISTORY_TYPES.review.icon}
                  value={counts.review}
                  label={counts.review === 1 ? "avaliação" : "avaliações"}
                  tone="review"
                />
              </View>
              <View style={styles.segments} accessibilityRole="tablist">
                {SEGMENTS.map((s) => (
                  <FilterChip
                    key={s.id}
                    label={s.label}
                    selected={segment === s.id}
                    onToggle={() => setSegment(s.id)}
                    accessibilityHint="Filtra o histórico"
                  />
                ))}
              </View>
            </View>
          }
          renderSectionHeader={({ section }) => (
            <Text style={[typography.label, styles.sectionHeader]} accessibilityRole="header" allowFontScaling>
              {section.title.toUpperCase()} · {pluralize(section.data.length, "item", "itens")}
            </Text>
          )}
          renderItem={({ item }) => {
            const point = getPointById(item.pointId);
            const type = HISTORY_TYPES[item.type];
            const tone = TYPE_STYLE[item.type];
            const date = new Date(item.at);
            const detail =
              item.type === "review" && item.meta?.overall
                ? ` · ${item.meta.overall}★ ${RATING_LABELS[item.meta.overall]}`
                : "";
            const i = rowIndex++;
            return (
              <Animated.View entering={anim(FadeInDown.delay(staggerDelay(i, 35)).duration(260))}>
                <Pressable
                  onPress={() => navigation.navigate("PointDetail", { pointId: point.id })}
                  style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.backgroundAlt }]}
                  accessibilityRole="button"
                  accessibilityLabel={`${type.label} ${point.name}, ${dayLabel(date)} às ${timeLabel(date)}${detail}`}
                  accessibilityHint="Abre a ficha do ponto"
                >
                  <View style={[styles.typeIcon, { backgroundColor: tone.bg }]}>
                    <MaterialCommunityIcons name={type.icon} size={20} color={tone.fg} />
                  </View>
                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <Text
                      style={[typography.bodyStrong, { color: colors.textPrimary }]}
                      numberOfLines={1}
                      allowFontScaling
                    >
                      {point.name}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]} allowFontScaling>
                      {type.label} · {timeLabel(date)}
                      {detail}
                    </Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
                </Pressable>
              </Animated.View>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon="filter-variant-remove"
              title="Nada nesta categoria"
              description="Troque o filtro acima para ver outros registros."
            />
          }
        />
      )}
    </TabScreenTransition>
  );
}

function StatCard({ icon, value, label, tone }) {
  const t = TYPE_STYLE[tone];
  return (
    <View style={styles.statCard} accessible accessibilityLabel={`${value} ${label}`}>
      <View style={[styles.statIcon, { backgroundColor: t.bg }]}>
        <MaterialCommunityIcons name={icon} size={18} color={t.fg} />
      </View>
      <Text style={[typography.statNumber, { color: colors.textPrimary, marginTop: spacing.sm }]} allowFontScaling>
        {value}
      </Text>
      <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1} allowFontScaling>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
  },
  clearBtn: { flexDirection: "row", alignItems: "center", minHeight: minTouchTarget, paddingLeft: spacing.md },
  statsRow: { flexDirection: "row", gap: spacing.sm },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  statIcon: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  segments: { flexDirection: "row", flexWrap: "wrap", marginTop: spacing.lg },
  sectionHeader: { color: colors.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
    minHeight: minTouchTarget + 20,
  },
  typeIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
});
