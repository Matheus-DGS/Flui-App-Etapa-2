import React, { useRef, useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions, Platform } from "react-native";
import Animated, {
  interpolate,
  Extrapolation,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import { useSettings } from "../context/SettingsContext";
import { announceForAccessibility, useReduceMotion } from "../utils/accessibility";
import haptics from "../utils/haptics";
import PrimaryButton from "../components/PrimaryButton";
import VehicleSelector from "../components/VehicleSelector";

const SLIDES = [
  {
    key: "map",
    icon: "map-marker-radius",
    accent: "lightning-bolt",
    title: "Encontre onde carregar, sem surpresa",
    text: "Veja no mapa quem está disponível, ocupado ou em manutenção — e quais pontos têm carga rápida — antes de sair.",
  },
  {
    key: "time",
    icon: "timer-outline",
    accent: "car-electric",
    title: "Saiba quanto tempo e quanto custa",
    text: "Informe seu carro e sua bateria: o Flui calcula o tempo e o custo da recarga em cada ponto, para o SEU modelo.",
  },
  {
    key: "community",
    icon: "account-group-outline",
    accent: "star",
    title: "Quem carregou, conta como foi",
    text: "O FluiScore mostra se as pessoas realmente conseguiram carregar, quanto esperaram e o que encontraram por lá.",
  },
  { key: "vehicle" },
];

// Onboarding de primeira abertura: 3 telas de proposta + escolha do carro.
// Motion: ilustrações com parallax e escala conforme o arraste, indicador
// de páginas que "estica" na página atual. Acessibilidade: botões Pular,
// Voltar e Próximo sempre visíveis (arrastar não é obrigatório) e anúncio
// da página atual para leitores de tela.
export default function OnboardingScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { vehicle, updateSettings } = useSettings();
  const reduceMotion = useReduceMotion();
  const scrollRef = useRef(null);
  const scrollX = useSharedValue(0);
  const [page, setPage] = useState(0);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.value = e.contentOffset.x;
  });

  const goTo = (index) => {
    haptics.selection();
    scrollRef.current?.scrollTo({ x: index * width, animated: !reduceMotion && Platform.OS !== "web" });
    setPage(index);
    announceForAccessibility(
      index < 3 ? `Página ${index + 1} de 4: ${SLIDES[index].title}` : "Página 4 de 4: escolha seu carro",
    );
  };

  const finish = () => {
    haptics.success();
    updateSettings({ onboardingDone: true });
  };

  const isLast = page === SLIDES.length - 1;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.brand} accessible accessibilityRole="header" accessibilityLabel="Flui">
          <View style={styles.logo}>
            <MaterialCommunityIcons name="lightning-bolt" size={16} color={colors.white} />
          </View>
          <Text style={[typography.h3, { color: colors.textOnDark, marginLeft: spacing.sm }]}>Flui</Text>
        </View>
        {!isLast && (
          <Pressable
            onPress={() => goTo(SLIDES.length - 1)}
            style={styles.skip}
            accessibilityRole="button"
            accessibilityLabel="Pular apresentação"
          >
            <Text style={[typography.bodyStrong, { color: colors.textOnDarkMuted }]} allowFontScaling>
              Pular
            </Text>
          </Pressable>
        )}
      </View>

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        // no navegador o "scroll-snap" do paging briga com o scrollTo dos
        // botões; na web a navegação é feita pelos botões Próximo/Voltar
        pagingEnabled={Platform.OS !== "web"}
        scrollEnabled={Platform.OS !== "web"}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={{ flex: 1 }}
      >
        {SLIDES.map((slide, index) =>
          slide.key === "vehicle" ? (
            <View key={slide.key} style={{ width, flex: 1 }}>
              <ScrollView contentContainerStyle={[styles.vehicleContent, { paddingBottom: spacing.xl }]}>
                <Text style={[typography.h1, { color: colors.textOnDark }]} accessibilityRole="header" allowFontScaling>
                  Qual é o seu carro?
                </Text>
                <Text
                  style={[
                    typography.bodyLg,
                    { color: colors.textOnDarkMuted, marginTop: spacing.sm, marginBottom: spacing.lg },
                  ]}
                  allowFontScaling
                >
                  Usamos só para calcular compatibilidade, tempo e custo de recarga. Dá para mudar depois no Perfil.
                </Text>
                <VehicleSelector
                  selectedId={vehicle?.id}
                  onSelect={(id) => updateSettings({ vehicleId: id })}
                  columns={width >= 768 ? 2 : 1}
                />
              </ScrollView>
            </View>
          ) : (
            <Slide
              key={slide.key}
              slide={slide}
              index={index}
              width={width}
              height={height}
              scrollX={scrollX}
              reduceMotion={reduceMotion}
            />
          ),
        )}
      </Animated.ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.dots} accessible accessibilityLabel={`Página ${page + 1} de ${SLIDES.length}`}>
          {SLIDES.map((s, i) => (
            <Dot key={s.key} index={i} width={width} scrollX={scrollX} />
          ))}
        </View>
        <View style={styles.footerButtons}>
          {page > 0 && (
            <PrimaryButton
              label="Voltar"
              variant="ghostOnDark"
              onPress={() => goTo(page - 1)}
              style={{ marginRight: spacing.sm }}
              icon={(c) => <MaterialCommunityIcons name="arrow-left" size={18} color={c} />}
            />
          )}
          <PrimaryButton
            label={isLast ? (vehicle ? "Começar a usar" : "Começar sem carro") : "Próximo"}
            onPress={isLast ? finish : () => goTo(page + 1)}
            size="lg"
            style={{ flex: 1 }}
            icon={(c) => <MaterialCommunityIcons name={isLast ? "check" : "arrow-right"} size={18} color={c} />}
          />
        </View>
      </View>
    </View>
  );
}

function Slide({ slide, index, width, height, scrollX, reduceMotion }) {
  const input = [(index - 1) * width, index * width, (index + 1) * width];

  const artStyle = useAnimatedStyle(() => {
    if (reduceMotion) return {};
    return {
      opacity: interpolate(scrollX.value, input, [0, 1, 0], Extrapolation.CLAMP),
      transform: [
        { translateX: interpolate(scrollX.value, input, [width * 0.35, 0, -width * 0.35], Extrapolation.CLAMP) },
        { scale: interpolate(scrollX.value, input, [0.6, 1, 0.6], Extrapolation.CLAMP) },
      ],
    };
  });
  const accentStyle = useAnimatedStyle(() => {
    if (reduceMotion) return {};
    return {
      transform: [
        { translateY: interpolate(scrollX.value, input, [60, 0, -60], Extrapolation.CLAMP) },
        { rotate: `${interpolate(scrollX.value, input, [-30, 0, 30], Extrapolation.CLAMP)}deg` },
      ],
    };
  });
  const textStyle = useAnimatedStyle(() => {
    if (reduceMotion) return {};
    return {
      opacity: interpolate(scrollX.value, input, [0, 1, 0], Extrapolation.CLAMP),
      transform: [{ translateY: interpolate(scrollX.value, input, [24, 0, 24], Extrapolation.CLAMP) }],
    };
  });

  const artSize = Math.min(220, height * 0.28);

  return (
    <View style={[styles.slide, { width }]}>
      <Animated.View
        style={[styles.art, { width: artSize, height: artSize, borderRadius: artSize / 2 }, artStyle]}
        importantForAccessibility="no-hide-descendants"
      >
        <View
          style={[styles.artInner, { width: artSize * 0.66, height: artSize * 0.66, borderRadius: artSize * 0.33 }]}
        >
          <MaterialCommunityIcons name={slide.icon} size={artSize * 0.32} color={colors.white} />
        </View>
        <Animated.View style={[styles.accent, accentStyle]}>
          <MaterialCommunityIcons name={slide.accent} size={26} color={colors.surfaceDark} />
        </Animated.View>
      </Animated.View>
      <Animated.View style={[styles.slideText, textStyle]}>
        <Text
          style={[typography.h1, { color: colors.textOnDark, textAlign: "center" }]}
          accessibilityRole="header"
          allowFontScaling
        >
          {slide.title}
        </Text>
        <Text
          style={[typography.bodyLg, { color: colors.textOnDarkMuted, textAlign: "center", marginTop: spacing.md }]}
          allowFontScaling
        >
          {slide.text}
        </Text>
      </Animated.View>
    </View>
  );
}

function Dot({ index, width, scrollX }) {
  const style = useAnimatedStyle(() => {
    const input = [(index - 1) * width, index * width, (index + 1) * width];
    return {
      width: interpolate(scrollX.value, input, [8, 28, 8], Extrapolation.CLAMP),
      opacity: interpolate(scrollX.value, input, [0.35, 1, 0.35], Extrapolation.CLAMP),
    };
  });
  return <Animated.View style={[styles.dot, style]} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceDark },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
  },
  brand: { flexDirection: "row", alignItems: "center", minHeight: minTouchTarget },
  logo: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
  },
  skip: { minHeight: minTouchTarget, minWidth: minTouchTarget, justifyContent: "center", alignItems: "flex-end" },
  slide: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.xxl },
  art: { backgroundColor: colors.surfaceDarkAlt, alignItems: "center", justifyContent: "center" },
  artInner: { backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  accent: {
    position: "absolute",
    top: "12%",
    right: "8%",
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.spark,
    alignItems: "center",
    justifyContent: "center",
  },
  slideText: { marginTop: spacing.xxl, maxWidth: 480 },
  vehicleContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    width: "100%",
    maxWidth: 820,
    alignSelf: "center",
  },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  dots: { flexDirection: "row", justifyContent: "center", marginBottom: spacing.lg, gap: 6 },
  dot: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
  footerButtons: { flexDirection: "row", alignItems: "center", width: "100%", maxWidth: 520, alignSelf: "center" },
});
