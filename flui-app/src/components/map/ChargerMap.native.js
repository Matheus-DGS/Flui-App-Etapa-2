import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { StyleSheet } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import MarkerPin from "../MarkerPin";
import { INITIAL_REGION, MAP_STYLE } from "./mapConfig";
import { isFastCharge } from "../../utils/charging";
import { statusSpoken } from "../../utils/accessibility";

// Mapa real (Google Maps via react-native-maps) usado no Android e iOS.
// A tela do mapa conversa com este componente só por props e pelos
// métodos `focusPoint` e `recenter`, então a versão web (ChargerMap.web.js)
// pode ser trocada sem mudar nada na tela.
const ChargerMap = forwardRef(function ChargerMap(
  { points, selectedId, isFavorite, isIncompatible, onSelect, onPressMap, bottomInset = 0, topInset = 0, reduceMotion },
  ref,
) {
  const mapRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focusPoint(point) {
      // desloca o centro um pouco para baixo, para o ponto não ficar escondido atrás do cartão de prévia
      mapRef.current?.animateToRegion(
        {
          latitude: point.lat - 0.012,
          longitude: point.lng,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        reduceMotion ? 1 : 450,
      );
    },
    recenter() {
      mapRef.current?.animateToRegion(INITIAL_REGION, reduceMotion ? 1 : 450);
    },
  }));

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFillObject}
      provider={PROVIDER_GOOGLE}
      initialRegion={INITIAL_REGION}
      customMapStyle={MAP_STYLE}
      showsUserLocation
      showsMyLocationButton={false}
      showsCompass={false}
      toolbarEnabled={false}
      mapPadding={{ top: topInset, bottom: bottomInset, left: 0, right: 0 }}
      onPress={onPressMap}
      accessibilityLabel="Mapa com os pontos de recarga próximos. Para uma lista acessível, use a busca."
    >
      {points.map((point) => {
        const selected = selectedId === point.id;
        const favorite = isFavorite(point.id);
        const incompatible = isIncompatible(point);
        return (
          <Marker
            // a key muda com a aparência: com tracksViewChanges desligado
            // (melhor desempenho), remontar é o que atualiza o visual do pino
            key={`${point.id}-${selected}-${favorite}-${incompatible}`}
            coordinate={{ latitude: point.lat, longitude: point.lng }}
            onPress={(e) => {
              e.stopPropagation?.();
              onSelect(point);
            }}
            tracksViewChanges={false}
            zIndex={selected ? 10 : 1}
            anchor={{ x: 0.5, y: 1 }}
            accessibilityLabel={`${point.name}, ${statusSpoken(point.status)}${favorite ? ", favorito" : ""}`}
            accessibilityHint="Toque duas vezes para ver uma prévia deste ponto"
          >
            <MarkerPin
              status={point.status}
              isFastCharge={isFastCharge(point)}
              selected={selected}
              favorite={favorite}
              incompatible={incompatible}
            />
          </Marker>
        );
      })}
    </MapView>
  );
});

export default ChargerMap;
