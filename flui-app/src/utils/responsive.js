import { useWindowDimensions } from "react-native";
import { MAX_CONTENT_WIDTH } from "../theme/spacing";

// Breakpoints de responsividade. O app é pensado primeiro para celular em
// retrato, mas se adapta a celulares pequenos, landscape, tablets e web:
// - compact (< 360): celulares pequenos — reduz colunas e espaçamentos
// - regular (360–767): celular padrão
// - wide (≥ 768): tablet/landscape/web — listas em 2 colunas, conteúdo
//   centralizado com largura máxima e painéis flutuantes mais estreitos.
export function useResponsive() {
  const { width, height, fontScale } = useWindowDimensions();
  const isCompact = width < 360;
  const isWide = width >= 768;
  const isLandscape = width > height;

  return {
    width,
    height,
    fontScale,
    isCompact,
    isWide,
    isLandscape,
    // fonte do sistema muito aumentada: empilhar itens em vez de lado a lado
    isLargeText: fontScale >= 1.3,
    columns: isWide ? 2 : 1,
    contentWidth: Math.min(width, MAX_CONTENT_WIDTH),
    horizontalPadding: isCompact ? 12 : isWide ? 24 : 16,
  };
}

export default useResponsive;
