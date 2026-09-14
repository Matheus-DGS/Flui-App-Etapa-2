import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Modal, Pressable, useWindowDimensions, Platform } from "react-native";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import { duration, spring } from "../theme/motion";
import { useReduceMotion } from "../utils/accessibility";

// Painel inferior reutilizável (filtros, legenda do mapa, bateria).
// Motion: entra com mola, sai deslizando, fundo escurece junto com o
// deslocamento e pode ser arrastado para baixo para fechar.
// Acessibilidade: `accessibilityViewIsModal` prende o foco do leitor de
// tela dentro do painel; botão "Fechar" explícito (arrastar não é a única
// forma de sair) e o botão voltar do Android também fecha.
// Responsivo: em telas largas o painel fica centralizado com largura máxima.
export default function BottomSheet({ visible, onClose, title, subtitle, children, footer, maxHeightRatio = 0.88 }) {
  const [mounted, setMounted] = useState(visible);
  const { height, width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const offscreen = height;
  const translateY = useSharedValue(offscreen);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      translateY.value = offscreen;
      translateY.value = reduceMotion
        ? withTiming(0, { duration: 1 })
        : withSpring(0, { damping: spring.gentle.damping, stiffness: 180, mass: 0.9 });
    } else if (mounted) {
      translateY.value = withTiming(offscreen, { duration: reduceMotion ? 1 : duration.base }, (finished) => {
        if (finished) runOnJS(setMounted)(false);
      });
    }
  }, [visible]);

  const pan = Gesture.Pan()
    .activeOffsetY(8)
    .onUpdate((e) => {
      translateY.value = Math.max(0, e.translationY);
    })
    .onEnd((e) => {
      if (e.translationY > 120 || e.velocityY > 900) {
        runOnJS(onClose)();
      } else {
        translateY.value = withSpring(0, spring.snappy);
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateY.value, [0, offscreen * 0.6], [1, 0], Extrapolation.CLAMP),
  }));

  if (!mounted) return null;

  const isWide = width >= 768;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityLabel="Fechar painel"
            accessibilityRole="button"
            importantForAccessibility="no"
            accessible={false}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            { maxHeight: height * maxHeightRatio, paddingBottom: insets.bottom + spacing.lg },
            isWide && { width: 560, alignSelf: "center", left: (width - 560) / 2, right: undefined },
            sheetStyle,
          ]}
          accessibilityViewIsModal
        >
          <GestureDetector gesture={pan}>
            <View style={styles.dragArea}>
              <View style={styles.handle} />
              <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[typography.h2, { color: colors.textPrimary }]}
                    accessibilityRole="header"
                    allowFontScaling
                  >
                    {title}
                  </Text>
                  {!!subtitle && (
                    <Text style={[typography.body, { color: colors.textSecondary, marginTop: 2 }]} allowFontScaling>
                      {subtitle}
                    </Text>
                  )}
                </View>
                <Pressable
                  onPress={onClose}
                  style={({ pressed }) => [styles.closeBtn, pressed && { backgroundColor: colors.backgroundAlt }]}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar"
                >
                  <MaterialCommunityIcons name="close" size={22} color={colors.textSecondary} />
                </Pressable>
              </View>
            </View>
          </GestureDetector>

          <View style={{ flexShrink: 1 }}>{children}</View>

          {footer && <View style={styles.footer}>{footer}</View>}
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.overlay },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    ...Platform.select({ web: { boxShadow: "0 -8px 30px rgba(11,33,30,0.18)" }, default: {} }),
  },
  dragArea: { paddingTop: spacing.sm },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.borderStrong,
    alignSelf: "center",
    marginBottom: spacing.md,
  },
  headerRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: spacing.md },
  closeBtn: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: minTouchTarget / 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -spacing.sm,
    marginTop: -spacing.xs,
  },
  footer: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
