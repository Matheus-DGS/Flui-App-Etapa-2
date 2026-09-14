import { Easing } from "react-native-reanimated";

// Tokens de motion design da Flui — uma única "linguagem de movimento"
// para o app inteiro, para que transições pareçam da mesma família:
// - micro: feedback de toque (escala de botão, troca de cor de chip)
// - quick: elementos pequenos entrando/saindo (toast, badge, coração)
// - base: cards, painéis e mudanças de layout
// - slow: gráficos crescendo, anéis de score, onboarding
// Molas com amortecimento alto: movimento "elétrico", rápido e sem quicar
// demais — a sensação é de fluidez (o nome do app), não de brinquedo.

export const duration = {
  micro: 110,
  quick: 180,
  base: 280,
  slow: 650,
};

export const easing = {
  standard: Easing.bezier(0.2, 0, 0, 1),
  exit: Easing.bezier(0.4, 0, 1, 1),
};

export const spring = {
  snappy: { damping: 18, stiffness: 220, mass: 0.8 },
  gentle: { damping: 20, stiffness: 140, mass: 0.9 },
  bouncy: { damping: 9, stiffness: 260, mass: 0.6 },
};

// Atraso entre itens de uma lista em "stagger" (limitado para listas longas
// não demorarem a aparecer por completo).
export function staggerDelay(index, step = 45, maxItems = 8) {
  return Math.min(index, maxItems) * step;
}
