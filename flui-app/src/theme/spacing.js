export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};

// Alvo mínimo de toque recomendado (WCAG 2.5.5 / Material Design)
export const minTouchTarget = 44;

// Altura da barra de abas inferior (sem contar a área segura do aparelho)
export const TAB_BAR_HEIGHT = 64;

// Largura máxima do conteúdo em telas largas (tablet, landscape, web) —
// evita linhas de texto longas demais e cards esticados.
export const MAX_CONTENT_WIDTH = 720;

export const shadow = {
  sm: {
    shadowColor: "#0B211E",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  md: {
    shadowColor: "#0B211E",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  lg: {
    shadowColor: "#0B211E",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
};

export default spacing;
