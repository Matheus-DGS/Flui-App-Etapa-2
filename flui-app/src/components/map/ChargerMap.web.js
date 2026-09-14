import React, { forwardRef, useImperativeHandle, useMemo, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import Animated, { ZoomIn } from "react-native-reanimated";
import MarkerPin from "../MarkerPin";
import { CHARGING_POINTS } from "../../data/mockData";
import { isFastCharge } from "../../utils/charging";
import { statusSpoken } from "../../utils/accessibility";
import { colors } from "../../theme/colors";
import { type as typography } from "../../theme/typography";

// PRÉ-VISUALIZAÇÃO WEB (npx expo start --web).
// react-native-maps não roda no navegador; para permitir apresentar e
// testar o app no computador, este componente desenha um mapa ilustrativo
// da mesma região (Paulista → Pinheiros → Morumbi) e posiciona os pontos
// pelas coordenadas reais. No celular, o app usa o Google Maps de verdade
// (ChargerMap.native.js), com a mesma interface de props.

const PAD = 0.012;
const lats = CHARGING_POINTS.map((p) => p.lat);
const lngs = CHARGING_POINTS.map((p) => p.lng);
const BOUNDS = {
  minLat: Math.min(...lats) - PAD,
  maxLat: Math.max(...lats) + PAD,
  minLng: Math.min(...lngs) - PAD,
  maxLng: Math.max(...lngs) + PAD,
};

const project = (lat, lng) => ({
  x: ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * 100,
  y: ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 100,
});

const pathFrom = (coords) =>
  coords
    .map(([lat, lng], i) => {
      const { x, y } = project(lat, lng);
      return `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");

// Traçados aproximados de vias e rio reais da região
const RIVER = pathFrom([
  [-23.535, -46.735],
  [-23.556, -46.716],
  [-23.574, -46.706],
  [-23.598, -46.7],
  [-23.622, -46.704],
  [-23.64, -46.712],
]);
const AVENUES = [
  pathFrom([
    [-23.552, -46.667],
    [-23.5613, -46.6558],
    [-23.572, -46.642],
  ]), // Paulista
  pathFrom([
    [-23.566, -46.695],
    [-23.5845, -46.6832],
    [-23.598, -46.677],
  ]), // Faria Lima
  pathFrom([
    [-23.545, -46.664],
    [-23.5578, -46.6624],
    [-23.567, -46.66],
  ]), // Consolação
  pathFrom([
    [-23.556, -46.668],
    [-23.566, -46.683],
    [-23.579, -46.7],
  ]), // Rebouças → Eusébio
  pathFrom([
    [-23.585, -46.64],
    [-23.6039, -46.6664],
    [-23.617, -46.684],
  ]), // Ibirapuera
  pathFrom([
    [-23.56, -46.63],
    [-23.5596, -46.6352],
    [-23.552, -46.645],
    [-23.5505, -46.6913],
    [-23.5613, -46.7185],
  ]), // eixo leste-oeste
  pathFrom([
    [-23.575, -46.69],
    [-23.6012, -46.6949],
    [-23.6224, -46.6987],
  ]), // Marginal
];
const PARK = project(-23.5874, -46.6576);
const USER = project(-23.5655, -46.66);

const ChargerMap = forwardRef(function ChargerMap(
  { points, selectedId, isFavorite, isIncompatible, onSelect, onPressMap, bottomInset = 0, topInset = 0, reduceMotion },
  ref,
) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useImperativeHandle(ref, () => ({ focusPoint() {}, recenter() {} }));

  const positioned = useMemo(() => points.map((p) => ({ point: p, ...project(p.lat, p.lng) })), [points]);

  // ruas secundárias: malha levemente inclinada, só como textura de fundo
  const minorStreets = useMemo(() => {
    const lines = [];
    for (let i = -2; i < 14; i++) {
      lines.push(`M ${i * 9} -5 L ${i * 9 + 14} 105`);
      lines.push(`M -5 ${i * 8} L 105 ${i * 8 - 10}`);
    }
    return lines;
  }, []);

  return (
    <View style={[StyleSheet.absoluteFill, styles.map]} accessibilityLabel="Mapa ilustrativo com os pontos de recarga">
      <Pressable style={StyleSheet.absoluteFill} onPress={onPressMap} accessible={false} />

      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        pointerEvents="none"
      >
        {minorStreets.map((d, i) => (
          <Path key={i} d={d} stroke="#F3F8F6" strokeWidth={2} fill="none" vectorEffect="non-scaling-stroke" />
        ))}
      </Svg>

      <View
        pointerEvents="box-none"
        style={[styles.layer, { top: topInset + 56, bottom: bottomInset + 16 }]}
        onLayout={(e) => setSize(e.nativeEvent.layout)}
      >
        {size.width > 0 && (
          <Svg
            width={size.width}
            height={size.height}
            style={styles.roads}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            pointerEvents="none"
          >
            <Circle cx={PARK.x} cy={PARK.y} r={4} fill="#D3EEDF" />
            <Path
              d={RIVER}
              stroke="#CDEAE1"
              strokeWidth={14}
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
            />
            {AVENUES.map((d, i) => (
              <Path
                key={i}
                d={d}
                stroke="#FFFFFF"
                strokeWidth={7}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </Svg>
        )}

        <View pointerEvents="none" style={[styles.userDot, { left: `${USER.x}%`, top: `${USER.y}%` }]}>
          <View style={styles.userHalo} />
          <View style={styles.userCore} />
        </View>

        {size.width > 0 &&
          positioned.map(({ point, x, y }, i) => {
            const selected = selectedId === point.id;
            const favorite = isFavorite(point.id);
            return (
              <Animated.View
                key={point.id}
                entering={
                  reduceMotion
                    ? undefined
                    : ZoomIn.delay(i * 40)
                        .springify()
                        .damping(14)
                }
                style={[styles.marker, { left: `${x}%`, top: `${y}%`, zIndex: selected ? 10 : 1 }]}
              >
                <Pressable
                  onPress={() => onSelect(point)}
                  accessibilityRole="button"
                  accessibilityLabel={`${point.name}, ${statusSpoken(point.status)}${favorite ? ", favorito" : ""}`}
                >
                  <MarkerPin
                    status={point.status}
                    isFastCharge={isFastCharge(point)}
                    selected={selected}
                    favorite={favorite}
                    incompatible={isIncompatible(point)}
                  />
                </Pressable>
              </Animated.View>
            );
          })}
      </View>

      <View pointerEvents="none" style={[styles.webNote, { bottom: bottomInset + 8 }]}>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          Mapa ilustrativo (web) · no celular: Google Maps
        </Text>
      </View>
    </View>
  );
});

export default ChargerMap;

const styles = StyleSheet.create({
  map: { backgroundColor: "#EAF3F0", overflow: "hidden" },
  layer: { position: "absolute", left: 28, right: 28 },
  roads: { position: "absolute", left: 0, top: 0, overflow: "visible" },
  marker: { position: "absolute", marginLeft: -24, marginTop: -54 },
  userDot: {
    position: "absolute",
    width: 24,
    height: 24,
    marginLeft: -12,
    marginTop: -12,
    alignItems: "center",
    justifyContent: "center",
  },
  userHalo: { position: "absolute", width: 24, height: 24, borderRadius: 12, backgroundColor: "rgba(26,100,196,0.2)" },
  userCore: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.secondary,
    borderWidth: 2,
    borderColor: colors.white,
  },
  webNote: {
    position: "absolute",
    left: 12,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
});
