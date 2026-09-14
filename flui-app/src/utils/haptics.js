import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

// Camada única de feedback tátil. Centralizar aqui permite que o usuário
// desligue a vibração em Perfil → Preferências (há quem se incomode ou
// use o celular em suporte veicular) sem espalhar `if` pelo app.

let enabled = true;

export function setHapticsEnabled(value) {
  enabled = !!value;
}

const run = (fn) => {
  if (!enabled || Platform.OS === "web") return;
  fn().catch(() => {});
};

export const haptics = {
  selection: () => run(() => Haptics.selectionAsync()),
  light: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  medium: () => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warning: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};

export default haptics;
