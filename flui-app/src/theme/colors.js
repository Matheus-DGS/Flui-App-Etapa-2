// Identidade visual da Flui
// Conceito: energia limpa em movimento. Verde-menta como corrente principal
// (sustentabilidade + carga disponível), azul-elétrico como coadjuvante
// (eletricidade, confiança), e um âmbar "faísca" reservado só para
// destacar carga rápida/alertas — usado com moderação, como o único
// "acessório" de cor forte da interface.

export const colors = {
  // Marca
  primary: "#00C896", // verde Flui — ação principal, disponibilidade
  primaryDark: "#00966F",
  primaryLight: "#D9F5EC",
  secondary: "#2F80ED", // azul elétrico — links, energia, dados técnicos
  secondaryLight: "#DCE9FC",
  spark: "#FFB020", // âmbar faísca — carga rápida, destaques pontuais

  // Estados de ponto de recarga (nunca usados sozinhos, sempre com ícone/texto)
  available: "#1FAE6A",
  busy: "#F2994A",
  maintenance: "#8A97A0",
  offlineBg: "#F1F3F4",

  // Superfícies
  background: "#F6FAF9", // "neblina" — fundo neutro levemente esverdeado
  backgroundAlt: "#EEF6F3",
  surface: "#FFFFFF",
  surfaceDark: "#0B2B27", // ink-teal — headers, mapa, splash
  surfaceDarkAlt: "#123A34",

  // Texto
  textPrimary: "#0B211E",
  textSecondary: "#5B6E6A",
  textMuted: "#8B9C98",
  textOnDark: "#F6FAF9",
  textOnDarkMuted: "#AFC4BF",

  // Utilitário
  border: "#E1EBE7",
  borderOnDark: "rgba(246,250,249,0.16)",
  overlay: "rgba(6,20,18,0.55)",
  shadow: "rgba(11,33,30,0.16)",
  white: "#FFFFFF",
  black: "#000000",
};

export default colors;
