import { useCallback } from "react";
import { AccessibilityInfo, findNodeHandle } from "react-native";
import { useSettings } from "../context/SettingsContext";

// Reduzir movimento = preferência do sistema (iOS/Android) OU a opção
// "Reduzir animações" do próprio app (Perfil → Preferências).
// Usado para desligar/suavizar animações de entrada, molas e loops
// contínuos para pessoas sensíveis a movimento.
export function useReduceMotion() {
  return useSettings().reduceMotion;
}

// Helper para animações de layout do Reanimated (entering/exiting/layout):
// quando o movimento está reduzido devolve `undefined`, e o elemento
// simplesmente aparece/some sem animar.
export function useMotion() {
  const reduceMotion = useReduceMotion();
  const anim = useCallback((animation) => (reduceMotion ? undefined : animation), [reduceMotion]);
  return { reduceMotion, anim };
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

export function statusSpoken(status) {
  if (status === "available") return "disponível";
  if (status === "busy") return "ocupado";
  return "em manutenção";
}

export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}
