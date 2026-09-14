import React from "react";
import { View, Text, StyleSheet, ScrollView, Switch, Pressable } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget, MAX_CONTENT_WIDTH } from "../theme/spacing";
import { useSettings } from "../context/SettingsContext";
import { useFavorites } from "../context/FavoritesContext";
import { useReviews } from "../context/ReviewsContext";
import { useHistory } from "../context/HistoryContext";
import { useToast } from "../context/ToastContext";
import { useFilters } from "../context/FiltersContext";
import { announceForAccessibility, useMotion } from "../utils/accessibility";
import { useResponsive } from "../utils/responsive";
import { formatMinutes } from "../utils/charging";
import haptics from "../utils/haptics";

import ScreenHeader from "../components/ScreenHeader";
import SectionTitle from "../components/SectionTitle";
import VehicleSelector from "../components/VehicleSelector";
import BatteryControl from "../components/BatteryControl";
import TabScreenTransition from "../components/TabScreenTransition";

// Perfil do motorista: carro, bateria e preferências de acessibilidade.
// É daqui que saem os dados que personalizam o app inteiro (tempo e
// custo estimados, compatibilidade nos cards e marcadores, ordenação).
export default function ProfileScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { anim } = useMotion();
  const { columns } = useResponsive();
  const settings = useSettings();
  const {
    vehicle,
    batteryPct,
    targetPct,
    updateSettings,
    reduceMotionApp,
    systemReduceMotion,
    hapticsEnabled,
    resetOnboarding,
  } = settings;
  const { favorites } = useFavorites();
  const { myReviews } = useReviews();
  const { events } = useHistory();
  const { estimates } = useFilters();
  const { showToast } = useToast();

  const fastest = Object.values(estimates).sort((a, b) => a.minutes - b.minutes)[0];
  const routes = events.filter((e) => e.type === "route").length;

  return (
    <TabScreenTransition>
      <ScreenHeader title="Perfil" subtitle="Seu carro e suas preferências" />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
        {/* Cartão do carro */}
        <View style={styles.carCard}>
          <View style={styles.carIcon}>
            <MaterialCommunityIcons
              name={vehicle ? "car-electric" : "car-electric-outline"}
              size={30}
              color={colors.primary}
            />
          </View>
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={[typography.label, { color: colors.textOnDarkMuted }]} allowFontScaling>
              MEU CARRO
            </Text>
            <Text style={[typography.h2, { color: colors.textOnDark }]} allowFontScaling>
              {vehicle ? `${vehicle.brand} ${vehicle.model}` : "Nenhum carro"}
            </Text>
            <Text style={[typography.caption, { color: colors.textOnDarkMuted }]} allowFontScaling>
              {vehicle
                ? `${String(vehicle.batteryKwh).replace(".", ",")} kWh · autonomia ~${vehicle.rangeKm} km · DC até ${vehicle.maxDcKw} kW`
                : "Escolha abaixo para ver tempo e custo de recarga em cada ponto"}
            </Text>
          </View>
        </View>

        {vehicle && fastest && (
          <Animated.View entering={anim(FadeIn)} exiting={anim(FadeOut)} style={styles.insight} accessible>
            <MaterialCommunityIcons name="lightning-bolt-circle" size={22} color={colors.primaryDark} />
            <Text
              style={[typography.body, { color: colors.textPrimary, flex: 1, marginLeft: spacing.sm }]}
              allowFontScaling
            >
              Com {batteryPct}% agora, a recarga mais rápida perto de você leva{" "}
              <Text style={{ fontFamily: typography.bodyStrong.fontFamily }}>{formatMinutes(fastest.minutes)}</Text> até{" "}
              {targetPct}%.
            </Text>
          </Animated.View>
        )}

        <View style={styles.statsRow}>
          <MiniStat
            icon="heart"
            value={favorites.length}
            label="favoritos"
            onPress={() => navigation.navigate("FavoritesTab")}
          />
          <MiniStat
            icon="star"
            value={myReviews.length}
            label="avaliações"
            onPress={() => navigation.navigate("HistoryTab")}
          />
          <MiniStat
            icon="navigation-variant"
            value={routes}
            label="rotas"
            onPress={() => navigation.navigate("HistoryTab")}
          />
        </View>

        {vehicle && (
          <>
            <SectionTitle icon="battery-charging-medium">Bateria agora</SectionTitle>
            <View style={styles.card}>
              <BatteryControl batteryPct={batteryPct} targetPct={targetPct} onChange={updateSettings} />
            </View>
          </>
        )}

        <SectionTitle icon="car-electric-outline">{vehicle ? "Trocar de carro" : "Escolha seu carro"}</SectionTitle>
        <VehicleSelector
          selectedId={vehicle?.id}
          columns={columns}
          onSelect={(id) => {
            updateSettings({ vehicleId: id });
            if (id) announceForAccessibility("Carro selecionado. Estimativas de recarga atualizadas.");
          }}
        />
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs }]} allowFontScaling>
          Valores aproximados de fábrica, usados apenas para estimar tempo e custo.
        </Text>

        <SectionTitle icon="human">Acessibilidade e preferências</SectionTitle>
        <View style={styles.card}>
          <PrefRow
            icon="motion-pause-outline"
            label="Reduzir animações"
            description={
              systemReduceMotion
                ? "Já ativado pelo sistema do seu celular. Transições e loops ficam desligados."
                : "Desliga transições, molas e animações contínuas do app."
            }
            value={reduceMotionApp || systemReduceMotion}
            disabled={systemReduceMotion}
            onChange={(v) => {
              updateSettings({ reduceMotionApp: v });
              showToast({ message: v ? "Animações reduzidas" : "Animações ativadas", icon: "motion-pause-outline" });
            }}
          />
          <View style={styles.divider} />
          <PrefRow
            icon="vibrate"
            label="Vibração ao tocar"
            description="Feedback tátil em botões, filtros e confirmações."
            value={hapticsEnabled}
            onChange={(v) => {
              updateSettings({ hapticsEnabled: v });
              if (v) haptics.success();
            }}
          />
        </View>

        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]} allowFontScaling>
          O Flui também respeita o tamanho de fonte, o leitor de tela (VoiceOver/TalkBack) e o "reduzir movimento"
          configurados no seu celular.
        </Text>

        <SectionTitle icon="information-outline">Sobre</SectionTitle>
        <View style={styles.card}>
          <LinkRow icon="play-circle-outline" label="Rever apresentação do app" onPress={resetOnboarding} />
          <View style={styles.divider} />
          <View style={styles.linkRow} accessible>
            <MaterialCommunityIcons name="lightning-bolt" size={22} color={colors.primaryDark} />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} allowFontScaling>
                Flui · versão 3.0
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]} allowFontScaling>
                Charge Map Cup · Enterprise Challenge · dados de pontos simulados
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </TabScreenTransition>
  );
}

function MiniStat({ icon, value, label, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.miniStat, pressed && { backgroundColor: colors.backgroundAlt }]}
      accessibilityRole="button"
      accessibilityLabel={`${value} ${label}`}
    >
      <MaterialCommunityIcons name={icon} size={18} color={colors.primaryDark} />
      <Text style={[typography.statNumber, { color: colors.textPrimary, marginTop: 4 }]} allowFontScaling>
        {value}
      </Text>
      <Text style={[typography.caption, { color: colors.textSecondary }]} allowFontScaling>
        {label}
      </Text>
    </Pressable>
  );
}

function PrefRow({ icon, label, description, value, onChange, disabled }) {
  return (
    <View style={styles.prefRow}>
      <MaterialCommunityIcons name={icon} size={22} color={colors.primaryDark} />
      <View style={{ flex: 1, marginHorizontal: spacing.md }}>
        <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} allowFontScaling>
          {label}
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]} allowFontScaling>
          {description}
        </Text>
      </View>
      <Switch
        value={value}
        disabled={disabled}
        onValueChange={(v) => {
          haptics.selection();
          onChange(v);
        }}
        trackColor={{ false: colors.borderStrong, true: colors.primaryDark }}
        thumbColor={colors.white}
        accessibilityLabel={label}
        accessibilityHint={description}
      />
    </View>
  );
}

function LinkRow({ icon, label, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.linkRow, pressed && { opacity: 0.7 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <MaterialCommunityIcons name={icon} size={22} color={colors.primaryDark} />
      <Text
        style={[typography.bodyStrong, { color: colors.textPrimary, flex: 1, marginLeft: spacing.md }]}
        allowFontScaling
      >
        {label}
      </Text>
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" },
  carCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceDark,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  carIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surfaceDarkAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  insight: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  statsRow: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.md },
  miniStat: {
    flex: 1,
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    minHeight: minTouchTarget,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  prefRow: { flexDirection: "row", alignItems: "center", minHeight: minTouchTarget },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  linkRow: { flexDirection: "row", alignItems: "center", minHeight: minTouchTarget },
});
