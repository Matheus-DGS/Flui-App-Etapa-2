import { useEffect, useState } from "react";
import { AccessibilityInfo, findNodeHandle } from "react-native";

// Respeita a preferência do sistema de "reduzir movimento" (iOS/Android).
// Usado para desligar/suavizar animações de entrada, parallax e loops
// contínuos para pessoas sensíveis a movimento.
export function useReduceMotion() {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled?.().then((value) => {
      if (mounted) setReduceMotion(!!value);
    });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (value) => setReduceMotion(!!value)
    );
    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, []);

  return reduceMotion;
}

// Envia um anúncio para VoiceOver/TalkBack (ex.: "12 pontos encontrados").
export function announceForAccessibility(message) {
  AccessibilityInfo.announceForAccessibility?.(message);
}

// Move o foco do leitor de tela para um elemento específico (ex.: título
// da tela após uma navegação), importante para quem usa VoiceOver/TalkBack.
export function setAccessibilityFocus(ref) {
  const node = findNodeHandle(ref?.current);
  if (node) AccessibilityInfo.setAccessibilityFocus(node);
}
