// Identidade visual da Flui
// Conceito: energia limpa em movimento. Verde-menta como corrente principal
// (sustentabilidade + carga disponível), azul-elétrico como coadjuvante
// (eletricidade, confiança), e um âmbar "faísca" reservado só para
// destacar carga rápida/avaliações — usado com moderação, como o único
// "acessório" de cor forte da interface.
//
// Etapa 3 — auditoria de contraste (WCAG 2.1, razão calculada):
// - Texto branco sobre o verde-menta #00C896 dava só 2.16:1 (reprovava AA).
//   Botões e chips preenchidos passaram a usar `primaryDark` #007A5C → 5.33:1.
// - `textMuted` #8B9C98 dava 2.73:1 sobre o fundo; agora #62736F → 4.75:1.
// - Texto do status "ocupado" #B5620B dava 3.80:1; agora #9A5208 → 5.00:1.
// O verde-menta original continua como cor de marca em ícones, anéis,
// marcadores e superfícies grandes, onde não carrega texto pequeno.

export const colors = {
  // Marca
  primary: "#00C896", // verde Flui — marca, marcadores, ícones grandes
  primaryDark: "#007A5C", // ação principal com texto branco (5.33:1)
  primaryLight: "#D9F5EC",
  secondary: "#1A64C4", // azul elétrico — links, dados técnicos (5.73:1)
  secondaryLight: "#DCE9FC",
  spark: "#FFB020", // âmbar faísca — carga rápida, estrelas (sempre com texto)
  sparkLight: "#FFF4DB",
  sparkText: "#8A6100", // texto sobre sparkLight (5.07:1)

  // Estados de ponto de recarga (nunca usados sozinhos, sempre com ícone/texto)
  available: "#1FAE6A",
  busy: "#F2994A",
  busyText: "#9A5208",
  busyLight: "#FCEADB",
  maintenance: "#8A97A0",
  maintenanceText: "#5B6469",
  maintenanceLight: "#EDEFF0",
  danger: "#B42318",
  dangerLight: "#FDECEA",

  // Superfícies
  background: "#F6FAF9", // "neblina" — fundo neutro levemente esverdeado
  backgroundAlt: "#EEF6F3",
  surface: "#FFFFFF",
  surfaceDark: "#0B2B27", // ink-teal — headers, splash, toasts
  surfaceDarkAlt: "#123A34",

  // Texto
  textPrimary: "#0B211E",
  textSecondary: "#5B6E6A",
  textMuted: "#62736F",
  textOnDark: "#F6FAF9",
  textOnDarkMuted: "#AFC4BF",

  // Utilitário
  border: "#E1EBE7",
  borderStrong: "#C9D8D3",
  borderOnDark: "rgba(246,250,249,0.16)",
  overlay: "rgba(6,20,18,0.55)",
  shadow: "rgba(11,33,30,0.16)",
  white: "#FFFFFF",
  black: "#000000",
};

export default colors;
