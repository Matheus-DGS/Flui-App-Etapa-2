import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../theme/colors";
import { type as typography, fonts } from "../theme/typography";
import { spacing, radius, minTouchTarget, MAX_CONTENT_WIDTH, shadow } from "../theme/spacing";
import { getPointById, REVIEW_ASPECTS, REVIEW_TAGS, WAIT_OPTIONS, VEHICLES } from "../data/mockData";
import { useReviews } from "../context/ReviewsContext";
import { useSettings } from "../context/SettingsContext";
import { useHistory } from "../context/HistoryContext";
import { useToast } from "../context/ToastContext";
import { announceForAccessibility, useMotion } from "../utils/accessibility";
import { confirmAction } from "../utils/confirm";
import haptics from "../utils/haptics";

import ScreenHeader from "../components/ScreenHeader";
import { StarRatingInput } from "../components/StarRating";
import FilterChip from "../components/FilterChip";
import PrimaryButton from "../components/PrimaryButton";

const MAX_TEXT = 280;

// Formulário de avaliação em "check-in de recarga".
// Criatividade + utilidade: em vez de pedir só estrelas e um texto livre
// (que quase ninguém escreve), a Flui pergunta primeiro o que importa para
// o próximo motorista — "Conseguiu carregar?" e "Quanto esperou?" — e
// oferece tags de um toque. Esses dados alimentam o FluiScore.
// Motion: campos obrigatórios que faltarem "tremem" e ganham destaque;
// ao publicar, um selo de sucesso anima antes de voltar para a ficha.
export default function WriteReviewScreen({ route, navigation }) {
  const { pointId } = route.params;
  const point = getPointById(pointId);
  const insets = useSafeAreaInsets();
  const { anim, reduceMotion } = useMotion();
  const { getMyReview, submitReview, deleteMyReview } = useReviews();
  const { vehicle } = useSettings();
  const { logEvent } = useHistory();
  const { showToast } = useToast();

  const existing = getMyReview(pointId);
  const [charged, setCharged] = useState(existing ? existing.charged : null);
  const [overall, setOverall] = useState(existing?.overall || 0);
  const [aspects, setAspects] = useState(existing?.aspects || {});
  const [waitMinutes, setWaitMinutes] = useState(existing ? existing.waitMinutes : null);
  const [tags, setTags] = useState(existing?.tags || []);
  const [text, setText] = useState(existing?.text || "");
  const [vehicleId, setVehicleId] = useState(existing?.vehicleId || vehicle?.id || null);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const scrollRef = useRef(null);
  const positions = useRef({});
  const dirty = useRef(false);
  const allowLeave = useRef(false);
  const wasEditing = useRef(!!existing).current;
  const shakeCharged = useSharedValue(0);
  const shakeOverall = useSharedValue(0);

  useEffect(() => {
    dirty.current = !!(
      charged !== (existing ? existing.charged : null) ||
      overall !== (existing?.overall || 0) ||
      tags.length ||
      text
    );
  });

  // Evita perder o que foi preenchido ao voltar sem querer
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      if (!dirty.current || allowLeave.current) return;
      e.preventDefault();
      confirmAction({
        title: "Descartar avaliação?",
        message: "O que você preencheu ainda não foi publicado.",
        confirmLabel: "Descartar",
        cancelLabel: "Continuar editando",
        destructive: true,
      }).then((ok) => ok && navigation.dispatch(e.data.action));
    });
    return unsubscribe;
  }, [navigation]);

  const shake = (sv) => {
    if (reduceMotion) return;
    sv.value = withSequence(
      withTiming(-8, { duration: 50 }),
      withTiming(8, { duration: 50 }),
      withTiming(-6, { duration: 50 }),
      withTiming(6, { duration: 50 }),
      withTiming(0, { duration: 50 }),
    );
  };
  const shakeChargedStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shakeCharged.value }] }));
  const shakeOverallStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shakeOverall.value }] }));

  if (!point) return null;

  const toggleTag = (id) => setTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));

  const handleSubmit = () => {
    const nextErrors = {};
    if (charged === null)
      nextErrors.charged = "Conte se conseguiu carregar — é a informação mais útil para outros motoristas.";
    if (!overall) nextErrors.overall = "Dê uma nota geral de 1 a 5 estrelas.";
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      haptics.error();
      if (nextErrors.charged) shake(shakeCharged);
      if (nextErrors.overall) shake(shakeOverall);
      const firstKey = nextErrors.charged ? "charged" : "overall";
      scrollRef.current?.scrollTo({ y: Math.max(0, (positions.current[firstKey] || 0) - 16), animated: !reduceMotion });
      announceForAccessibility(`Faltam informações. ${Object.values(nextErrors).join(" ")}`);
      return;
    }

    const { updated } = submitReview(pointId, {
      charged,
      overall,
      aspects,
      waitMinutes,
      tags,
      text: text.trim(),
      vehicleId,
    });
    logEvent("review", pointId, { overall });
    haptics.success();
    allowLeave.current = true;
    setSubmitted(true);
    announceForAccessibility(updated ? "Avaliação atualizada. Obrigado!" : "Avaliação publicada. Obrigado!");
    setTimeout(
      () => {
        navigation.goBack();
        showToast({
          message: updated
            ? "Avaliação atualizada · FluiScore recalculado"
            : "Avaliação publicada · FluiScore recalculado",
          icon: "star-check",
        });
      },
      reduceMotion ? 500 : 1300,
    );
  };

  const handleDelete = async () => {
    const ok = await confirmAction({
      title: "Excluir sua avaliação?",
      message: "Ela deixará de contar no FluiScore deste ponto.",
      confirmLabel: "Excluir",
      destructive: true,
    });
    if (!ok) return;
    const backup = existing;
    allowLeave.current = true;
    deleteMyReview(pointId);
    navigation.goBack();
    showToast({
      message: "Avaliação excluída",
      icon: "delete-outline",
      actionLabel: "Desfazer",
      onAction: () => submitReview(pointId, backup),
    });
  };

  const saveY = (key) => (e) => {
    positions.current[key] = e.nativeEvent.layout.y;
  };

  if (submitted) {
    return <SuccessOverlay updated={wasEditing} pointName={point.name} anim={anim} />;
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScreenHeader
        title={wasEditing ? "Editar avaliação" : "Avaliar recarga"}
        subtitle={point.name}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 120 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. Conseguiu carregar? */}
        <Animated.View entering={anim(FadeInDown.duration(300))} onLayout={saveY("charged")} style={shakeChargedStyle}>
          <Question number={1} title="Você conseguiu carregar?" required error={errors.charged} />
          <View style={styles.bigChoiceRow} accessibilityRole="radiogroup">
            <BigChoice
              icon="battery-charging-high"
              label="Sim, carreguei"
              error={!!errors.charged}
              selected={charged === true}
              onPress={() => {
                haptics.selection();
                setCharged(true);
                setErrors((e) => ({ ...e, charged: undefined }));
              }}
            />
            <BigChoice
              icon="battery-alert-variant-outline"
              label="Não consegui"
              tone="danger"
              error={!!errors.charged}
              selected={charged === false}
              onPress={() => {
                haptics.selection();
                setCharged(false);
                setErrors((e) => ({ ...e, charged: undefined }));
              }}
            />
          </View>
        </Animated.View>

        {/* 2. Nota geral */}
        <Animated.View
          entering={anim(FadeInDown.delay(60).duration(300))}
          onLayout={saveY("overall")}
          style={shakeOverallStyle}
        >
          <Question number={2} title="Nota geral" required error={errors.overall} />
          <View style={[styles.card, errors.overall && styles.cardError, { alignItems: "center" }]}>
            <StarRatingInput
              value={overall}
              onChange={(v) => {
                setOverall(v);
                setErrors((e) => ({ ...e, overall: undefined }));
              }}
            />
          </View>
        </Animated.View>

        {/* 3. Aspectos */}
        <Animated.View entering={anim(FadeInDown.delay(120).duration(300))}>
          <Question number={3} title="Avalie por aspecto" hint="Opcional · ajuda a entender o porquê da nota" />
          <View style={styles.card}>
            {REVIEW_ASPECTS.map((a, i) => (
              <View key={a.id} style={[styles.aspectRow, i > 0 && styles.aspectDivider]}>
                <MaterialCommunityIcons name={a.icon} size={20} color={colors.primaryDark} />
                <Text
                  style={[typography.body, { color: colors.textPrimary, flex: 1, marginHorizontal: spacing.sm }]}
                  allowFontScaling
                >
                  {a.label}
                </Text>
                <StarRatingInput
                  value={aspects[a.id] || 0}
                  onChange={(v) => setAspects((prev) => ({ ...prev, [a.id]: v }))}
                  size={24}
                  label={a.label}
                  showLabel={false}
                  compact
                />
              </View>
            ))}
          </View>
        </Animated.View>

        {/* 4. Espera */}
        <Animated.View entering={anim(FadeInDown.delay(180).duration(300))}>
          <Question number={4} title="Quanto tempo esperou por uma vaga?" hint="Opcional" />
          <View style={styles.chipsWrap} accessibilityRole="radiogroup">
            {WAIT_OPTIONS.map((w) => (
              <FilterChip
                key={w.id}
                label={w.label}
                selected={waitMinutes === w.id}
                onToggle={() => setWaitMinutes(waitMinutes === w.id ? null : w.id)}
                accessibilityHint="Toque para selecionar o tempo de espera"
              />
            ))}
          </View>
        </Animated.View>

        {/* 5. Tags */}
        <Animated.View entering={anim(FadeInDown.delay(240).duration(300))}>
          <Question number={5} title="O que aconteceu por lá?" hint="Toque em quantas quiser" />
          <Text style={[typography.label, styles.tagGroup]} allowFontScaling>
            PONTOS POSITIVOS
          </Text>
          <View style={styles.chipsWrap}>
            {REVIEW_TAGS.filter((t) => t.tone === "positive").map((t) => (
              <FilterChip
                key={t.id}
                label={t.label}
                icon={t.icon}
                selected={tags.includes(t.id)}
                onToggle={() => toggleTag(t.id)}
              />
            ))}
          </View>
          <Text style={[typography.label, styles.tagGroup]} allowFontScaling>
            PROBLEMAS
          </Text>
          <View style={styles.chipsWrap}>
            {REVIEW_TAGS.filter((t) => t.tone === "negative").map((t) => (
              <FilterChip
                key={t.id}
                label={t.label}
                icon={t.icon}
                selected={tags.includes(t.id)}
                onToggle={() => toggleTag(t.id)}
              />
            ))}
          </View>
        </Animated.View>

        {/* 6. Carro */}
        <Animated.View entering={anim(FadeInDown.delay(300).duration(300))}>
          <Question
            number={6}
            title="Com qual carro?"
            hint="Outros motoristas filtram avaliações pelo próprio modelo"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: spacing.lg }}
          >
            {VEHICLES.map((v) => (
              <FilterChip
                key={v.id}
                label={`${v.brand} ${v.model}`}
                selected={vehicleId === v.id}
                onToggle={() => setVehicleId(vehicleId === v.id ? null : v.id)}
              />
            ))}
          </ScrollView>
        </Animated.View>

        {/* 7. Comentário */}
        <Animated.View entering={anim(FadeInDown.delay(360).duration(300))}>
          <Question number={7} title="Quer deixar uma dica?" hint="Opcional" />
          <TextInput
            value={text}
            onChangeText={(t) => setText(t.slice(0, MAX_TEXT))}
            placeholder="Ex.: a vaga fica no subsolo, perto do elevador B."
            placeholderTextColor={colors.textMuted}
            multiline
            style={[typography.bodyLg, styles.textInput]}
            allowFontScaling
            accessibilityLabel="Comentário opcional"
            accessibilityHint={`Até ${MAX_TEXT} caracteres`}
            textAlignVertical="top"
          />
          <Text style={[typography.caption, styles.counter]} accessibilityLiveRegion="polite" allowFontScaling>
            {text.length}/{MAX_TEXT}
          </Text>
        </Animated.View>

        {existing && (
          <PrimaryButton
            label="Excluir minha avaliação"
            variant="danger"
            icon={(c) => <MaterialCommunityIcons name="delete-outline" size={18} color={c} />}
            onPress={handleDelete}
            style={{ marginTop: spacing.xl }}
          />
        )}
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.md }]}>
        <PrimaryButton
          label={existing ? "Salvar alterações" : "Publicar avaliação"}
          icon={(c) => <MaterialCommunityIcons name="send" size={18} color={c} />}
          onPress={handleSubmit}
          size="lg"
          style={styles.bottomBtn}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

function Question({ number, title, hint, required, error }) {
  const { anim } = useMotion();
  return (
    <View style={styles.question}>
      <View style={styles.questionRow}>
        <View style={[styles.number, error && { backgroundColor: colors.danger }]} importantForAccessibility="no">
          <Text
            style={{ color: colors.white, fontFamily: fonts.bodySemiBold, fontSize: 12 }}
            maxFontSizeMultiplier={1.3}
          >
            {number}
          </Text>
        </View>
        <Text
          style={[typography.h3, { color: colors.textPrimary, flex: 1 }]}
          accessibilityRole="header"
          allowFontScaling
        >
          {title}
          {required ? (
            <Text style={{ color: colors.danger }} accessibilityLabel=", obrigatório">
              {" "}
              *
            </Text>
          ) : null}
        </Text>
      </View>
      {!!hint && !error && (
        <Text
          style={[typography.caption, { color: colors.textSecondary, marginTop: 2, marginLeft: 32 }]}
          allowFontScaling
        >
          {hint}
        </Text>
      )}
      {!!error && (
        <Animated.View entering={anim(FadeIn.duration(160))} style={styles.errorRow} accessibilityRole="alert">
          <MaterialCommunityIcons name="alert-circle" size={16} color={colors.danger} />
          <Text style={[typography.caption, { color: colors.danger, marginLeft: 4, flex: 1 }]} allowFontScaling>
            {error}
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

function BigChoice({ icon, label, selected, onPress, tone, error }) {
  const accent = tone === "danger" ? colors.danger : colors.primaryDark;
  const light = tone === "danger" ? colors.dangerLight : colors.primaryLight;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.bigChoice,
        error && { borderColor: colors.danger },
        selected && { borderColor: accent, backgroundColor: light },
        pressed && { opacity: 0.85 },
      ]}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
    >
      <MaterialCommunityIcons name={icon} size={30} color={selected ? accent : colors.textSecondary} />
      <Text
        style={[
          typography.bodyStrong,
          { color: selected ? accent : colors.textPrimary, marginTop: spacing.xs, textAlign: "center" },
        ]}
        allowFontScaling
      >
        {label}
      </Text>
      {selected && (
        <View style={[styles.check, { backgroundColor: accent }]}>
          <MaterialCommunityIcons name="check" size={12} color={colors.white} />
        </View>
      )}
    </Pressable>
  );
}

function SuccessOverlay({ updated, pointName, anim }) {
  return (
    <View style={styles.success} accessibilityLiveRegion="assertive">
      <Animated.View entering={anim(ZoomIn.springify().damping(10))} style={styles.successBadge}>
        <MaterialCommunityIcons name="check-bold" size={48} color={colors.white} />
      </Animated.View>
      <Animated.Text
        entering={anim(FadeInDown.delay(180).duration(300))}
        style={[typography.h2, { color: colors.textOnDark, marginTop: spacing.xl, textAlign: "center" }]}
      >
        {updated ? "Avaliação atualizada!" : "Obrigado por avaliar!"}
      </Animated.Text>
      <Animated.Text
        entering={anim(FadeInDown.delay(260).duration(300))}
        style={[typography.body, { color: colors.textOnDarkMuted, marginTop: spacing.sm, textAlign: "center" }]}
      >
        Sua experiência em {pointName} já conta no FluiScore e ajuda o próximo motorista.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.lg, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" },
  question: { marginTop: spacing.xl, marginBottom: spacing.md },
  questionRow: { flexDirection: "row", alignItems: "center" },
  number: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.sm,
  },
  errorRow: { flexDirection: "row", alignItems: "center", marginTop: spacing.xs, marginLeft: 32 },
  bigChoiceRow: { flexDirection: "row", gap: spacing.md },
  bigChoice: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 104,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  check: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  cardError: { borderColor: colors.danger, borderWidth: 2 },
  aspectRow: { flexDirection: "row", alignItems: "center", paddingVertical: spacing.sm, flexWrap: "wrap" },
  aspectDivider: { borderTopWidth: 1, borderTopColor: colors.border },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap" },
  tagGroup: { color: colors.textSecondary, marginBottom: spacing.sm, marginTop: spacing.xs },
  textInput: {
    minHeight: 110,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: spacing.md,
    color: colors.textPrimary,
  },
  counter: { color: colors.textSecondary, textAlign: "right", marginTop: spacing.xs },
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
  success: {
    flex: 1,
    backgroundColor: colors.surfaceDark,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxl,
  },
  successBadge: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 6,
    borderColor: "rgba(0,200,150,0.35)",
  },
});
