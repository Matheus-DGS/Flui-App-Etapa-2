// Par tipográfico da Flui:
// - Sora (display): geométrica, confiante, com leve caráter tech — títulos,
//   números de destaque (kW, R$), nomes de pontos de recarga.
// - Inter: altíssima legibilidade em telas pequenas e em números tabulares —
//   corpo de texto, listas, dados de ficha técnica.
// Ambas suportam bem acentuação do português e escalam com Dynamic Type
// (nunca desativamos allowFontScaling nos componentes de texto).

export const fonts = {
  displayBold: "Sora_700Bold",
  displaySemiBold: "Sora_600SemiBold",
  displayMedium: "Sora_500Medium",
  body: "Inter_400Regular",
  bodyMedium: "Inter_500Medium",
  bodySemiBold: "Inter_600SemiBold",
};

export const type = {
  h1: { fontFamily: fonts.displayBold, fontSize: 28, lineHeight: 34 },
  h2: { fontFamily: fonts.displaySemiBold, fontSize: 22, lineHeight: 28 },
  h3: { fontFamily: fonts.displaySemiBold, fontSize: 18, lineHeight: 24 },
  statNumber: { fontFamily: fonts.displayBold, fontSize: 20, lineHeight: 24 },
  bodyLg: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  body: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  bodyStrong: { fontFamily: fonts.bodySemiBold, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16 },
  caption: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16 },
};

export default type;
