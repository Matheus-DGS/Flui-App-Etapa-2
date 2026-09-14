import { Linking, Platform } from "react-native";

// "Como chegar" abre o app de mapas do próprio celular (Google Maps /
// Apple Maps) com a rota até o ponto, via deep link. Assim o motorista
// usa a navegação turn-by-turn que já conhece — com a acessibilidade
// (voz, zoom) que já configurou nesse app.
export function openDirections(point) {
  const label = encodeURIComponent(point.name);
  const web = `https://www.google.com/maps/dir/?api=1&destination=${point.lat},${point.lng}`;
  const url = Platform.select({
    ios: `maps:0,0?q=${label}@${point.lat},${point.lng}`,
    android: `geo:0,0?q=${point.lat},${point.lng}(${label})`,
    default: web,
  });
  return Linking.openURL(url).catch(() => Linking.openURL(web).catch(() => {}));
}
