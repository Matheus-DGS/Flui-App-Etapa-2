import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Animated, { FadeOutDown, SlideInDown } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget, shadow, TAB_BAR_HEIGHT } from "../theme/spacing";
import { spring } from "../theme/motion";
import { announceForAccessibility, useMotion } from "../utils/accessibility";

// Feedback global não bloqueante ("Adicionado aos favoritos · Desfazer").
// - Entra com mola de baixo para cima e sai com fade.
// - Sempre anunciado ao leitor de tela, com região "live" também no Android.
// - Ações destrutivas (remover favorito, limpar histórico) oferecem
//   "Desfazer" em vez de pedir confirmação a cada toque.
const ToastContext = createContext(null);

const DEFAULT_DURATION = 3500;

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const hideToast = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  const showToast = useCallback((options) => {
    clearTimeout(timer.current);
    const next = { id: Date.now(), icon: "check-circle", tone: "default", ...options };
    setToast(next);
    announceForAccessibility(next.actionLabel ? `${next.message}. Ação disponível: ${next.actionLabel}` : next.message);
    // com ação (ex.: desfazer) o toast fica um pouco mais, para dar tempo de reagir
    timer.current = setTimeout(() => setToast(null), options.actionLabel ? 5500 : DEFAULT_DURATION);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const value = useMemo(() => ({ showToast, hideToast }), [showToast, hideToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && <ToastView key={toast.id} toast={toast} onHide={hideToast} />}
    </ToastContext.Provider>
  );
}

function ToastView({ toast, onHide }) {
  const insets = useSafeAreaInsets();
  const { anim } = useMotion();
  const bottom = (toast.aboveTabBar === false ? spacing.lg : TAB_BAR_HEIGHT + spacing.md) + insets.bottom;
  const iconColor = toast.tone === "danger" ? "#FF9C8F" : colors.primary;

  return (
    <View pointerEvents="box-none" style={[styles.layer, { bottom }]}>
      <Animated.View
        entering={anim(SlideInDown.springify().damping(spring.snappy.damping).stiffness(spring.snappy.stiffness))}
        exiting={anim(FadeOutDown.duration(160))}
        style={styles.toast}
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
      >
        <MaterialCommunityIcons name={toast.icon} size={20} color={iconColor} />
        <Text style={[typography.body, styles.message]} allowFontScaling>
          {toast.message}
        </Text>
        {toast.actionLabel && (
          <Pressable
            onPress={() => {
              toast.onAction?.();
              onHide();
            }}
            style={({ pressed }) => [styles.action, pressed && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityLabel={toast.actionLabel}
          >
            <Text style={[typography.bodyStrong, { color: colors.primary }]} allowFontScaling>
              {toast.actionLabel}
            </Text>
          </Pressable>
        )}
      </Animated.View>
    </View>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast precisa estar dentro de <ToastProvider>");
  return ctx;
}

const styles = StyleSheet.create({
  layer: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    alignItems: "center",
    zIndex: 1000,
    elevation: 1000,
  },
  toast: {
    width: "100%",
    maxWidth: 520,
    minHeight: minTouchTarget + 8,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceDark,
    borderRadius: radius.md,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
    ...shadow.lg,
  },
  message: { color: colors.textOnDark, flex: 1, marginLeft: spacing.md, marginRight: spacing.sm },
  action: {
    minHeight: minTouchTarget,
    minWidth: minTouchTarget,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },
});
