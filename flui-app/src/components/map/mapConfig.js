export const INITIAL_REGION = {
  latitude: -23.5775,
  longitude: -46.6765,
  latitudeDelta: 0.11,
  longitudeDelta: 0.11,
};

// Estilo de mapa discreto, em harmonia com a paleta Flui (menos poluição
// visual de POIs de terceiros, deixando os marcadores dos pontos de
// recarga como o elemento visual dominante da tela).
export const MAP_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#EAF3F0" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#5B6E6A" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#F6FAF9" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ visibility: "on" }, { color: "#D3EEDF" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#FFFFFF" }] },
  { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#F0F5F3" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#DCE9E4" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#CDEAE1" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
];
